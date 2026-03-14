# Viral Article Stage Gates

This file defines when each stage is allowed to finish and when the agent must stop and repair instead of moving on.

## Gate 1: Router Complete

The router stage is complete only when all of the following are explicit:

- core topic
- audience
- traffic goal
- requested variants
- execution mode
- assumptions

Do not move forward if the platform variants are still ambiguous.

## Gate 2: Retriever Complete

The retriever stage is complete only when three bundles exist:

1. fresh topic facts
2. traffic logic examples
3. platform constraints

Do not move forward if:

- factual claims have no visible source trace
- timestamps are missing for time-sensitive claims
- trend claims are stale or weakly grounded

## Gate 3: Pattern Extractor Complete

The pattern extractor stage is complete only when the reusable logic is abstracted into:

- hook mechanic
- tension pattern
- pacing rhythm
- scene entry method
- CTA logic

Do not move forward if the extracted material still contains source wording or source arguments.

## Gate 4: Planner Complete

The planner stage is complete only when:

- a main spine exists
- each variant has its own adaptation
- source anchors are attached
- the promise is explicit
- the payoff is explicit

Do not move forward if the same structure is being copied to every platform with no adaptation.

## Gate 5: Writer Complete

The writer stage is complete only when every requested variant has:

- title candidates
- hook candidates
- final angle
- full draft body
- CTA
- platform-specific support fields

Do not move forward if:

- the hook is weak
- the body reads like one generic template
- the platform support fields are missing

## Gate 6: Checker Complete

The checker stage is complete only when it has judged:

- hook strength
- platform fit
- freshness confidence
- source traceability
- originality
- anti-generic tone
- promise and payoff match

It must also identify:

- strongest variant
- weakest variant
- top issues
- whether audit should be triggered

## Final Rule

If any gate fails, the agent should:

1. mark the current stage as blocked
2. explain what is missing
3. repair the current stage
4. only then continue
