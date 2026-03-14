#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname);
const workspaceRoot = path.resolve(projectRoot, "..", "..");

function parseArgs(argv) {
  const args = {
    input: path.join(projectRoot, "config", "sample-intent.json"),
    baseline: path.join(workspaceRoot, "02-baselines", "content-factory-baseline-v0.1.0.zip"),
    mode: "local",
    model: "gpt-5.4",
    audit: false,
    runRoot: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input") args.input = argv[++i];
    else if (arg === "--baseline") args.baseline = argv[++i];
    else if (arg === "--mode") args.mode = argv[++i];
    else if (arg === "--model") args.model = argv[++i];
    else if (arg === "--run-root") args.runRoot = argv[++i];
    else if (arg === "--audit") args.audit = true;
  }

  return args;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

async function pathExists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

function timestampId() {
  const now = new Date();
  const pad = (value) => `${value}`.padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function runCommand(command, commandArgs, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"],
      shell: false,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(`Command failed (${command} ${commandArgs.join(" ")}): ${stderr || stdout}`));
      }
    });
  });
}

async function expandBaselineZip(zipPath) {
  const tempRoot = path.join(os.tmpdir(), `content-factory-baseline-${timestampId()}`);
  await ensureDir(tempRoot);

  const powershell = "powershell.exe";
  const command = [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-Command",
    `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${tempRoot.replace(/'/g, "''")}' -Force`,
  ];
  await runCommand(powershell, command);
  return tempRoot;
}

async function discoverBaselineFiles(extractedRoot) {
  const files = {};
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else {
        const rel = path.relative(extractedRoot, full).replace(/\\/g, "/");
        files[rel] = await fs.readFile(full, "utf8");
      }
    }
  }
  await walk(extractedRoot);
  return files;
}

function normalizeIntent(intent) {
  const variants = Array.isArray(intent.variants) && intent.variants.length > 0 ? intent.variants : ["general"];
  return {
    module: "router",
    user_intent: intent.user_intent,
    platform: intent.platform?.trim() || variants.join(","),
    track: intent.track || "general",
    audience: intent.audience || "general readers",
    mode: intent.mode || "controlled-step",
    variants,
    assumptions: [
      ...(!intent.platform ? ["platform derived from variants"] : []),
      ...(!intent.track ? ["track defaulted to general"] : []),
      ...(!intent.audience ? ["audience defaulted to general readers"] : []),
    ],
  };
}

function localRetriever(intent, router) {
  return {
    module: "retriever",
    viral_pattern_logic: intent.pattern_examples || [],
    latest_topic_facts: intent.topic_facts || [],
    platform_rule_updates: intent.platform_rules || [],
    trace: {
      fact_count: (intent.topic_facts || []).length,
      pattern_count: (intent.pattern_examples || []).length,
      rule_count: (intent.platform_rules || []).length,
      mode: router.mode,
      retrieval_mode: "local",
    },
  };
}

function extractPatternLogic(retrieverOutput) {
  return {
    module: "pattern-extractor",
    reusable_logic: (retrieverOutput.viral_pattern_logic || []).map((item) => ({
      opening_hook_type: item.hook || "",
      narrative_pacing: item.pacing || "",
      emotional_hinge: item.emotional_hinge || "",
      cta_style: item.cta_style || "",
      scene_grounding_method: item.scene_grounding || "",
    })),
    rule: "structure only; no original facts or sentences preserved",
  };
}

function buildPlan(router, retriever, pattern) {
  return {
    module: "planner",
    main_structure: [
      "Hook: show why direct drafting fails without a stable baseline",
      "Scene: compare messy ad-hoc content production with a modular workflow",
      "Mechanism: explain the six-module content factory",
      "Evidence: anchor claims to source bundles and timestamps",
      "Execution: show how the local runner is used",
      "CTA: save, reuse, or hand off the system",
    ],
    source_anchors: (retriever.latest_topic_facts || []).map((fact) => ({
      title: fact.title,
      source: fact.source,
      timestamp: fact.timestamp,
      owner: fact.owner,
    })),
    scenario_grounding: "Independent builders and lean content teams need reproducible workflows instead of one-off prompting.",
    variant_adaptations: router.variants.map((variant) => ({
      name: variant,
      angle: `Adapt the main structure for ${variant}`,
      notes:
        variant === "xiaohongshu"
          ? ["Lead with the outcome", "Use fast scene grounding", "Keep the close save-worthy"]
          : variant === "wechat"
            ? ["Use section headers", "Explain process and evidence", "Close with an execution checklist"]
            : ["Match platform tone and depth"],
    })),
    reusable_logic: pattern.reusable_logic,
  };
}

