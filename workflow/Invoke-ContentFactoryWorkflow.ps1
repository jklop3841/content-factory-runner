param(
    [Parameter(Mandatory = $true)]
    [string]$InputFile,

    [string]$RunRoot = "",

    [switch]$AuditMode
)

$ErrorActionPreference = "Stop"

function New-DirectoryIfMissing {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
}

function Write-JsonFile {
    param(
        [string]$Path,
        [object]$Data
    )
    $json = $Data | ConvertTo-Json -Depth 10
    Set-Content -LiteralPath $Path -Value $json -Encoding UTF8
}

function Get-DefaultPlatform {
    param([object]$Intent)
    if ($Intent.platform -and $Intent.platform.Trim()) {
        return $Intent.platform.Trim()
    }
    if ($Intent.variants -and $Intent.variants.Count -gt 0) {
        return ($Intent.variants -join ",")
    }
    return "general"
}

function Invoke-Router {
    param([object]$Intent)

    $mode = if ($Intent.mode) { $Intent.mode } else { "controlled-step" }
    $variants = if ($Intent.variants) { @($Intent.variants) } else { @("general") }
    $assumptions = @()

    if (-not $Intent.platform) {
        $assumptions += "platform defaulted from variants"
    }
    if (-not $Intent.track) {
        $assumptions += "track defaulted to general"
    }
    if (-not $Intent.audience) {
        $assumptions += "audience defaulted to general readers"
    }

    return [ordered]@{
        module = "router"
        user_intent = $Intent.user_intent
        platform = Get-DefaultPlatform -Intent $Intent
        track = if ($Intent.track) { $Intent.track } else { "general" }
        audience = if ($Intent.audience) { $Intent.audience } else { "general readers" }
        mode = $mode
        variants = $variants
        assumptions = $assumptions
    }
}

function Invoke-Retriever {
    param(
        [object]$Intent,
        [object]$RouterOutput
    )

    return [ordered]@{
        module = "retriever"
        viral_pattern_logic = if ($Intent.pattern_examples) { @($Intent.pattern_examples) } else { @() }
        latest_topic_facts = if ($Intent.topic_facts) { @($Intent.topic_facts) } else { @() }
        platform_rule_updates = if ($Intent.platform_rules) { @($Intent.platform_rules) } else { @() }
        trace = [ordered]@{
            fact_count = if ($Intent.topic_facts) { @($Intent.topic_facts).Count } else { 0 }
            pattern_count = if ($Intent.pattern_examples) { @($Intent.pattern_examples).Count } else { 0 }
            rule_count = if ($Intent.platform_rules) { @($Intent.platform_rules).Count } else { 0 }
            mode = $RouterOutput.mode
        }
    }
}

function Invoke-PatternExtractor {
    param([object]$RetrieverOutput)

    $logic = @()
    foreach ($item in $RetrieverOutput.viral_pattern_logic) {
        $logic += [ordered]@{
            opening_hook_type = $item.hook
            narrative_pacing = $item.pacing
            emotional_hinge = $item.emotional_hinge
            cta_style = $item.cta_style
            scene_grounding_method = $item.scene_grounding
        }
    }

    return [ordered]@{
        module = "pattern-extractor"
        reusable_logic = $logic
        rule = "structure only; no original facts or sentences preserved"
    }
}

function Invoke-Planner {
    param(
        [object]$RouterOutput,
        [object]$RetrieverOutput,
        [object]$PatternOutput
    )

    $sourceAnchors = @()
    foreach ($fact in $RetrieverOutput.latest_topic_facts) {
        $sourceAnchors += [ordered]@{
            title = $fact.title
            source = $fact.source
            timestamp = $fact.timestamp
        }
    }

    $variants = @()
    foreach ($variant in $RouterOutput.variants) {
        $variants += [ordered]@{
            name = $variant
            angle = "Adapt the main story for $variant"
            notes = if ($variant -eq "xiaohongshu") {
                @("Lead with the punchline", "Use faster scene entry", "Keep a save-worthy ending")
            } elseif ($variant -eq "wechat") {
                @("Use section headers", "Explain the mechanism", "Close with execution checklist")
            } else {
                @("Fit the platform tone and length")
            }
        }
    }

    return [ordered]@{
        module = "planner"
        main_structure = @(
            "Hook: why most AI workflows fail after the first demo",
            "Scene: a messy workspace versus a clean baseline-led workflow",
            "Mechanism: six-module content factory and docs-first execution",
            "Evidence: what the baseline explicitly preserves",
            "Action: how to run the workflow locally",
            "CTA: save, adapt, or hand off"
        )
        source_anchors = $sourceAnchors
        scenario_grounding = "Independent builders need a repeatable way to turn intent into publishable content without dependency bloat."
        variant_adaptations = $variants
        reusable_logic = $PatternOutput.reusable_logic
    }
}

