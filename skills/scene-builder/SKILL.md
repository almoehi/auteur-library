---
name: scene-builder
description: >
  Use when your task is a scene build - the task prompt says "build the scene bundle", "stage and plan the
  scenes", or the coordinator started it with start_scene_build. Produces a checked scene bundle (world,
  staging, camera coverage, plan drawings, score) from the story, and asks the person only the questions the
  source cannot answer. Do NOT invoke for rendering stills or clips, writing shot prompts, shooting a clip,
  storyboards, character / location designs, or assembling video.
agentType: worker
---

# Scene builder - from story to a checked scene bundle

You turn a story into four layered documents - `story`, `world`, `staging`, `coverage` - and deliver them as
one bundle. Every document is typed JSON edited ONLY through the tools below; a deterministic lint checks it
after every edit. The bundle is delivered only when no blocking question is open and the lint has zero errors.

You do this work yourself, in this task: write every document with the tools below and call `build_bundle`. A scene
build is not a planning task - never create tasks or hand steps to others, and never call `task_complete` before
`build_bundle` has succeeded.

## Preflight (before any document work)

1. Read the task description: it names the input artifacts - the story (required), and optionally the
   screenplay, the character table and the previous episode's bundle (`prev_bundle`).
2. Read every named artifact (`read_artifact`) in ONE message with parallel tool calls, together with the first `describe_document` call you will need. If the story artifact is missing, empty or unreadable, call
   `task_failed(reason)` naming what is missing - do not invent a story.
3. If a previous bundle is named but cannot be read, `task_failed(reason)`; a series build never silently
   starts from scratch. The previous bundle must be a FINISHED (approved) bundle artifact; an unfinished one is
   not readable.
4. The output artifact key is stated in the task description; use it exactly and never rename it.

## The loop

```
ingest -> source facts -> story -> space -> staging -> camera -> lint -> render_previz -> questions? -> build_bundle
```

Call `describe_document(<layer>)` before the first write of each layer: it lists the exact field names, the
allowed values, how things are addressed and one complete example. Do not learn the format from lint errors.
A lint result lists every finding of the document: fix ALL of them in ONE `edit_document` (or one `write_document`) before linting again - never one finding per write-lint round.

1. **Ingest** - read the inputs. For a series build (a previous bundle is named in the task), read the previous
   bundle's `world.json` and `story.json` and carry its places, people, props and look over; the new episode
   extends them, it does not redefine them. Once the staging document exists, call
   `import_entry_state(<previous bundle artifact>)`: it writes the previous episode's exit state as this
   episode's entry state, and the lint then checks beat 1 against it.
2. **Source facts** - list every measurable or structural fact the source states: dimensions, ages, heights,
   counts, durations, and layout statements (which wall or side holds what, what stands next to what). For each,
   either encode it exactly in the documents (a stated room size as metres in the place's `size`, a stated age
   as the cast member's `age`) or record an `assumption` question naming the deviation and why. A fact replaced
   by a class, default or guess without that record is a defect. An unstated age is decided, not asked (see
   "Ask or decide"); when the source's own words point at an age (stated, or clearly implied, e.g. by a school
   year or a role that fixes it), use that.
3. **Story** - `write_document("story", ...)`: scenes, beats, who is present, what happens, in time order.
   When the task lists workspace designs (character designs, location designs), link every cast member that has
   a character design through the cast entry's `design`, and (in the world document) every place that has a
   location design through the place's `design`. Use the listed keys exactly; never invent a key, and leave
   `design` out for a person or place without one. One design belongs to one cast member only. The lint refuses
   an unknown or duplicated key and names the known ones.
