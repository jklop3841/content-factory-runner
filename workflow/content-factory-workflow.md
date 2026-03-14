# Content Factory Workflow

This project has two execution surfaces:

1. executable local runner
2. universal text protocol for any AI

The workflow itself is:

1. Read user intent JSON
2. Normalize intent in `router`
3. Group local source bundles in `retriever`
4. Distill reusable structure in `pattern-extractor`
5. Build variant plans in `planner`
6. Generate drafts in `writer`
7. Evaluate risk in `checker-auditor`
8. Write staged files to `10-runtime/content-factory-runs/`

Entry point:

```powershell
powershell -ExecutionPolicy Bypass -File .\workflow\Invoke-ContentFactoryWorkflow.ps1 -InputFile .\config\sample-intent.json
```

Universal AI packet:

```powershell
node .\scripts\build-universal-agent-packet.mjs
```
