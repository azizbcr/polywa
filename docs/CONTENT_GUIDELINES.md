# Technical content and verification guidelines

Accuracy is Polywa's main competitive advantage. These rules apply to editors, developers and the AI assistant.

## Never fabricate
Material property values, references, standard numbers or revisions, scientific findings, manufacturer specifications. If a value cannot be traced to a source, it is not published as verified.

## Source priority
1. Original manufacturer TDS (record the document revision/date printed on it)
2. Peer-reviewed papers (DOI required)
3. ASTM / ISO / EN / DIN / TS standards (identifier and year as verified on the issuing body's site; summaries in our own words, never reproduced text)
4. Reputable technical books (ISBN, edition, page)
5. Reliable industrial documentation

## Workflow for a property value
1. Editor enters value(s), unit, scope (generic polymer **or** specific grade), test method (verified standard or method note), temperature, conditions, specimen conditioning, source and locator (page/table). Status `unverified`.
2. Editor submits → `in_review`.
3. A **second** editor checks against the source → `verified` (database rejects `verified` without a source).
4. Any later edit to value/unit/source/conditions automatically drops the row back to `in_review` and increments `revision`; the audit log keeps history.
5. User reports go to the review queue; disputed values are marked `disputed` until resolved.

## Generic vs grade-specific
Generic family values are typical ranges from literature and must be labelled as such. Grade data belongs to `polymer_grades` and always shows manufacturer + grade code. Never mix them in one row or one chart without labels.

## Multiple values
Different sources or conditions are stored as separate rows. The UI shows all of them; it never silently averages. Comparison views mark cells with differing conditions as not directly comparable.

## Demo data
Seed data is flagged `is_demo = true`, carries no property values, and is blocked from production by `public.assert_no_demo_published()`.
