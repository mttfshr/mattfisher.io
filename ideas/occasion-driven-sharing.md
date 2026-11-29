# Occasion-driven sharing (not a Log section)

**Status:** idea — captured from discussion, not decided, not a spec/ADR
**Date:** 2026-09-25
**Related:** ARCHITECTURE-SPLIT-PROPOSAL.md (workspace/public split, esp.
"Job of the workspace" and Open Questions), existing `docs/log/` section
(candidate for removal — see below), `f_/ideas/walkthrough_and_capture.md`

## Starting point

Prompted by looking at old spec files and asking whether the Log section
(microblog-style posts, aspirationally syndicated to Bluesky) has any real
value. It doesn't seem to yet.

## The actual friction, once named

The original idea was to make the site syndicatable to Bluesky, framed as
reducing posting friction. But the friction isn't mechanical — it's
"reluctance to identify things worth sharing at all." That's identity work
("is this me, do I want to be seen having said this"), not productivity work.
A frictionless pipe to Bluesky doesn't touch that; it just gets you to the
same wall faster.

This is the same failure shape already diagnosed for the media library
(Eagle overwhelm): conflating *finding* with *assessing*, and trying to
assess in the abstract, with no purpose to assess against. "Is this worth
sharing," asked with no occasion, no addressee, in mind, is close to
unanswerable. Assessment only works inside a purpose.

## Reframe

Drop the Log section as a category, rather than deferring it. Don't build a
home for content that doesn't have an occasion yet.

Sharing stops being a standing site feature (a feed you keep fed) and
becomes something that can happen to a project that already had a reason to
exist. The f_ walkthrough is the existing example: it's occasional,
purpose-triggered packaging, not a feed. It got walkthrough-shaped
organization because the occasion ("present f_ methodically so people can
understand it") demanded that shape. Some future occasion will demand a
different shape. A generic Log section presupposes frequent, similarly-shaped
occasions, which doesn't match an actual sharing cadence of "rarely."

## Occasion vs. collection — these are not the same layer

Initial instinct was to map "occasion" onto the existing `CollectionManager`
mechanism (a purpose-scoped grouping). That's wrong, or at least too fast:

- **Occasion** is upstream: a stated purpose (maybe with an audience, maybe a
  status — forming / active / done). It's what *generates* organizational
  requirements — sequencing, grouping by module vs. concept, what needs a
  preamble vs. what's reference material.
- **Organization** (collections, nested collections, ordering, sequencing) is
  downstream: one candidate mechanism for satisfying whatever shape the
  occasion turns out to need. A flat tag-query collection is one shape;
  others (ordered sequence, nested groups, something needing an intro) may
  not be captured by the existing collection mechanism at all.

So the workspace's job isn't "clarify occasion and inclusion" as one flat
thing — it's two distinct jobs stacked:

1. **Noticing/naming an occasion** — this is becoming a thing, here's why.
2. **Letting the right organizational shape emerge underneath it** — which
   might reuse collections, might not, depending on what that occasion
   specifically needs.

## Open, not resolved here

- Whether "occasion" needs to be a first-class thing in the workspace (its
  own record with purpose/audience/status) or stays informal/implicit.
- Whether publication should be a simple flag on a project/occasion, or
  needs to be a more deliberate act, given the identity-work friction above —
  a checkbox might be too cheap for what's actually a hard decision.
- What happens to the existing `docs/log/` content/section if the category
  is actually dropped (migrate, archive, leave as-is until superseded).
- No decision yet on whether this changes anything about
  `ARCHITECTURE-SPLIT-PROPOSAL.md`'s open questions (e.g. the spatial-canvas
  public/private question) — noted as a possible connection, not followed
  through.
