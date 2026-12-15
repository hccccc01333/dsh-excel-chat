# 评测结果（自动生成）

> 本文件由 `npm run bench:report` 从 `bench-results/*.json` 生成，**不要手改**。
> 每个 JSON 就是 `node tests/invoke-llm-benchmark.ts` 的原始输出（外加 `label` / `date` /
> `rounds` 几个用于比较的字段）。手写的数字会和实测漂移，这张表不会。

## 结果

> ⚠️ **下面 3 行不是在当前语料上跑的，不能直接比较。**
> 当前语料共 **146** 个任务（编辑 79 / 分析 27 / 公式 22 / 工作流 18），
> 而 `deepseek-chat` 用了 100 个、`glm-5.3-flash` 用了 100 个、`step-5-preview-free` 用了 144 个。
> 语料增长的部分大多来自此前**完全没有覆盖**的操作族 ——
> 也就是说旧百分比是在**更容易的题面**上得到的。当前语料已有实测结果：`hy4-flash-free` 87.0%。

| 模型 | 日期 | 轮数 | 任务成功率 | 平均准确率 | 完整性率 | 编辑 | 分析 | 公式 | 工作流 | 最大失败源 |
|---|---|---|---|---|---|---|---|---|---|---|
| deepseek-chat | 2026-10-07 | 3 | **52%** | 61% | 93% | 65.7% | 28% | 68.2% | 38.9% | Verification 33 |
| glm-5.3-flash | 2026-10-07 | 3 | **86%** | 88.5% | 99% | 85.7% | 84% | 95.5% | 77.8% | Argument 9 |
| step-5-preview-free | 2026-10-11 | 3 | **88.9%** | 91.7% | 97.2% | 85.7% | 85.2% | 100% | 94.4% | Replan 9 |
| hy4-flash-free | 2026-11-27 | 3 | **87%** | 90.7% | 95.2% | 82.3% | 88.9% | 100% | 88.9% | Argument 7 |

任务成功率 = 全部断言通过且公式异常为 0；平均准确率 = 断言通过比例；
完整性率 = 公式异常为 0 的任务比例。语料共 146 个文件级任务
（编辑 79 / 分析 27 / 公式 22 / 工作流 18），见 [benchmark.md](benchmark.md)。

## 复现

重跑当前语料（146 个任务）。**先跑不花钱的语料自检**，确认题目本身是好的：

```sh
npm run bench:corpus     # 146/146 语料回归，不调用任何模型
```

然后接任意 OpenAI 兼容端点。**OpenCode Go 上 Step 5 Preview 目前免费**：

```sh
LLM_PROVIDER=deepseek \
DEEPSEEK_BASE_URL=https://opencode.ai/zen/go/v1 \
DEEPSEEK_MODEL=step-5-preview-free \
DEEPSEEK_API_KEY=<你的 OpenCode key> \
LLM_EXTRA_HEADERS='{"x-opencode-session":"dsh-excel-chat-bench"}' \
LLM_BENCH_OUT=bench-results/step-5-preview-free.jsonl \
node --test tests/invoke-llm-benchmark.ts
```

**`LLM_EXTRA_HEADERS` 在 OpenCode 上是必须的**，不是可选项：缺 `x-opencode-session`
时网关返回 `400 MissingSessionID`（原文：*"cannot be routed efficiently"*），
而那个报错**看起来像模型坏了**。它是通用的 JSON 头，不做 provider 特判 ——
不需要额外头的网关什么都不用设。写错了会**抛错**而不是被静默忽略。

`LLM_BENCH_OUT` 是**逐任务断点文件**：每完成一个任务追加一行，重跑跳过已完成的，
所以长跑断了不用从头来 —— 而且它**就是**原始逐任务结果。

**先小样验证再接长跑**（实测约 2–3 分钟一个任务，全量要几小时）：

```sh
LLM_BENCH_SAMPLE=3 LLM_BENCH_OUT=/tmp/smoke.jsonl \
LLM_PROVIDER=deepseek DEEPSEEK_BASE_URL=https://opencode.ai/zen/go/v1 \
DEEPSEEK_MODEL=step-5-preview-free DEEPSEEK_API_KEY=<key> \
LLM_EXTRA_HEADERS='{"x-opencode-session":"smoke"}' \
node --test tests/invoke-llm-benchmark.ts
```

## 自己跑一行

不需要改代码，只要有任意 OpenAI 兼容端点（**本地 Ollama 也行，零 API 成本、数据不出网**）：

```sh
git clone https://github.com/hccccc01333/dsh-excel-chat && cd dsh-excel-chat

# 1. 跑一遍，把原始输出存成一行结果（这就是完整的数据来源）
DEEPSEEK_API_KEY=sk-... LLM_BENCH_ROUNDS=3 \
  npm run bench > bench-results/$(date +%F)-your-model.json

# 2. 重新生成这张表
npm run bench:report
```

本地模型示例（不花钱、不联网）：

```sh
DEEPSEEK_API_KEY=ollama DEEPSEEK_BASE_URL=http://localhost:11434/v1 \
  DEEPSEEK_MODEL=qwen2.5:14b npm run bench > bench-results/$(date +%F)-qwen2.5-14b.json
npm run bench:report
```

**注意**：没配 key 时 runner 不会报错退出，而是把 146 个任务全记成
`execution` 失败。所以生成表时会**拒绝**这种「全 execution + 0% 成功率」的结果——
它不是模型得 0 分，是根本没跑到模型。托管端点限流严重时，用
`LLM_BENCH_OUT` 开断点续跑逐任务补齐，别让限流污染整轮结果。

## 口径说明

- **DeepSeek 基线（v0.36 前提示词）**：docs/benchmark.md 的 v0.35/v0.37 对比表转录。原始 JSONL 未随仓库提交，所以这一行不能由脚本重新生成。
- **glm-5.3-flash（v0.37 提示词）**：docs/benchmark.md 的 v0.37 全量实测转录。换模型与换提示词同时发生，86% 是两者叠加的结果，不是提示词的单独贡献。托管端点限流严重，该轮依赖 JSONL 断点续跑逐任务补齐。原始 JSONL 未随仓库提交。
- **step-5-preview-free**：OpenCode Go 免费期实测。LLM_MAX_TOKENS=32768，LLM_BENCH_CONCURRENCY=8。原始逐任务结果见 bench-results/step-5-preview-free.jsonl。
- **hy4-flash-free**：OPENCODE_GO_API_KEY read from running DSH process environment; endpoint https://opencode.ai/inference/go/openai/v1; x-opencode-session=dsh-harness; LLM_BENCH_OUT=hy4-flash-free-replan-hints.jsonl

**可比性**：换模型、换提示词、换重规划轮数都会改变结果。上表每行都记了模型与轮数；
提示词版本见 [CHANGELOG](../CHANGELOG.md) 与 [benchmark.md](benchmark.md)。
