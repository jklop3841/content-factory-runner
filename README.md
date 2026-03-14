# content-factory-runner

Standalone zero-dependency workflow runner expanded from `content-factory-baseline-v0.1.0.zip`.

## What it does

It now supports two complementary uses:

1. a local executable runner
2. a model-neutral text protocol that any AI can follow
3. a specialized viral-article protocol for platform-specific article generation

The workflow always preserves these six modules:

1. router
2. retriever
3. pattern-extractor
4. planner
5. writer
6. checker-auditor

## Input

- `config/sample-intent.json`: minimum user intent
- optional retrieval and pattern bundles in the same JSON

## Output

Each run writes staged files under:

`../../10-runtime/content-factory-runs/<run-id>/`

## Run

PowerShell workflow:

```powershell
powershell -ExecutionPolicy Bypass -File .\workflow\Invoke-ContentFactoryWorkflow.ps1 -InputFile .\config\sample-intent.json
```

Node agent:

```powershell
node .\01-projects\content-factory-runner\content-factory-agent.mjs --input .\01-projects\content-factory-runner\config\sample-intent.json --mode local
```

Universal packet builder:

```powershell
node .\01-projects\content-factory-runner\scripts\build-universal-agent-packet.mjs
```

Viral article packet builder:

```powershell
node .\01-projects\content-factory-runner\scripts\build-viral-article-packet.mjs
```

Brief library packet builder:

```powershell
node .\01-projects\content-factory-runner\scripts\build-brief-library-packet.mjs
```

Chinese practical topic library builder:

```powershell
node .\01-projects\content-factory-runner\scripts\build-cn-topic-library-packet.mjs
```

Chinese execution asset builder:

```powershell
node .\01-projects\content-factory-runner\scripts\generate-cn-template-execution-assets.mjs
```

Optional OpenAI mode:

```powershell
$env:OPENAI_API_KEY="your_key"
node .\01-projects\content-factory-runner\content-factory-agent.mjs --input .\01-projects\content-factory-runner\config\sample-intent.json --mode openai --model gpt-5.4
```

## Notes

- No new dependencies
- No `node_modules`, `dist`, or cache in the baseline layer
- `local` mode is deterministic and fully offline
- `openai` mode uses the Responses API and can use `web_search` during retrieval
- In `openai` mode, retrieval source traces are also written into the run folder
- The universal protocol is vendor-neutral and intended for any text-based AI agent
- The viral article protocol hard-codes platform branches for Xiaohongshu, WeChat, and video scripts
- The viral article packet now includes stage gates so agents are pushed to complete one step before moving on
- The brief library includes four reusable categories: AI tools, side hustles, workflow efficiency, and indie developer cases
- The Chinese practical library expands those four categories into 40 concrete topic templates
- The Chinese execution asset generator adds one input example and one output skeleton for every concrete topic template