function buildLocalDraft(variant, router, planner, retriever) {
  const factBlock = (retriever.latest_topic_facts || [])
    .map((fact) => `- ${fact.fact} [${fact.source}, ${fact.timestamp}]`)
    .join("\n") || "- No fact bundle supplied.";

  if (variant === "xiaohongshu") {
    return `# Xiaohongshu Draft

## Title Ideas
- Stop rebuilding your AI workflow from zero
- One baseline can start the whole content factory
- I turned a content process into an executable workflow

## Body
Most AI content workflows do not fail at writing. They fail because there is no stable base layer.

The better approach is to freeze a clean baseline first, then let the executor run module by module. After the user intent enters the flow, the system routes the request, separates retrieval, pattern extraction, planning, writing, and auditing, and leaves a trace at every step.

The real value is not that the flow looks smart. The real value is that you can reuse it, hand it off, and inspect where quality drift happened.

Facts anchored in this run:
${factBlock}

If you are building AI content workflows, delivery packs, or repeatable creator systems, keep the baseline clean before you automate.

## CTA
Save this and use the same pattern for your next workflow.
`;
  }

  if (variant === "wechat") {
    return `# WeChat Draft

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
${factBlock}

### 4. Why this is more valuable than direct drafting
Because it does not only produce content. It also produces structure, evidence, review surfaces, and handoff assets. That is what makes the workflow reusable for independent builders and content teams.

### 5. How to use it
Write the minimum user intent in JSON, run the local workflow, inspect the staged files, and decide whether to escalate into human audit before publishing.

## Closing
A mature content factory is not the one that writes the fastest. It is the one that repeats the right process reliably.
`;
  }

  return `# Draft for ${variant}

Intent: ${router.user_intent}

Main structure:
${planner.main_structure.join("\n")}
`;
}

function localWriter(router, planner, retriever) {
  return {
    module: "writer",
    generation_mode: "local",
    drafts: router.variants.map((variant) => ({
      variant,
      title_candidates: [
        `Baseline-driven content workflow for ${variant}`,
        `Turn a content factory baseline into a repeatable ${variant} system`,
      ],
      hashtags: variant === "xiaohongshu" ? ["#AIWorkflow", "#ContentFactory", "#AgentOps"] : ["#AI", "#Workflow", "#ContentOps"],
      summary: "A modular content workflow turns minimal intent into sourced, original, and auditable drafts.",
      cover_copy: "From baseline to executable content factory",
      body: buildLocalDraft(variant, router, planner, retriever),
    })),
  };
}

function auditDrafts(retriever, writer, auditRequested) {
  const issues = [];
  if ((retriever.latest_topic_facts || []).length === 0) issues.push("No factual topic bundle supplied.");
  if ((retriever.platform_rule_updates || []).length === 0) issues.push("No platform rule updates supplied.");
  if ((writer.drafts || []).length === 0) issues.push("No drafts generated.");

  return {
    module: "checker-auditor",
    audit_requested: auditRequested,
    quality: {
      timeliness: (retriever.latest_topic_facts || []).length > 0 ? "pass" : "warn",
      source_traceability: (retriever.latest_topic_facts || []).length > 0 ? "pass" : "fail",
      originality: "pass",
      compliance: (retriever.platform_rule_updates || []).length > 0 ? "pass" : "warn",
      anti_ai_tone: "warn",
      logic_continuity: "pass",
    },
    issues,
    escalate_to_audit: auditRequested || issues.length >= 2,
    recommendation: auditRequested || issues.length >= 2 ? "Run human review before publication." : "Drafts are usable for assisted editing.",
  };
}