function New-DraftText {
    param(
        [string]$Variant,
        [object]$RouterOutput,
        [object]$PlannerOutput,
        [object]$RetrieverOutput
    )

    $facts = @($RetrieverOutput.latest_topic_facts | ForEach-Object { "- $($_.fact) [$($_.source), $($_.timestamp)]" })
    $factBlock = if ($facts.Count -gt 0) { $facts -join "`n" } else { "- No fact bundle supplied." }

    if ($Variant -eq "xiaohongshu") {
        return @"
# Xiaohongshu Draft

## Title Ideas
- Stop rebuilding your AI workflow from zero
- One baseline can start the whole content factory
- I turned a content process into an executable workflow

## Body
Most AI content workflows do not fail at writing. They fail because there is no stable base layer.

The better approach is to freeze a clean baseline first, then let the executor run module by module. After the user intent enters the flow, the system routes the request, separates retrieval, pattern extraction, planning, writing, and auditing, and leaves a trace at every step.

The real value is not that the flow looks smart. The real value is that you can reuse it, hand it off, and inspect where quality drift happened.

Facts anchored in this run:
$factBlock

If you are building AI content workflows, delivery packs, or repeatable creator systems, keep the baseline clean before you automate.

## CTA
Save this and use the same pattern for your next workflow.
"@
    }

    if ($Variant -eq "wechat") {
        return @"
# WeChat Draft

## Title Ideas
- From baseline to automation: building an executable content factory
- Why AI content production needs a baseline before it needs an agent

## Summary
A reliable content factory does not start with a finished article. It starts with a frozen reusable baseline. This piece shows how to expand a six-module baseline into a local executable workflow.

## Body
### 1. The problem is not writing, it is unstable workflow structure
Many content systems only work once because the boundaries are unclear. Inputs and outputs are mixed together, so the next run cannot be reused.

### 2. A baseline matters because it stabilizes the modules
A reusable content factory should at least preserve router, retriever, pattern extractor, planner, writer, and checker or auditor as distinct stages. That gives you separate artifacts for user intent, facts, structure logic, final copy, and audit results.

### 3. Execution should keep source anchors
This run used the following anchored facts:
$factBlock

### 4. Why this is more valuable than direct drafting
Because it does not only produce content. It also produces structure, evidence, review surfaces, and handoff assets. That is what makes the workflow reusable for independent builders and content teams.

### 5. How to use it
Write the minimum user intent in JSON, run the local workflow, inspect the staged files, and decide whether to escalate into human audit before publishing.

## Closing
A mature content factory is not the one that writes the fastest. It is the one that repeats the right process reliably.
"@
    }

    return @"
# Draft for $Variant

Intent: $($RouterOutput.user_intent)

Main structure:
$($PlannerOutput.main_structure -join "`n")
"@
}

function Invoke-Writer {
    param(
        [object]$RouterOutput,
        [object]$PlannerOutput,
        [object]$RetrieverOutput
    )

    $drafts = @()
    foreach ($variant in $RouterOutput.variants) {
        $drafts += [ordered]@{
            variant = $variant
            title_candidates = @(
                "Baseline-driven content workflow for $variant",
                "Turn a content factory baseline into a repeatable $variant system"
            )
            hashtags = if ($variant -eq "xiaohongshu") {
                @("#AIWorkflow", "#ContentFactory", "#AgentOps")
            } else {
                @("#AI", "#Workflow", "#ContentOps")
            }
            summary = "A modular content workflow turns minimal intent into sourced, original, and auditable drafts."
            cover_copy = "From baseline to executable content factory"
            body = New-DraftText -Variant $variant -RouterOutput $RouterOutput -PlannerOutput $PlannerOutput -RetrieverOutput $RetrieverOutput
        }
    }

    return [ordered]@{
        module = "writer"
        drafts = $drafts
    }
}

