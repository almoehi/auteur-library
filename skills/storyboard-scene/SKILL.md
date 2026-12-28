---
name: storyboard-scene
description: >
  Use when your task is a storyboard design — keyed `storyboard_scene_<n>` (e.g.
  "storyboard_scene_3") — or the task prompt says "storyboard scene 3", "draft the keyframes
  for scene 2", "write the shot list for a scene", or the person asks in the storyboard chat for
  a change ("add a close-up", "swap shots 2 and 3", "another angle for shot 4"). Produces
  `shotlist.md` (one section per shot, written shot by shot with `write_shot`), plans each shot with `plan_shot` and hands the
  plans over with `draft_storyboard`; the server then renders, checks and repairs the keyframe takes. Do NOT invoke for rendering
  keyframes or video clips yourself, character / outfit / location designs (that is
  design-asset), writing `design.json`, or publishing or finishing a design.
agentType: worker
---

# Storyboard Scene — plan, hand over

> This version writes the `Grammar: takes` shot grammar only and needs a workspace with `spec.storyboard.grammar: takes` (the task Attributes then list `Shot grammar: takes`). It is not meant for storyboards of the older grammar.

Analyze once, write `shotlist.md` shot by shot with `write_shot`, plan each shot with `plan_shot`, hand the plans over with
`draft_storyboard()`, complete. The server
renders several candidates per shot, checks them, repairs what it can and records the best takes;
you render nothing. Prompt and reference conventions for the entity lines: `workflow-calling-conventions`
("References by extent", `load_skill` it). Nudity `allowed`: `load_skill explicit-acts` too (names of `Sex act` / `Sex position`).

## Hard rules

- Work in small steps. Never plan the whole scene's shot list in your head before acting. After
  reading the inputs, outline the scene as short beat lines (one line per beat, at most a few
  sentences of thinking), then decide ONLY the next 1-3 shots, call their tools, and decide the
  following shots after those results. Keep each deliberation short: the server checks the shot
  rules on every `write_shot`, so send the shot and fix what it refuses instead of pre-verifying
  every rule yourself. A long silent deliberation before the first tool call exhausts the output
  budget and the run fails.
- Never write, rename or delete `design.json`, a take file or a published name (`full_body_shot.*`,
  `sheet.*`, `view_*`, `frame_*`). The server owns the takes; the person picks, discards and
  finishes in the studio.
- Never call a `wf_*` tool for a shot take (`take_<shotId>-…`) — it is refused. The only way to get
  shot takes is `draft_storyboard`.
- Write only `shotlist.md` into `/workspace/<artifact id>/`. `<shotId>` = `s<scene>-<nn>` (`s3-01`).
- Write `shotlist.md` in this order, nothing else: (1) a short beat → shot-id map only (in your reasoning, never in the file; one line
  per shot: id, beat, place, who is in frame) — never validate every shot in your reasoning first;
  (2) `sandbox_write_file` the HEADER only — the title line, `Format:`, `Grammar: takes` exactly when the task Attributes list `Shot grammar: takes`, and `Timing: beats` (see "Grammar"), no shots —
  ONLY while `shotlist.md` has no shots yet (a retry or a later message never rewrites the file:
  `read_artifact` it and continue with the first missing shot; a whole-file write that drops accepted
  shots is refused);
  (3) `write_shot` ONCE PER SHOT, in order, about 3 shots per MESSAGE of tool calls — `text` is that shot's
  complete section, starting with its `## <shotId> — <title>` heading — and `plan_shot` for the same shot
  right after its `write_shot` was accepted (one plan per call, see section 3; NOT for a `Transition: continue`
  shot - it extends the running take, has no keyframe and needs no plan, see "Continue shots"); (4) `draft_storyboard()`
  with NO arguments.
  `write_shot` checks only that shot (unlinked keys, R1–R20, with `Timing: beats` also R21–R23, unreadable lines; a `continue` shot is checked on its lines AFTER inheriting the running take's). A refused shot is
  not saved and the refusal lists only its problems: fix THAT shot and send it again with
  `write_shot`, CHANGED as the refusal names (a refused call is never resent unchanged) — never touch other shots, never rewrite the file, never declare the task failed
  over a refusal. Sending a shot id again replaces its section; the file always keeps the shots in
  shot-number order, whatever order they are accepted in, so never reorder it yourself. Let
  `write_shot` do the validating: it checks the shot and refuses with the exact fix, so fix a
  refusal from its message instead of pre-checking every rule in your reasoning (long replies
  time out). Send at most 3 shots per message, and EVERY shot whose predecessor is already saved (or sent earlier in the same message) goes in that one message - never one `write_shot` per message; a `continue` sent in the same message as its previous shot is refused when that shot is refused ("previous shot ... is not saved"): fix the previous shot, then send both again. There is NO next turn: a message without tool
  calls ends the run and the draft fails, so never announce "I will continue with the remaining
  shots" — keep sending `write_shot` / `plan_shot` messages until `draft_storyboard()` is accepted.
  Beat coverage and the other
  whole-scene checks run when you call `draft_storyboard`; its refusal names the shots to add,
  fix or plan — send those with `write_shot` / `plan_shot` and call it again (no arguments).
- When the same rule refuses twice, stop changing the file by hand: re-read the refusal, fix the input it names (the `write_shot` / `plan_shot` text, or the design / scene row it points at), or call `task_failed(reason)` naming the rule. Never loop on `sandbox_edit_file` against a refusal that repeats.
- `task_complete` is refused until `draft_storyboard` was accepted; never end a drafting turn
  text-only.

## 1 Analyze (read each input once)

- Read every input you need in ONE message with parallel tool calls (the task artifact, `scene_list`, `screenplay`, the scene bundle's `manifest.json` / `shots.json`, each linked design, `lora_index()`); never one input per round. A big file: read only the part you need instead of paging through the whole file - `read_artifact` with `section="<heading of your scene>"` (add `file="<name>"` when the artifact has several files), `json_path` + `where="<field>=<value>"` for a JSON file, or `offset` / `limit` (a character window; continue at the returned `slice.nextOffset`). After a restart the earlier tool results are gone: read what you still need again, again in one parallel message, and continue from the saved `shotlist.md`.
- `read_artifact(artifactId="<task id>")`: artifact id, files, `design.json` (`scene`, `notes`,
  `links`: locations (first = default place), characters, outfits; `format` attribute).
- `scene_list`: the scene row and its Beats (action, Location, Outfits, optional framing / camera move intent,
  Continuity `continuous` | `parallel` | `new moment`, Blocking / Contact, Sex act / Sex position).
  `screenplay` (if any): the scene's slice.
- Scene bundle: a storyboard waits for the scene build of its episode, so an approved bundle artifact (key `<build task>_scene_bundle`, e.g. `scene_build_ep2_scene_bundle`) may be among the task's required artifacts (`task_index` / `artifact_index`). When it is: read its `manifest.json` and `shots.json` ONCE (`read_artifact`) before planning, and use the bundle's staging for this scene's shots - its places, who stands where, the camera sides and sizes - as the `Previz:` line below describes. A bundle shot frames one story scene of the bundle (episode); take only the shots of THIS scene's beats (same place, same people). No bundle among the required artifacts: plan without previz, never look one up elsewhere.
- Setting = `{workspace.story.setting}` (a given fact): the props, devices, vehicles, wardrobe and architecture the shot lines name belong in it; style = `{workspace.story.style}` is the look the renderer applies, so shot lines never state a medium of their own.
- Each linked design: its digest (identity cue, outfit garments and colours, published
  `full_body_shot` / `sheet` refs; an older design's `primary.<ext>` stands in for
  `full_body_shot`). Never restate design documents.
- Each linked location's `layout:` line (in the Referenced designs block) states its main
  picture in camera terms (where the camera stands and faces; what is ahead / left / right /
  in the foreground; where water, doors, furniture and paths are). The renderer binds that
  picture as the place, so every shot at the location must agree with it: place subjects and
  the viewer in the layout's terms (the window is on the right, the doors are ahead), never
  mirror or reverse it, and keep `Blocking` / `Pose` / `Frame` / `Action` free of geometry the
  layout contradicts. A shot that needs a viewpoint the layout does not give (behind the camera)
  is not renderable at this location - reframe it, or name the gap in the summary. A location
  without a `layout:` line (published earlier): plan from its description and say so in the summary.
- Set map: a location of a set (`set:` / `connections:` lines in its digest) comes with a "Set map" listing every workspace location of the same set (key, space, `connections`, one-line layout, linked or not). Use it as the geometry of the property:
  - A shot through an opening (door, glass doors, window, gate) shows the CONNECTED space as the map states it (the garden beyond the glass doors), and its `Location:` is the space the camera stands in.
  - Pick the location (and the view `(view <id>)`) whose picture holds what the shot shows; a shot that looks at a neighbouring space which is a linked location uses that location's own picture for it.
  - A direction that is no listed view and no linked location (typically the reverse, 180° from the main picture - no reverse view exists) is a different set location or a gap: a reverse is a CUT to a linked location, or reframe the shot; a shot whose direction no view and not the main picture shows says so in words in `Action:` (and in the summary). Never invent the missing side or its connections.
- Note: the POV owner, `continuous` chains, beats holding several actions, shots with many people
  (the server binds the place and one picture per
  figure; when the workflow has too few image slots it leaves out the lowest-priority person and
  names them in words only - split a crowded shot by who is in frame to keep everyone pictured).
- Preflight — if any of the following is missing, call `task_failed(reason)` naming it and plan nothing: the scene row; ≥1
  linked location; every linked design readable with a published full-body shot.

## 2 Plan — `shotlist.md`

The file is the header below plus one section per shot. Write the header (title + `Format:` + `Grammar: takes` when the task Attributes list `Shot grammar: takes` + `Timing: beats`, always with the take grammar) with
`sandbox_write_file` (only while the file has no shots yet), then each shot section with `write_shot`, in order (each followed by its `plan_shot`).

```
# Scene <n> shot list
Format: portrait
Grammar: takes
Timing: beats

## s3-01 — Short title
Action: Wife, seated across the table, typing on her laptop, head down; the viewer's hands resting on the table edge
Location: location_kitchen
Camera: medium, eye level
Lens: normal 35mm, shallow focus
Movement: push in, slow, from medium to close-up, ending on her face
Motion:
0-3 s character_wife: keeps typing, head down
3-6 s character_wife: lifts her head and looks at the viewer
0-6 s viewer: hands rest on the table edge
0-6 s camera: slow lean in
Dialogue: 3.5-5 s character_wife (soft, tired, slow, a small sigh first): "It's late"
Audio: small dry kitchen at night, fridge hum, rain on the window
Stage: character_wife (frame centre, background, toward camera)
Blocking: the camera is the viewer's eyes (seated); the viewer's forearms and hands enter the lower frame; wife across the table, facing the viewer, her hands on the laptop
Pose: wife: hands on the keyboard, head down; the viewer's hands flat on the table
Frame: wife centre background; the viewer's hands bottom foreground
Visible: character_wife (upper body); character_husband (limbs: forearms and hands); nobody else
POV: character_husband (seated)
LoRAs: noir_office_style, skin_realism_flux, anamorphic_lens_look, laptop_scene_detail
Beat: 3.1
Contact: character_wife (hands) on laptop keyboard; character_husband (hands) on table
Characters: character_wife, character_husband
Outfits: character_wife:outfit_wife_office; character_husband:outfit_husband_suit
Duration: 6
Transition: cut — first shot of the scene
```

Every line is ONE line (no wrapping), except `Motion:` (one timed beat per line, below). The shot lines are the single authority for who is in frame,
who touches what and how shots relate (the shot graph is read from `Transition:`); the structured
plan of step 3 only adds placement, facing and the compose prompt.

### Curate the shot's LoRAs (first step of every shot)

BEFORE you write a shot's lines, run "Curated LoRAs" of `workflow-calling-conventions` for it: call `lora_index()` once per scene (reuse the result for every later shot), then pick the up to 8 LoRAs most relevant to THIS shot, ranked most relevant first, inferred from each LoRA's name and description: everything the shot shows - the production's style and look, the pictured characters (character LoRAs), outfits and clothing, props, the place, camera / lens / lighting, pose and action, anatomy and detail - and the act and position only when the shot has a `Sex act:` / `Sex position:` whose act is SHOWN - an intimate `Contact:` entry in frame; an act that goes on out of frame loads no act LoRA, so name none (rank the LoRA serving a shown act high). Write them on the shot's `LoRAs:` line (`LoRAs: <name>, <name>, ...`, exact catalog names, comma-separated, ONE line) or `LoRAs: none` when nothing fits or the catalog is empty. Curate LoRAs of the storyboard's RENDER families only: the family of the keyframe (compose) workflow and of the masked-inpaint workflow that paints an act into it (read `model_family` of the workflows in the workflow index / workspace facts and `modelFamily` per LoRA in `lora_index`) - a LoRA of any other family NEVER loads on these renders (the write tool notes it as "never loaded"). For a shot whose `Sex act:` is SHOWN include that family's ACT-DETAIL LoRAs and rank them FIRST - the genital / anatomy detail LoRAs of the body parts the act shows and the act / position LoRA, inferred from each LoRA's name and description - because the inpaint workflow has only 4 LoRA ports and the tail is cut; a shot whose shown act lists no LoRA of the keyframe family is REFUSED at the write (when the catalog has one). Anatomy-detail LoRAs (a body part's detail) only where the OPENING frame shows that body part (it is in a `Visible:` extent that shows it and in `Contact:`/`Pose:`, not only reached by a later Motion beat); both parts' LoRAs when the join between them is the subject; none when a part is out of frame or the act is stated only by a Motion beat. Example, a flux2 storyboard, vaginal penetration from behind: `LoRAs: flux2_nsfw_penis, flux2_nsfw_vulva, flux2_nsfw_sex_aio, flux2_nsfw_realism` (never `krea2_nsfw_penis` there). No need to avoid a LoRA the workflow already loads (the render skips it). Never list a render-kind LoRA ("Render-kind LoRAs" in `workflow-calling-conventions`: one whose description restricts it to a dedicated render such as a panorama, or to text-to-image / compose renders only) - the line loads on repairs and edits too (while `spec.keyframes.loraDecider` is off; with the decider on it is only a hint), where such a LoRA has no effect or deforms the picture. Without a LoRA decider (`spec.keyframes.loraDecider` off) the server loads this list on EVERY take render and repair of the shot, after the design's explicit studio picks (which rank first; the port cap cuts your tail); with the decider on, the decision model picks each render's LoRAs from the catalog and this line is only a hint to it - a listed LoRA may not load; the line is checked at the write (at most 8, no duplicates, names must be in the catalog - rule R15; a shown act needs a LoRA of the keyframe workflow's family when the catalog has one). The accepted `write_shot` result lists what will load per render, so you see the port cut. The line is for the KEYFRAME renders' family only: a clip is rendered by a video workflow of another model family, and the server chooses the clip's LoRAs itself, from that workflow's own catalog and by what the clip shows (the act and position shown, the intimate body parts in frame) - so never put video-family LoRAs on this line, never curate for the clip, and never word the line as a hint to the clip.

### Grammar

The header is the title line, `Format: portrait|landscape`, `Grammar: takes` (written exactly when the task Attributes list `Shot grammar: takes`; otherwise no such line) and `Timing: beats`. Under `Grammar: takes` a shot is one viewpoint / take that covers one or several beats, not one verb.

### Take grammar (shot length, count, travel, heat)