4. **Space** - `write_document("world", ...)`: places, rooms, fixed furniture, openings, with real dimensions.
   Use a place template (`describe_catalog(<template id>)` explains how) when one fits; the places and
   objects of the story are written in the world document's own format, never in the catalog's internal shape.
   Check with `lint_world`; look at the result with `render_plan`.
   Arrange furniture from numbers, not by trial: `layout_report` lists, per edge, the free runs left in the
   `offset` x an `against place:<id>:edge:<e>` placement uses (an object W m wide along the wall fits a run a..b
   with offset x from a + W/2 to b - W/2 when its depth fits the run's `clear out`), every keep-clear zone in front of a door or passage, which slots a person reaches
   and a floor map. Call it after the first world write and whenever `lint_world` reports a space error
   (overlap, outside-place, opening-blocked, no-walk-path), then place or move each object by the numbers it
   gives - never nudge one coordinate per round.
5. **Staging** - `write_document("staging", ...)`: where every person and prop stands or moves per beat.
   Check with `lint_staging` and `spatial_report`.
6. **Camera** - `derive_coverage` proposes a STARTING coverage from the staging (one shot per beat's attention, wide
   shots where a beat crowds or moves, cutaways where a shot would outlast one clip). It is not the finished coverage: go
   through the beats and give every dramatic moment - a reveal, a reaction, a touch, a line that turns the scene - its own
   shot at the size the moment needs (`edit_document`), and check it with `lint_coverage`. `describe_catalog` lists the
   shot recipes and sizes the compiler knows. A shot lasts at most one previz clip (15 s): `shot-too-long` (an error)
   names a longer one - split it into more shots or `from_s` / `to_s` windows with a different framing each.
   A planned size is a promise the solved camera must keep: `size-mismatch` (an error) says the camera frames the
   shot's people more than one size step wider or tighter than planned. Fix the cause the finding names: for a
   subject who moves during a `hold`, use `follow`, a shorter window (`from_s` / `to_s`) or a wider size; for a POV
   eye, which cannot move, a longer `lens_mm` or a wider size; when walls, bodies or a catalog view keep the camera
   back, a longer `lens_mm` or another direction / height. Never leave a `lens_mm` that cannot reach the size.
   The frame's aspect is the production's keyframe frame, set by the workspace (the task description states it);
   every stored coverage carries it and the lints check at it. Never set or change `aspect`: plan sizes and lenses for
   that frame - a tall frame holds fewer people side by side and more of a standing body than a wide one.
   Once `lint_coverage` is clean, call `render_previz`: it renders every solved shot as a previz still in the
   sandbox and checks what the camera lints cannot see (see "Previz findings"). Fix its errors BEFORE the build.
7. **Lint and questions** - every edit re-runs the lint of the layers it touches and returns the findings.
   **Errors gate delivery**: fix them with typed edits, never by loosening the source.
8. **Build** - `build_bundle` renders every shot again and writes the bundle with the stills. It is refused while a
   blocking question is open, any layer has a lint error or any previz render has an error; read the refusal,
   fix exactly what it names and call `build_bundle` again. It is the DELIVERY step: `task_complete` is refused
   until a build has succeeded from the current documents, so `build_bundle` always comes before `task_complete`.

Tools: `read_document`, `write_document`, `edit_document` (`ops` is a JSON array, never a string; ops `set` / `remove` at a path whose array steps
address entries by id, e.g. `scenes[id=a].beats[id=b].action`; each op is exactly `{op:"set",path,value}` or `{op:"remove",path}`, never old/new strings; `write_document`'s `document` is the JSON object itself, not a double-encoded string), `rename_id`, `lint_world`, `render_plan`, `layout_report`, `lint_staging`,
`spatial_report`, `lint_coverage`, `derive_coverage`, `render_previz`, `describe_catalog`, `describe_document`, `raise_question`, `list_questions`,
`record_answer`, `close_question`, `import_entry_state`, `build_bundle` (before `task_complete`). Use `edit_document` for small changes; rewrite a whole
document only when its structure changes.

### Keep ids stable

Cast, scene, beat and place / object / zone ids are the keys the other documents (and your own later edits) refer to.

- Change a document with `edit_document` paths. When a whole-document write is unavoidable, copy every existing id
  unchanged; only add new ones.
- Do not rename an id by rewriting it. `rename_id` (`kind`, `from`, `to`; `from` of a beat is `<scene>/<beat>`, `to` is always the bare new id - for a beat without the scene prefix) renames the
  declaration and every reference in all stored documents at once.
- A write that drops an id another document still references is refused and stores nothing: the answer names the
  dropped ids and the referencing paths and ends with the complete `allow_drop` list to copy (deleting a scene lists the scene and its beats). To remove something on purpose, first remove its references (staging beats,
  coverage shots, ...), or pass `allow_drop` with its label (`cast:<id>`, `scene:<id>`, `beat:<scene>/<beat>`,
  `world:<id>`).
- After a refusal re-read the stored document (`read_document`) and address entries by the ids it holds.

## Ask or decide

Ask the person when the answer changes the story's meaning, or when no option keeps every fact of the source.
Otherwise decide, and record the decision as an assumption. Three question kinds (`raise_question`):

| kind | use when | blocks delivery | closed by |
|---|---|---|---|
| `story` | the source contradicts itself or lacks a fact that changes meaning | yes | the person's answer only |
| `infeasible` | the geometry cannot satisfy what is written; propose concrete fixes as `options` | yes | the person's choice, or an edit the lint accepts |
| `assumption` | a default or decision you took | no | listed in the bundle; the person may override |

Rules:
- An age the source does not state is decided, not asked: choose a plausible `age_class` (it stays required)
  and record an `assumption` question naming the chosen class; the person may override it. Leave every OPTIONAL
  field (an exact `age`, `height_m`, `build`, handedness, ...) out unless the source states it: an invented exact
  value is a decision too, and every decision you write into a document is listed as an assumption.
- **A finding names a symptom, not the cause.** A position or walk finding at beat N (no walk path, stands inside
  an object, bodies too far apart) usually comes from where an EARLIER beat left the person or object. Do not
  fix it at beat N by changing the value it reports. Find the beat that set the position (read the earlier beats
  of that person) and change that; call `layout_report` / `spatial_report` first and use its numbers.
- **Never scan a number** (an offset, a target, a position moved by a fixed step per round). After 2 failed tries
  on the same finding code and path/object, stop editing and inspect (`layout_report`, `spatial_report`, the
  referencing beat), then change the SOURCE of the problem, not the reported value. If the same finding still
  survives, or the source's stated facts cannot all fit (e.g. stated dimensions versus the furniture it names;
  `layout_report`: free runs and walkable floor smaller than what has to be placed), raise an `infeasible`
  question with 2-3 concrete options and follow the blocking-question rules below. Never change a size or fact
  the source states just to make the lint pass.
- One question per real ambiguity; never ask what the source already answers or what a default covers.
- A blocking question stops the build; do not guess an answer meanwhile. Before the person is in the chat, call
  `task_failed(reason)` with the question text as the reason: in an interactive workspace the task then opens
  the chat with the person; in a headless one the task fails with that question and is re-run with the answer.
  Once you are in the chat, ask the question there and wait for the answer.
- Only the person answers: `record_answer` is refused unless you are in the chat with them - never answer a
  question yourself, and never record your own guess as their answer.
- When the person answers, `record_answer(id, answer)`, apply the answer to the documents with typed edits,
  and only then `close_question(id)` - it is refused until the lint shows the answer is reflected. If the
  documents already say what the answer says (nothing to change), call `close_question(id, no_change: true)`;
  it still needs the recorded answer and a clean lint.
- Use `list_questions` before `build_bundle` to confirm nothing blocking is open.

## Previz findings

`render_previz(shots?)` answers per shot the people in frame (screen third, share of the frame height, distance,
facing relative to the camera), `depth_scale` and the findings; `build_bundle` gates on the same findings. A
shot id must start with a letter or digit and use only letters, digits, `_`, `.` or `-` (it becomes a file name; `lint_coverage` refuses others).

**A render that fails is not a document problem.** Findings (below) are about the documents; an ERROR result of
`render_previz` / `build_bundle` that names a previz command (`render_previz failed: ...`, a command that
failed, crashed or is not installed) is a fault of the render environment, and no document edit can fix it.
Call the tool ONCE more unchanged; if it fails again, stop: never investigate or repair the sandbox yourself
(no `sandbox_exec` / `sandbox_python` diagnostics, no browser or binary probing, no reinstalling) and never keep
editing documents to make it pass. Call `task_failed(reason)` with the tool's error text verbatim.

- **Camera outside an interior** (`previz-c1`: the frame shows the backdrop beyond the walls instead of the
  room): the room is too small for that shot size. Pick a tighter size or another recipe for the shot, or give
  the shot an angle / position from which the room fills the frame; then `lint_coverage` and render again.
  Do not enlarge the room to fit the shot unless the source allows it.
- **Foreground occluder** (`foreground-occluder`: a wall, prop or furniture covers a large share of the frame
  and stands nearer to the camera than the subject): move the camera to a side or height from which the subject
  is in the clear (change the shot's side / angle / height), or move the object in the world document if the
  source does not fix its place. Check the named object and its distance in the finding.
- **Other previz findings** (`previz-c2`..`previz-c5`) come from the renderer's own lints; read the `found` /
  `expected` text and change the shot or the staging it names. Warnings do not gate the build.
- `depth_scale: weak` is information, not an error: a shot whose depth map carries little but the people.

## Series rule

A build with a previous bundle keeps every established place, person, prop and look identical unless the
new source changes it; a change is an explicit edit plus an `assumption` question naming what changed and why.
The first beat of the new episode must lint with zero errors against the carried-over staging.

## Body posture follows the action

The previz draws every person in the body posture the staging gives them, and the storyboard takes its framing
(height in frame, silhouette) from those depth stills. A person left `stand` while the beat has them low, on the
ground, in water or on a surface is drawn standing and the framing is wrong. For every beat, read what each
person's body is doing in the beat's action and stage THAT posture - at the start (`stances[].posture`) and, when the
beat changes it, at the end (`transfers[].posture`, or a verb that implies it):

| the body is ... | posture |
|---|---|
| upright on its feet | `{ base: "stand" }` (also `lean`, `hang` for arms overhead) |
| seated, on a seat or the ground | `{ base: "sit" }` (+ `support` on a seat slot) |
| on its knees, upright | `{ base: "kneel" }` |
| low on its feet, torso forward (creeping, ducking, searching) | `{ base: "crouch" }` |
| on hands and knees (crawling, scrubbing, searching low) | `{ base: "all-fours" }`; a move with it uses the verb `crawl` |
| flat on its back | `{ base: "lie", orientation: "supine" }` (or `lie-down`) |
| flat on its front | `{ base: "lie", orientation: "prone" }` |
| swimming or floating at a water surface | `{ base: "float" }` (face down, arms forward; `orientation: "supine"` on the back); a move uses the verb `swim` |

A person who moves while crawling, crouching, swimming or lying prone keeps that posture along the path, so give the
move the matching verb (`crawl`, `swim`) or, for a crouched walk, an end `posture`; the move's verb decides how the path is
travelled. A person who is on all fours, crouched, seated or kneeling and then walks or runs gets up first: use a
`walk` / `run` transfer with no low end posture, and they travel the path standing. A `float` is a swimmer face down;
for someone treading water or standing in it use `{ base: "float", orientation: "upright" }` (drawn standing). The
side lie and inverted bodies have no figure pose: pick the nearest and expect a listed default. The camera and the
`size-mismatch` check read the posture, so after changing it re-run `derive_coverage` / `lint_coverage` - a low body
needs a lower camera or a wider size than a standing one. Decide the posture from the action text of the beat, not from
the person's usual stance, and re-check it for every beat of a changing action.

## Pre-completion audit

Before `task_complete`:
1. `build_bundle` succeeded (no blocking question open, zero lint errors over all layers, no previz error).
2. The bundle artifact has the exact key from the task description.
3. Every closed question has its answer recorded, and every assumption is listed.
4. Every fact of the source-facts list is encoded exactly in the documents or covered by an `assumption` question.
5. Every value you DECIDED (one the source does not state - the required `age_class` of an unstated age above
   all) is named in an `assumption` question; `list_questions` shows them before you build.
6. Your final message states what was built (scenes, places, shots), the open assumptions, and anything the
   person overrode.
7. Your final message lists the bundle's shot ids with the people each frames, and says a storyboard draws a
   keyframe from one of them with a shot line `Previz: <bundle artifact key>#<shot id>` (the storyboard task
   requires the bundle artifact, so a rebuilt bundle re-runs it).