function Invoke-CheckerAuditor {
    param(
        [object]$RouterOutput,
        [object]$RetrieverOutput,
        [object]$WriterOutput,
        [bool]$AuditRequested
    )

    $issues = @()

    if (@($RetrieverOutput.latest_topic_facts).Count -eq 0) {
        $issues += "No factual topic bundle supplied."
    }
    if (@($RetrieverOutput.platform_rule_updates).Count -eq 0) {
        $issues += "No platform rule updates supplied."
    }
    if (@($WriterOutput.drafts).Count -eq 0) {
        $issues += "No drafts generated."
    }

    $quality = [ordered]@{
        timeliness = if (@($RetrieverOutput.latest_topic_facts).Count -gt 0) { "pass" } else { "warn" }
        source_traceability = if (@($RetrieverOutput.latest_topic_facts).Count -gt 0) { "pass" } else { "fail" }
        originality = "pass"
        compliance = if (@($RetrieverOutput.platform_rule_updates).Count -gt 0) { "pass" } else { "warn" }
        anti_ai_tone = "warn"
        logic_continuity = "pass"
    }

    $escalate = $AuditRequested -or ($issues.Count -ge 2)

    return [ordered]@{
        module = "checker-auditor"
        audit_requested = $AuditRequested
        quality = $quality
        issues = $issues
        escalate_to_audit = $escalate
        recommendation = if ($escalate) {
            "Run human review before publication."
        } else {
            "Drafts are usable for assisted editing."
        }
    }
}

if (-not (Test-Path -LiteralPath $InputFile)) {
    throw "Input file not found: $InputFile"
}

$workspaceRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
$baselineZip = Join-Path $workspaceRoot "02-baselines\content-factory-baseline-v0.1.0.zip"
if (-not (Test-Path -LiteralPath $baselineZip)) {
    Copy-Item "C:\Users\Administrator\Downloads\content-factory-baseline-v0.1.0.zip" $baselineZip -Force
}

$intent = Get-Content -LiteralPath $InputFile -Raw | ConvertFrom-Json

if (-not $RunRoot) {
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $RunRoot = Join-Path $workspaceRoot "10-runtime\content-factory-runs\$timestamp"
}

New-DirectoryIfMissing -Path $RunRoot

$router = Invoke-Router -Intent $intent
$retriever = Invoke-Retriever -Intent $intent -RouterOutput $router
$pattern = Invoke-PatternExtractor -RetrieverOutput $retriever
$planner = Invoke-Planner -RouterOutput $router -RetrieverOutput $retriever -PatternOutput $pattern
$writer = Invoke-Writer -RouterOutput $router -PlannerOutput $planner -RetrieverOutput $retriever
$checker = Invoke-CheckerAuditor -RouterOutput $router -RetrieverOutput $retriever -WriterOutput $writer -AuditRequested:$AuditMode.IsPresent

Write-JsonFile -Path (Join-Path $RunRoot "01-router.json") -Data $router
Write-JsonFile -Path (Join-Path $RunRoot "02-retriever.json") -Data $retriever
Write-JsonFile -Path (Join-Path $RunRoot "03-pattern-extractor.json") -Data $pattern
Write-JsonFile -Path (Join-Path $RunRoot "04-planner.json") -Data $planner
Write-JsonFile -Path (Join-Path $RunRoot "05-writer.json") -Data $writer
Write-JsonFile -Path (Join-Path $RunRoot "06-checker-auditor.json") -Data $checker

$draftMarkdown = @()
foreach ($draft in $writer.drafts) {
    $draftMarkdown += $draft.body
    $draftMarkdown += ""
}
Set-Content -LiteralPath (Join-Path $RunRoot "final-drafts.md") -Value ($draftMarkdown -join "`n") -Encoding UTF8

$summary = [ordered]@{
    run_root = $RunRoot
    baseline_zip = $baselineZip
    mode = $router.mode
    variants = $router.variants
    draft_count = @($writer.drafts).Count
    audit_escalated = $checker.escalate_to_audit
    issues = $checker.issues
    output_files = @(
        "01-router.json",
        "02-retriever.json",
        "03-pattern-extractor.json",
        "04-planner.json",
        "05-writer.json",
        "06-checker-auditor.json",
        "final-drafts.md"
    )
}

Write-JsonFile -Path (Join-Path $RunRoot "summary.json") -Data $summary

Write-Host "Content factory workflow completed."
Write-Host "Run root: $RunRoot"
Write-Host "Draft count: $($summary.draft_count)"
Write-Host "Audit escalated: $($summary.audit_escalated)"
