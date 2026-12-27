# Optional Windows acceptance check for trusted, freshly generated offline cases.
# Use an isolated Excel instance. Both workbooks stay read-only and unsaved.
param(
  [Parameter(Mandatory=$true)][string]$Directory,
  [ValidateRange(1,1000)][int]$Limit = 20
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $Directory).ProviderPath
$run = Get-Content -LiteralPath (Join-Path $root 'report.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($run.version -ne 2 -or $run.suite -ne 'corpus' -or $run.mode -ne 'offline fixture' -or !$run.cases) {
  throw 'Expected the output directory of an offline ReSheetBench --corpus run.'
}
$results = @()
$excel = New-Object -ComObject Excel.Application
try {
  $excel.Visible = $false
  $excel.DisplayAlerts = $false
  $excel.EnableEvents = $false
  $excel.AutomationSecurity = 3
  foreach ($sample in ($run.cases | Select-Object -First $Limit)) {
    $name = $sample.name
    if ($name -cnotmatch '^[a-z]+-[0-9]+$') { throw 'Invalid corpus name' }
    $entry = [ordered]@{ name=$name; opened=$false; rounds=0; checked=0; passed=$false }
    $source = $null
    $output = $null
    try {
      $spec = Get-Content -LiteralPath (Join-Path $root "$name-truth.json") -Raw -Encoding UTF8 | ConvertFrom-Json
      $source = $excel.Workbooks.Open((Join-Path $root "$name-source.xlsx"),0,$true)
      $output = $excel.Workbooks.Open((Join-Path $root "$name.xlsx"),0,$true)
      $entry.opened = $true
      $a = $source.Worksheets.Item('Source')
      $b = $output.Worksheets.Item('ReSheet')
      if ($spec.changes.Count -ne 5 -or !$sample.expectedFormulas) { throw 'Incomplete reference' }
      # Exports include the five edits. Restore every edited input before
      # replaying from the baseline, independently of any formula caches.
      foreach ($change in $spec.changes) {
        $id = $change.input
        if ($id -cnotmatch '^[BC][0-9]+$' -or $a.Range($id).HasFormula -or $b.Range($id).HasFormula) {
          throw "Expected an input cell at $id"
        }
        $b.Range($id).Value2 = [double]$a.Range($id).Value2
      }
      for ($round = 0; $round -le 5; $round++) {
        if ($round) {
          $change = $spec.changes[$round-1]
          $a.Range($change.input).Value2 = [double]$change.newInput
          $b.Range($change.input).Value2 = [double]$change.newInput
        }
        $excel.CalculateFullRebuild()
        $count = 0
        foreach ($property in $spec.formulas.PSObject.Properties) {
          $id = $property.Name
          if ($id -cnotmatch '^[BDE][0-9]+$') { throw 'Invalid reference cell' }
          $expected = if ($round) { $change.results.$id } else { $property.Value.result }
          $left = $a.Range($id)
          $right = $b.Range($id)
          if ($null -eq $expected -or !$left.HasFormula -or !$right.HasFormula -or
              $left.Value2 -isnot [double] -or $right.Value2 -isnot [double] -or
              [Math]::Abs($left.Value2-$expected) -gt 1e-8 -or [Math]::Abs($right.Value2-$expected) -gt 1e-8) {
            throw "Round $round at $id expected $expected, got $($left.Value2) and $($right.Value2)"
          }
          $count++
        }
        if ($count -ne $sample.expectedFormulas) { throw 'Incomplete formula coverage' }
        $entry.checked += $count
        if ($round) { $entry.rounds++ }
      }
      $entry.passed = $true
    } catch {
      $entry.error = $_.Exception.Message
    } finally {
      if ($null -ne $output) { $output.Close($false) }
      if ($null -ne $source) { $source.Close($false) }
    }
    $results += [pscustomobject]$entry
  }
} finally {
  $excel.Quit()
  [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($excel)
}
$file = Join-Path $root ('excel-' + [guid]::NewGuid().ToString('N') + '.json')
ConvertTo-Json -InputObject $results -Depth 5 | Set-Content -LiteralPath $file -Encoding UTF8
Write-Output $file
$results | Format-Table -AutoSize
if ($results.Where({!$_.passed}).Count) { exit 1 }
