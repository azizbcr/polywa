# Design skills (vendored)

Third-party Claude Code skills copied into the repo so every Claude Code session
(local and cloud threads) loads them. Each folder keeps its upstream LICENSE terms.
Brief for all of them: `/DESIGN.md` (refine the current orange industrial look; do not
replace it unless asked).

| Folder | Upstream (commit) | License |
| --- | --- | --- |
| impeccable | github.com/pbakaus/impeccable (ce049d2) | Apache-2.0 |
| hallmark | github.com/nutlope/hallmark (04977e1) | MIT |
| web-design-guidelines | github.com/vercel-labs/agent-skills (18e8440) | MIT (per upstream README) |
| unslop | github.com/heydamir/unslop (896748a), by Damir Sokolovsky | CC BY 4.0 |
| ui-ux-pro-max | github.com/nextlevelbuilder/ui-ux-pro-max-skill (527fd5e), tests removed | MIT |
| hairline-create, hairline-adopt | github.com/lucasmarkes/hairline (034f4bf) | MIT |
| taste-skill | github.com/Leonxlnx/taste-skill (952435f); bundled photo library (`assets/photos/img`) and `_demo` images left out to keep the repo light, so use its live photo search or Polywa's own photo registry | MIT |
| animate, animation-*, ask-emil, break-ui, choreograph, emil-design-eng, find-animation-opportunities, fix-layout-shift, gestures, improve-animations, interrupt-ui, remove-animations, review-animations | github.com/emilkowalski/skills (8660ace); iOS/Expo-only skills left out | MIT |

Not vendored:
- frontend-design (anthropics/claude-plugins-official): install as a plugin.
- Astryx (github.com/meta/astryx): a React component library, not just a skill; adopting it would be a redesign decision.
- awesome-design-md: used as the format for `/DESIGN.md` instead of copying another brand's file.

Notes: impeccable's `scripts/impeccable` downloads its engine binary from the project's
GitHub releases on first use and verifies it against `engine-checksums.txt`.
Hallmark's `imagegen.mjs` only works with a `TOGETHER_API_KEY`; its hook installer runs only when asked.
To update a skill, re-copy the folder from upstream and update the commit above.
