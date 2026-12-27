import { spawn } from 'node:child_process';
import { join } from 'node:path';
// The host supplies images in memory. Neither user paths nor recognized text
// become shell code, and no temporary copies are written to disk.
const script = String.raw `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Foundation, ContentType=WindowsRuntime]
$awaitMethod = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq ('IAsyncOperation' + [char]96 + '1')
} | Select-Object -First 1
function Wait-OcrOperation($op, [Type]$resultType) {
  $task = $awaitMethod.MakeGenericMethod($resultType).Invoke($null, @($op))
  $task.GetAwaiter().GetResult()
}
$language = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages |
  Where-Object { $_.LanguageTag -like 'zh-Hans*' } | Select-Object -First 1
$engine = if ($language) { [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($language) }
  else { [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
if (!$engine) { exit 21 }
while ($line = [Console]::ReadLine()) {
  $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
  $writer = [Windows.Storage.Streams.DataWriter]::new($stream)
  $writer.WriteBytes([Convert]::FromBase64String($line))
  $null = Wait-OcrOperation $writer.StoreAsync() ([uint32])
  $null = $writer.DetachStream()
  $writer.Dispose()
  $stream.Seek(0)
  $decoder = Wait-OcrOperation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Wait-OcrOperation $decoder.GetSoftwareBitmapAsync() ([Windows.Graphics.Imaging.SoftwareBitmap])
  $result = Wait-OcrOperation $engine.RecognizeAsync($bitmap) ([Windows.Media.Ocr.OcrResult])
  $words = foreach ($row in $result.Lines) {
    foreach ($word in $row.Words) {
      $box = $word.BoundingRect
      @{text=$word.Text; x=$box.X; y=$box.Y; width=$box.Width; height=$box.Height}
    }
  }
  [Console]::WriteLine((ConvertTo-Json -InputObject @($words) -Compress))
  $bitmap.Dispose()
  $stream.Dispose()
}
`;
export async function windowsOcr(images, signal) {
    signal?.throwIfAborted();
    if (process.platform !== 'win32')
        throw new Error('本地 OCR 需要 Windows 系统的文字识别组件');
    const exe = join(process.env.SystemRoot ?? 'C:/Windows', 'System32/WindowsPowerShell/v1.0/powershell.exe');
    return new Promise((resolve, reject) => {
        const child = spawn(exe, ['-NoLogo', '-NonInteractive', '-NoProfile', '-Command', script], {
            windowsHide: true, signal, timeout: 60000, stdio: ['pipe', 'pipe', 'pipe'],
        });
        const chunks = [];
        let size = 0;
        child.stdout.on('data', (chunk) => {
            size += chunk.length;
            if (size > 8 * 1024 * 1024)
                child.kill();
            else
                chunks.push(chunk);
        });
        child.stderr.resume();
        child.stdin.on('error', () => { });
        child.on('error', error => reject(signal?.aborted ? signal.reason : error));
        child.on('close', code => {
            if (signal?.aborted)
                return reject(signal.reason);
            if (code === 21)
                return reject(new Error('请在 Windows 语言选项中安装文字识别组件'));
            try {
                if (code !== 0)
                    throw new Error();
                const blocks = Buffer.concat(chunks).toString('utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
                if (blocks.length !== images.length || blocks.some(b => !Array.isArray(b)))
                    throw new Error();
                resolve(blocks);
            }
            catch {
                reject(new Error('Windows 本地 OCR 未完成，请检查系统文字识别组件或缩小图片'));
            }
        });
        for (const image of images)
            child.stdin.write(Buffer.from(image).toString('base64') + '\n');
        child.stdin.end();
    });
}
