# GTV 6 Design Review (consistency check, 2 Dec 2026)

Compares GDD.md, TDD.md and WORLD_LAYOUT.md with the original requirements in the master development prompt and the two research documents.

## 1. Phase 1 deliverables (master prompt, Part E)
| Deliverable | Status |
|---|---|
| Game Design Document | Drafted (GDD.md) |
| Technical Design Document | Drafted (TDD.md) |
| World and district map proposal | Partial: district table only, no top-down map |
| Road and landmark connectivity graph | Partial: district level only, no road level |
| Story and chapter outline | Drafted, characters not yet written |
| Mission and activity catalogue | Partial: category list, no per-activity definitions |
| Character and NPC roles | Missing |
| Vehicle class and handling specification | Partial: classes only, no parameters |
| UI wireframe inventory | Partial: screen list, no wireframes |
| Asset pipeline and asset register template | Partial: register header only, pipeline not written |
| Performance budget proposal | Partial: metrics listed, numbers need a named baseline device |
| Test strategy | Drafted (TDD.md, CONTROLS_DESIGN.md) |
| Research adoption matrix with licence and maintenance evidence | Partial: decisions listed, licence and maintenance not yet verified |

## 2. Conflicts with the original documents and how they are resolved
1. **Protected controls.** The original documents treat the old movement, camera, joystick and jump as protected and to be preserved. The owner decided on 2 Dec 2026 to build controls fresh. The owner decision overrides the original text. TDD.md now says no code is ported. The regression matrix from the master prompt is kept and applied to the new controls.
2. **NippleJS.** The research documents list it as keep. CONTROLS_DESIGN.md proposes a small custom joystick instead. The owner can overrule.
3. **Workflow.** The original documents describe branch, pull request and owner merge. The owner-confirmed workflow is direct commits to main with self-merge permission. TDD.md now records this. Backup branch protection and honest status reporting are unchanged.
4. **Repository description.** The GitHub repository description still says Fresh Unity HDRP. The project is Vite, React and TypeScript. Proposed fix: update the description. Not changed yet.
5. **Old milestone text.** MILESTONES.md described Milestone 3 as porting controls. It is corrected.

## 3. Gaps that do not block Milestone 3
WORLD_LAYOUT.md lacks coastline and water bodies, elevation zones, bridges, key intersections, parking areas, pedestrian crossings, transport nodes, home base and mission locations, chunk grid boundaries and a map legend. These are needed before the greybox milestone, not before controls. TEST_REPORT.md is listed in the original documentation rules and will be created with the first test results.

## 4. Unknowns
- The Android baseline device (model, RAM, browser) is not defined, so no performance targets can be committed.
- Package versions for React 19 with R3F and Rapier are not yet verified. This will be checked through CI at install time.

## 5. Defaults chosen (owner can change)
Landscape first on Android. Custom joystick. Sprint is a hold button. Free third-person camera with the character facing the movement direction. Keyboard movement is run speed, Shift is sprint.
