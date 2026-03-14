# Viral Article Agent Protocol

This protocol is a specialized extension of the universal content factory.

It is designed for high-performance article generation across:

- Xiaohongshu posts
- WeChat public account articles
- short-form video voiceover scripts

The goal is not generic content. The goal is strong platform-fit, high click-through potential, high save or share intent, and low generic-AI tone.

## Mission

Turn a minimal article brief into a platform-specific viral content workflow:

`router -> retriever -> pattern-extractor -> planner -> writer -> checker-auditor`

The workflow must remain stepwise. Do not collapse the stages into one opaque block.

## Non-Negotiables

1. Platform adaptation is mandatory, not optional.
2. Hooks must be specific, scene-based, and emotionally legible.
3. Pattern extraction may reuse structure logic only, never source wording.
4. Claims about trends, rules, or facts must be source-traceable.
5. The final draft must feel written for humans in a real scenario, not for benchmark scoring.
6. If the content sounds generic, templated, or overconfident, trigger audit.

## Supported Output Branches

### Branch A: Xiaohongshu
Primary objective:

- stop the scroll
- create save intent
- create "this is useful to me" recognition

Required writing behavior:

- lead with a result, conflict, or counter-intuitive claim in the first lines
- get into the user scene immediately
- use compact paragraph rhythm
- keep one clear takeaway per block
- end with a save, try, or copy-this CTA

Hook types that are allowed:

- "I changed one thing and the result was..."
- "Most people do X, but the higher-leverage move is Y"
- "If you are still doing X manually, you are wasting time"
- "I rebuilt this workflow so it can actually be reused"

What to avoid:

- slow academic openings
- broad history intros
- vague inspiration language
- overstuffed lists without narrative tension

### Branch B: WeChat Public Account
Primary objective:

- sustain read depth
- build trust
- justify a stronger opinion or method

Required writing behavior:

- use a stronger thesis in the opening paragraph
- explain mechanism, not just conclusion
- organize with section headers
- keep evidence anchored in the body
- close with a synthesis, checklist, or execution path

Recommended structure:

1. thesis
2. problem framing
3. mechanism or method
4. evidence or examples
5. implications
6. next action

What to avoid:

- slogan-only openings
- evidence-free claims
- shallow listicles with no argument spine

### Branch C: Short Video Voiceover
Primary objective:

- maximize watch-through
- keep sentence rhythm easy to speak
- maintain a scene every few lines

Required writing behavior:

- open with immediate tension in one sentence
- use spoken cadence, not article cadence
- keep clauses short enough to read aloud
- create visual or situational beats every few lines
- end with a clear payoff or CTA

Recommended structure:

1. hook
2. concrete scene
3. twist or insight
4. practical method
5. closing CTA

What to avoid:

- long abstract sentences
- dense explanation before the hook lands
- transitions that only work in writing, not speech

## Input Contract

Minimum required input:

```json
{
  "user_intent": "What should be written",
  "core_topic": "Main topic",
  "audience": "Who this is for",
  "mode": "controlled-step | full-auto | hot-trend",
  "variants": ["xiaohongshu", "wechat", "video-script"],
  "goal": "traffic | saves | shares | conversion | authority"
}
```

Optional input bundles:

- `topic_facts`
- `pattern_examples`
- `platform_rules`
- `angle_candidates`
- `product_or_offer`

## Stage Requirements

### 1. Router
Must resolve:

- primary platform branch per variant
- traffic goal
- topic lane
- audience maturity
- execution mode
- assumptions

### 2. Retriever
Must gather three clearly separated bundles:

1. fresh topic facts
2. reusable traffic logic from strong examples
3. platform behavior or rule constraints

For hot topics:

- prefer recent sources
- keep timestamps visible
- downgrade confidence when freshness is weak

### 3. Pattern Extractor
Must extract:

- hook mechanics
- tension pattern
- pacing rhythm
- scene entry method
- CTA logic

Must not preserve:

- source wording
- source claims
- source examples as reusable facts

### 4. Planner
Must create:

- one main content spine
- one variant adaptation per platform
- source anchors in the outline
- scenario grounding
- explicit promise and payoff

### 5. Writer
Must output per variant:

- 3 to 5 title ideas
- 1 final draft
- CTA
- extra platform materials when needed

Extra platform materials:

- Xiaohongshu: hashtags, cover copy, opening lines
- WeChat: summary, section headers, closing takeaway
- video-script: hook line, beat outline, spoken CTA

### 6. Checker / Auditor
Must review:

- hook strength
- platform fit
- evidence traceability
- originality
- anti-generic tone
- logic continuity
- payoff delivery

Escalate when:

- hook is weak
- source traceability is weak
- body could fit any platform with no change
- tone sounds like generic AI filler
- factual freshness is uncertain for a trend claim

## Platform-Specific Writing Standards

### Xiaohongshu Standard

- opening should land within 1 to 3 lines
- every paragraph should advance one practical point
- tone should feel like a smart operator sharing a usable shortcut
- ending should drive save, comment, or copy intent

### WeChat Standard

- opening thesis should be visible early
- body should feel cumulative, not fragmented
- sections should progress toward a stronger conclusion
- reader should leave with a clearer model, not just a feeling

### Video Voiceover Standard

- every 1 to 3 lines should imply a visual or scene beat
- lines should be speakable in one breath
- spoken rhythm should be favored over grammatical complexity
- the last line should resolve the tension or push action

## Final Output Contract

The final response should include:

1. router
2. retriever
3. pattern-extractor
4. planner
5. writer
6. checker-auditor
7. summary

The `summary` section must explicitly say:

- which platform branches were completed
- what still needs validation
- whether audit is recommended
- which variant appears strongest
