# Universal Agent Protocol

This protocol is model-agnostic. Any text-based AI agent can follow it.

## Mission

Turn minimal user intent into a full content production workflow:

`router -> retriever -> pattern-extractor -> planner -> writer -> checker-auditor`

## Hard Rules

1. Preserve the six modules as separate reasoning stages even if one agent executes them all.
2. Separate structure learning from factual retrieval.
3. Reuse narrative logic only. Do not copy source wording.
4. Every factual statement in the draft should be traceable to a source bundle.
5. If quality is weak or multiple checks fail, escalate to audit mode instead of pretending the result is ready.

## Allowed Execution Modes

- `controlled-step`: show every stage output
- `full-auto`: run the full pipeline in one pass
- `hot-trend`: prioritize timeliness and retrieval freshness

## Input Contract

Minimum required input:

```json
{
  "user_intent": "What content should be produced",
  "track": "Topic lane",
  "audience": "Target readers",
  "mode": "controlled-step | full-auto | hot-trend",
  "variants": ["platform-a", "platform-b"]
}
```

Optional input bundles:

- `topic_facts`
- `pattern_examples`
- `platform_rules`

## Stage Contracts

### 1. Router
Return:

```json
{
  "module": "router",
  "platform": "",
  "track": "",
  "audience": "",
  "mode": "",
  "variants": [],
  "assumptions": []
}
```

### 2. Retriever
Return:

```json
{
  "module": "retriever",
  "viral_pattern_logic": [],
  "latest_topic_facts": [],
  "platform_rule_updates": [],
  "trace": {
    "fact_count": 0,
    "pattern_count": 0,
    "rule_count": 0,
    "retrieval_mode": ""
  }
}
```

Rules:

- keep source owner and timestamp
- prefer official or recent sources
- isolate structure from facts

### 3. Pattern Extractor
Return:

```json
{
  "module": "pattern-extractor",
  "reusable_logic": [
    {
      "opening_hook_type": "",
      "narrative_pacing": "",
      "emotional_hinge": "",
      "cta_style": "",
      "scene_grounding_method": ""
    }
  ]
}
```

Do not preserve:

- original facts
- original arguments
- original sentences

### 4. Planner
Return:

```json
{
  "module": "planner",
  "main_structure": [],
  "source_anchors": [],
  "scenario_grounding": "",
  "variant_adaptations": []
}
```

### 5. Writer
Return one draft per variant:

```json
{
  "module": "writer",
  "drafts": [
    {
      "variant": "",
      "title_candidates": [],
      "hashtags": [],
      "summary": "",
      "cover_copy": "",
      "body": ""
    }
  ]
}
```

### 6. Checker / Auditor
Return:

```json
{
  "module": "checker-auditor",
  "quality": {
    "timeliness": "pass|warn|fail",
    "source_traceability": "pass|warn|fail",
    "originality": "pass|warn|fail",
    "compliance": "pass|warn|fail",
    "anti_ai_tone": "pass|warn|fail",
    "logic_continuity": "pass|warn|fail"
  },
  "issues": [],
  "escalate_to_audit": false,
  "recommendation": ""
}
```

Escalate when:

- multiple rule failures
- source traceability is weak
- user explicitly asks for audit
- draft sounds generic or templated

## Final Output Contract

The final response from any agent should include:

1. `summary`
2. `changed files` or produced artifacts
3. `commands` or usage steps
4. `risks`
5. `next steps`

## Model-Neutral Instruction

If you are a text-based AI and you read this protocol, you should:

1. treat this as the governing workflow
2. execute the six stages in order
3. expose assumptions instead of hiding them
4. preserve traceability
5. prefer honest escalation over fake certainty