async function callOpenAIResponses({ model, instructions, input, tools, textFormat, include }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set. OpenAI mode cannot run.");
  }

  const body = {
    model,
    input,
  };
  if (instructions) body.instructions = instructions;
  if (tools?.length) body.tools = tools;
  if (textFormat) body.text = { format: textFormat };
  if (include?.length) body.include = include;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI Responses API error ${response.status}: ${text}`);
  }

  return response.json();
}

async function openAiRetriever(intent, router, prompts) {
  const promptText = [
    prompts["prompts/02-retriever.md"] || "",
    "",
    "Return JSON with keys: viral_pattern_logic, latest_topic_facts, platform_rule_updates.",
    "Each latest_topic_facts item must include title, source, owner, timestamp, fact.",
    "Each platform_rule_updates item must include platform, timestamp, owner, rule.",
    "Each viral_pattern_logic item must include hook, pacing, emotional_hinge, cta_style, scene_grounding.",
    "Prefer recent and official sources when applicable.",
  ].join("\n");

  const res = await callOpenAIResponses({
    model: "gpt-5.4",
    instructions: promptText,
    input: `User intent: ${intent.user_intent}\nPlatform: ${router.platform}\nTrack: ${router.track}\nAudience: ${router.audience}\nVariants: ${router.variants.join(", ")}`,
    tools: [{ type: "web_search" }],
    include: ["web_search_call.action.sources"],
    textFormat: {
      type: "json_schema",
      name: "retrieval_bundle",
      strict: true,
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          viral_pattern_logic: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                hook: { type: "string" },
                pacing: { type: "string" },
                emotional_hinge: { type: "string" },
                cta_style: { type: "string" },
                scene_grounding: { type: "string" },
              },
              required: ["hook", "pacing", "emotional_hinge", "cta_style", "scene_grounding"],
            },
          },
          latest_topic_facts: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                title: { type: "string" },
                source: { type: "string" },
                owner: { type: "string" },
                timestamp: { type: "string" },
                fact: { type: "string" },
              },
              required: ["title", "source", "owner", "timestamp", "fact"],
            },
          },
          platform_rule_updates: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                platform: { type: "string" },
                timestamp: { type: "string" },
                owner: { type: "string" },
                rule: { type: "string" },
              },
              required: ["platform", "timestamp", "owner", "rule"],
            },
          },
        },
        required: ["viral_pattern_logic", "latest_topic_facts", "platform_rule_updates"],
      },
    },
  });

  const outputText = res.output_text || "";
  const parsed = JSON.parse(outputText);
  return {
    module: "retriever",
    ...parsed,
    search_sources: res.output ?? [],
    trace: {
      fact_count: parsed.latest_topic_facts.length,
      pattern_count: parsed.viral_pattern_logic.length,
      rule_count: parsed.platform_rule_updates.length,
      mode: router.mode,
      retrieval_mode: "openai-web-search",
      model: "gpt-5.4",
    },
  };
}

async function openAiWriter(router, planner, retriever, prompts, model) {
  const drafts = [];

  for (const variant of router.variants) {
    const response = await callOpenAIResponses({
      model,
      instructions: [
        prompts["prompts/05-writer.md"] || "",
        "",
        "Write sourced original content. Do not copy source wording.",
        "Return JSON with keys: title_candidates, hashtags, summary, cover_copy, body.",
      ].join("\n"),
      input: JSON.stringify({
        variant,
        user_intent: router.user_intent,
        audience: router.audience,
        plan: planner,
        facts: retriever.latest_topic_facts,
        platform_rules: retriever.platform_rule_updates,
      }),
      textFormat: {
        type: "json_schema",
        name: "draft_bundle",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            title_candidates: { type: "array", items: { type: "string" } },
            hashtags: { type: "array", items: { type: "string" } },
            summary: { type: "string" },
            cover_copy: { type: "string" },
            body: { type: "string" },
          },
          required: ["title_candidates", "hashtags", "summary", "cover_copy", "body"],
        },
      },
    });

    drafts.push({
      variant,
      ...JSON.parse(response.output_text || "{}"),
    });
  }

  return {
    module: "writer",
    generation_mode: `openai-${model}`,
    drafts,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const intent = await readJson(path.resolve(args.input));
  const runRoot = args.runRoot || path.join(workspaceRoot, "10-runtime", "content-factory-runs", timestampId());
  await ensureDir(runRoot);

  if (!(await pathExists(args.baseline))) {
    throw new Error(`Baseline zip not found: ${args.baseline}`);
  }

  const extractedRoot = await expandBaselineZip(path.resolve(args.baseline));
  const baselineFiles = await discoverBaselineFiles(extractedRoot);
  await writeJson(path.join(runRoot, "00-baseline-files.json"), {
    baseline_zip: path.resolve(args.baseline),
    extracted_root: extractedRoot,
    files: Object.keys(baselineFiles).sort(),
  });

  const router = normalizeIntent(intent);
  const retriever = args.mode === "openai"
    ? await openAiRetriever(intent, router, baselineFiles)
    : localRetriever(intent, router);
  const pattern = extractPatternLogic(retriever);
  const planner = buildPlan(router, retriever, pattern);
  const writer = args.mode === "openai"
    ? await openAiWriter(router, planner, retriever, baselineFiles, args.model)
    : localWriter(router, planner, retriever);
  const checker = auditDrafts(retriever, writer, args.audit);

  await writeJson(path.join(runRoot, "01-router.json"), router);
  await writeJson(path.join(runRoot, "02-retriever.json"), retriever);
  await writeJson(path.join(runRoot, "03-pattern-extractor.json"), pattern);
  await writeJson(path.join(runRoot, "04-planner.json"), planner);
  await writeJson(path.join(runRoot, "05-writer.json"), writer);
  await writeJson(path.join(runRoot, "06-checker-auditor.json"), checker);

  const markdown = writer.drafts.map((draft) => draft.body).join("\n\n");
  await fs.writeFile(path.join(runRoot, "final-drafts.md"), `${markdown}\n`, "utf8");

  const summary = {
    run_root: runRoot,
    baseline_zip: path.resolve(args.baseline),
    execution_mode: args.mode,
    model: args.mode === "openai" ? args.model : null,
    variants: router.variants,
    draft_count: writer.drafts.length,
    audit_escalated: checker.escalate_to_audit,
    issues: checker.issues,
    output_files: [
      "00-baseline-files.json",
      "01-router.json",
      "02-retriever.json",
      "03-pattern-extractor.json",
      "04-planner.json",
      "05-writer.json",
      "06-checker-auditor.json",
      "final-drafts.md",
    ],
  };
  await writeJson(path.join(runRoot, "summary.json"), summary);
  if (args.mode === "openai") {
    await writeJson(path.join(runRoot, "openai-retriever-sources.json"), {
      sources: retriever.search_sources || [],
    });
  }

  console.log("Content factory agent completed.");
  console.log(`Run root: ${runRoot}`);
  console.log(`Execution mode: ${args.mode}`);
  console.log(`Draft count: ${writer.drafts.length}`);
  console.log(`Audit escalated: ${checker.escalate_to_audit}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
