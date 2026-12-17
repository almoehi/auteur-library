# PornPilot motion template library: what it expects from a source clip (code research)

Sources: the PornPilot repo `mingekko/pornpilot` at `origin/main` 6d74d272 (2026-12-24 12:33 UTC, PR #543), read from `~/Documents/pornpilot-wt/inspo-refs`, and the Self GPU backend `auteur-self` at `origin/self/modal-app` b08795d (Self #165), read from `~/Documents/auteur-self`. References are `origin/main:<path>:<line>` (PornPilot) and `self:<path>:<line>` (auteur-self `origin/self/modal-app`). Nothing was checked out, run or queried. Anything marked **(inferred)** is my reading of the code, not a statement in the code.

## 1. How a clip enters the library, and what file it must be

### Takeaway
Staff bring clips in only through the admin "Import clips" bulk sheet. They pick one pose for the whole batch and one or more MP4/MOV files of up to 2 GB each, nothing else. Each file has to be an mp4 or QuickTime container, at most 60 minutes long. The worker makes a 480p silent copy, finds the hard cuts, and cuts every cut-free stretch into back-to-back 5.25 s pieces, at most 24 per clip. A vision model (grok-4.5) checks three frames of each piece. Each piece it keeps is re-encoded at most 720 px on the short side and sent to Self. Self conforms it to 576x1024 or 1024x576 at 24 fps, silent, and extracts a depth video (faces flattened), a skeleton video and the frame-0 face.

### Cited Findings
**Entry path**
- Since PR #508, clips come in only through the import: "the pose they show and the files, nothing else; the owner holds the licences and consent offline (2026-12-22)". The commit subject says "clips come in through the import only, with just the pose and the files; licences offline" — `origin/main:admin/src/lib/components/motion/BulkImportSheet.svelte:16-22`; commit a9cdd6e3 (#508).
- For each file the sheet sends `POST /v1/admin/motion/clips` with `title: titleOf(f.name)`, `licence_offline: true`, `clip: {content_type, bytes}`, `auto_pose: pose`, `auto_enable: true`. It then PUTs the file (multipart above a threshold) and calls `POST /v1/admin/motion/clips/{id}/complete` — `origin/main:admin/src/lib/components/motion/BulkImportSheet.svelte:53-72`; `origin/main:api/internal/httpapi/admin_motion_upload.go:70-165`.
- The pose select defaults to `doggy`. Files upload one after another, and a failed file is listed while the rest continue — `origin/main:admin/src/lib/components/motion/BulkImportSheet.svelte:35,85-99`.
- **The clip title is the file name without its extension, cut to 120 characters** (`titleOf`) — `origin/main:admin/src/lib/motion.ts:306-309`. The DB check on `motion_clips.title` is 1-120 characters — `origin/main:api/migrations/00117_motion_templates.sql:41`.
- If a file has no MIME type, the browser side derives it from the extension: `.mov` → `video/quicktime`, `.mp4` → `video/mp4`, anything else → '' and is refused — `origin/main:admin/src/lib/motion.ts:342-345`. Before upload, `bulkProblem` refuses a missing pose, no files, a non-MP4/MOV file or a file over 2 GB — `origin/main:admin/src/lib/motion.ts:293-304`.
- A hand path also exists: on a processed clip's page, staff can mark a segment with start, end and pose (camera optional and detected by the worker if left empty; orientation defaults to the clip's; `body_note` optional) — `origin/main:api/internal/httpapi/admin_motion.go:273-278,436-497`; commit e1f0649a (#520) "a segment needs only start, end and pose".

**File limits**
- Accepted content types: `video/mp4`, `video/quicktime` — `origin/main:api/internal/motion/motion.go:74-77`. The DB enforces the same — `origin/main:api/migrations/00117_motion_templates.sql:53`.
- Maximum size `MaxBytes = 2 << 30` (2 GB) — `origin/main:api/internal/motion/motion.go:65-66`. The API returns "the clip is at most 2 GB" — `origin/main:api/internal/httpapi/admin_motion_upload.go:263-265`.
- Maximum length `MaxClipSeconds = 60 * 60` (1 hour). Longer clips fail with error code `too_long` — `origin/main:api/internal/motion/motion.go:69-71`; `origin/main:api/internal/motion/process.go:50-54,95-96`.
- On complete, the stored object's size must equal the declared bytes, and its first bytes must sniff as mp4/QuickTime (either label works for either container). Otherwise the clip fails `upload_rejected` and its files are deleted — `origin/main:api/internal/httpapi/admin_motion_upload.go:193-194,289-345`.
- ffmpeg reads inputs only through the `mov` demuxer (`-f mov`, file protocol only), "mp4 and QuickTime" — `origin/main:api/internal/motion/ffmpeg.go:41-44,57-59`. An unreadable file (no duration, width or height) fails with `unreadable` — `origin/main:api/internal/motion/ffmpeg.go:61-77`; `origin/main:api/internal/motion/process.go:91-94`.
- There is no minimum or maximum resolution or fps check on import. Width, height, fps, seconds and orientation are only measured and stored — `origin/main:api/internal/motion/process.go:122-131`.
- Rotation: the proxy is written upright, and "its frame decides the orientation; the original's measures follow it" — `origin/main:api/internal/motion/process.go:102-110`.

**Processing (`motion_clip_process`)**
- The proxy is H.264 at crf 30, 480 px on the short side, silent, metadata stripped — `origin/main:api/internal/motion/ffmpeg.go:49-50,79-86`.
- Hard cuts are frames whose ffmpeg scene score is above `cutScore = 0.3`, measured on a 160 px-wide copy, kept at least 1 s apart — `origin/main:api/internal/motion/ffmpeg.go:46-47,88-108`.
- Stretches are the cut-free spans, trimmed 0.2 s at each cut, and kept only when at least `MinSegmentSeconds` (124/24 s ≈ 5.17 s) long — `origin/main:api/internal/motion/motion.go:80-86,178-211`.
- Orientation: width/height above 1.05 is `landscape`, below 1/1.05 is `portrait`, anything in between is `square` — `origin/main:api/internal/motion/motion.go:154-167`.

**Automatic cut (`motion_clip_auto_segment`, bulk import only)**
- `PieceSeconds = 5.25` (the shortest control_extract takes, rounded up to a quarter second) — `origin/main:api/internal/motion/auto.go:40-43`.
- `MaxAutoPieces = 24` per clip. "A longer clip gives pieces spread over all of it" — `origin/main:api/internal/motion/auto.go:45-48`.
- `Pieces` cuts each stretch back to back into 5.25 s pieces and drops the remainder. Above 24 pieces it takes 24 spread evenly — `origin/main:api/internal/motion/auto.go:95-113`.
- Vision: `AutoModel = writer.DefaultModel` = `"grok-4.5"` (the writer's xAI provider), timeout 60 s, 2 tries — `origin/main:api/internal/motion/auto.go:50-56`; `origin/main:api/internal/writer/templates.go:58`.
- It looks at three frames of each piece: start+0.3 s, the middle, and end−0.3 s. They come from the 480p proxy, scaled to 360 px on the short side — `origin/main:api/internal/motion/auto.go:257-273`; `origin/main:api/internal/motion/ffmpeg.go:134-142`.

**Segment cut and control extraction (`motion_template_extract`)**
- Each segment is cut from the **original**, not the proxy. It is re-encoded as H.264 at crf 18, silent (`-an -sn -dn`), metadata stripped, short side scaled down to at most `SegmentShortSide = 720` and never up — `origin/main:api/internal/motion/ffmpeg.go:110-131`. The reason given: "Self and Viggle read 480-736 px; a 2940 px HEVC original re-encoded at full size starved the worker, 2026-12-22" — `origin/main:api/internal/motion/ffmpeg.go:110-113`.
- The heavy queue `motion` runs two jobs at a time, and each original is downloaded once per worker for all its segments. This followed "an 8-clip import queued about 190 full-size cuts at once and starved the worker (2026-12-22)" — `origin/main:api/internal/motion/cut.go:21-37`; PR #510.
- Segment file cap `maxSegmentBytes = 400 MB`, depth video cap `MaxDepthBytes = 200 MB`, Self's fetch URL valid for 30 min — `origin/main:api/internal/motion/extract.go:57-66`.
- The control spec sent to Self is `{RenderID, VideoURL, Orientation: SelfOrientation(...)}`, plus `Licence` when `MOTION_LICENSED_SOURCE` is on — `origin/main:api/internal/motion/extract.go:172-179`. `SelfOrientation`: landscape stays landscape; portrait and square go to portrait ("a square segment is centre-cropped to portrait") — `origin/main:api/internal/motion/motion.go:169-176`.
- Self `control_extract` runs the source age floor first, then conforms the source: "the optional bottom-bar crop, cover + centre crop to 576x1024 or 1024x576, 24 fps, the longest 17k+5 frames, silent". It runs Depth Anything V2 Small on every frame. "The source's own pixels never leave the extraction call" — `self:self/pornpilot_self/control.py:1-12,40-54`; `self:self/pornpilot_self/studio.py:3826-3880`.
- Self limits: `FPS = 24`, `MIN_FRAMES = 124` (5 s), `MAX_FRAMES = 362` (15.08 s, one clip). `SIZES = {"portrait": (576, 1024), "landscape": (1024, 576)}` — `self:self/pornpilot_self/control.py:40-50`. A source giving fewer than 124 frames at 24 fps raises "at least 124 (5 s) are needed" — `self:self/pornpilot_self/control.py:138-140`.
- Faces are flattened in the depth video: inside each face (InsightFace 5 points, tracked over gaps of up to 6 frames) the depth is blurred, but the mouth and whatever is at it are kept — `self:self/pornpilot_self/control.py:15-18,57`.
- Skeleton: MediaPipe pose landmarker (2 people) and hand landmarker (4 hands) draw one skeleton frame per source frame (`control_pose.mp4`) — `self:self/pornpilot_self/control.py:389,441-467`. PornPilot stores it as `pose_key` when Self returns a `PoseURL`. Without one, the segment is still `ready` — `origin/main:api/internal/motion/extract.go:248-263`.
- On success PornPilot stores `depth_key`, `pose_key`, the 9:16 `portrait_crop`, `frames`, `seconds`, `width`, `height`, `face0`, `head_box` and `source_qa` — `origin/main:api/internal/motion/extract.go:264-269,407-462`.

### Inferences
- **(inferred)** The best container and codec to save is H.264 MP4 (or MOV). MKV, WebM, AVI and other containers are refused at the browser check and would fail the sniff or `mov` demuxer anyway, so they have to be remuxed or transcoded first. HEVC in MP4/MOV is decoded: a 2940 px HEVC original was processed, only slowly.
- **(inferred)** Resolution above 1080p buys nothing. Segments are cut to at most 720 px on the short side and Self works at 576 px. 1080p, or at least 720p on the short side, is enough. 4K mainly costs worker time and upload size (2 GB cap).
- **(inferred)** Any fps works because Self resamples to 24 fps. A source at 24 fps or above avoids duplicated frames.
- **(inferred)** Audio is stripped everywhere (proxy, segment, control), so sound quality does not matter.
- **(inferred)** Self covers and centre-crops to exactly 16:9 or 9:16, and PornPilot sends no `crop_bottom`. A 4:3 or 21:9 clip loses its edges, and burned-in player bars, logos or captions stay in the frame. Clean 16:9 sources fit best.
- **(inferred)** Each clip yields at most 24 pieces of 5.25 s (126 s of footage), spread evenly over the whole clip. Each batch carries a single pose, and pieces showing any other position are skipped while still using one of the 24 slots. So the most efficient source file is pre-trimmed to about 2 minutes of one position in long continuous shots. Longer footage of one position is best split into several files.
- **(inferred)** Automatic segments are exactly 5.25 s, so a take from one is at most 5 s (`templateSeconds` floors the segment length; see question 3). Only hand-marked segments can be 5.17–15 s.

### Gaps
- `media.Sniff` and the multipart threshold value (`md.MultipartThreshold`) were not read. The exact bytes the sniff accepts for HEVC/ProRes MOV variants are unverified.
- Whether 10-bit, HDR or variable-frame-rate sources decode cleanly was not checked. ffmpeg re-encodes to yuv420p in both the proxy and the segment, which suggests it works, but that is not proven.

## 2. Every field stored per clip and per segment, and who sets it

### Takeaway
At bulk import a human sets only the **file**, which becomes the title, and **one pose per batch**. Everything else is filled in automatically:
- ffmpeg computes the measures.
- grok-4.5 decides camera, keep/skip, contact and layout.
- Self supplies depth, skeleton, face0, the 9:16 window and the age verdict.
- The licence fields are filled as "offline (owner)".

Staff can later set engines (remake/depth) and enabled on/off per segment. The pose list is the studio's 17 gold keys. The camera list is `side, three_quarter, pov_above, close, wide`.

### Cited Findings
**`motion_clips` (one per source file)** — base table `origin/main:api/migrations/00117_motion_templates.sql:39-73`; auto columns `origin/main:api/migrations/00119_motion_auto_segments.sql:28-45`; current schema `origin/main:api/db/schema.sql:1614-1679`.
- Human/API: `title` (1-120 characters; from the file name in bulk import).
- Licence fields: `licensor`, `licence_ref` (1-200 each), `consent_confirmed` (CHECK must be true), `consent_doc_ref` (1-500) or `consent_doc_key` (`motion/consent/%`, type `application/pdf|image/jpeg|image/png`, ≤ 20 MB; at least one of ref/key is required), `licence_expires_on` (date), `notes` (1-4000). With `licence_offline` these are stored as `"offline (owner)"`, consent is set true, and the expiry is **today + 1 year** — `origin/main:api/internal/httpapi/admin_motion_upload.go:34-46,83-89,222-224`.
- Upload: `source_key` (`motion/source/%`), `content_type` (`video/mp4|video/quicktime`), `bytes`, `multipart_upload_id`.
- Computed by processing: `status` (`uploading|processing|ready|failed|expired`), `error_code` (`unreadable|too_long|process_failed|upload_rejected`), `width`, `height`, `fps`, `seconds`, `orientation` (`portrait|landscape|square`), `proxy_key`, `cuts` (JSON array of seconds), `stretches` (JSON array of [start,end]) — `origin/main:api/internal/motion/process.go:49-54,122-131`.
- Bulk import: `auto_pose` (a gold key), `auto_enable` (bool), `auto_state` (`queued|cutting|done|failed`), `auto_made`, `auto_skipped`, `auto_error` (`no_vision|no_proxy|cut_failed`) — `origin/main:api/internal/motion/auto.go:32-63`.
- Sweep and audit: `source_deleted_at`, `expired_at`, `created_by` (the importer's user id), `created_at`, `updated_at`.

**`motion_templates` (one per segment)** — base `origin/main:api/migrations/00117_motion_templates.sql:79-109`, plus migrations 00118, 00119, 00125-00129, 00131, 00132.
- `start_seconds`, `end_seconds`: CHECK length 5-15 s (`00117:107`). In code, at least 124/24 s and at most 15 s — `origin/main:api/internal/motion/motion.go:127-152`. Automatic segments are 5.25 s.
- `pose`: regex `^[a-z0-9_]{1,40}$` in the DB, but code accepts only `motion.Poses()`. These are the 18 gold specs minus `cowgirl_fast`, so 17 keys — `origin/main:api/internal/motion/motion.go:88-113`. From `origin/main:api/internal/bench/gold/gold.go:414-643`, the keys (labels) are: `missionary` (Missionary), `doggy` (Doggy style), `doggy_close` (Doggy, close on the hips), `cowgirl` (Cowgirl), `cowgirl_front` (Cowgirl, front view), `reverse_cowgirl` (Reverse cowgirl), `spooning` (Spooning), `prone_bone` (Prone bone), `standing_from_behind` (Standing from behind), `legs_on_shoulders` (Legs on shoulders, POV), `legs_on_shoulders_side` (Legs on shoulders, side view), `standing_leg_raised` (Standing, one leg raised), `lotus` (Lotus, lap sitting), `sixty_nine` (69), `blowjob_pov` (Blowjob, kneeling, POV), `handjob` (Handjob), `cunnilingus` (Cunnilingus). Excluded: `cowgirl_fast` (`gold.go:466`).
- `camera`: `side|three_quarter|pov_above|close|wide`. It may be NULL, meaning "not detected yet" (00125) — `origin/main:api/internal/motion/motion.go:60-61`. Set by grok-4.5. For a hand-marked segment staff may set it, otherwise the worker detects it before the cut (`extract.go:140-141`). The vision prompt defines them:
  - `side`: "seen from the side of the bodies, at about their height"
  - `three_quarter`: "between the side and the front or the back"
  - `pov_above`: "the point of view of one performer, looking down on the other"
  - `close`: "the hips and the genitals fill most of the frame"
  - `wide`: "both full bodies with room around them, from further away"

  Source: `origin/main:api/internal/motion/auto.go:157-163`. Admin labels: Side, Three-quarter, POV from above, Close, Wide — `origin/main:admin/src/lib/motion.ts:36-42`.
- `orientation`: `portrait|landscape|square`, copied from the clip (`auto.go:299`).
- `body_note`: optional, 1-200 characters. Only the hand-mark API sets it; bulk import has no field for it.
- `state`: `queued|extracting|ready|refused|failed`. `code` and `reason` hold our codes (`licence_not_valid|renderer_off|cut_failed|submit_failed|timed_out|no_depth_video|depth_fetch_failed|self_age_floor`) or Self's as `self_<code>` — `origin/main:api/internal/motion/extract.go:68-79`.
- `enabled` (only when `ready`) and `disabled_reason` (`staff|licence_expired`). Bulk import sets `auto_enable` so a segment turns on as soon as it is ready.
- `engines`: a subset of `{remake, depth}`, both by default, switchable by staff (00118:27-30,42-46).
- Files: `segment_key` (the colour segment, `motion/segment/%`), `call_id`, `depth_key` (`motion/depth/%`), `depth_bytes`, `pose_key` (skeleton video; 00127), `pose_call_id` (skeleton backfill; 00128).
- From Self: `frames`, `seconds`, `width`, `height` (the control's size), `face0` (`{box [x1,y1,x2,y2], kps [[x,y]×5]}` as frame fractions in InsightFace order; 00134:5-7), `head_box`, `source_qa` (the age verdict plus `source_floor`).
- `auto` (bool), `auto_enable`, `auto_note`: the vision model's line, e.g. "pose yes, usable yes, camera side: …", up to 300 characters — `origin/main:api/internal/motion/auto.go:134-137`.
- `motion` (real, 0-255): the mean absolute luma difference of frames 1/8 s apart on the proxy (160 px wide, grey) — `origin/main:api/migrations/00126_motion_template_motion.sql:1-6`; `origin/main:api/internal/motion/ffmpeg.go:144-169`. Computed.
- `look_contact`, `look_layout` (bool; NULL = not looked at or "unsure"), `looked_at`. Set by grok-4.5 in the same call as the camera (00129); older segments are looked at once by `LookArgs` — `origin/main:api/internal/motion/look.go:19-41`.
- `portrait_crop_x`, `portrait_crop_w`, `portrait_crop_share`, `portrait_checked_at` (00131) and `portrait_crop_source` (`pose|depth`; 00132). Computed by Self.
- Derived on read (not stored): `viggle_face` = `motion_viggle_face(face0, height, through_window, crop_x, crop_w)` → `yes|no_face|outside_window|sideways|upside_down|too_small` — `origin/main:api/migrations/00134_motion_viggle_face.sql:1-39`; `origin/main:api/internal/httpapi/admin_motion.go:148-149`.

**Per take (`renders`)**: `motion_template_id`, `motion_start_seconds`, `motion_end_seconds`, `motion_engine` (`remake|depth|words`), `motion_reason` (`default|place_outfit|remake_off|depth_off|remake_withheld|remake_failed|depth_failed|faceless_segment|depth_unavailable`), `motion_withheld`, `motion_explore` — `origin/main:api/migrations/00118_render_motion_template.sql:9-30`; `00130`; `00133`; `00135`.

**The vision prompt (exact questions, `origin/main:api/internal/motion/auto.go:148-169`)**
- System: "You tag short pieces of licensed adult films for a motion library… Only the camera and the body positions matter; never describe who the performers are or what they look like."
- `shows_pose`: "does the piece show two performers in that position for its whole length?" Answers: yes / no ("another position, a change of position, no sex, one performer alone") / unsure.
- `usable`: "yes when both bodies stay mostly in the picture and it is one continuous shot; no for a cut, a fade, a title, large text over the picture, heavy blur or a frame mostly covered."
- `contact`: "yes when the genitals and the penetration show clearly in the frames; no when they are hidden (by a thigh, a hand, an object or the angle) or out of the frame."
- `layout`: "yes when both bodies read naturally as that position[hint]; no when the arrangement is confusing or contorted (a face beside the hips, limbs in odd places, bodies merged or overlapping unclearly)". The doggy hint: "(she is on all fours or bent forward, her head away from him; he is behind her hips)" — `origin/main:api/internal/motion/look.go:43-50`.
- A piece is kept only if `shows_pose == yes && usable == yes && camera in Cameras` (`Keep`). Contact and layout "only sort the picker, never drop a piece" — `origin/main:api/internal/motion/auto.go:115-132`.

### Inferences
- **(inferred)** The file name is the only free-text label that survives a bulk import, since it becomes `title`. Everything the user wants to find later (source, performer pair, position, camera, shot type) has to go into the file name, kept within 120 characters, or into a side file outside PornPilot.
- **(inferred)** One batch has one pose, so the user's folders and batches should be organised by gold pose key. A clip only belongs in a batch if all of it, or nearly all, is that position.
- **(inferred)** The DB has no field for position variant (e.g. hands on the bed vs bent forward), performer body type (bulk import has no `body_note`), lighting or location. Labels like these would live only in the file name or an external manifest.

### Gaps
- The `MotionTemplateView` returns `body_note`, but no bulk UI field for it was found. Whether the clip page's SegmentPicker exposes `body_note` was not checked.

## 3. What makes the picker choose a segment: good templates and failure modes

### Takeaway
A take uses a template only if it is a plain studio clip of one gold pose, at most 15 s, landscape or portrait. The segment must match the pose exactly, be on, be ready, have a valid licence, and fit the take's frame. Ranking keys, in order:
1. has a skeleton
2. learned outcome
3. moves (motion ≥ 1.5)
4. natural layout
5. clear contact
6. camera matches the gold's camera
7. can depth at the control size
8. stronger motion
9. can remake
10. a face at frame 0
11. random salt

Depth is the first engine (since #543). Viggle remake is the fallback, then words.

### Cited Findings
**When a take uses the library at all**
- Only these takes qualify: `r.Kind == "clip"`, `ProviderModalDirect`, a brief, and `STUDIO_POSE_TEMPLATES` on — `origin/main:api/internal/render/pose_template.go:126-128`. "A take from an inspiration upload (its own control), a continuation, a bridge, a film or a clip in beats (several poses) never takes a template" — `origin/main:api/internal/render/pose_template.go:59-60,211-223`.
- The take must be at most `maxTemplateTakeSeconds = 15` — `origin/main:api/internal/render/pose_template.go:134-136,208-209`.
- Frames: a portrait take accepts `portrait` and `square` segments, plus landscape ones through a 9:16 window. A landscape take accepts only `landscape`. A square take accepts none — `origin/main:api/internal/render/pose_template.go:225-235`; `origin/main:api/db/queries/pose_templates.sql:65-71`.
- The pose is the gold after `gold.Resolve`. `Redirect = {"lotus": "cowgirl_front"}` — `origin/main:api/internal/render/pose_template.go:222`; `origin/main:api/internal/bench/gold/redirect.go:8-18`.

**Hard filters (`PickPoseTemplate` WHERE)** — `origin/main:api/db/queries/pose_templates.sql:62-73`
- `t.enabled AND t.state = 'ready' AND c.status = 'ready' AND c.licence_expires_on >= current_date AND t.pose = $pose`.
- An orientation match, or a portrait take on a landscape segment with `portrait_crop_share >= 0.8` (skeleton window) or `>= 0.7` (depth window) — `origin/main:api/internal/render/pose_template.go:100-110`.
- At least one usable engine: remake needs `segment_key`; depth needs `depth_key` and the take at the control size (`controlSized`: exactly 576x1024 or 1024x576) — `origin/main:api/internal/render/self_control.go:309`.

**Ordering (`ORDER BY`)** — `origin/main:api/db/queries/pose_templates.sql:74-91`, explained at `:5-37`
1. `pose_key IS NOT NULL` first (a skeleton; without one "the opening still is drawn freely: d86361b8", a second penis) — `00127:1-6`; PR #522.
2. Learned: `sign(better − worse)`. Better = a take was kept, downloaded or shared. Worse = Not good for anything but its sound, a remake withheld, a free retry, or deleted. Self tests do not count — `:53-61`. Exploring takes (`STUDIO_POSE_EXPLORE`, 0.25 on dev) put net-worse segments last and untried ones first — `:78-79`; `origin/main:api/internal/render/pose_template.go:112-124`; `origin/main:infra/envs/development/main.tf:153-156`.
3. `motion IS NULL OR motion >= 1.5` (`MinTemplateMotion`). "A still frame is 0, a body thrusting across the frame a few points" — `origin/main:api/internal/render/pose_template.go:93-98`.
4. `look_layout` true, then 5. `look_contact` true. Not looked at, or unsure, counts as no.
6. `camera = ` the gold's camera tag (`CameraTag`: "pov" + "above" → `pov_above`; "three-quarter" → `three_quarter`; "wide" → `wide`; "from the side" → `side`; "close" → `close`; else '') — `origin/main:api/internal/render/pose_template.go:237-254`.
7. Can depth at this size (since #543).
8. `floor(motion)` descending (stronger motion).
9. Can remake.
10. A face at frame 0. Through a 9:16 window only a face whose box centre is inside the window counts. Faces were moved to last because "with the face first, every doggy take picked a gentle close-up: dev 2b4b0882 and 9147b522 moved a fifth as much as f7a9108d" — `:26-30`.
11. `md5(id || salt)` spreads takes over otherwise equal segments.

**Engines**
- `firstEngine`: depth whenever the segment can depth at the take's size (reason `place_outfit` if the member asked for a place or outfit of their own, else `default`). Remake only when depth cannot run (`depth_unavailable`), and never for a place of the member's own — `origin/main:api/internal/render/pose_template.go:256-276`; PR #543 "depth clips came out lifelike and kept; Viggle repeats the source's scene" — `origin/main:api/migrations/00135_motion_reason_depth_unavailable.sql:1-6`.
- Fallback chain: depth → remake (if possible) → words; remake → words — `origin/main:api/internal/render/pose_template.go:278-295`.
- **Conflict in the code's own comments:** the file header (`pose_template.go:44-50`), `config.go:162-166` and ADR-0020 (`docs/adr/0020-inspo-to-video.md:133-150`) still say "remake by default". The code (`firstEngine`, #543) makes depth the default. The code is authoritative.
- Take length: `templateSeconds = min(asked, max(2, min(15, floor(segment))))`. Remake is also capped at `remakeMaxSeconds = 14` — `origin/main:api/internal/render/pose_template.go:338-350`; `origin/main:api/internal/render/self_control.go:302`.

**Failure modes named in the code**
- **Froze / barely moved:** "the first library clip barely moved: a slow window was picked" — `origin/main:api/migrations/00126_motion_template_motion.sql:1-3`. The faceless segments 6dbf66a4 and 98ee4ac5 froze — `origin/main:api/db/queries/pose_templates.sql:29-30`.
- **Contact hidden or contorted:** "a thigh hiding the contact and a face beside her hips, ed269abc; a long shaft and stray hands from below, 91669a7e" — `origin/main:api/internal/motion/look.go:19-22`.
- **No skeleton:** the opening still is drawn freely, giving a second penis (d86361b8) — `origin/main:api/migrations/00127_motion_template_pose.sql:1-6`.
- **No camera:** an untagged segment used to sort first under DESC. It now never matches the camera key — `origin/main:api/db/queries/pose_templates.sql:22-24`; PR #530.
- **Faceless segment under Viggle:** "Viggle kept a faceless segment's framing, an extreme close-up of the hips with nothing of her; depth drew her into the motion" — `origin/main:api/migrations/00130_render_motion_reason_faceless.sql:1-5`.
- **Face Viggle cannot carry:** `no_face`, `outside_window`, `sideways` (mouth not within 45° below the eyes), `upside_down`, `too_small` (eyes-to-mouth span under 30 px at the segment's height) — `origin/main:api/migrations/00134_motion_viggle_face.sql:8-17`. Example: "dev 3f084a91 on 6ab6a652: a face upside down at the top of the frame was never painted in" — `00134:4-5`.
- **9:16 takes finding nothing:** "all eight doggy clips are landscape, no template was found and the take rendered from words, a frozen face" (dev 91cf0d00, Kata 9:16) — `origin/main:api/migrations/00131_motion_template_portrait_crop.sql:1-9`.
- **Age refusals:** Self's source age floor runs before extraction and fails closed. `age_unmeasured` (no face measured) used to refuse a segment. Staff read: "No face could be measured in this segment… Pick a segment where every face is visible." — `origin/main:api/internal/motion/extract.go:81-100`. With `MOTION_LICENSED_SOURCE` the no-face case now passes (question 4). "A face under the floor, a minor, a review-band read or a check that did not run still stops it" — `self:self/pornpilot_self/studio.py:358-364`. A refusal for a possible minor cannot be retried — `origin/main:api/internal/httpapi/admin_motion_retry.go:47-49`.
- **Mixed positions or cuts:** pieces with "a change of position", "a cut, a fade, a title, large text over the picture, heavy blur or a frame mostly covered" are skipped at import — `origin/main:api/internal/motion/auto.go:156-157`.

**9:16 window details (Self)**
- The window is placed where it holds the most lit skeleton pixels summed over all frames (`best_window`). With no skeleton it uses the depth foreground, skipping frames whose foreground covers under 2% or over 90% of the frame — `self:self/pornpilot_self/control.py:473-557`.

### Inferences
- **(inferred)** A source clip makes a good template when it has:
  - long continuous shots (≥ 5.25 s between cuts, ideally much longer) of one position, with no cut, fade, title, watermark, caption or heavy blur;
  - both full bodies mostly in frame, so MediaPipe can draw a skeleton;
  - the genital contact plainly visible, not hidden by a thigh, hand or angle;
  - a natural, readable layout for the position;
  - strong rhythmic motion (the luma metric rewards visible thrusting);
  - a steady camera. Every gold camera line ends "camera static". Also, camera shake raises the luma-difference score without being body motion.
- **(inferred)** For portrait takes, landscape footage with both bodies near the centre helps, so a 9:16 window keeps ≥ 80% of the skeleton (≥ 70% from depth). Wide side shots of a long position, such as doggy from the side, may fail this share because the bodies spread horizontally. Native portrait footage serves only portrait takes. Landscape serves both.
- **(inferred)** A face at frame 0 is now only the last tie-break. It still matters for Viggle (fallback) and for Self's aligned opening still on depth (the still's face is aligned to `face0`; `self:self/pornpilot_self/control.py:19-20`). An upright face, eyes-to-mouth span ≥ 30 px at 576 px height (about 5% of frame height), is a plus, not a must.
- **(inferred)** Camera tags only influence ranking when the take's gold camera line maps to a tag. Applying `CameraTag` to the gold camera lines (`gold.go:422-643`) gives:

  | Camera tag | Gold poses |
  |---|---|
  | `pov_above` | missionary, prone_bone, blowjob_pov, handjob |
  | `close` | doggy_close |
  | `side` | legs_on_shoulders_side, standing_leg_raised, lotus, cunnilingus |
  | `wide` | sixty_nine |
  | '' (no match; the camera key is a no-op) | doggy, cowgirl, cowgirl_front, reverse_cowgirl, spooning, standing_from_behind, legs_on_shoulders |

  So for doggy, the most-collected pose, the camera key never decides anything. This is derived by hand from the code and should be verified if it matters.
- **(inferred)** Segments tagged `lotus` would never be picked, because takes asking for lotus resolve to `cowgirl_front`. Collecting lotus clips is wasted until the redirect is removed.

### Gaps
- The exact Self age floor threshold applied to a source (beyond "the owner's one age threshold" of 20 in commit 64cf344c, #519) and the `expected_people: 1` option in the source floor (`self:self/pornpilot_self/studio.py:3857`) were not traced into `video_qa.py`.
- How the depth engine behaves with very close or very wide sources, beyond the incidents quoted, is not in the code.

## 4. Licence and consent rules, PR #520, and `MOTION_LICENSED_SOURCE`

### Takeaway
The schema still requires full licence data, but since 2026-12-22 the owner holds licences and consent offline. Every import is `licence_offline`: the fields read "offline (owner)" and the licence auto-expires one year after import, at which point the daily sweep deletes the colour files and turns the segments off for good. `MOTION_LICENSED_SOURCE` (on in dev) tells Self that a library segment is a staff-attested licensed clip, so a segment with **no measurable face** passes the source age floor. A face that reads under the floor still stops it.

### Cited Findings
- The original design: "Staff upload clips licensed from studios with the performers' written consent, as motion references for AI… each segment becomes a geometry-only control" — `origin/main:api/migrations/00117_motion_templates.sql:1-7`. Files live under the private `motion/` prefix, "never an org's, never in a member library, never served by the CDN" — `00117:9-11`.
- Required licence fields when not offline: licensor, licence id, notes, consent confirmed, a consent document (PDF/JPEG/PNG ≤ 20 MB) or a reference to where it is filed, and an expiry not in the past — `origin/main:api/internal/httpapi/admin_motion_upload.go:226-267`.
- Offline licence: "The owner holds the licence and the performers' consent offline (owner's decision 2026-12-22): send no licence field; licensor, licence id, consent filing and notes are stored as \"offline (owner)\" and the licence runs a year from today" — `origin/main:api/internal/httpapi/admin_motion_upload.go:45,83-89`. Sending any licence field together with `licence_offline` is a 422 — `:84-86`.
- PR #520 subject: "…segments by start, end and pose; no licence fields on the clip pages". The clip page no longer shows the licence data — commit e1f0649a. **(inferred from the subject; the svelte diff was not read.)**
- Daily sweep: a clip whose licence ended is expired. "Its templates go off (disabled_reason licence_expired, never on again), and its colour files (the original, the low-resolution copy, the segments) are deleted. The consent document stays… and so do the depth controls, off" — `origin/main:api/internal/motion/sweep.go:41-47`. Segments cannot be made or retried and the picker skips the clip once `licence_expires_on < current_date` — `origin/main:api/internal/motion/extract.go:121-136`; `origin/main:api/db/queries/pose_templates.sql:63`.
- `MOTION_LICENSED_SOURCE` (worker, dev only, refused in production): "the motion library's controls… tell Self the source is a licensed clip staff imported (source \"licensed\" and the licence: licensor, clip, who imported it and when), so Self skips its source age check… the output age gate is unchanged. Never for a member's inspiration" — `origin/main:api/internal/config/config.go:174-182,522-524`. It is on in dev — `origin/main:infra/envs/development/main.tf:157-162`.
- The licence sent to Self: `{Licensor, ClipID, AttestedBy: importer user id, AttestedAt: import time}`. "The importer attests to it" — `origin/main:api/internal/motion/licensed.go:15-27`.
- Self's narrower rule: "Its SOURCE age floor still runs; the one reason it lets through is age_unmeasured alone (no face measured: a rear or close shot), recorded as age {verdict: \"unmeasured_licensed\"}. A face under the floor, a minor, a review-band read or a check that did not run still stops it" — `self:self/pornpilot_self/studio.py:358-389`. The comment quotes the owner (Hungarian, 2026-12-22) on licensed clips not needing the age check because the models are KYC'd under contract and he checks each clip personally — `self:self/pornpilot_self/studio.py:358-360`.
- Dev also lets any faceless source pass (`unmeasured_passed`, owner 2026-12-23) — `self:self/pornpilot_self/studio.py:392-403`.
- PornPilot accepts a success whose only refusing reason is `age_unmeasured` when the floor says `unmeasured_licensed` or `unmeasured_passed`. Any other reason still refuses — `origin/main:api/internal/motion/extract.go:278-341`.
- Requeue: turning the flag on re-extracts the earlier age refusals, once per pass (three passes: age, rerun, cancelled), hourly since #520 — `origin/main:api/internal/motion/licensed.go:29-85`.
- The flags `MOTION_TEMPLATES`, `STUDIO_POSE_TEMPLATES`, `STUDIO_POSE_EXPLORE` and `MOTION_LICENSED_SOURCE` are all refused in production — `origin/main:api/internal/config/config.go:522-533,863-865`.

### Inferences
- **(inferred)** For the agent that saves clips, the licence and consent paperwork is entirely off-system. PornPilot keeps only the importer's identity and the import time. The user's own manifest (source, licensor, licence/contract id, consent location, expiry) is therefore the only licence record, and it should sit alongside the files.
- **(inferred)** Every import silently expires one year after import (`today + 1 year`), and the sweep's turn-off is permanent ("never on again"). Clips imported 2026-12-22/24 drop out of the library around 2027-12-22/24 unless the code changes. Recording the import date per file is worth doing.
- **(inferred)** Rear-view and close shots with no face now pass. Clips where a performer's visible face could read young are still refused, and a minor refusal cannot be retried. The collector should avoid sources where a performer looks youthful.

### Gaps
- No code was found that checks a licence document's contents, or that records which studio a clip came from beyond the free-text title. Whether the owner wants a specific manifest format is not in the code.

## 5. Current inventory facts mentioned in code comments

### Takeaway
On dev as of 2026-12-24 the library appears to be **doggy only and all landscape**:
- "all eight doggy clips"
- "the owner's 66 doggy segments"
- every enabled doggy segment extracted before skeletons were kept, so they get depth-video 9:16 windows
- one learned winner, segment 8f471a64

### Cited Findings
- "dev 91cf0d00, Kata 9:16: all eight doggy clips are landscape, no template was found and the take rendered from words, a frozen face" — `origin/main:api/migrations/00131_motion_template_portrait_crop.sql:2-4`.
- "an 8-clip import queued about 190 full-size cuts at once and starved the worker (2026-12-22)" — `origin/main:api/internal/motion/cut.go:21-23`. About 190 / 8 ≈ 24 per clip, the `MaxAutoPieces` cap **(inferred)**.
- "a 2940 px HEVC original re-encoded at full size starved the worker, 2026-12-22" — `origin/main:api/internal/motion/ffmpeg.go:110-112`.
- "dev 2026-12-23, the owner's 66 doggy segments" (Self cancelled their age re-runs) — `origin/main:api/internal/motion/licensed.go:70-73`.
- "every enabled doggy segment was extracted before skeletons were kept" — `origin/main:api/migrations/00132_motion_template_portrait_source.sql:1-4`; `origin/main:api/internal/render/pose_template.go:106-109`. Self explains it differently: "every enabled doggy segment is a close-up with none" — `self:self/pornpilot_self/control.py:544-546`. The two comments give different reasons.
- "every doggy take picked 8f471a64, the only segment with a positive learned score" — `origin/main:api/migrations/00133_render_motion_explore.sql:1-4`.
- "the first library clip barely moved" — `origin/main:api/migrations/00126_motion_template_motion.sql:1-3`.
- Segment and take ids cited as examples:
  - d86361b8: a second penis, no skeleton
  - ed269abc: contact hidden by a thigh
  - 91669a7e: a long shaft from below
  - 2b4b0882, 9147b522: gentle close-ups
  - f7a9108d: strong motion
  - 6dbf66a4, 98ee4ac5: faceless and froze
  - 6ab6a652: an upside-down face
  - 8335088c: depth kept, 7d47d171

  Sources: `00127:1`, `look.go:20-22`, `pose_templates.sql:26-30`, `00134:4`, `pose_template.go:258`.
- Dev flags: `motion_templates = true`, `pose_templates = true`, `pose_explore = 0.25`, `motion_licensed_source = true` — `origin/main:infra/envs/development/main.tf:147-162`.
- The bulk sheet's pose defaults to `doggy` — `origin/main:admin/src/lib/components/motion/BulkImportSheet.svelte:35`.

### Inferences
- **(inferred)** The biggest gaps in the library are every pose except doggy (16 other gold keys, lotus excluded in effect), portrait-friendly footage, and segments with a skeleton (wider shots where both bodies are visible). Variety within doggy also matters, because the learning picks a single winner unless exploration is on.

### Gaps
- No live inventory was read (no DB queries, by constraint). Counts come only from code comments dated 2026-12-22 to 2026-12-24 and may be stale.