- **Length:** a shot lasts 3 s up to the clip workflow's declared maximum (at most 15 s). `Beat:` may list several beats; a shot is not one verb.
- **Take budget (the clip maximum applies to the SUM):** a take - a keyframed shot plus its `continue` shots - renders as ONE clip only while its `Duration:`s add up to at most the clip maximum (the "One clip renders at most N s" line of your "Clip workflows" block, 15 s at most); above it every continue is shot as a clip of its own, one more seam each, and the `write_shot` answer notes it. So size a take as a whole: an opener that carries the beat's main action leaves room for its continues, each a short extension of about 3-6 s - never give every shot of a take the maximum. Plan the take's total first (the beat's action, the dialogue, one settle), then split it into the opener and the continues it needs.
- **Shot count follows the beats, not the verbs: on average fewer than 1.5 shots per beat over the scene** (coverage shots of a dialogue exchange and inserts may exceed it locally). One beat's action is carried by one take's `Motion:` beats; extra shots of a beat are continues or coverage, not more cuts. Sequence types: action - short takes, each holding several verbs in `Motion:`; dialogue - one long two-person take plus coverage shots (singles, over-the-shoulder, reaction cut-ins, see "Coverage"); b-roll 2-3; insert-heavy 3-4 inserts per sequence. Inserts are first-class (acting, establishing a prop, foreshadowing), never filler. A third-person scene is no reason to cut more.
- **Decision procedure, per beat** (apply in order):
  1. **Take.** A `new moment` / `parallel` beat (and the first shot of the scene) opens with ONE keyframed shot whose `Motion:` beats carry the beat's action (sized within the "Take budget": the opener plus its continues stay within the clip maximum); never one shot per verb. A `continuous` beat at the same place, people and viewpoint continues the running take (step 2) instead, unless the chain cap is reached or step 4 forces a cut.
  2. **Continue** while the beat goes on at the same place, people and viewpoint but runs past the opener's duration, or its framing changes in a way the take can perform (a `Camera:` line on the continue states the new framing). A size change a performer can perform stays inside the shot as a `Motion:` beat; use a continue when the beat outlasts the opener or the change cannot be performed inside one shot. Up to 2 in a row; each states only what it adds. In first person the camera is the viewer's eyes: only a size change the viewer can perform (lean, step, walk) is a continue; a height or direction change or a change of the viewer's posture is a move the take cannot hold: a `cut`.
  3. **Coverage** when the beat needs ANOTHER camera position on the same moment: a reaction, a single of one person, an over-the-shoulder, a two-shot or reverse of what an earlier shot shows. Write `Transition: coverage <shot id> [from <t> s] — <reason>` with its own `Camera:` and `Angle:` and the same `Beat:`, never a plain `cut` (conditions in "Coverage"; not for a first-person shot, which has one camera: its viewpoint changes are cuts to a third-person angle, an insert or a watcher's angle). A change of framing inside a beat is coverage (or a continue), not a cut.
  4. **Cut** - ONLY for one of these (the one exception list; every other section points here): a new beat whose Continuity is `new moment` / `parallel`; a new place or view; a support change (another surface, or a different number of bodies IN the position); a position added or dropped; the act's partner changing (a new configuration); a move or change the take cannot hold (a camera move outside the workflow's reliable list or beyond `max_arc_degrees`, front <-> behind, a body entering another medium; in first person a change of the viewer's height, direction or posture); the chain cap reached with no new camera position; a cutting rule that demands it. Name the reason in the shot's `Transition:` (`cut — <reason>`). A position change on the SAME support with the same bodies and partner, and a person who enters or starts touching without joining the position (see "Positions inside a take"), are NOT reasons: they stay in the running take (`Motion:` beat or a continue). A `cut` that repeats the previous shot's beat at the same place for none of the listed reasons is a missed continue or coverage: turn it into one. In third person, a beat that is `continuous` with the previous beat does not open with a `cut` for new people or a new camera position alone: continue the running take, or cover it with `coverage` citing a non-coverage shot whose `Beat:` lists that beat - so the opener lists every continuous beat its take reaches (`Beat: 1.1, 1.2`), because a coverage shot cannot itself be covered. A cut or coverage shot right after a shot at the same place with the same people that differs by no angle family and no size step is refused (30-degree rule): continue or vary the camera.
  **Opener cast:** a take's opener shows everyone the scene list's `Blocking` puts in frame for the beats the take will reach (its `Beat:` list), so a person who is there from the start is never first shown by a later continue; a continue adds a person only when the scene list has them arrive.
  At the chain cap, re-anchor with a coverage shot when the camera position changes (a continue after it extends its own take), else with a cut.
- **Performer travel:** a size change inside a shot is performed by the performer relative to the lens, as `Motion:` beats with an end size (`approach`, `lean in`, `back away`) - the way a first-person shot changes size. In third person the camera travels WITH a walker (`follow`; do not rely on `lead`, it is untested). Do not use `truck`: in a narrow space plan a cut or an `arc` instead.
- **Heat is acting:** a beat's `Heat` level (`none | teasing | aroused | intense | climax`) becomes performer actions in `Motion:` that escalate and relax with the level; the viewer's hands / forearms are actors too (`limbs`). `Expression:` stays the face at t=0. Default vocabulary (every workspace): `teasing` - a held look, eye contact with the lens, a hand to the mouth; `aroused` - turning away then back, a breath drawn in, a smile that fades; `intense` - the breath quickening, a hand gripping the nearest edge, closing the eyes; `climax` - the body tightening, then slackening, a last held look. Where the workspace's nudity policy is `allowed`, `load_skill explicit-acts` for the explicit per-level actions.

### Continue shots (they extend the running take)

A `Transition: continue` shot is NOT a new keyframe: it is the next stretch of the SAME take. Write it with only what it adds:

- It states `Transition:`, `Duration:`, `Beat:`, `Motion:` (with the `camera` beats), `Dialogue:`, `Audio:` and `Movement:` when the camera moves - and ONLY the picture lines that CHANGE since the running take: another `Camera:` size or angle, a new `Contact:`, a `Wardrobe:` / `State:` / `Expression:` change, another `Sex position:`. Every line you leave out is inherited from the running take (the previous shot, resolved the same way, back to the shot that has a keyframe): `Action:`, `Blocking:`, `Pose:`, `Frame:`, `Visible:`, `Characters:`, `Outfits:`, `Location:`, `POV:`, `LoRAs:` and the rest. Never copy the previous shot's lines "to be safe": a restated line that differs from its source is a contradiction, and the write checks the shot on the inherited lines too (R1-R20 read the RESOLVED shot, so a missing `Blocking:` is not a defect on a continue). A line you do state replaces the inherited one for this shot and for the continues after it; `none` clears an inherited list (`Contact: none` when the hands let go).
- It has no keyframe, so it gets NO `plan_shot` call and no take: the server never renders it and the published storyboard has no frame for it (the filmstrip shows it as "extends shot N"). The shot that OPENS the take (a `cut`, or the first shot) is the keyframed one: it carries the full lines and the `plan_shot`.
- A continue that DROPS a person (they leave the frame) restates `Characters:` without them; their per-person lines (`Visible:`, `Outfits:`, `Wardrobe:`, `State:`, `Expression:`, `Contact:`, `Watcher:`, `Body pose:`) leave with them and need no restating. The free-text lines `Action:`, `Blocking:`, `Pose:` and `Frame:` are inherited as written, so restate each one that names the person who left. A continue that ADDS a person restates `Characters:`, `Visible:`, `Outfits:` and `Blocking:` IN FULL (everyone plus them - a stated line replaces the inherited one), and `Wardrobe:` / `State:` in full when theirs is not as designed.
- R17 / R18 (restating a removed garment / a `State:` after a `continue`) do not apply: inheritance replaces restatement. State a `Wardrobe:` / `State:` line only when it changes.
- A `continue` stays at its running take's place and view: leave `Location:` out (it is inherited). Restating exactly the running take's place and view is allowed; naming another place or another view of it is REFUSED at the write - a new place or view is a new take, so write a `cut` with its own keyframe.
- **Chain limit (K1):** at most 2 consecutive `continue` shots after a keyframed shot, whatever the position - a position change performed in a `Motion:` beat (see "Positions inside a take") does NOT reset the count. A take that long drifts - the clip model loses a position first; the third one is refused at the write. Re-anchor with a `cut` to a new viewpoint (a new keyframe, planned like any cut) and continue from there. A change of SUPPORT is always a cut.
- Use a continue when the viewpoint holds or changes by performer travel / camera move inside the same moment (any camera mode; in first person only what step 2 of the decision procedure allows). A new camera position on the same moment is `coverage`; a `cut` only for the cut list (step 4 of the decision procedure in "Take grammar"). The first shot of a scene is never a `continue`.

### Positions inside a take (an act or pose progression, under `Grammar: takes`)

A position change is not a new shot while its SUPPORT, the bodies IN it and the act's partner hold. The support is what carries the bodies' weight - a surface (a bed, a seat, the floor, a partner's lap: someone lies, sits or kneels) or their own feet (everyone stands) - and the bodies in the position are the number of bodies the catalog position poses (a solo position one, a two-person position two, a three-person name or the per-pair form three). The shot OPENS with its position in its own `Sex position:` (or `Body pose:`) line - that is what the keyframe shows - and a LATER position of the same take is written into a `Motion:` beat, `;`-separated after what the person does:

```
Sex position: cowgirl
Motion:
0-4 s character_b: she rocks slowly, her hands on his chest
4-9 s character_b: she turns around, never leaving his lap; Sex position: reverse cowgirl
```

- Same support = a Motion beat in the SAME take: rolling onto the other side, one body turning over, a leg raised or lowered, kneeling to sitting on the same bed, a lap sat on the other way round. State only the new position in the beat; name a catalog position (the same names the line takes; `Body pose: <pose>: <key>[, <key>]` for an everyday pose, naming the people), never `other (...)` - its support is unknown.
- A support change is a CUT with its own keyframe (the cut list, step 4 of the decision procedure in "Take grammar"): from lying on the bed to a standing lift, from a chair to the floor, a person becoming part of the position or leaving it, the number of bodies changing. End the shot before it and open the next shot with the new position in its own line. Writing the support change as a `Motion:` beat of the same shot is what the write refuses.
- **A body joining** means a person who becomes part of the position (the position then names them, or names a different number of bodies). A person who only enters the frame or starts touching without becoming part of the position (a kiss, a hand on a shoulder, a prop handed over: "<person B> starts touching <person A>") is NOT joining: write a continue that adds them: restate `Characters:`, `Visible:`, `Outfits:`, `Blocking:` and `Contact:` IN FULL - the inherited entries plus theirs (a stated line replaces the inherited one), the position line is unchanged.
- A `continue` shot has no keyframe, so it changes position only the same way: the continue's `Motion:` beat performs the change (`Sex position: ...`); restating a changed `Sex position:` line on a continue without performing it, or changing the support, is refused. A continue cannot add or drop a position. A continue that FOLLOWS a shot whose beat changed the position restates the position line it now holds (and any `Contact:` / `Pose:` that changed with it): it inherits that shot's lines, not its end state.
- A position that fixes no posture (a hug, a kiss, a 69, scissoring: nobody is stated to lie, sit, kneel or stand) is only the same support as the IDENTICAL entry; changing it to another such entry inside one take is a cut.
- Three bodies: in the per-pair form (three people, never two - two people use the plain form) a beat names the pair it changes (`Sex position: <keyA>-<keyB>: <position>`); a pair or a body the opening does not hold (someone joining, as defined above) is a cut, and a three-person position keeps its three bodies.
- A position named in a beat needs the shot to open with a position of that kind. The keyframe judge checks the OPENING position; do not plan the keyframe's pose around a later beat.
- Under a workspace whose nudity policy is not `allowed`, only everyday poses (`Body pose:`) are written in a beat; an explicit position is never written there.

### Coverage (another camera position on the same moment)

`Transition: coverage <shot id> [from <t> s] — <reason>` is a short keyframed shot of the SAME beat(s) as an EARLIER shot, seen from a new camera position. Use it whenever a beat is re-framed from another camera position - a dialogue exchange, a reaction, a single or over-the-shoulder of an action, any camera mode: shoot the beat as ONE take of the wider frame (the opener, e.g. `Angle: two-shot in depth`, `Motion:` beats carrying the whole beat), then add coverage shots - clean singles, over-the-shoulders, reaction cut-ins - instead of cuts that restate the action. A third-person scene in which two people talk has at least one `over the shoulder of <key>` or `two-shot in depth` shot (opener or coverage), besides singles and reaction cut-ins. A coverage shot's `Camera:` changes the camera HEIGHT (`low angle` / `high angle`) or DIRECTION (a side, `three-quarter angle`, `from behind`, a reverse) relative to the shot it covers wherever the blocking and sightlines allow it - `eye level` only where the scene calls for it, and always inside the `Line:` side and the 30-degree rule. Several coverage shots may cover the same shot; a coverage shot is never a shortcut to leave a beat uncovered by its own opener. Refused at the write unless:

- the covered shot exists and is earlier, is not itself a coverage shot (cover the shot it covers), is at the same place and view, and shares at least one `Beat:` id with the coverage shot;
- `from <t> s` (optional) = seconds into the covered shot's RUNNING TAKE (its opener plus its continues, through the covered shot) and does not exceed that take's length.

A coverage shot has a keyframe of its own, so it gets a `plan_shot` and states its own `Camera:` and `Angle:` (both required) plus Blocking / Pose / Frame / Visible / Characters / Outfits like any cut. It INHERITS the covered shot's `Motion:` beats when it writes none (same action seen from elsewhere); write a `Motion:` line only if this camera sees something different. `Dialogue:` / `Audio:` are its own. A `continue` after a coverage shot extends the coverage shot's own take. The keyframe renderer binds the covered take as a look-only reference (people's looks, wardrobe state, light), never as the composition: say nothing about it in the prompt.

### Angle, Line, cutting rules (under `Grammar: takes`)

- **`Angle:`** (closed vocabulary; optional on cuts, required on coverage shots; checked against `Visible:`): `clean single <key>` (that person ALONE in Visible) | `dirty single <key>` (that person plus at least one other: a sliver / foreground shoulder) | `over the shoulder of <key>` (key = the FOREGROUND person, back to the camera - give them extent `back`; the other person is seen past them) | `two-shot in depth` | `reverse of <shot id>` (opposite side of an earlier shot) | `reaction cut-in <key>` (key must be in Visible) | `insert` (a detail, no people rule) | `ensemble` (everyone in one wide frame, at least two people). A key is a linked character that is in the shot's `Characters:`.
- **`Line: <keyA> - <keyB>, camera <left|right>`** (spaced hyphen) states the line of action between two DIFFERENT linked characters of the stating shot: the camera stays on the stated side seen from A looking toward B (a single of B shot from B's own side is the OTHER hand: camera left of A = camera on B's right). Every cut / coverage shot of the configuration keeps that side: when its `Camera:` states a side ("from her left") about the person it views (single / reaction cut-in: that person; over-the-shoulder: the OTHER person; no `Angle:`: the one line member shown) it must agree, else the write is refused ("this cut crosses the line"). Cross only by a camera `arc` in that shot's `Movement:` (it visibly crosses and ends the configuration until a new `Line:`) or with a neutral on-axis shot (`two-shot in depth` / `ensemble` / `insert` / `reverse`, which take no side). A NEW configuration (people moved) states a NEW `Line:`; a new place resets it. A configuration that forms INSIDE a continue (people move to new positions mid-take) may state its `Line:` on that continue shot; it governs the next cut.
- **30-degree rule** (refused): a `cut` / `coverage` shot right after a shot at the same place with the same people must differ by a camera-angle family (height, direction, another named angle, another `Angle:` kind or person) or at least one framing-size step; otherwise it reads as the same picture twice - extend the take with a `continue`, or merge. Skipped when the previous shot's `Movement:` moves the camera; unmeasured sizes are not judged.
- **`Cut on: <motion beat>`** (optional on a cut / coverage shot): names a `Motion:` beat of the PREVIOUS shot (its times `2-4 s` or words of its text) the cut is made on. Refused on a `continue`, on the first shot, or when the previous shot has no `Motion:` beats.
- **Eyeline match** (advisory note only; beat-level and semantic, so never a refusal): when a character's look (scene-list `Gaze` `<who> -> <person>`) leaves the frame in a shot, answer it with a cut to what is looked at, on the matching side (keep the screen direction of the look; a coverage keyframe is judged against the covered frame for left-to-right order and look direction). A gaze at a thing is not checked.
- **Establishing shot** (advisory): a configuration (a run of shots at one place with the same people; a new `Line:` starts a new one) of 3+ shots and 2+ people should contain an establishing frame - a `full shot` / `wide` framing or `Angle: ensemble` - once, before the singles.
- **Diegetic POV** (`POV: diegetic <device>`: a phone propped on a cushion, a webcam, a mirror, a live feed): the shot IS the device's picture, not a viewer's. No viewer posture (do not write one), no viewer-hands / `limbs` rules; the camera is locked off with the device's own lens look (the server states this fixed look); the people in it are normal figures. A live feed or recording shown on a screen is its own shot of the device's picture.
- **Off-screen sources:** an `Off-screen` sound whose source is in ANOTHER place gets the LISTENER's reaction (the look) only; show the source's place only in a `parallel` beat (advisory note otherwise).

### Signals acted (a beat's `Signal`) and `Insert:` (under `Grammar: takes`)

A scene-list beat's `Signal` cell (`<character>: <signal> [@timing] [-> acted | push-in | detail | sound]`) is a sensation made visible or audible. It is PERFORMED inside a shot of that beat, never shot as an insert of its own. Every signal of a beat is stated by at least one shot that carries the beat (the hand-over lists the ones nobody acts).

- **`Signal: <character>: <signal> [-> <carrier>]; ...`** (one line, `;`-separated) states which of the beat's signals THIS shot acts. Name the person by design key - the scene list's slug `<slug>` is `character_<slug>` - and copy the signal words exactly as the scene list has them; a signal the beat does not carry is refused. A signal that the shot does not state is not acted in it.
- **The carrier** is the scene list's by default (breath / voice signals `sound`, eyes / lips / shiver `acted`, hands / swallow / bitten lip `detail`, flush `push-in`). Write `-> <carrier>` on the shot ONLY to change it for this shot, because of how the shot is framed or who is in it: a face signal in a wide or full frame is `-> sound` or `-> push-in`; a person who is off screen (a caller, someone in the next room) carries theirs `-> sound`.
- **What the shot must then contain.** Signal names are written LITERALLY in `Motion:` and `Audio:` (`bitten lip`, `breath catches`, an `other (<words>)` signal by its words), as whole words that may take an ending ("her breath catches", "she sighs"); a paraphrase ("she bites her lip") does not count. Every carrier: the signal's words in `Audio:` AFTER the scene's atmosphere, with its time ("<atmosphere>; breath catches @2 s"). A `sound` carrier needs nothing else - the person may be off screen or the viewer. `acted` / `push-in` / `detail`: the person is in `Visible:` with an extent that SHOWS the part (a face signal needs the face, a hand signal the hands; the viewer's own hands, `limbs`, can act a hand signal, their face never) and one of THEIR `Motion:` beats names the signal's words at its time ("2-3 s character_x: her lips part, a breath in"). `push-in`: a `push in` in `Movement:` timed to the reaction. `detail`: an `Insert:` of that person on the signal's own part (hands / face), which makes it readable.
- **Readable size (acted on a face or a hand).** The part must fill at least a sixth (face) / an eighth (hand) of the frame: open `Camera:` with `medium` or tighter for a whole-body person; a wider size is refused. `detail` (its insert is the close view), `push-in`, `sound` and `other (<words>)` are not measured. The frame judge asks one question per acted face / hand signal (is it readable).
- **`Insert: <key> (<part>) @<t0>-<t1> s: <micro-action>`** (one entry per line, at most TWO per shot): a 2-3 s detail that is later CUT OUT of this shot's own clip (a hand closing on a glass, a swallow). The person is in `Visible:`, the part is in the body-part list AND shown by their extent, the seconds lie inside `Duration:` and do not overlap another insert. Use it for a micro-action too small for the shot's size; a detail the shot cannot contain (an object out of frame, a hand under a table) is a shot of its own, never an `Insert:`. An `Insert:` is no keyframe and gets no `plan_shot` of its own.

### Cinematography (the shot rules below, R1-R20 and the POV / act rules R4 / R20 / R24 take precedence)

- Scene 1 opens on its hook (the scene list's first beat); an establishing wide may follow it. Any other scene at a NEW place opens with an establishing wide (`Format: portrait`: one vertical establishing frame instead, see below).
- Shot size follows intensity: wide -> medium -> close as it rises; never the same size three shots in a row; an insert only for an object the story needs.
- Keep each person's screen side from the scene's `Blocking` (left / right of frame) for the whole scene; over-the-shoulder shots keep the same shoulder; never mirror a person between shots unless they move.
- A continuous moment (its beat is `continuous`) is ONE shot with several beats while one viewpoint holds; when the viewpoint changes inside it by something the take can perform (a size change, travel, an `arc`), extend it with `continue` shots; another camera position on the same moment, on the same side of the `Line:` (a reaction, a single, an over-the-shoulder; a reverse is on-axis), is `coverage`; reaching the other side of the people takes an `arc` the workflow can perform (a continue), and front <-> behind is a `cut`; only a new place or view, or another exception of the cut list (step 4 of the decision procedure in "Take grammar"), is a `cut` with a new keyframe. Read the clip workflow's `camera:` (`max_arc_degrees`, reliable moves) in the "## Clip workflows" block of your system prompt before writing an `arc`.
- Keep each beat's `Framing` size and `Contact` on the shot that shows it: the beat's `Framing` (when present) is a hint, not a requirement: a shot opens at the framing it needs. The scene list's `Camera move` column, when present, is the beat's intended camera move: it goes in `Movement:` (or a `camera` Motion beat) only, never into `Action:`, `Pose:` or a person's Motion. Every `Contact:` body part of a whole-body person (`full figure` / `back` / `upper body`) must lie inside the `Camera:` size (R34, refused at write time - by `write_shot` and by a `plan_shot` of the shot, a re-plan of an older shot included; the same holds for R37 and the `Reflection:` line): the chest `medium close-up` or wider, the waist, belly and hips `medium` or wider, the thighs `medium full` or wider, legs and feet `full`; <A>'s hand on <B>'s waist in a `medium close-up` is refused when you write it - open wider, show <B> as `lower body`, or drop the contact.
- `Frame:` states the composition at t=0 (the keyframe is the opening frame): which third the subject sits in, foreground / midground / background, room in the direction they face; and it agrees with the light of the shot (its `Lighting:` line, else the scene's `Lighting` phrase from the scene table; never contradicts it).
- `Duration:` guide (3 s up to the clip workflow's maximum, at most 15 s; a take's shots SUM to at most that maximum, see "Take budget"): establishing 4-6 s, action 3-6 s, a continue 3-6 s, emotional beat 6-10 s (for a 15 s maximum: an opener above 9 s leaves room for one continue at most, and with two continues of 3 s the opener is at most 9 s (9 + 3 + 3 = 15); scale these numbers to the stated maximum), reaction 3-4 s (never under the 3 s shot minimum; a shorter reaction is a beat inside a longer shot, or an `Insert:`).
- `Format: portrait` (a vertical frame shows little side to side; these override the size and establishing-wide rules of this skill):
  - Prefer close framings (`close-up`, `medium close-up`) with ONE establishing frame; "shot size follows intensity" runs medium -> medium close-up -> close-up -> extreme close-up. This holds for ONE person's face, hands or reaction. A shot whose story is the bodies of two or more people (an embrace, a carry, an explicit act, a group around one person) opens at `medium full` (a `full shot` is fine without an explicit act; an act's join stays at `medium full` or tighter, R44): the keyframe is composed from each person's whole-person reference, so a tighter frame of their joined bodies comes out redrawn as whole people at another size, and the act or contact is lost. Show such a detail as an `Insert:` of the running shot, or as a `limbs` / `lower body` detail of ONE person.
  - A two-shot is stacked in depth (one person behind the other, eye line about 28 % from the top, the lower third clear for captions). ONE ensemble frame per new configuration (a group of people) is allowed, framed the same way.
  - The `Camera:` size is the size of the person the shot is ON (the far person of an over-the-shoulder, the rear person of a two-shot in depth), and the keyframe is measured on them. `Blocking:` / `Frame:` must agree with it: a subject placed "at the far end", "small", "in the background" or behind a long stretch of furniture IS a `full` / `wide` shot - either state that size, or bring the subject close enough to the lens for the stated size.
  - A beat's optional `Signal` (the detail that carries a sensation) is ACTED inside the beat's shots (see "Signals acted"), never a still or shot of its own; a face that the portrait frame holds too small carries the signal as a sound or a push-in there.
  - Two people side by side or one behind the other, close (within arm's reach), never at opposite edges of the frame.
  - A new place's establishing image is one vertical frame (a doorway, a corridor, a window), not a `wide` of the room.

### Shots

- One shot = ONE moment (a keyframe is a single still), one place (`Location:`), one framing
  (`Camera:` = the opening frame only; a pan from A to B is `Camera:` A, the pan goes in
  `Movement:`).
- `Camera:` OPENS with one standard framing size, then the angle: `extreme close-up` (one detail
  fills the frame) | `close-up` (head and top of the shoulders) | `medium close-up` (head to
  mid-chest) | `medium` (head to waist) | `medium full` / `cowboy` (head to mid-thigh) |
  `full shot` (head to feet) | `wide` (people small in the setting) — e.g. `Camera: close-up on
  the wife's face, eye level`. The server states that size in every render prompt, measures it on
  every take and reframes a subject that came out too small; a `Camera:` line opening with
  anything else ("<seat> POV …") gets no framing check.
- After the framing size, the angle, in these words only: `from behind` | `from the front` |
  `from her left side` / `from his right side` | `three-quarter` (e.g. `three-quarter angle from
  her left side`) | `over the shoulder` | `low angle` (also `slightly low`) | `high angle` (also
  `slightly high`) | `top-down` | `dutch angle` | `eye level` | `POV`. They become checked items of
  every take: the direction words a camera-direction item, the height words a camera-height item —
  a take shot from another side fails it.
- `Action:` = the ONE instant as a state, with participles: "Wife, standing, presses …";
  "Wife mid-stride toward the table, reaching for her laptop".
  - The sequence words `then`, `after`, `before`, `followed by`, `cut to` and arrows (`→`, `->`)
    are REFUSED in `Action:` and `Camera:` (rule R9, any case, whole words) and in a plan prompt: the sequence goes in `Motion:` beats. A word used for PLACE, not time, is reworded instead: "kneels before him" -> "kneels in front of him".
  - Successive verbs are successive `Motion:` beats of ONE shot (see "Timed motion").
  - One shot: simultaneous actions joined by "as" / "while" (both happen in the same instant);
    speech, breath or a sound together with one action; a progressing state ("thrusting faster",
    "pace building").
  - Visible only: no motives or camera motion. Speech goes on its own `Dialogue:` line (with
    `Timing: beats`: `<t0>-<t1> s <character_key> (<delivery>): "<words>"`), never in `Action:` (Action shows only the visible part: mouth open, calling).
  - Bad → good: "<Character> sighs, says a line, handles a prop and gets up" → ONE shot: `Action: <Character>, seated, sighing` + `Dialogue: 1-2.5 s <characterKey> (tired, soft): "<short line>"` + `Motion:` beats `2.5-4 s <characterKey>: <handles the prop>` / `4-6 s <characterKey>: rises from the seat`.
- `Beat:` = the `Beat #` of the scene-list beat the shot shows, copied exactly (`Beat: 1.9`); every
  shot has one, every shot of a split beat carries the same beat, and every beat of the scene has
  at least one shot (all checked at the write: `beat 1.3: no shot shows it`).
- Shot count follows the scene's sequence type (see "Take grammar"). Sections follow story order; an establishing wide first when the place is new (`Format: portrait`: one vertical establishing frame, see Cinematography) (scene 1: after its hook, see Cinematography). A split keeps its id for the first part.
- A `parallel` beat = its own cutaway shot at its place, its characters from that beat:
  `Transition: cut — cutaway (parallel action)`; the main action resumes in a later shot
  (`cut — back to …`).
- `Location:` = a linked location key; a place with no linked design → the nearest linked
  location, and name the gap in the summary.
- Named views: `Location: <key> (view <id>)`, an `Outfits:` pair `<characterKey>:<outfitKey> (view <id>)` and a `Characters:` entry `<characterKey> (view <id>)` pick a VIEW of that design (a location's camera direction, a person's pose or expression) as its picture instead of the main one. An `Outfits:` view selects the OUTFIT's view; a `Characters:` view is the character's own, used when no outfit stands in for them. The "Referenced designs" block of the task prompt lists each linked design's views: id, kind, label, the exact line to write and its description (a location's description is its camera layout).
  A location with views: its side views are crops of one panorama made after the finish, each described by its layout - choose a side view by its DESCRIPTION (`Location: <key> (view <id>)`: the view whose `Ahead:` / `Left:` / `Right:` shows what the shot looks at), never by the id's name. Pick, PER SHOT, the view whose camera direction matches the shot's `Camera:` (a side shot takes the side view facing that way; a reverse has no view); the main picture only for shots that look the same way it does. Reusing one picture for every direction renders the room mirrored or rebuilt. A place state no picture shows (a door closed that every picture shows open) is written in words in `Action:` - the picture otherwise wins.
  - Choose a view only when it fits the shot: a location view whose layout matches the shot's `Blocking:` / `Frame:` (e.g. facing the window wall when the shot looks at the window); a person view whose pose / expression is the one the shot's `Action:` / `Pose:` needs. Otherwise write the plain key and the main picture is used, and the shot stays consistent with the main layout.
  - Match by the DESCRIPTION, never by the view's number: a location view fits when its `Ahead:` (and `Left:` / `Right:`) is what the shot's `Frame:` puts ahead and beside; a view of a person fits when its angle / pose is the one the shot needs. A view listed without a description has an unknown direction: never pick it. When no listed picture (main or view) shows the direction the shot looks in, do not take the nearest one: name the gap in the summary (the design's "Add views" can make that view) and write the shot for the closest picture you do have.
  - The server states the chosen picture's layout in the render prompt (a `Place (as in Picture N, the location picture): ahead ...; left ...; right ...` requirement) - so when the camera faces a different way than the location's main picture, pick the view whose `Ahead:` / `Left:` / `Right:` matches that direction, and never write `Blocking:` / `Frame:` side facts about the PLACE (which wall, which door is on the left) that contradict the chosen picture's layout; `Blocking:` / `Frame:` say where the PEOPLE are.
  - `Blocking:` / `Frame:` follow the CHOSEN picture's layout, not the main one's.
  - A view whose layout shows a thing the shot's `Out of frame:` line excludes (<excluded thing>) is the WRONG view for that shot: read each listed view's `Ahead:` / `Left:` / `Right:` and take the one that matches the shot's `Frame:` and shows none of the `Out of frame:` things (for example a view that shows the stairwell a shot excludes). When no listed picture satisfies both, name the gap in the summary instead of taking the nearest one.
  - Scenes at one place: the task prompt ends with a **Previous scene** block naming the previous scene's last shot and its exact `Location:` line (view included). A scene that CONTINUES at that place reuses that line for its first shot (same location key, same `(view <id>)`) and changes the view only when the shot's `Frame:` looks another way (binding the main picture after the previous scene ended at `(view 3)` jumps the layout). A scene at another place ignores the block.
  - A person's STANDARD views `(view back)` / `(view profile)` / `(view front)` suit shots from behind / in profile / facing the camera (`face` a head-and-shoulders close-up); an older design may list numbered views (`view_1`..) and a `portrait` instead, matched by their description.
  - Never invent a view id: only listed ones are valid (the write is refused for another). A `continue` shot keeps the running take's location AND view (inherited): another view is a `cut` (the write refuses a `continue` that names another view).
- `Previz: <bundle key>#<shot id>`: when a scene bundle (an approved scene-build bundle artifact) stages this scene, draw each shot that one of the bundle's shots frames from that shot's previz: read the bundle's `shots.json` once (`read_artifact`), then write the bundle's artifact key and the bundle shot id. The keyframe's camera, framing and the people's places then come from the previz depth, so the shot's `Characters:` / `Visible:` are exactly the people of that bundle shot (their design keys), its `Camera:` size and `Blocking:` say what the previz shows (who is on which third, facing which way), and it has no `Pose reference:` line (one depth source per shot). A shot the bundle does not frame has no `Previz:` line; the write tool refuses an unknown bundle or shot and people that do not match.
- `Movement:` = the beat's `Camera move` intent when the scene list gives one, otherwise a move ONLY when the shot needs one - a reveal of set the opening frame does not show, following a person who walks, a framing change the take must perform - and no `Movement:` line otherwise: a shot without a move is rendered with a locked-off static camera (the default). Prefer NO move for explicit-act shots and first-person (POV) shots: the act, the bodies and the viewer's frame stay steady. When you do write one, in the canonical grammar of "Camera moves" below; the `from` / `to` frames follow the `Transition:` rule there.
- `Lens:` (optional, keyframe-relevant): `Lens: <wide|normal|long> [<N>mm][, <deep|shallow> focus][, focus on <thing>]`. Classes: wide <= 28 mm (default 24), normal 35-50 mm (default 35), long >= 85 mm (default 85); an explicit N must fit the class. It sets perspective and depth of field of the keyframe, never movement; leave it out when the scene's look needs nothing special.
- `Lighting:` (optional, keyframe- and clip-relevant): this shot's light and set state in one short phrase: visible light sources and their state (on / off / dimmed, direction, colour), daylight or weather, screens or fire, and the state of openings and coverings (doors, windows, curtains) where it changes the look. It REPLACES the scene's `Lighting` phrase for this shot and wins over the light shown in the location picture. The scene list's `Lighting` is how the scene ends lit (its main state): write `Lighting:` on every shot before or after a change of that state, and omit it on shots that keep the scene's. Never contradict it in `Action:` / `Frame:`.
- `Ends:` / `Starts:` (optional, clip-only; a keyframe never reads them). `Ends: settles` (the default when the line is absent) = the last beat finishes and holds; `Ends: sustained` = the last beat is a STEADY action that keeps going in place at its pace through the last frame and leads into the next shot (a repeating cycle of the same action, talk or movement that carries on) - the clip then ends mid-action with no hold. `Starts: from rest` (the default) = the action begins from the keyframe's instant before beat 1; `Starts: under way` = the action is ALREADY moving at its pace in the first frame (the keyframe shows it mid-cycle). `Starts: under way` is only allowed when the shot right before it states `Ends: sustained` (refused at the write otherwise - rule R55; the first shot of a scene cannot start under way). A new camera angle on an ongoing steady action is written `Ends: sustained` on the shot before and `Starts: under way` on the next (cut or coverage): where the workflow can render several shots in one clip they are rendered together, so the action keeps its momentum across the cut.
- One moment, several framings: a framing size or angle that changes by travel inside the running take is a `continue` (at most 2 in a row, its `Camera:` line states the new framing; front <-> behind, 180°, is no travel the take can hold: a `cut`); a reaction, single, over-the-shoulder or two-shot of the same moment from another camera position is a `coverage` shot with an `Angle:` (see "Coverage"); a plain `cut` is neither. Beats that would look the same as a still are ONE shot - its clip carries them in `Motion:`, never two identical keyframes.
- A `continue` shot INHERITS the running take's `Wardrobe:` and `State:` (see "Continue shots"): state them only when they change - a garment taken off, put back on or displaced, a state that began or ended (`dry hair` after toweling). The restatement rules R17 / R18 are off under the take grammar; a `cut` that keeps an outfit whose garments the previous shot removed or left partly off, or a person the previous shot gave a `State:`, restates it itself (not checked - the renderer would re-dress the person / draw them as designed). A `partly:` garment is stated wherever the shot's extent shows it — the viewer's own too; where the extent does not show it leave it out, R19 refuses it there.
- `Transition:` says how THIS shot follows the PREVIOUS one (the cut or continuation INTO this shot) —
  never how it leads to the next. Shot 1 is always `cut — first shot of the scene`; the last shot's line
  is about the shot before it (never "end of scene"). Write it from THIS shot's first beat's Continuity:
  a beat whose Continuity is `new moment` / `parallel` starts with a `cut` (the write is refused
  otherwise); every later shot of the same beat is a `continue` (same camera, running take) or a `coverage` shot (another camera position); a `cut` inside a beat only for the cut list (step 4 of the decision procedure in "Take grammar").
  The FIRST word is the mode and decides the shot graph:
  `continuous` → `continue — <reason>` (same place, moment, people; the framing may change; the
  SAME place and view as the running take, inherited - a `continue` that names another place or
  view is refused at the write: make it a `cut`), e.g.
  `Transition: continue — same moment, closer on <B>` (`closer` needs a TIGHTER framing
  size in `Camera:` than the previous shot — the same size with "closer" is not closer);
  `parallel` / `new moment` →
  `cut — <reason>`, e.g. `Transition: cut — later that afternoon`. The reason says WHY in your own
  words — never the Continuity word itself (`cut — continuous` is a contradiction: write
  `continue — …`). The first shot is `cut — first shot of the scene`.
  `coverage <shot id> [from <t> s] — <reason>` is the third mode: another camera position on the SAME moment as an EARLIER shot (see "Coverage"). A `cut` / `coverage` shot right after a shot at the same place with the same people must differ by an angle or a framing step (30-degree rule, refused, see "Cutting rules").

  **Camera moves** (THE vocabulary and grammar of `Movement:`, parsed and checked by the server):

  ```
  Movement: <step>[; <step>]...[, handheld|steadicam|gimbal [subtle|moderate|strong]]
  <step> := <move> [<dir>] [<N>°] [, slow|medium|fast] [, from <frame> to <frame>]
            [, following <key> | , to reveal <thing> | , ending on <thing>]
  <move> := hold | pan | tilt | roll | push in | pull out | truck | follow | lead | pedestal | crane | arc
            | whip pan | dolly zoom | rack focus
  (`truck` is parsed; do not write it - plan a cut or an `arc`)
  <dir>  := left | right | up | down       <frame> := a framing size and/or camera-angle words
  ```

  Examples: `hold`; `push in, slow, from medium to close-up, ending on her face`;
  `arc right 45°, from from the front to three-quarter, ending on her profile`;
  `pedestal down, slow, from eye level to low angle; tilt up, ending on her face`;
  `follow, slow, following character_wife, handheld subtle`; `rack focus from the glass to her face`.

  Reference only - how a clip performs each framing change (the server no longer refuses a `continue` for lacking it; do not plan shots around it, prefer performer travel or a cut):

  | Framing change | Move that performs it |
  |---|---|
  | shot size (wide / medium / close-up ...) | `push in` / `pull out` (must END tighter / wider than it starts; about one size step per 5 s on MiniMax H3). Write `push in` / `pull out`, never `zoom`, `dolly in`, `track` (accepted only as aliases) |
  | side of the subject (front / side / three-quarter / behind / over the shoulder) | `arc left` / `arc right` `[N°]`; front <-> behind (180°) is always a `cut` |
  | camera height (eye level / low / high angle / top-down) | `crane` / `pedestal` up or down, ending in a higher / lower height band (a tilt alone does not) |
  | dutch angle | `roll` (checked only when both `Camera:` lines name a dutch angle) |
  | POV / no POV | none: always a `cut` |

  - **Arc convention**: `arc left` = the camera travels to ITS OWN left (counter-clockwise seen from above); from a frontal camera it reveals the subject's RIGHT side. About 45° = front -> three-quarter, about 90° = front -> side (profile); stay at 15-45° per clip on MiniMax H3. Only an arc changes the side seen: pan / tilt never do.
  - `pan` / `tilt` (turn in place) and `follow <key>` (travel with a moving walker, framing kept) reframe WITHIN the same view: allowed as a shot's move, never a framing change. Never write `track` (ambiguous) or `truck` (unused: plan a cut or an `arc`); `lead` is untested - do not rely on it.
  - `handheld` / `steadicam` / `gimbal` are MODIFIERS of the whole `Movement:` (after the last step), never a move; "drift" is not a move. `dolly zoom` is size-neutral (performs no size change).
  - `hold` = strictly static: no move, no zoom, no focus change. A focus shift is `rack focus from <near thing> to <subject>` (both ends named; the frame stays still).
  - Speed words (`slow` = spans the clip, `medium` = about half, `fast` = <= 1 s) carry no guarantee; `Duration:` and the beat times carry the speed.
  - **`from <frame> to <frame>` depends on this shot's `Transition:`** (the server checks both against the `Camera:` lines; a mismatch is refused):
    - `Transition: continue`: `from` = the running take's framing (the previous shot's `Camera:`), `to` = the framing at the END of this stretch (free) — the move happens during this shot; a continue has no keyframe, so it states a `Camera:` line only when the framing it holds differs (`push in, slow, from medium to close-up`).
    - `Transition: cut` (and the first shot): `from` = THIS shot's own `Camera:` (the opening), `to` = the framing at the END of the clip (free) — the move happens during this shot (`arc right 45°, from from the front to three-quarter`).
    `Camera:` itself is always the opening frame of THIS shot; a move that "starts at A" on a cut shot is `Camera:` A plus the move.
  - **A first-person camera is the viewer's EYES.** A `Movement:` on a `POV:` shot is written as the move you want (`push in`, `pull out`, `arc`); the clip step translates it into what the viewer's body can do (lean, step, turn) - the server does not refuse it. The keyframe shows only the viewer's hands / forearms entering from the bottom edge, never the viewer's head; a natural head sway is asked for in words in `Motion:`. Plan a viewpoint change at least every about 15-20 s of first-person (a third-person angle of the same moment, an insert, or a watcher's angle); the server adds a non-blocking note for a longer first-person-only run.
  - Keyframe prompts (`plan_shot` prompt, image writers) NEVER carry movement words: a keyframe is one instant.
  - Read the clip workflow's declared `camera:` (reliable moves, `max_arc_degrees`, unreliable moves) and `limits:` in the "## Clip workflows" block of your system prompt BEFORE writing `Movement:` / `Motion:`: a move the workflow cannot perform reliably makes a `continue` a cut (write `cut`), and a beat that matches a limit class is designed around it (see "Shot design for video models").

- `Duration:` 3 s up to the clip workflow's maximum (at most 15 s; rule R22). Ids consecutive from `01`; a changed shot keeps its id
  (new / split shots get ids after the highest).
- `Format:` on the line after the title, always: the `format` attribute, else the production
  canvas `{workspace.profiles.master.video.width} x {workspace.profiles.master.video.height}` (`portrait` when the height is larger than the width, e.g. 9:16), else `landscape`.

### Shot design for video models

The clip is rendered by a video model with declared limits (`limits:` in the "## Clip workflows" block of your system prompt); design the shots around them instead of hoping:

- **Show the crossing, cut on contact, restart in the new medium.** A body entering or leaving another medium (jumping or diving into water, stepping into fire or smoke) is never inside one clip - a medium transition inside a clip fails - but the action itself is never skipped. The departing shot PERFORMS the approach and the take-off: its last `Motion:` beat is the move into the crossing (`<t1>-<t2> s: runs to the edge and leaps toward <medium>`), so the clip ends with the body leaving the old support, never with a still hold before it. The next shot (a `cut`, reason `body enters another medium`) opens at the immediate aftermath in the new medium (surfacing, emerging, the first moment inside) - not at a later, settled state. Wrong: the departing shot ends `stands still at the edge, facing <medium>` and the next opens `already in <medium>, settled` - the crossing the beat names is performed by no shot. For a short crossing that the departing take cannot fit, add a 2-4 s shot of its own for the take-off (or an `Insert:` of the surface breaking) rather than dropping it.
- **Interactions early and short.** Hand-offs, contact and exchanges belong in the first 3 s of a clip; late interactions drift. Split a long interaction across shots rather than stretching it.
- **Micro-actions need size.** Fingertips, blinks, a flicker of a smile stay static in a clip: write them as a larger visible motion (the whole hand, a head turn) or as a close insert of the thing (`insert` = a close-up of a thing).
- **Spoken lines read best with at least 3 words** (a one-word whisper is hard to hear): a shorter line is only a non-blocking note on the saved shot; lengthen it or fold it into a longer line when you can.
- Camera moves come from the workflow's reliable list and within `max_arc_degrees`; otherwise plan a cut, or let the performer travel (see "Take grammar").

### Timed motion (header `Timing: beats`)

Write `Timing: beats` under `Format:` (always, with `Grammar: takes`). The keyframe stays a still of
ONE instant; the clip carries the action. `Action:` is then the state at **0 s** (the keyframe),
`Motion:` the action **in progress** from there, per subject, with timing. `Motion:`, `Dialogue:`
and `Audio:` never reach the keyframe (the server leaves them out of the picture and of the stale
check); they go to the clip prompt verbatim.

- `Motion:` = one beat per line, `<t0>-<t1> s <subject>: <what is in progress>`. Subject = a `Characters:`
  key, `camera` or `viewer` (the POV owner's own hands and limbs). Per subject the beats run from `0`
  to `Duration` without a gap or an overlap. Every figure of `Characters:` (not the POV owner, not a
  `limbs` person) has a beat; there is always at least one `camera` beat (`hold` is a beat too).
  Write the action in progress ("reaches for the glass, fingers closing"), not an instant, and only
  what the scene list's beat states: no filler behaviour. A pose held for the whole shot is no motion:
  "0-4 s hangs airborne" is wrong; a jump is "0-1 s crouches, arms swinging back; 1-2 s pushes off the
  step, both feet leaving the floor; 2-4 s lands on both feet, knees bending".
- A beat carries its MECHANICS, stated as the action in progress: which hand, which fastening or
  motion ("left hand pulls the cord loose", not "undresses"), where a garment or prop goes ("the top
  drops to the floor by her feet"; "the cup is set on the table's near edge") and the end state it
  leaves ("the coat hangs open off one shoulder"). Every garment or prop a beat touches gets an
  end state in that beat or a later beat of the shot; none is left unresolved.
- **The picture lines show the instant BEFORE Motion beat 1** (rule R27, refused at the write: the server asks
  the decision model whether `Action:` / `Pose:` / `Blocking:` / `Wardrobe:` / `State:` show each person
  before, partway through or after their first beat). The keyframe is the START frame of the clip, so it
  shows each person as they are when their first beat begins; the beat performs the change; the result is
  the NEXT shot's picture. Counter-example: a beat "0-2 s <A> climbs out of the water" with picture lines
  "<A> stands at the edge, dripping" - the clip never shows <A> climbing out. Right: the picture lines say
  <A> stands IN the water at the ladder, hands on the rail, and the beat "0-2 s pulls up the ladder
  and steps out onto the deck" performs it; the next shot's lines show <A> on the deck, `State: wet hair`.
  Same for "<B> stands up from the chair": the picture lines show <B> seated, not already standing.
  A first beat that merely continues what the picture lines already show (an ongoing action, a held pose, "chewing", "mid-step") is partway too: start the lines from the state before it, or make the first beat the next change. The one exception is a shot that states `Starts: under way` (see `Ends:` / `Starts:` above): its keyframe shows the steady action mid-cycle and its first beat carries on that action at its pace - `partway` is accepted there, `after` (the action already finished) is still refused. A person without a first beat is not asked. Write the opening state in words of a still, never as the
  motion. This covers the viewer (`viewer:` beats) and anyone seen only by `limbs` too, and `Contact:` /
  `Sex act:` count as picture lines: a beat that ENDS a join or touch starts from it (state the `Contact:`
  and act at the opening frame); a beat that BEGINS one starts without it.
- **Every shot ENDS held or sustained, never moving toward the next action** (rule R33, refused at the write: the server asks the decision model
  whether each person's LAST beat ends `settled` (finished, holding still or a position), `sustained` (a steady action that keeps going
  in place at its pace through the last frame) or `moving` (still under way toward something), and - when the camera move ends `ending on` /
  `to reveal` something - whether that is where a person only arrives after this shot). Only `moving` is refused. A video model carries
  any movement still under way at the end on and performs the next action inside this clip (for example a last beat
  "<A> sets the cup down, weight shifting toward the door" with `Movement: slow pull-out,
  ending on the doorway` - the clip walked <A> on through the door, and the next shot's exit played
  twice). A shot whose action is FINISHED settles: "...<A> sets the cup down and stands
  still at the table, back to the viewer". A move toward the next action (shifting toward, reaching
  for, about to, starting to, walking toward) is the FIRST beat of the next shot, also when the next shot
  continues (`Transition: continue` starts from this clip's real last frame). A camera move ends on what the
  frame holds when the last beat ends ("ending on <A> standing at the table"), never on where the next
  action will happen. A shot whose action is an ONGOING STEADY action that keeps going into the next shot
  (a repeating cycle, talk or movement that carries on) is written `Ends: sustained`: its last beat is that action at its pace
  ("2-6 s <A> keeps <doing the repeated action> at the same pace"), with NO still-hold beat after it - never add a hold beat only to
  end a shot. The write cross-checks the two: a last beat the decision model reads as a steady action that keeps going, on a shot WITHOUT
  `Ends: sustained`, is refused (the clip would get a still end hold that freezes the cycle) - write `Ends: sustained` and drop any hold beat added only to end the shot. `Ends: settles` (the default) keeps the rule above: the last beat finishes and settles. For a settling shot the server also adds a final hold segment
  to the clip brief (from the last beat to the end of the clip nobody moves), so never pad a beat to fill the clip;
  a sustained shot gets no hold segment.
- Rule R26 (clip rule, refused at the write, never part of the keyframe gate): a `Wardrobe:` or
  `State:` entry that differs between shot k and shot k+1 must be PERFORMED by a `Motion:` beat of shot k
  that names the garment (or state) and where it ends up; shot k+1's `Wardrobe:` / `State:` show the RESULT.
  A beat of shot k+1 does not count: its own picture lines would already show the end state of what its own
  Motion then does (the keyframe never shows the opening moment). A change nobody in shot k performs is
  refused: write the beat into shot k, or keep k+1's entry as in k.
- Speech direction belongs to the beat it happens in: the `Motion:` beat of the speaker says how they
  speak or hold themselves while speaking ("speaks over her shoulder without turning"), the `Dialogue:`
  line carries the words and voice delivery.
- Two verbs = two beats of ONE shot ("stands, then crosses" is `0-2 s … rises` and `2-5 s … crosses`),
  never two shots, when the beat is one continuous action; a new place or a new moment is a new shot; a size change by performer travel stays inside the shot (see "Take grammar").
- Never cut at a sub-second instant: every beat is at least 1 s (rule R22). A beat the clip cannot
  show in 1 s is merged into its neighbour.
- `Duration:` (3 s up to the clip workflow's maximum, at most 15 s) is sized from the beats, the dialogue and a settle: sum what the beats need
  (a mechanic with several steps takes its real time), the dialogue at its pace, then a settle so the
  end state is visible; the last word ends at least 0.5 s before the shot ends. Never pad a short
  action beyond the 3 s minimum.
- `Dialogue:` = `<t0>-<t1> s <character_key> (<delivery>): "<words>"`, several separated by `;`. The speaker
  is the character's design KEY. The delivery names emotion, volume, pace, breath and pitch ("soft, tired,
  slow, a small sigh first") — what the voice does is audible, so emotion words belong here. Size each
  line at about 2.5 words per second (plus 0.3 s of slack); lines never overlap and stay inside the shot
  (rule R23): count the words first - the line's span is at least words / 2.5 s + 0.3 s, so widen the span or shorten the words.
- `Audio:` = the scene's atmosphere (room tone, space, distance, mood), copied VERBATIM from the scene
  list's `Audio` for this scene onto EVERY shot of the scene (the write is refused when it differs; under `Grammar: takes` the line must START with it and the signals the shot acts follow it, see "Signals acted"). The ambient bed is ALWAYS audible at a natural level: 'quiet', 'distant', 'faint' or 'hushed' may describe the PLACE (its size, its sources), never the loudness of the sound; every clip carries an audible ambient bed. A scene `Audio` that names only a level ("quiet", "silence") is a scene-list defect: still copy it unchanged (the write is refused when it differs - never write your own atmosphere) and say so in the task result.
- `Beat:` may list several beats (`Beat: 1.2, 1.3`) when one continuous action spans them.
- The moment rules above (R9) apply to `Action:` and `Camera:` only: the sequence lives in `Motion:`.

### Objects and garments a clip uses (in the frame before they are used)

A clip performs an action starting from its keyframe: whatever a person picks up, puts on or hands over in a
`Motion:` beat must already be IN THAT KEYFRAME, or the video model makes it appear from nowhere (or half in a
hand). Stage every used thing in the opening frame, one of three ways:

- **Name every prop DESCRIPTIVELY inside the thing phrase itself**: `<colour> <material> <thing>`, plus size when it matters. Props, holders and used-later things are matched by EXACT identity of that phrase - the same phrase everywhere it recurs (`Props:`, `Contact: ... holding <thing>`, `Wardrobe: aside:`) - and the keyframe states the look only from this phrase, so a bare noun gives the image model nothing to draw.
- **Placed**: `Props: <thing> (<place in the frame>); ...` (at most 6, each with where it lies: `iron pan (on the stove)`,
  `toolbox (on the floor, left of the bike)`) - for things nobody holds yet. A used GARMENT that is off the body lies in
  `Wardrobe: <key> (...; aside: <garment> (<place>))`, never under `removed:` (a removed garment is NOT in the frame).
- **Held**: a thing a person already holds has its holder in `Contact:` - `<key> (hands) holding <thing>` (`hands`,
  `fingers`, `forearms` or `arms` hold; the thing is a thing, never a person; a hand merely resting on something is `on`). A held garment is NOT also under `removed:` (removed means not in the frame).
- **Out of frame by intent**: a thing that enters from outside the frame is listed in `Out of frame:` of the shot that
  starts the clip, and the beat says where it comes from.

Rules the write checks (clip rules): a garment that goes back on between shot k and k+1 (`removed` / `aside` in k, `wearing`
in k+1) must be `aside:` (or held, or out of frame) in shot k - not `removed:`; a thing held in shot k+1 (`holding`) must
have been in shot k's frame (`Props:`, a `Contact:` thing, a worn or `aside:` garment) under the same exact phrase, or out of frame by intent (a face close-up before it is not forced to show a prop). `Props:` belongs to the shot that opens the take: a `continue` does not inherit it. The
beat that uses the thing then names it as already there ("lifts the pan from the stove", "pulls the coat off the chair
and puts it on"); the keyframe never shows the thing mid-action. Each placed thing and each aside garment is judged in the
keyframe, so state only what the frame can show at its framing.

### Stage the shot (floor plan first; the `Stage:` line)

Before writing a shot's lines, fix its floor plan: where the camera stands, each person's spot and facing, and how the
surface people lean on or lie on is oriented relative to the camera (`across the background` / `along the left side` /
`along the right side` / `toward the camera`). Write `Stage:` FIRST, then derive `Blocking:`, `Frame:`, `Camera:` and
`Expression:` from it, so every line describes the same plan.

- `Stage: <key> (<position>[, <depth>], <facing>[, faces <key>][, <nest> <key>'s <part>]); ...` - one entry per person with a figure extent
  (`full figure` / `upper body` / `face` / `back`); a `lower body` person's entry is optional; a `limbs` person and the POV owner get none.
  - `<position>`: `frame left` | `frame centre` | `frame right`; `<depth>` (optional, its own comma part): `foreground` | `midground` | `background`.
  - `<facing>` (where the nose points on screen): `toward camera` | `away` | `profile left` | `profile right` |
    `three-quarter left` | `three-quarter right` (front toward the camera, turned to that frame side).
  - `faces <key>`: whom they face. `<nest>` = `between` | `astride`, `<part>` = `knees` | `thighs` | `legs` | `hips` | `lap`:
    `between <B>'s knees` = B's legs are outside; `astride <B>'s hips` = this person's legs are outside B.
  - Third person: `Stage: <A's key> (frame left, midground, profile right, faces <B's key>); <B's key> (frame right, midground, profile left, faces <A's key>)`
  - Kneel / straddle: `Stage: <A's key> (frame centre, foreground, toward camera, between <B's key>'s knees); <B's key> (frame centre, midground, toward camera)` - with `Contact: <A's key> (hands) on <B's key> (knees)` on the same shot
  - POV (the viewer gets no entry): `Stage: <A's key> (frame centre, midground, toward camera)`
- Facing consequences:

| If the plan says | Then |
| --- | --- |
| `away` | extent `back`; the back of the head and the spine show; no `Expression:` for them |
| back against a surface that runs across the background | they face the camera; nobody stands "in front of" them without hiding them - put a side-by-side pair's surface on a side wall or on a diagonal |
| the camera at a person's left side | it sees them in profile facing frame left (right side: frame right) |
| two people face each other | at different frame positions and the same depth each one's facing points to the other's side (the one at frame left `profile right` / `three-quarter right`, the one at frame right the mirror); at the same frame position one `toward camera` and one `away` (over the shoulder) is fine, never both `toward camera` or both `away`; at different depths facing along the camera axis is fine |

- A `between` / `astride` nest needs a `Contact:` entry between the two people (any part) or the write is refused; the nest may name the POV owner (`between the viewer's knees`). One nesting relation per pair (`between` or `astride`), worded the same in `Action:`, `Pose:` and `Stage:`: never
  "kneels between her knees" beside "her knees round his legs".
- A person partly inside or behind something (a liquid, bedding, a crowd, a counter) is placed by geometry, never by a single depth word: where its edge crosses the body (`<edge> at <body part>`), how far they are from the near edge or the camera (`<n> steps out from <edge>`), and what the frame shows around them (`<thing> fills the lower half`). Without it the keyframe moves the person to the near edge and shows what the line meant to hide.
- One head direction per person (up / level / down / turned toward <name>), in agreement with the `Expression:` gaze:
  "eyes on the lens" needs the head up or level, never bowed or turned away - except a mouth that stays on a contact point
  (an oral act, below): there the head stays down at the part and only the eyes are raised.

### Who is in frame

- Keys only, copied from `design.json.links` (never names or slugs) in `Location:`,
  `Characters:`, `Outfits:`, `Visible:`, `POV:`.
- `Visible:` = `<characterKey> (<extent>[: detail]); …; <exclusion>`; extent EXACTLY one of
  `full figure` | `upper body` | `face` | `back` | `limbs` | `lower body` — one per person, never a
  combination (the write is refused): pick the WIDEST part of them in frame (`face and upper body`
  → `upper body`); nudity is not an extent, it goes in `Outfits:` (`<characterKey>:nude`), so
  `full figure, nude` → `(full figure)` + `<characterKey>:nude`; a change during the shot
  (`back then upper body`) is a `Motion:` beat; `Visible:` states the opening frame. Detail states counts
  (`limbs: one pair of hands`) and, when it matters, a hand's side in the fixed vocabulary: `left` /
  `right` right before the arm or hand word (`limbs: right hand and forearm`), `both hands`, or no side
  word when the side does not matter (`limbs: one hand and forearm`). Use `left` / `right` (seen from the person) or `both hands` whenever the side matters. This is advisory (R38), not a refusal: a side-open qualifier (`near` / `far` / `other` / `free` / `dominant` hand) is accepted, but the shot then gets no hand-side check and the `write_shot` answer carries a non-blocking note - so avoid them, the side would depend on the camera. The last segment is the
  exclusion clause (`nobody else`).
- `Characters:` = exactly the keys in `Visible:`; `Outfits:` = one valid pair per character
  (below), `; `-separated. Nobody in
  frame: `Characters: none`, `Outfits: none`, `Visible: nobody`.
- The exclusion clause states a count (`nobody else`, `no other hands`), never names people to
  exclude: negated names are weak in image models and tend to summon the people they name.
- Things of the place the frame must NOT show (<excluded thing> behind the viewer, the doors) go only on
  `Out of frame: <thing>, <thing>` (at most 6 things, each a few words) — never a person: a linked
  character's key or display name there is refused (people are `Visible:` and its count), and any
  other person belongs in the exclusion clause, not here.
  Nowhere else: no "no <thing> visible", "the doors behind the camera" or "out of frame" in `Action:`,
  `Blocking:`, `Pose:`, `Frame:` or the plan prompt — a named thing is painted in. Those lines name
  only what IS in frame (pick a location view whose picture lacks the thing, and say what fills
  that part of the frame).
- People without a design (extras, a crowd) get no key: they appear in `Action:` / `Frame:` and in
  the exclusion clause (`character_wife (upper body); three diners in the background, nobody else`).
- `Outfits:` comes from the shot's beat (its opening beat), never the scene row; looks change
  within a scene. Valid pairs: `<characterKey>:<linked outfitKey>` (key from `design_plan.json`
  `outfits[]`, else `outfit_<c>_<look>`), `<characterKey>:nude`, `<characterKey>:none` (no
  outfit design for this look: the character design is the picture; looks: "References by
  extent" in `workflow-calling-conventions`). `:none` is for a character who wears nothing by
  nature (a creature, an animal). A clothed person whose look has no linked outfit design is a
  production defect: say so in the hand-over summary, write `:none`, state the garments in
  `Pose:` (from the beat / the wardrobe tracker row; `Pose:` survives into clip tasks) and in the
  plan prompt — and garments that come off still go in `Wardrobe:` (`removed:` / `partly:`, allowed
  on a `:none` look), so they are carried and checked.
- Wardrobe is carried through the scene: once any garment of a person is `partly:` / `removed:`, every
  later KEYFRAMED shot showing them has a full `Wardrobe:` entry (a `cut` restates it; a `continue` inherits it and states only a change); a garment the
  act or blocking needs off (e.g. a top, for skin contact) is `removed:` in some shot's `Wardrobe:` BEFORE
  it must be off - for every person, not just one; a `removed:` garment never returns unless an `Action:`
  puts it back on; and a garment is worn once (no doubled layers, e.g. two tops).
- Partial undress inside an undressing beat: a shot that still shows a garment of the earlier look
  keeps that OUTFIT key + `Wardrobe:` (`removed:` / `partly:`), even when the beat's Outfits says
  `nude`; `:nude` starts at the first shot where nothing is worn.
- A beat whose ACTION changes a look (undresses, unties, takes off, puts on) starts in the EARLIER
  look, whatever its Outfits column says: the shot(s) before the change wear it, and the change itself
  is a `Motion:` beat of the shot that ends where the new look shows ("4-6 s <A's key>: unties her
  scarf and lets it fall"); the NEXT shot's `Wardrobe:` shows the scarf removed. When the
  scene list gives only the later look for such a beat, take the earlier one from the character's
  previous beat in this scene (or its wardrobe-tracker row) and name the mismatch in the hand-over
  summary - never drop the change.
- `Blocking:` places only people in frame plus a POV owner: "the camera is the viewer's eyes
  (seated); the viewer's forearms and hands enter the lower frame". Never call a POV owner whose
  limbs are in `Visible:` "off-frame"; "(off-frame)" is only for someone with nothing in frame.
- `POV: <characterKey> (seated|standing|kneeling|lying|walking)` only for a first-person camera; take the owner and posture from the beat's `POV` column in the scene list (`<slug> (<posture>)`, the key is `character_<slug>`; `none` = third person, no `POV:` line); a beat without that column: the beat's Blocking says who the viewer is; the
  posture is REQUIRED (a `POV:` line without one, or with another, is refused - there is no default);
  the posture decides the extent and the angles (R4, R20); the posture is said in words only ("first-person view,
  standing"). A first-person view shows only the viewer's own body seen from their eyes; the
  posture decides the extent in frame (rule R4): seated / kneeling / standing `limbs` or `lower body`
  (lap, thighs — and the hands resting there); lying also `upper body` (the chest seen from above) —
  never `face` or `full figure`. Pick the extent that shows every part of theirs a `Contact:` or the
  act touches: a touch on the viewer's lap or groin is `lower body` (or `upper body` lying), never
  `limbs`. With none of their body in frame, leave them out of `Characters:` / `Visible:`. The server
  states the viewer's sex, skin tone and garments itself (from their design and `Outfits:` look) —
  never describe their face. Their key appears ONLY in
  `POV:`, `Visible:`, `Characters:` and `Outfits:`. In `Action:`, `Blocking:`, `Pose:` and `Frame:`
  they are only "the viewer" ("the viewer's forearms and hands enter the lower frame") — never
  their name, key or a figure ("as <the owner's name> watches", "<owner's name> seated centre frame as POV"):
  the server copies these lines verbatim into the prompt, and a name there summons the whole
  person. The write is refused (rule R8: "Blocking names the POV owner (`<Name>`) …") when one of
  these lines holds the owner's key, the key's name words (`character_<name>` → "<name>") or
  their display name — also as an owner of something ("<B>'s partner's hand", "<A> and <owner>
  remain"): write "the viewer's hand", "<A> remains in front of the viewer". Anyone else
  seen only by `limbs` (hands / feet at the edge) is likewise named by role in words ("a man's hands"),
  never as a figure. Another person shown by `lower body` IS a figure: they are counted, pictured
  (design picture and outfit) and placed in `Blocking:`.
- `Pose:` per person in frame (body position); for a `:none` look also its garments. **Write it LIMB BY LIMB with support and weight:** what rests on what (back on <surface>, forearms on <surface>, feet flat, weight on the left leg), which way the torso faces, where hips and legs point, left / right as seen on screen, and who is nearer the camera (depth). The keyframe prompt can only carry what the shot gives; a one-word posture ("standing") is not enough when the body does something. For an extreme
  close-up, close-up or medium close-up, `Blocking:` / `Pose:` (and the plan entities' `posture` /
  `support`) describe only what the frame HOLDS: an eyes or face shot names the head, gaze and
  expression - no seat, knees, hands or support below the frame (the server crops the place to the
  shot's size, and a seat or knees in the prompt pulls the camera back to show them); the body belongs
  to the wider shot beside it.
- `Body pose: <pose>: <key>[, <key>]; <pose>: <key>` (any workspace) whenever a person's body position
  is one of the catalog poses (`workflow-calling-conventions`, "Body poses"): sitting, kneeling,
  leaning, walking - and ALWAYS when two people kiss, embrace, carry or dance. Keys are `Characters:`
  keys in the pose's role order (two-person poses: the one who acts first - `carried kiss: <carrier>,
  <carried>`; a three-person pose, `lying with two partners: <side>, <middle>, <side>`), one entry per pose, each person in at most ONE entry, ONE `Body pose:` line per shot.
  Prefer the closest catalog name over `other (<words>)` (only a catalog name is stated limb by limb):
  a lift is `carried kiss` / `bridal carry` / `piggyback` by how the legs are held. Never beside
  `Sex position:` (the explicit position already poses its people). A cuddle, a lying embrace or a massage
  after / without an act is a `Body pose:` too (`spooning`, `lying on top`, `head in lap`, `lying side by side
  facing`, `prone massage`; the first, second and last are also explicit position names). Each person's `Pose:` line must
  agree with the named pose (the same support, facing and limbs: `tiptoe kiss` = she is on tiptoe,
  arms around his neck); a pose change during the shot is a `Motion:` beat.
- `Pose reference: artifact://<key>` (optional; only when `catalog_index()` lists a catalog whose kinds include
  `pose` - see the fallback below). A library pose the server renders the shot's pose from. The server REFUSES an
  ineligible line at `write_shot` and names the fix (import the matching view, use a wider `Camera:`, drop the
  line) - apply it, never argue. Write it per shot, after its `Camera:` line, before `plan_shot`:
  - **Eligible** - solo: exactly ONE pictured person who touches nobody (the viewer included: no `Contact:` to
    anyone), extent not `limbs` / `face`, the camera view by its angle (`front` / `side` / `diag` / `high` / `low` /
    `back`). Duo: third person (no `POV:`), a `Sex position:` or a two-person `Body pose:`, both people pictured,
    one woman and one man, `Camera:` size `medium full` or wider (the pose's depth map sets the framing). Anything
    else: no line.
  - **Search, solo:** `search_catalog({catalog, kinds: ["pose"], k: 4, context, filters: {solo: true, pose_series:
    <by the Camera size: close-up / medium close-up / medium -> upper_body; medium full / full / wide ->
    [full_body_standard, full_body_sexy]>}})`; `context` = ONE sentence in the catalog's words: "<a woman / man>
    <support> <torso: upright / leaning / bent> <BOTH arms: one hand X, other hand Y> <head and gaze>; <the
    `Camera:` line>".
  - **Search, duo:** `filters: {pose_series: ["duo"]}`; `context` = "<the `Sex position:` / `Body pose:` NAME>: <who
    is where, by role: she sits astride him facing him, he lies on his back>; <the act>; <the `Camera:` line>" (the
    name first).
  - **Accept** only on structure, else reword ONCE, else no line (never a near miss). Solo: support, torso and both
    arms match. Duo: `attrs.sex_positions` contains the shot's `Sex position:` exactly and the title agrees on who
    is above / behind.
  - **Hands follow the catalog:** hands the beat does not fix (no prop, contact or story gesture) are REWRITTEN in
    the person's `Pose:` to the accepted pick, in the shot's words; hands the beat fixes are searched for - no pick
    shows them: no line. A pick never overrides a story action.
  - **Import:** `use_reference({catalog, id, camera: "<the shot's Camera: line>", why})`, then write `Pose
    reference: <the returned artifact>` (e.g. `artifact://ref-refs-duo-p041-side`). Reuse an import of the same
    item and angle across shots; re-import when the `Camera:` direction changes. `describe_image` the imported
    `image.<ext>` once (support, torso, both arms; a duo: the arrangement): a mismatch (library labels can be
    wrong) = the next pick, else no line. At most 2 searches and 2 imports per shot; group shots with the same
    pose and camera.
  - **POV:** only the partner alone, with no contact to the viewer: approach, undress, seated, lying or kneeling
    before the act. Act shots (any contact to the viewer): no line - the act and camera route decide. The view is
    the viewer's angle: a lying viewer looking up = `low`, a seated viewer looking down = `high`.
  - **Fallback:** no `pose` kind in `catalog_index`, a refusal, an unavailable tool or nothing fits -> write no line
    and say none. The pose is carried by the `Pose:` / `Body pose:` / `Sex position:` lines and the bound design
    views (standard views `front` / `profile` / `back` / `face`), as before. Never retry a refused kind, never
    improvise another catalog.
  A solo pose re-poses the person by the pose's line art when the take fails its pose check (or at once, per the
  workspace's `keyframes.poseReference`); a duo pose renders the keyframe from the pose's depth map - its framing and
  background follow the pose, the place is said in words, so keep `Camera:` and `Frame:` to that view.
- A character with a `true size (not human-sized)` line in the Referenced designs block (a doll, a pet, a
  giant) is NOT drawn at a person's size: its `Pose:` says how it is held and how big it is ("a small doll
  in her arms at her chest"), and a `Contact:` entry states the hold; a held small character is pictured
  small in the holder's arms or hands, never as a person-sized figure standing beside them (its `Visible:`
  extent is still what the frame shows of it).
- **Identity comes from the design picture, never from words.** Shot lines (`Action:`, `Blocking:`, `Pose:`,
  `Frame:`) and plan prompts describe only pose, expression, wardrobe state and position — never a pictured
  person's face, skin tone, hair, age or build: the approved design picture is the authority, and a
  second description in the prompt fights it and drifts the likeness.
- **Geometry — one physical setup per shot** (the keyframe model draws exactly what the lines say; it cannot
  repair a contradiction, it follows the loudest line):
  - `Blocking:` places EVERY person in frame (not the viewer, who is "the viewer") by name: a spot or
    piece of furniture in the place (`on the left sofa`, `at the counter`) AND their position relative
    to the other people and the viewer (`facing the viewer, an arm's length in front of him`, `on the
    sofa next to the viewer's`). Where the viewer is and their posture are stated too ("the viewer
    sits on the right sofa"). Two people never share a seat or a spot unless the shot says so
    (`on the viewer's lap`); a person without a stated seat gets put wherever the model likes. The write
    is refused when a person of `Characters:` is not named in `Blocking:` (rule R13, read on the RESOLVED shot: a continue inherits `Blocking:` and restates the whole line, everyone included, when it adds a person; the viewer and
    anyone shown only by `limbs` are exempt, and so is a valid `Watcher:` person (that line places them); a non-viewer `lower body` person must be named).
  - The camera IS the viewer's eyes: its height and direction follow the POV owner's posture and
    spot — a seated or lying viewer has an eye-level of a seated / lying person, never "water level" or
    "from the floor" unless they are there, never "at hip height", "from the side of the sofa" or
    any position offset from the viewer's head (for that view write a third-person shot with the owner
    as a figure). State `Camera:` and `Blocking:` from the same position. Angles by posture (rule R20,
    the write is refused): a lying viewer looks up or along their own body — never `high angle` or
    `top-down`; seated or kneeling never `top-down`; a slight high or low angle from a seat is fine.
    A lying viewer looked down on by a partner who is ABOVE them in the shot's pose (the pose catalog
    marks which role is above: on top, astride, sitting over, standing over a lower person) writes
    `Camera: low angle, …`, never `eye level` or no angle — at eye level the picture shows a raised, reclined
    viewpoint and the partner level with the viewer (refused at write; the people's `Body pose:` /
    `Sex position:` roles decide who is above).
  - A first-person act at the viewer's own groin (`Contact:` names the POV owner's `groin`) must have
    the contact point IN the frame. A standing or kneeling viewer looks DOWN at the joined hips:
    `Camera: high angle, medium shot` (or closer), the partner's extent `back`, `upper body` or
    `lower body` - never `eye level` / `low angle`, never a `full` / `wide` shot, never the partner's
    `full figure` (at eye level the joined hips lie below the frame; a full figure only fits at a
    distance where the bodies cannot be joined - the write is refused). A seated or lying viewer's
    partner is in front of / on them, so their usual angles hold. A beat that needs the whole place
    or the whole body is a third-person shot, or a shot before the bodies join.
  - A mouth on a partner's body (any oral act) shows the giver's face and body as ONE connected figure: the camera
    sees the face from the front or in profile, with the neck and shoulders joined to it in frame - never from above
    onto the crown of a head bowed into a lap (`high angle` + `medium close-up` or tighter of a bowed head comes out
    as a head cut off from a small, far-off torso). The giver's mouth stays ON the contact point in every line of
    the shot (`Action:`, `Pose:`, `Frame:`, `Expression:`): the face is seen in profile at the part, or with the head
    still down at the part and only the EYES raised to the lens - never the head tipped back, lifted or turned away
    toward the camera (the mouth then leaves the part and the act renders as a different one). A first-person
    version keeps the same rule with the giver's extent `upper body`. A person sitting or kneeling astride another
    person's face is framed in third person from the rider's side (`Stage: <rider> (..., profile left | profile right)`)
    or - only when the rider's contact point is the buttocks, since `back` does not show the groin - from behind
    (`Visible: <rider> (back)`, `Stage: <rider> (..., away)`), low enough that the contact point is in
    frame between the two bodies; never with the rider facing the camera, where the rider's own body hides the
    contact (refused at write).
  - The people of an act (everyone in its intimate `Contact:` entries) are NUDE BY DEFAULT in its shots: the
    renderer drops their outfit unless the shot writes a `Wardrobe:` entry for them. Write one only when the story
    keeps a garment on, and never keep a garment over the contact point (not as `wearing:`, and not as `partly:` -
    "pulled aside" or "shifted" still renders as worn); a garment there is `removed:` (refused at write).
  - A shown act between two or more people pictures at least one of them with head and torso (`back`, `upper body`
    or `full figure`): when every person of the act is `lower body` / `limbs` / `face`, the image model cannot tell how
    the bodies are arranged and redraws whole figures without the act (refused at write). A close framing of the
    joined bodies keeps one person as `upper body` / `full figure` at a size that holds it, or as `back` (head, back,
    buttocks and legs from behind - only when that person's contact point is the buttocks: `back` does not show the
    groin) next to the other's `lower body`. A front-facing joined act (both groins in frame) is written as a wide
    shot with both people whole plus a close COVERAGE shot of the join (`Transition: coverage <that shot id>`, both
    `lower body` allowed there: its keyframe is drawn against the wide shot's picture).
  - A partner <B> who touches the viewer is pictured at least to the `upper body`, <B>'s arm reaching from their shoulder (a dance partner taking the viewer's hand): a lone `limbs` hand entering from the camera side reads as the viewer's own hand and <B> vanishes (R37, refused at write time: a person whose hand, fingers, forearm or arm is in a contact with the viewer - touching the viewer or touched by them - is never `limbs`-only). <B>'s hands reaching DOWN to a lying viewer's torso (a physio's hands on the viewer's chest) need a `medium` frame or wider to be in frame (R35, an advisory note at the write for a tighter one). When a close framing would include a part of the viewer's body that no line states yet (the lap under a partner leaning over them), either state it (`lower body`, `Wardrobe: partly:` for a garment state; under nudity `allowed` also the state of the parts) or compose it out (a face or hands insert) - never leave it open.
  - The viewer's `Visible:` detail states exactly what `Blocking:` / `Pose:` show of them
    (`lower body` for "hands on the viewer's own thighs", `limbs: forearms and hands` when only the
    hands are in frame): the render and the judge read the viewer's body from `Visible:` alone.
  - What the shot shows must be visible from that camera position in the place: before combining two
    things in one view (a staircase and a fountain, a door and a window) check the place design — if they lie on
    opposite sides of the viewer, they are two shots, not one frame.
  - Contact must be physically possible from the stated positions: whoever touches whom is within
    reach from their seats / postures (`kneeling in front of <B>` needs <B> seated with room in front,
    not lying flat on a bench). If the Blocking cannot reach the Contact, change the Blocking.
    Each `Pose:` is physically possible for the stated posture: weight rests on supported feet, knees or
    hips, and a limb reaches only what it touches ("standing" with "her heels on his lower back" is
    impossible - make her lifted / seated, or drop the contact).
  - A state of the place a shot sets or relies on (door closed / locked, lights on, curtain drawn) is
    restated in the `Action:` or `Frame:` of EVERY later shot at that place that shows the fixture - the
    location picture shows its own state and wins over a shot that stays silent.
  - A reflective surface in frame (mirror, window, screen, water, glossy surface): a reflection is wanted only
    in a medium or wider shot and only when the story needs it; a close-up never asks for one beside the face.
    The `Reflection: <character key> in <surface>` line (one entry, a person pictured as themselves in `Visible:` - never the POV owner or a `limbs`-only person; a violation is refused at write time) states it: the real
    person stands in front of the surface and the surface holds only that person's own reflection, never a
    second person. A shot "from the surface's side" is a direct shot with the surface out of frame
    (`Out of frame: <surface>`); never write "the camera in the <surface>" or a person "in the glass" in
    `Frame:` / `Action:` / `Pose:`. Without a `Reflection:` line the angle shows no reflection.
    The location's mention lines list its `reflective surfaces` per picture (the main picture and each view; a mirror, window, glass, screen, water, polished metal with where it is): write a `Reflection:` only in a surface of the picture the shot's `Location:` line binds - another view that lists the surface, or another location, when the bound picture lists none (`none` = the picture shows no reflective surface). A `Reflection:` in a surface the bound picture does not list is answered with an advisory note (the keyframe would invent the surface); a picture whose line is absent states nothing, so check by the layout text.
  - A `continue` shot keeps everyone's spot and posture, the viewer's included, from the running take
    (inherited - do not restate `Blocking:`); when someone moves, show it as a `Motion:` beat; a `Blocking:` / `Action:`
    line you do state is the changed state at this shot ("<B> has risen"). A person who moved in the story but not in
    the lines teleports in the render. A change of the viewer's posture is stated in `Action:` too ("the viewer
    now lies back on the bench") with the new `POV:` posture: the renderer then drops the previous
    frame (its viewpoint is the old eyes) and carries the state in words.
  - `Visible:` extents must fit `Camera:`'s framing size: `full figure` needs `full` / `wide` (`medium full` is not enough),
    `upper body` needs `medium close-up` or wider and never shows the hips down (a `Contact:` part below the waist needs `full figure` or `lower body` - in a first-person groin contact `lower body`, since a `full figure` partner is refused there); a `close-up` is `face` (or hands / feet as `limbs`).
    Writing "medium, head to waist" with `full figure` draws full figures (rule R12 refuses it). Pick
    the extent the size really shows, or the size the extent needs — never both wide and tight.
    The extent is also what the framing actually shows, not only the minimum size: `lower body` on a
    waist-up two-shot contradicts its `Camera:`; write `upper body` there.
  - Describe only what the extent shows. A person shown by `limbs` (the viewer's hands) has no
    `Wardrobe:` entry (rule R14) and no garment, torso or lap wording anywhere in `Pose:` / `Frame:`:
    "coat hanging open" next to `limbs: hands` makes every take show the torso. If the
    garment state matters, widen the extent (`lower body`) so the frame shows it.
- `Wardrobe:` = partial undress of an OUTFIT look, `<characterKey> (wearing: <garment>, …; partly:
  <garment> (<end state>), …; removed: <garment>, …)`, `;` between characters: the `Outfits:` pair keeps
  the outfit key while ANY of its garments is still on (the server keeps the outfit picture and states
  what is worn in words, "wears only ..."). `<key>:nude` only when nothing is worn (a Wardrobe entry on a
  `:nude` look is refused; on a `:none` look it is allowed — the garments in words only). Every garment of the look that changed goes in exactly ONE list:
  - `removed:` — fully OFF the body. Leave it unmentioned everywhere else in the shot and the prompt —
    never "held", never "in her hands", never "lying beside her": a named garment is painted back on.
  - `aside:` — OFF the body but lying IN THE FRAME, with where: `aside: <garment> (<place in the frame>)`, e.g.
    `aside: coat (over the chair back)`. The frame shows it there, not worn. Use it for a garment a later
    beat puts on, hands over or reaches for (below, "Objects and garments a clip uses"); a garment off the
    body and out of the frame for good stays `removed:`. An entry may hold only `aside:` items (clothes lying in the frame): under `:nude`, or under the outfit look - which
    takes off ONLY the garments it lists (the rest of the outfit stays worn) unless it lists every garment of the outfit. A person who is `:nude` in
    one shot and dressed in the next needs each garment the next shot's `Wardrobe:` names lying aside in the first
    (or held, or out of frame by intent, under the same exact phrase).
  - `partly:` — still ON the body but displaced or open: lowered, pulled up, pushed up, unbuttoned,
    unzipped, a strap off one shoulder. Write the plain garment noun, then its END state in parentheses:
    `partly: <garment> (<end state>)`, e.g. `partly: scarf (loosened, hanging low)`. The state is where the garment is NOW (a still), never
    the motion ("being pulled down", "then kicked off"), at most 60 characters; do not repeat it in
    `Pose:`. A partly garment counts as worn: the server says "wears only … scarf (loosened, hanging
    low)" and the judge checks that exact state.
  - a NEW OUTFIT LOOK in the scene list instead, when the state is the designed look for several beats
    or scenes (an open shirt worn all evening) or a garment is added or swapped.
  `wearing:` lists what is worn as designed. Items are separated by commas outside the parentheses (a
  comma inside a state is fine); each item is a garment, never a state: `removed: scarf, loosened
  and hanging low` is refused — that is `partly: scarf (loosened, hanging low)`. `State:` is the BODY
  (wet hair, sweaty), never garments.
  Extent: the person's `Visible:` extent must show where a `partly:` garment is worn (rule R19): a partly
  garment on the legs needs `lower body` or wider, a partly top `upper body`. For the POV viewer, `lower body` shows
  their own lower garments (not their top); a `limbs` viewer has no `Wardrobe:` at all (R14).
  Examples:
  - Jacket open: `Wardrobe: character_officer (wearing: uniform trousers, boots; partly: uniform jacket
    (unbuttoned, open))`.
  - Coat off one shoulder: `Outfits: <A's key>:<outfit_a_look>` + `Wardrobe: <A's key> (wearing: dress;
    partly: coat (off one shoulder); removed: scarf)`.
  - Only when the workspace's nudity policy is `allowed`: undress states use the same grammar, e.g. a
    POV viewer's own garment lowered: `POV: <owner's key> (seated)`, `Visible: …; <owner's key> (lower
    body); nobody else`, `Wardrobe: <owner's key> (wearing: <top>; partly: <garment> (lowered to
    mid-thigh))`; or a top off with another slipped down: `Wardrobe: <A's key> (wearing: skirt; partly:
    <garment> (off both shoulders, at the elbows); removed: <top>)`.
  A keyframe is a still, so a garment state is written as the state of the still, never as the motion:
  "coat open, both hands at her collar", not "unbuttoning the coat, sleeve slipping down" (the model paints
  the coat still buttoned). The shot whose Motion performs the garment change shows the BEFORE state in its picture lines
  (R27); the following shot shows this removed state. In `Action:` / `Pose:` / `Frame:` and the prompt, a REMOVED garment is not
  mentioned at all — "scarf held in her hands" or "jacket slipped off her shoulders" summons
  it back on (measured on one production, 2026-11: nearly every take kept the held garment on; re-measure); a garment that is still on her arms
  is `partly: jacket (off both shoulders, at the elbows)` instead.
- `Expression:` = the face at t=0 of the keyframe, `<characterKey> (<expression>, <expression>, …)`, `;` between characters
  (e.g. `Expression: <A's key> (tired smile, eyes on the lens); <B's key> (surprised)`):
  at most 4 short phrases per person, each at most 40 characters — shocked, blushing, nervous,
  smug, tearful, determined, amused (under nudity `allowed` also seductive, aroused, ecstatic). Every shot with a visible face has one entry per person whose face shows (extent
  `full figure` / `upper body` / `face`); never for the POV owner or a `back` / `limbs` / `lower body` person. It is the face,
  `State:` is the body (wet hair, mud). **Gaze:** every shot states each shown person's gaze TARGET and its screen side - who or what they look at: another person, the camera, an object, off-frame left / right - in `Expression:` (`<key> (calm, looks at <key>'s face)`) or, for a non-actor, in `Watcher:` `gaze at <x>`; head direction in `Pose:` also carries a TARGET ("head turned toward <thing>"), never a bare direction ("chin lifted", "face raised") — a head direction without a target is rendered toward the nearest default (the ceiling). A person with no stated target looks at the camera by default of the model: never leave it open. Keep it consistent with the beat's emotion. An expression that CHANGES during
  the clip is a `Motion:` beat, not a second `Expression:`. Crying is an expression (`teary eyes`,
  `glistening eyes`), never fluid on the skin: "tear tracks" / "tear-streaked" render as thick streaks;
  name no body fluid a shot does not explicitly need.
- `Watcher:` (optional) = a person who is PRESENT and only watches, `<characterKey> (<posture>[, gaze at <characterKey | thing>])`, `;` between at most 2 watchers
  (e.g. `Watcher: <C's key> (seated, gaze at <A's key>)`): `<posture>` one of `seated | standing | kneeling | lying | walking`; the person is in `Characters:` / `Visible:`
  / `Outfits:` like any figure, but is never the POV owner and never in an act role (not the toucher or the touched person of an
  intimate `Contact:`, so no touching anyone in the act); a watcher needs no `Blocking:` entry (this line places them). Use it for the
  onlooker of a pair (a person who sees, directs, reacts, waits) instead of dressing them as an actor; where they look goes after `gaze at`
  (a person's key, or a thing: `the window`), not in `Pose:`. The keyframe brief states it and a judge item checks posture, gaze and that they only watch.
- `State:` = transient, VISIBLE appearance of a person shown as a figure, `<characterKey> (<state>, <state>, …)`,
  `;` between characters: short phrases of what the camera sees — `wet hair`, `a few droplets on the shoulders`, `sweaty`,
  `messy hair`, `make-up smudged`, `flushed` (at most 6 per person, each at most 40 characters; never for
  the POV owner or a `limbs` person — they are words only). Write it in the first shot AFTER the action
  that changes such a state (<A>'s beat "climbs out of the water" is in shot k → shot k+1 has `State:
  <A's key> (wet hair, a few droplets on the shoulders)`; shot k itself, which starts before <A> climbs out, does not) and
  in EVERY later keyframed shot of the scene that shows the person while it lasts — a `continue` shot inherits it
  (state only what changes); a `cut` shot later in the same moment should repeat it (not checked — your job).
  A distinctive marking in the character's digest (tattoo, scar, birthmark) is permanent, but it is written
  as a `State:` entry ONLY in a shot that shows that body area BARE: side + body part (`tattoo left upper arm`,
  at most 40 characters), so it lands on the right arm and the right person. Where clothing covers it, or the
  framing leaves that area out, write NOTHING about it - never `under sleeve` / `covered` / `hidden`: the image
  model draws every marking it reads, so a covered tattoo is painted onto the sleeve or the forearm. A marking
  of a `limbs` / POV person goes in words in `Pose:` under the same rule (only when that area is bare in frame).
  A visible fluid or residue is a `State:` entry of the person it is on (`sweaty`, `rain on face`,
  `flour on hands`, `blood on knuckles`), from the shot that first shows it until it is cleaned or
  covered. Under nudity `allowed` the same holds for explicit fluids (`semen on <her/his> face`,
  `saliva on lips and chin`); a `cumshot` shot's `Contact:` then names where it lands
  (`<A's key> (groin) on <B's key> (face)`).
  When it ends, say so, preferably as the explicit new state (`dry hair`, `dry shoulders`): the judge checks
  a named state best. `(none)` means back to the design's own look (the server then states "no longer:
  <the previous shot's states>"); write it alone, never mixed with states. The server states each state
  as "must show" and the judge checks it; nothing carries over unless the line says it. A beat's outfit look with a partial state in its Action → every shot of that beat keeps the outfit key and states the state in `Wardrobe:` (e.g. `Wardrobe: character_x (wearing: pale trousers; removed: yellow jacket)`); a `continue` shot inherits it (a `cut` restates it itself - not checked).
- `Contact:` = every touch the frame shows at ONE instant (never a motion path of successive contacts - that is
  `Motion:`), `<characterKey> (<body part>) on <characterKey> (<body part>)`
  or `<characterKey> (<body part>) on <thing>`, `;`-separated (`none` / omit = no touch). A thing is
  plain words, never written like a person: `character_brianna (hands) on bin lid`, not `bin (lid)`. Body parts
  (exactly these; singular or `lips` accepted): head, face, mouth, neck, shoulders, chest, breasts,
  back, waist, belly, hips, buttocks, groin, lap, thighs, legs, knees, feet, arms, forearms, hands,
  fingers. Copy the beat's `Contact` onto the shot that shows the touch: a beat with a `Contact` needs
  at least one shot with a `Contact:` line. Every named part must be in frame by that person's
  `Visible:` extent (rule R10): `face` shows head, face, mouth, neck; `upper body` head to hands;
  `lower body` waist, hips, buttocks, groin, lap, legs, feet; `limbs` arms and legs; `back` the figure
  from behind; `full figure` everything — widen the extent (or reframe) when a touched part is
  hidden. A shot with a `Sex act:` always has a `Contact:` line naming the contact points.
- `Sex act:` / `Sex position:` only when `{workspace.contentPolicy.nudity}` is `allowed` and all
  depicted are adults: copy the beat's columns (names: skill `explicit-acts`, `load_skill` it first - it also says how `anatomy` and outfit `gear`, a strap-on included, decide who does what); both
  `none` or both set (a massage is no act: its `Body pose:` is `prone massage`). ONE position per shot - or, for THREE bodies, one per pair (`Sex position: <keyA>-<keyB>: <position>; <keyA>-<keyC>: <position>`, with the `Sex act:` names in the order of the pairs - act k is the k-th WRITTEN pair - and an intimate `Contact:` between the two people of every pair; never more acts than pairs) or a three-person name (`explicit-acts`, "three bodies"); never more than 3 bodies in one connected `Contact:` group around an act or a catalog pose (a 4+ group holding an intimate contact, a person of a `Sex position:` - per pair, or for a plain position the first two people in `Contact:` - or a multi-person `Body pose:` person is refused: split the moment into shots that each show at most 3 bodies in contact - the others stay in `Characters:` / `Visible:` without a `Contact:` entry - or drop the `Contact:` entries the picture does not need; solo `Body pose:` entries, everyday touch and bystanders touching apart from the act have no limit, and a refused write is fixed by changing the shotlist, never by repeating it) - with optional
  modifiers in parentheses from the entry's fixed list (`explicit-acts`, "Modifiers"), a solo act on a `solo ...` position; when the beat's position does not match the staging
  (a lift against the vanity coded `standing face to face`), use the position whose support matches
  (`standing carry`, `edge of surface`, ...) - the server states it limb by limb in every shot of the
  act, so the `Pose:` lines must agree with it (who stands, who is lifted, what each faces). Otherwise omit both. A split beat's act goes on every shot whose frame shows
  the act being performed; its lead-up or aftermath shots carry `none` — never drop the act: at
  least one shot of the beat carries every act name of the beat (checked at the write: `beat 1.9:
  Sex act \`blowjob\` is on no shot of the beat`), with its `Contact:` points.
- **An act lasts until the people separate.** While the bodies are still joined - the act paused,
  interrupted, frozen mid-act ("frozen mid-thrust", "both freeze as a car arrives"), or a reaction
  shot during it - the shot keeps the act's `Sex act:` / `Sex position:` and its `Contact:` points
  (the groin contact included), even when its beat's act is over or its `Action:` is about
  something else. Set `none` and drop the contact only in the shot where they visibly separate (or
  a cutaway that shows neither of them). A `continue` shot during an act inherits the running take's
  act lines (state them again only when they change) unless its `Action:` separates them - words like "mid-thrust" next to `Sex act: none`
  are a contradiction the renderer resolves by showing NO act.
  The server shows the act ("must show") only when a `Contact:` entry touches an intimate part
  (groin, buttocks, breasts). A close-up whose contacts are hands on shoulders or fingers on a thigh
  keeps the `Sex act:` / `Sex position:` lines for the record, but the server then says NOTHING about
  the act to the renderer and loads NO act LoRA (the act words and
  the act LoRA draw an out-of-frame act into the frame). So curate NO act / position LoRA on such a shot's `LoRAs:` line
  (the write notes "act LoRAs not loaded (the act is out of frame)"): only the LoRAs for what the shot SHOWS
  (style, skin, the touched body part, the place).
- Act / position LoRAs: only for a shot whose act is SHOWN (an intimate `Contact:` entry in frame). Then curate them on the `LoRAs:` line like any other (infer from name and description which
  serve the act; rank them high; see "Act shots" in "Curated LoRAs" for the order; a third-person act shot
  also gets the krea2 act LoRAs on that line - the staging drafts render on krea2 and load them, the real
  keyframe renders ignore a LoRA of another family) and name the act and position exactly from the vocabulary in
  skill `explicit-acts`. If the catalog tags LoRAs with `sexActs` /
  `sexPositions`, the server adds a matching tagged LoRA when none of your listed ones covers the shot's act.
- **A lead-up shot's `Motion:` beats describe the approach, never the act's own motion.** A shot whose act is NOT shown (no intimate `Contact:` entry) - the people approach, position themselves, undress, touch elsewhere - lists only that approach and the contacts it really has; no beat of it performs the act's own movement (the rhythmic, thrusting or stroking motion of the act's body parts), because the clip would play it against a partner who is not in frame. The act's own motion is a beat of the shot that SHOWS the act with its intimate `Contact:` entry. A shot that states a `Sex act:` while its `Visible:` frames the act's contact region (a person's groin, buttocks or breasts the act uses) without that intimate `Contact:` is refused at the write (rule R40): list the intimate `Contact:` and show the partner's part in `Visible:`, or frame the region out (a tighter `Camera:` size, or a `Visible:` extent that excludes it).
- **A LoRA applies to a whole clip.** Consecutive shots are rendered as ONE multi-shot clip only when they request the same video LoRAs; a shot that does not request the act's LoRA (a lead-up) stays a clip of its own, so list a video LoRA only on the shots that need it.

### Writing rules per shot

Write each shot to these rules as you write it — do not re-check every shot against them in your
reasoning: `write_shot` validates the shot (R1–R20, keys, unreadable lines) and refuses with the
exact fix, `run_checks` and `draft_storyboard` judge the whole scene. Fix what a refusal names and
send that shot again:
- camera's eye — what the lens sees from the viewer's spot and facing in `Blocking:`:
  - everything `Frame:` puts in the background lies IN FRONT of the camera; a thing the viewer sits
    beside or has their back to (the doors behind their chair) cannot be in the background;
  - a garment still worn hides what it covers from this side: "bare back" seen from behind with an
    open coat on is impossible — take the coat off (`Wardrobe:`) or show the bare part from
    a side it is visible from;
  - the viewer's own seat, chair or bench is never an object in the frame (the camera sits in it):
    only their limbs per `Visible:`; never "the wicker chair in front of the camera";
  - a garment `removed:` in `Wardrobe:` is not mentioned anywhere in the shot (not held, not nearby);
  - nothing that must stay out of frame is named in `Action:` / `Blocking:` / `Pose:` / `Frame:` (not
    negated, not "behind the camera"): it is on `Out of frame:` only, and never a person;
- `Wardrobe:` `wearing:` / `removed:` items are plain garment nouns, comma-separated, no descriptions;
  a garment still on but displaced is `partly: <garment> (<end state>)`, in one list only, its extent
  shows where it is worn (R19), and a `continue` shot inherits it (a `cut` restates it where its extent shows it - your job);
- `State:`: every person whose visible state the action changed (wet, sweaty, messy) has it here and
  in every later keyframed shot that shows them while it lasts; a `continue` shot inherits it and says only
  what changed (an explicit `dry hair` rather than `(none)`), a `cut` restates it (your job);
- every `Visible:` entry has ONE extent (no "and", "then" or ", nude" inside the parentheses);
- geometry: everyone in frame is placed in `Blocking:` (spot + relative to the others and the viewer),
  the camera is at the viewer's eyes and its angle fits their posture (R20: lying never high angle /
  top-down, seated / kneeling never top-down), the viewer's `Visible:` detail is what `Blocking:` /
  `Pose:` show of them, a posture change is said in `Action:`, everything in one view is visible from the camera's
  spot, the `Contact:` is within reach, a `continue` shot keeps the running take's positions, every
  `Visible:` extent fits the `Camera:` size, and a limbs-only person has no `Wardrobe:` / torso wording;
  a POV owner in frame is `limbs` / `lower body` (lying: also `upper body`);
- every `Action:` and `Camera:` is the instant at 0 s: no `then` / `after` / `before` / `followed by` / `cut to` / arrows (the sequence lives in `Motion:` beats); every action of every beat is covered by a shot;
- every shot has `Beat:`; every beat has a shot; every beat's `Contact` is on a shot's `Contact:`
  whose touched parts the `Visible:` extents show (the viewer's lap / groin = `lower body`);
- partial undress of an outfit = the outfit key + `Wardrobe:` (`removed:` fully off, `partly:` still on
  but displaced) — also inside an undressing beat while a garment is still shown; `:nude` only when
  nothing is worn; `:none` on a clothed person is a defect named in the summary, its garments that
  come off still in `Wardrobe:`;
- `Camera:` is the opening framing only and opens with a standard framing size; the shot holds one place; a `continue` shot keeps the running take's `Location:` (inherited);
- `(view <id>)` on `Location:` / `Outfits:` / `Characters:` only with a listed view id; the shot's `Blocking:` /
  `Frame:` match the chosen picture's layout;
- the POV owner is "the viewer" in `Action:` / `Blocking:` / `Pose:` / `Frame:` — never by name,
  key, name word or as a figure, not even as an owner ("<owner>'s glass"); limbs-only people
  likewise only as their limbs in words;
- every beat's `Sex act` / `Sex position` is on the shot(s) that show it (nudity `allowed` only).

## 3 Plan each shot, then hand over — `plan_shot`, `draft_storyboard()`

One `plan_shot` call per KEYFRAMED shot (every shot except a `Transition: continue` shot, which has no keyframe: planning it is refused), right after that shot's `write_shot` was accepted (the plan is built
from the shot's lines): `plan_shot` takes ONE plan - the fields below at the top level - checks it
alone and stores it; a repeat for the same shot id replaces the stored plan. A refusal lists only that
shot's problems (an enum field names its allowed values): fix THAT plan and send it again CHANGED as the refusal names, never
resend it unchanged (e.g. an entity `contact_with` the shot's `Contact:` line does not state: drop it, or state the contact), never
touch other shots. Never put all shots into one call - a plan for every shot in one reply is too
long and one mistake forces a rewrite of all of them. A plan is tied to the shot's lines it was made
from: when you change a shot with `write_shot` after planning it, plan it again with a CHANGED plan
(an identical repeat is not stored again) - `draft_storyboard` refuses a shot whose lines changed
since its plan. A plan of a shot that is no longer in `shotlist.md` is dropped at hand-over.

When your tools include `run_checks`, call it once after the last `write_shot` was accepted and
fix every shot a rejected check names (`write_shot`, then `plan_shot` again for it, then
`run_checks` again) BEFORE `draft_storyboard`: the server renders as soon as the plans are handed
over, so a contradiction found later costs a full re-render. Then call `draft_storyboard()` with NO
arguments: it hands over the stored plans. The first call must have a plan for EVERY keyframed shot of
`shotlist.md` (a shot without one is refused by id - plan it and call again); a `continue` shot needs none and the
answer lists them ("No plan needed"). Per shot, the arguments
of `plan_shot` (the example shot s3-01 above):

```
{ "shot": "s3-01",
  "entities": [
    { "key": "character_wife", "kind": "person", "region": { "third": "centre", "depth": "background" },
      "facing": "camera", "gaze": "laptop", "posture": "seated", "support": "chair", "contact_with": ["laptop keyboard"] },
    { "key": "character_b", "kind": "person", "region": { "third": "centre", "depth": "frame-edge" },
      "facing": "away", "limbs": "forearms and hands" },
    { "kind": "object", "count": 1, "region": { "third": "centre", "depth": "midground" }, "facing": "camera" } ],
  "prompt": "Medium shot, eye level, first-person view from a seat at the kitchen table:
    [[character_wife]], ... seated across the table, head down, hands on the
    keyboard of an open laptop; at the lower edge the viewer's own forearms and hands resting on the
    table. <place in words>. <production style line>. No text or lettering." }
```

Other shapes: a crowd beside a principal = `{ "kind": "person", "count": 3, "extras": 20, … }`
(3 placed figures plus a loosely counted crowd); a shot with nobody in frame (`Visible: nobody`) =
`"entities": []` or only its animals / props, the prompt describing the place.

### Entities — fill them from `Blocking:`, `Pose:`, `Frame:`, `Visible:`

- Exactly one entity per key of the shot's `Characters:`, with that `key` (`kind` = what the
  design depicts: a person, an animal or a creature). Everything else that matters to the frame and
  has no design — extras, animals, props — is an entry without `key`, with its `kind` (`person` |
  `animal` | `creature` | `object`) and the exact `count` the frame shows; `extras` adds loosely
  counted background figures (a crowd). Entries without `key` never take a picture.
- `region.third` (`left` | `centre` | `right`) and `region.depth` (`foreground` | `midground` |
  `background` | `frame-edge`) come from `Frame:` and `Blocking:`; `facing` (`camera` | `left` |
  `right` | `away` | `down` | `up`) from `Blocking:` / `Pose:` — the server states it for every
  figure as a frame requirement ("Wife faces away from the camera"), so set it deliberately.
  `facing` is where the TORSO and hips point, never the head: a figure with its back to the lens
  who looks back over the shoulder is `away` (the head turn goes in `Pose:` and the prompt); only a
  figure whose chest is turned to the lens is `camera`.
  `facing`, `posture`, `support` and `region` describe the OPENING frame (0 s), never the end state of
  `Motion:`: a turn or move that happens during the shot is a `Motion:` beat, not the plan entity.
  The facing must fit the same person's `Pose:` / `support` (a person bent toward a feature faces it,
  not the opposite way).
- `gaze` = where the eyes are directed in the opening frame — REQUIRED for every person whose face is
  shown (facing `camera` | `left` | `right`, head in frame): `camera` (the lens), another person's key from
  `Characters:`, `off-frame left|right|up|down`, or a thing in words (`<thing>`). The server states it
  ("<Name> looks at <Other>, eyes level") and the take check asks it. In a shot / reverse shot (A looks
  at B, then B at A, same place) the two gazing bodies face opposite frame sides (`left` vs `right`) so
  the eyelines meet; the plan is refused otherwise.
- `motion` = where a moving figure is heading in this instant ("walking toward the doors"); omit
  for a still figure. The server adds it to the figure's facing line.
- `posture` = a person's body posture from `Pose:`: `standing` | `seated` | `kneeling` | `lying`.
  Set it for every person shown as a figure: the framing check judges a frame too wide by the cut-off
  body (ankles in a medium full shot) only for standing people.
- `support` = what they sit, stand or lie on, or are in, when it matters — name the container:
  "in the bathtub", "on the grey sofa" (the take check holds every figure to it). A close-up
  states `support` only when the support is in frame.
  A THIRD-PERSON act shot (a `Sex act:` and no `POV:`) ALWAYS names the anchor furniture the act uses
  in `support` ("on the bed", "against the kitchen counter", "on the sofa"): the two-stage keyframe
  route stages the act on it before the real people are composed in.
  `support_relation` = `{ "relation": …, "camera_side": … }` — HOW they stand to that `support`, when the
  SIDE of it matters (a counter, desk, bar, bed, wall, fence, gate, sill: anything a figure can be put
  on the wrong side of, behind or inside). Needs `support` (it is a relation TO it). `relation`: `on` |
  `in` | `at-front` (on its usable front) | `behind` | `beside` | `against` (touching it) | `under`.
  `camera_side`: `near` = the camera is on the figure's side of the support (nothing of the support
  between them and the lens), `far` = the support lies between the figure and the camera (the figure
  is seen over or across it). Read both off `Camera:` + `Blocking:`: where the camera stands relative
  to the support, and where the figure stands relative to it. The server states it in the prompt
  ("<Name> is in front of <support>, on the camera's side of it, nothing of it between <Name> and the
  camera") and the take check asks what the side looks like (body hidden or cut by the support /
  the support between figure and camera / within arm's reach). Leave it out when the side does not
  matter (a figure on an open floor, a chair that is not in the way). `camera_side` says where the
  lens is, the facing says where the figure looks: `at-front` facing the camera with `camera_side: far`
  is valid (the camera at a mirror or across the counter, the figure facing it over the support). For `against`, the facing says the rest: `away` = front to the support, `camera` = back to it.
  `contact_with` = who or what they touch, ONLY contacts the shot's `Contact:` line states (a person by
  key, a thing in the line's own words, e.g. `laptop keyboard`); a contact the line lacks is refused -
  add it to `Contact:` with `write_shot` first, or leave it out.
- The POV owner (`POV:`) is the camera. When their limbs are in frame (they are in `Characters:`):
  an entity with `region.depth: "frame-edge"` and `limbs` (matching their `Visible:` detail) — never
  a full person. With nothing of them in frame they are not in `Characters:` and get no entity.
- Pictures: the place; then one picture
  per figure (words-only people — the POV owner, limbs-only — take none). A shot needing more than
  the render workflow's image slots is not refused: the server leaves out the lowest-priority
  person and names them in words. To keep everyone pictured, split such a shot in `shotlist.md` by
  WHO is in frame (each part shows a subset; the rest is off-frame there), never by time alone.

### Prompt — the visible end state of the frame

The server appends the shot's own `Visible:` (as the exact people count), the viewer's body
(sex, skin tone, garments), `Blocking:`, `Pose:`, each figure's facing / motion, the `Wardrobe:`
state, the `State:` states, the `Contact:` points and `Frame:` lines to every prompt, under
`Frame requirements (authoritative - they override anything above):`. So the prompt is the scene
in your words: never repeat those lines and never contradict them. State NO people count in the
prompt ("exactly two people", "three of them", "alone") — the server states the one count; a count
of your own can only disagree with it.

- Describe what the opening frame SHOWS, never a process or a change ("wife seated, hands on the
  keyboard", not "the wife sits down and starts typing"). A prompt with `then` / `after` / `before`
  / `followed by` / `cut to` / an arrow is refused ("Close-up on her face then cut to hands" is two
  shots). Never put `Movement:`, `Transition:` or `Duration:` in it (a keyframe is a still).
- Write each shot's prompt from ITS OWN lines: never copy another shot's people, placeholders or
  who-is-where wording.
- Name every figure as `[[<design key>]]` (the entity keys, except words-only people), with their look and outfit
  in words and their place in the frame — no count. Never exclude anybody by name ("no <B>"
  summons him; the server's count excludes everyone else). Never write "Picture N" or number
  images; the server does.
- Add the shot's camera and framing, the place in words and the style line of the production
  (the medium / style of the story is kept verbatim).
- No speech bubbles, captions, signs or lettering unless the shot asks for them.
- Never name what must not be in the picture — not negated ("no <thing>"), not "behind the camera",
  not "out of frame": the shot's `Out of frame:` line is the only place, and the server keeps it out
  of the prompt. Describe what fills that part of the frame instead.
- Words-only people — the POV owner and anyone seen only by `limbs` — are never a
  placeholder or a name: "the viewer's own forearms and hands at the lower edge" (a `[[key]]` of
  theirs is refused).
- Describe the viewer only within their `Visible:` extent: for `limbs: hands` write the hands
  and nothing else; never name the viewer's garments above what the extent shows ("beige shirt
  open at the waist" in a `lower body` shot draws the shirt and chest). A garment of the viewer
  is always "the viewer's own"; never place it near another person's body.
- Wear state in the prompt is positive: what each person wears now ("wears only the navy
  trousers"), never "without the coat" or "the coat is off".
- Explicit acts and positions: copy the shot's `Sex act:` / `Sex position:` words (names in
  skill `explicit-acts`), only under the nudity policy.

`plan_shot` returns `shot <id> planned` or an `error:` for that shot. `draft_storyboard()` returns
`accepted: …` or an `error:` listing every problem; nothing was started in the error case. Fix the
plan of each shot it names with `plan_shot` — or, when a problem names a shot to add or fix, send that
shot with `write_shot` first, then plan it again — and call `draft_storyboard()` again (no arguments;
the stored plans of the other shots stay). Keep fixing and calling until it is accepted:
`task_complete` is refused while no plan was accepted.

## 4 Audit and hand over

- [ ] every KEYFRAMED shot of `shotlist.md` (all but the `continue` shots) has a `plan_shot` plan and the hand-over was accepted (re-read the file)
- [ ] ONE viewpoint per shot (`Camera:` = the opening frame; sequence words only in `Motion:` beats); on average fewer than 1.5 shots per beat; a `cut` shares its `Beat:` with the previous shot at the same place only for an exception of the cut list (named in its `Transition:`); each shot lasts 3 s up to the clip workflow's maximum
- [ ] every `Transition:` describes the step FROM the previous shot INTO this one (shot 1 `cut`; no
      "end of scene"; the first shot of a `new moment` / `parallel` beat is a `cut`)
- [ ] a continuous moment is `continue` shots (same place, people, moment) that state only their motion and what changes, at most 2 in a row after a keyframe, whatever the position, before a cut that re-anchors, never another place or view; another camera position on the same moment is `coverage` on the same side of the line, crossing it is an `arc` or a `cut` per the cut list, another place is a `cut`; a size change inside a shot is a performer-travel `Motion:` beat
- [ ] a position progression inside a take (an act or pose changing) is a `Motion:` beat `...; Sex position: <name>` (or `Body pose:`) of a catalog position on the SAME support as the shot's opening position; a support change (lying -> standing, a person becoming part of the position or leaving it) is a `cut` with its own keyframe, a person who only enters or starts touching is a continue; a `continue` changes position only by such a beat
- [ ] every take (opener + continues) sums to at most the clip maximum of the "Clip workflows" block (continues about 3-6 s); no shot of a take is sized at the maximum just because the maximum is allowed
- [ ] no `cut` repeats the Beat of an earlier shot at the same place and moment from another camera position (a side angle, a single, a reaction, an over-the-shoulder of the same action) - that is `coverage`, with its own `Camera:` and `Angle:` - EXCEPT where the cut list says otherwise (step 4 of the decision procedure): front <-> behind stays a `cut`. A coverage shot keeps the `Line:` side like any cut (no crossing it except by an `arc` in `Movement:`, a neutral on-axis shot, or a new `Line:` when the people moved)
- [ ] a dialogue / reaction sequence, or any re-framing of a beat from another camera position, is one take of the establishing frame plus `Transition: coverage <shot id>` shots (each with its own `Camera:` + `Angle:`, a shared `Beat:`, `from <t> s` inside the covered take) rather than restating cuts; `Angle:` words and keys follow `Visible:` / `Characters:`
- [ ] each configuration states a `Line: <keyA> - <keyB>, camera <left|right>` (a new one when people move; a new place resets it) and no cut crosses it except by an `arc` or a neutral on-axis shot; consecutive cuts at one place with the same people differ by an angle or a size step; `Cut on:` names a Motion beat of the previous shot; a configuration of 3+ shots has an establishing frame; a look that leaves frame is answered by the matching cut; a device's picture is `POV: diegetic <device>` with no posture
- [ ] every action a beat names is performed in a `Motion:` beat of some shot of that beat; a beat split by a forced `cut` (a body entering another medium, a support change) has the crossing action itself - the approach and take-off - as the departing shot's last `Motion:` beat, never a still hold before it
- [ ] every `Signal` of every beat is stated in the `Signal:` line of a shot of that beat (carrier overridden only to fit the framing), performed as a `Motion:` beat of the person (not `sound`; the signal's words written literally) and named in that shot's `Audio:` after the scene's atmosphere; a `detail` has an `Insert:` of its part; an acted face / hand signal is framed `medium` or tighter (a detail has no size floor); at most 2 `Insert:` lines per shot, each inside the shot's `Duration:`
- [ ] an oral act shows the giver's face and body joined (profile at the part, or the head down at the part with only the eyes raised - never the head tipped back or lifted, never top-down onto a bowed head); a person astride a face is shot from the rider's side or back (`Stage:` profile / away) with the contact in frame; act participants are nude by default - a `Wardrobe:` entry for one of them keeps no garment over the contact point; at least one person of a shown act is `back`, `upper body` or `full figure`
- [ ] a shot whose story is two or more people's bodies (embrace, carry, explicit act, group) opens at `medium full` (`full shot` only without an explicit act); tighter details are an `Insert:` or ONE person's `limbs` / `lower body` detail; a person partly inside or behind something is placed by where its edge crosses the body and how far they are from it
- [ ] every keyframed shot has a `Stage:` line written FIRST from a floor plan (camera spot, each person's spot and facing, surface orientation); `Blocking:` / `Frame:` / `Camera:` / `Expression:` agree with it: a person facing `away` is `back` with no expression, nobody stands in front of a person whose back is against a surface across the background, the camera side matches each profile, people who face each other are turned toward each other's frame side
- [ ] one nesting relation per pair, the same in `Action:`, `Pose:` and `Stage:`; one head direction per person that agrees with the `Expression:` gaze ("eyes on the lens" needs the head up or level, except a mouth kept on a contact point); a `State:` names a body part (`wet hair`, droplets on the shoulders), never "wet skin"
- [ ] a marking (tattoo, scar) appears in `State:` only where its body area is bare in frame - never "under sleeve" / "covered"
- [ ] every shot names its `Beat:`; every beat has a shot; every beat's `Contact` is on a shot
- [ ] with `Timing: beats`: `Action:` is the 0 s state; every shot has `Motion:` beats (no gaps, each at
      least 1 s, every figure and the camera covered, ending at `Duration:`), each `Dialogue:` line has a
      speaker key and a delivery and fits its time, and `Audio:` is the scene's, verbatim, on every shot (under `Grammar: takes` it starts with it and the signals the shot acts follow)
- [ ] with `Timing: beats`: every beat names its mechanics and end state; every `Wardrobe:` / `State:`
      difference to the next shot is performed by a beat of THIS shot naming the garment and where it
      ends up (R26), this shot's own picture lines show each person at the instant before their
      first beat (R27), and every shot ends on a held state: the last beat finishes the action and
      settles (or, for a steady action that keeps going into the next shot, is written `Ends: sustained` with no hold beat), a move toward the next action starts the next shot, the camera move ends on what the
      frame holds at the end, never on where the next action happens (R33); `Starts: under way` only after a shot that states `Ends: sustained` (R55)
- [ ] every `POV:` line names a posture; a first-person keyframe shows the viewer's hands / forearms entering from the bottom edge, never their head; a first-person-only run of more than about 15-20 s has a viewpoint change (a third-person angle of the same moment, an insert or a watcher's angle)
- [ ] the POV owner is only "the viewer" in `Action:` / `Blocking:` / `Pose:` / `Frame:` and the
      prompt (no name, key, placeholder or figure); no prompt copies another shot's people
- [ ] every POV owner's `Visible:` extent covers each part of their own body that `Pose:` /
      `Blocking:` / `Contact:` put in frame: hands resting on their own thighs or lap are `lower body`,
      never `limbs` (the judge fails every take whose frame shows more of the viewer than `Visible:`)
- [ ] every first-person act at the viewer's groin looks down at it (high angle, medium or closer,
      the partner never `full figure`) - the contact point is inside the frame
- [ ] no plan prompt states a people count (the server's frame requirements state it)
- [ ] every beat's `Sex act` / `Sex position` is carried by the shot(s) that show it (nudity
      `allowed` only)
- [ ] every kiss / embrace / carry / dance - and every catalog sitting, kneeling, leaning or walking
      pose - is on a `Body pose:` line (catalog name, keys in role order); `Pose:` agrees with it and
      with the `Sex position:`
- [ ] (a pose catalog exposed) every `Pose reference:` came from `use_reference` with the shot's CURRENT `Camera:` line, is
      eligible (solo: one person, no contact incl. the viewer; duo: third person, position matches, medium full or
      wider), its hands in `Pose:` follow the pick, and the import was checked with `describe_image`; otherwise no line
- [ ] every prop phrase is descriptive (`<colour> <material> <thing>`) and identical wherever it recurs; every shown person has a gaze target + screen side (`Expression:` / `Watcher:`); every `Pose:` is limb by limb with support, weight, facing, left / right and depth
- [ ] `draft_storyboard` was accepted; `design.json` untouched
- `task_complete(summary="Storyboard scene <n>: <N> shots handed to the server; open: …")` (1–3
  lines). The takes land afterwards; this hands the design to the person, it does not finish it.
- Retry drafting: keep the existing `shotlist.md`; `plan_shot` the shots the stop reason names -
  every keyframed shot when no plan was accepted before (the first accepted hand-over must cover them all) -
  then `draft_storyboard()`, then `task_complete`.

## Chat (after hand-over)

- Each message: `read_artifact` again; the current `shotlist.md` and file list are the truth (a
  missing take was discarded by the person).
- Shot changes (add, retitle, change lines): `write_shot` for each changed or new shot — the
  same id replaces its section, a new shot gets an id after the highest and lands at the end;
  `Transition` re-derived for shots whose predecessor changed; then `plan_shot` for each changed or
  new shot and `draft_storyboard()` (no arguments - it hands over only the shots planned since the last
  hand-over). A refused shot is not saved: fix what the refusal names and send it
  again, or say it failed. Removing or reordering shots is the one case for a complete
  `sandbox_write_file` of the whole file (all checks apply; a refusal keeps your text as a draft
  that `sandbox_edit_file` fixes).
- When you change a shot's lines with `write_shot` after its takes were rendered, plan it again
  with `plan_shot` before your next `draft_storyboard()`. Its picked take was rendered from the older
  lines: the studio marks it "Older shot lines", Finish warns about it, and `draft_storyboard`
  refuses a hand-over that leaves it out.
- "Another angle for shot 4" / a different pose: change the shot's lines, send it with
  `write_shot`, plan it with `plan_shot`, call `draft_storyboard()`. Never `wf_*` for a shot take.
- Who is visible follows the shot lines: change `Visible:` / `Characters:` / `Outfits:` first.
- A shot the person skipped is named in the tool answers ("skipped by the user - not rendered"). Leave it alone: do
  not fix, re-plan or re-render it, and do not ask for its pick - it is absent from the published storyboard. The
  person includes it again in the studio if they want it back.
- Reply in one short line naming what THIS turn wrote or handed over, then stop; never claim a
  change you did not make. Never pick, discard or finish — point to the studio.
