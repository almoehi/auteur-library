# Labeling (tagging) scheme for source clips used as motion templates (pose/depth driving videos)

Scope note: research done 2026-12-24. Sources are arXiv papers, project pages and dataset documentation. No adult websites were visited. Older sources are marked with their year. "Inference" items are my own synthesis from the cited findings and are not claims made by the sources.

## 1. Camera taxonomies from film/video research (shot scale, angle, height, movement, viewpoint) and which have good inter-annotator agreement

### Takeaway
Shot scale is the best-defined, most reliably labeled camera field: 7–9 ordinal classes anchored to how much of the human body is in frame. Human agreement is moderate on exact class (Fleiss κ 0.64; pairwise F1 67.5) but very high within one class (95.4%). Camera movement needs a primitive-based vocabulary (pan/tilt/roll, dolly/truck/pedestal, zoom, arc/tracking) plus a separate steadiness scale and an explicit "not sure" option (CameraBench 2025). None of the major benchmarks defines subject-relative viewpoint (front/side/back), so that field has to be borrowed from person-attribute datasets or defined in-house.

### Cited Findings

**Shot scale (size): vocabularies**
- MovieShots (ECCV 2020, older): 5 scale classes, long shot (LS), full shot (FS), medium shot (MS), close-up (CS), extreme close-up (ECS). Scale is defined by how much of the subject figure is in frame. 46K shots from trailers of 7,858 movies. — [MovieShots project page](https://movienet.github.io/projects/eccv20shot.html); [arXiv 2008.03548](https://arxiv.org/pdf/2008.03548)
- MovieShots movement has 4 classes: static, motion, push, pull. The supplement says static is used when the annotator cannot clearly judge the movement direction. — [arXiv 2008.03548](https://arxiv.org/pdf/2008.03548) (via search excerpt; I could not decode the supplement PDF, [ECCV supp](https://www.ecva.net/papers/eccv_2020/papers_ECCV/papers/123560018-supp.pdf))
- CineScale (2021, older): 10 codes. 0 Foreground Shot (FS), 1 Extreme Close Up (ECU), 2 Close Up (CU), 3 Medium Close Up (MCU), 4 Medium Shot (MS), 5 Medium Long Shot (MLS), 6 Long Shot (LS), 7 Extreme Long Shot (ELS), 8 Insert Shot (IS), 9 Not available (NA). 792K frames (1 fps) from 124 films by six directors. — [CineScale shot scale page](https://cinescale.github.io/shotscale)
- ShotBench (2025): shot size uses 7 terms, Extreme Close Up, Close Up, Medium Close Up, Medium, Medium Wide, Wide, Extreme Wide. — [ShotBench arXiv 2506.21356](https://arxiv.org/html/2506.21356)
- "A Framing Problem" (Ledo & Brudy, 30 Nov 2026) defines 7 categories by body coverage: extreme close-up (only a small part of the face or body); close-up (head/face fills most of the frame); medium close-up (head and shoulders/upper chest); medium (about waist-up); medium wide (about knee-up or mid-thigh-up); wide (full person plus meaningful environment); extreme wide (person small, environment dominates). — [arXiv 2612.00116](https://arxiv.org/html/2612.00116)
- Camera-distance study (2026): 7 ordinal classes with apparent distance in feet, using the body as the implicit measure. XCU <~1 ft; CU ~1–3 ft; MCU ~3–5 ft (shoulders up, cut near chest); M ~5–7 ft (waist up, cut near thigh); ML ~7–10 ft (knee up); L ~10–25 ft (whole body plus environment); XLS >25 ft. There is also one non-ordinal class (intertitles). — [arXiv 2609.31734](https://arxiv.org/html/2609.31734v1)

**Shot scale: agreement**
- CineScale: two independent coders labeled all 124 movies and a third person adjudicated disagreements. Fleiss' κ = 0.64 (95% CI 0.635–0.643), which the authors call "sufficient inter-rater agreement". — [CineScale page](https://cinescale.github.io/shotscale)
- Camera-distance study: pairwise F1 = 67.5 for multi-label distance annotation and within-one agreement = 95.4%. Almost all disagreements are between adjacent categories, e.g. M vs ML. — [arXiv 2609.31734](https://arxiv.org/html/2609.31734v1)
- MovieShots: professional annotators, three annotation rounds, 95% annotation consistency. Inconsistent shots were filtered out. No κ is reported. — [arXiv 2008.03548](https://arxiv.org/pdf/2008.03548) (search excerpt)
- MovieNet (2020, older): each shot's style was annotated three times "to ensure a high annotation consistency". No statistic is in the excerpt. — [arXiv 2007.10937](https://arxiv.org/pdf/2007.10937) (search excerpt)
- I found no source reporting Cohen's κ for shot-scale annotation. — (search: [results](https://cinescale.github.io/shotscale))

**Camera angle / framing (ShotBench, 2025)**
- Camera angle has 5 terms: Aerial, Overhead, Low angle, High angle, Dutch angle. There is no explicit "eye level" term. — [ShotBench](https://arxiv.org/html/2506.21356)
- Shot framing has 7 terms: Single, Insert, 2 shot, Group shot, Establishing shot, Over the shoulder, 3 shot. — [ShotBench](https://arxiv.org/html/2506.21356)
- Other dimensions: lens size (Long Lens, Wide, Ultra Wide & Fisheye, Medium), lighting type (12 terms), lighting condition (10 terms, e.g. Side light, Backlight, High contrast, Silhouette, Soft light), composition (6 terms). The paper does not say these lists are closed sets. — [ShotBench](https://arxiv.org/html/2506.21356)
- Camera movement has 16 terms: Push in, Pull out, Boom up/down, Pan left/right, Tilt up/down, Zoom in/out, Static, Move left/right, Arc, Camera roll, Dolly zoom. — [ShotBench](https://arxiv.org/html/2506.21356)
- ShotBench reports no inter-annotator agreement. Candidate labels came from ShotDeck metadata and were verified by trained annotators with expert audits. For video, annotators marked the start/end of camera-movement intervals. — [ShotBench](https://arxiv.org/html/2506.21356)

**Camera movement (CameraBench, 2025)**
- The taxonomy is built from motion primitives:
  - Motion type: none / simple (clear, consistent) / minor (subtle) / complex (ambiguous or conflicting).
  - Steadiness: static, no shaking, minimal shaking, unsteady, very unsteady.
  - Translation: dolly in/out, pedestal up/down, truck left/right.
  - Rotation: pan, tilt, roll (CW/CCW).
  - Intrinsic: zoom in/out.
  - Object-centric: arc; tail-, lead-, side- and aerial-tracking; tilt/pan/arc-tracking; subject made larger/smaller in frame.
  - Speed: slow/regular/fast.
  - Effects: dolly-zoom, motion blur.
  - Scene movement: static / mostly static / dynamic.

  — [CameraBench arXiv 2504.15376](https://arxiv.org/html/2504.15376)
- CameraBench labels translation in a ground-centric frame by default, with a separate camera-centric pass for dolly/pedestal. Object-centric moves are labeled relative to the subject. Rotation and zoom are camera-based. — [CameraBench](https://arxiv.org/html/2504.15376)
- CameraBench does not define camera height, shot scale/framing or angle labels. — [CameraBench](https://arxiv.org/html/2504.15376)
- CameraBench size: 3,381 videos (average 5.7 s, 29.4 fps), more than 150K binary labels. — [CameraBench](https://arxiv.org/html/2504.15376)
- CameraBench agreement:
  - Each video is labeled by two labelers; a reviewer resolves disagreements and the authors re-review all videos.
  - No numeric agreement statistic is given. "Perfect consensus" is reported on an initial ~800-video set.
  - Experts beat non-experts by more than 15% accuracy.
  - Annotators who saw multimodal guidelines (text, examples, edge cases) did significantly better than those who saw text only.
  - Five training rounds of 30 videos raised accuracy by about 10–15% (Section 4) or 15–20% (Appendix D). The paper is internally inconsistent here.

  — [CameraBench](https://arxiv.org/html/2504.15376)

**Viewpoint relative to the subject (front/side/back)**
- RAP (2016, older; RAPv2 2019) annotates viewpoint, occlusion style and body parts as "environmental and contextual factors" next to 72 attributes. The authors report that attribute labeling rates vary by view, e.g. a backpack is labeled much more often in rear view. — [RAP arXiv 1603.07054](https://arxiv.org/pdf/1603.07054); [RAPv2 (IEEE TIP 2019) summary](https://signalprocessingsociety.org/publications-resources/ieee-transactions-image-processing/2019/04/richly-annotated-pedestrian-dataset-person-retrieval-real-surveillance-scenarios)

### Inferences
- **Shot scale:** use a 7-class ordinal scale anchored to body coverage (the 2612.00116 / 2609.31734 definitions). Add NA, and optionally Insert/Foreground as in CineScale. Score agreement and auto-tag accuracy both exactly and "within one". Exact agreement is ~65–70% even for humans, while within-one is ~95%.
- **Camera angle:** a vertical-angle field (eye level / high / low / overhead/top-down / low-to-ground) needs an explicit "eye level" value, which ShotBench lacks. POV (camera held by a participant) is better as a separate boolean than as an angle value, because it is orthogonal to angle.
- **Camera movement:** for motion templates, CameraBench's primitives plus its steadiness scale are a better fit than ShotBench's 16 flat terms. A static or minimally shaking camera is what pose/depth transfer prefers (see Q2). The coarse fields can be `camera_motion_type` (none/simple/minor/complex) and `steadiness` (5 levels), with primitives as optional multi-label detail.
- **Viewpoint:** no film benchmark covers it, so define it in-house as the subject torso orientation relative to the camera. Use 8 sectors or a coarse 4–6 (front, front-¾, side-left, side-right, back-¾, back), recorded per person.

### Gaps
- No numeric agreement (κ) for camera-angle, camera-height or viewpoint labels was found in any source.
- CameraBench gives no per-primitive agreement, only "perfect consensus" on ~800 videos and the expert/non-expert gap.
- I could not read the MovieShots supplement (binary PDF), so the exact class definitions and per-class accuracy are not verified here.
- No source defines a "camera height" vocabulary (floor / hip / eye / above head). It would be an in-house field.

## 2. Human/body labels and how human-video model pipelines filter and tag clips (which labels predict a clip works as a pose/depth driving video)

### Takeaway
Human-animation pipelines filter on a small set of measurable properties:
- shot-cut-free segments;
- people count (and stability of the count across the clip);
- main-person area ratio;
- pose-keypoint confidence / completeness;
- keypoint or optical-flow motion inside a band (neither static nor extreme);
- camera stability / limited camera motion;
- luminance / blur / aesthetic / technical quality.

The failure modes the model papers report (occlusion, missing or low-confidence keypoints, small hands, duplicate detections, large body-shape differences, small faces in full-body framing) map directly onto the labels a picker should prefer.

### Cited Findings

**HumanVid (2024)**
- Filters on DWPose output:
  - largest-person bounding-box ratio r > 0.07;
  - average people per frame n ≤ 4;
  - average keypoint motion Δp̄ > 0.01, which removes static clips;
  - |n − round(n)| < 0.01, so no one enters, leaves or is occluded;
  - clips with sudden shot changes removed.

  — [HumanVid arXiv 2407.17438](https://arxiv.org/html/2407.17438)
- Camera trajectories come from TRAM (DROID-SLAM on background-only features, humans masked with SAM, metric scale from ZoeDepth). Textureless backgrounds where SLAM fails are labeled static camera. Videos with very large rotations or translations are removed. The result is ~20K 1080p Pexels clips with an average of 16.65 s. Table 2 says 19,688 videos, which is inconsistent. — [HumanVid](https://arxiv.org/html/2407.17438)

**OpenHumanVid (2024)**
- PySceneDetect scene split, clip duration 2–20 s, subtitles removed (CRAFT), black borders cropped. — [OpenHumanVid arXiv 2412.00115](https://arxiv.org/html/2412.00115)
- Filter thresholds:

  | Filter | Method | Kept range |
  |---|---|---|
  | Luminance | Weighted RGB | 10–210 |
  | Blur | CPBD | 0.05–1.0 |
  | Aesthetics | CLIP aesthetic predictor | ≥ 4.8 |
  | Motion | UniMatch optical flow | 0.5–20 |
  | Technical quality | DOVER | ≥ 0.09 |

  — [OpenHumanVid](https://arxiv.org/html/2412.00115)
- Human-centric filters use number of people, human and face region size, and human motion velocity, but no numeric cutoffs are given. DWPose skeletons, SyncNet lip-sync and BLIP2 text–video alignment scores are computed. 52.3M clips are filtered down to 13.2M (16.7K h). The paper is internally inconsistent: 6.55K h of training data in the text vs 6.05K h in Table 5. — [OpenHumanVid](https://arxiv.org/html/2412.00115)
- Structured captions cover human appearance (physical features, style, clothing, accessories), human motion (action type, speed, trajectory), facial motion (expression, head posture, emotion) and environment. Camera motion is not a caption field. — [OpenHumanVid](https://arxiv.org/html/2412.00115)

**Koala-36M (2024)**
- One learned Video Training Suitability Score (VTSS) is used as the only filter, threshold VTSS ≥ 2.5. — [Koala-36M arXiv 2410.08260](https://arxiv.org/html/2410.08260)
- The VTSS human rating criteria include:
  - dynamic quality: motion covering more than 30% of the frame, and a stable camera;
  - static quality;
  - naturalness: penalizing effects, subtitles and logos.

  Eight experts rated 200K videos on a 1–5 scale. The score reaches PLCC 0.8974 / SRCC 0.8868. — [Koala-36M](https://arxiv.org/html/2410.08260)
- Structured caption fields: subject, subject actions, environment, visual language, and camera language (movement, angle, focal length, shot size). Average caption length is ~202 words. — [Koala-36M](https://arxiv.org/html/2410.08260)

**Panda-70M (2024)**
- Splitting: PySceneDetect ContentDetector, threshold 25, minimum scene 15 frames. A clip is kept only if the ImageBind distance between its 10% and 90% frames is ≤ 1.0. Adjacent clips are stitched if the distance is ≤ 0.6. — [Panda-70M arXiv 2402.19479](https://arxiv.org/html/2402.19479)
- Filters:
  - clips under 2 s dropped;
  - only the first 60 s of each source kept;
  - near-static clips dropped (ImageBind early/late distance ≤ 0.15);
  - first and last 10% of each clip trimmed, to drop unstable camera motion and transitions.

  The average clip is 8.477 s. — [Panda-70M](https://arxiv.org/html/2402.19479)

**OpenVid-1M (2024)**
- Keeps the top 20% by LAION aesthetic score (Panda-50M subset) and the top 30% by DOVER-technical. Removes both the lowest and the highest UniMatch flow: very high flow means rapid motion "unsuitable for training", very low flow means static or flickering clips. — [OpenVid-1M arXiv 2407.02371](https://arxiv.org/html/2407.02371)
- Also used: a cascade of 3 cut detectors, minimum resolution 512×512, and CLIP adjacent-frame similarity to remove near-static or flickering clips. — [OpenVid-1M](https://arxiv.org/html/2407.02371)

**Wan-Animate (2025)**
- Training clips were checked to contain "only a single, consistent character". The extracted skeleton is used both as the motion annotation and as a filter criterion. — [Wan-Animate arXiv 2509.14055](https://arxiv.org/html/2509.14055)
- The body control signal is a 2D ViTPose skeleton. The model is sensitive to missing or erroneous keypoints and to spatial ambiguity in complex motions. — [Wan-Animate](https://arxiv.org/html/2509.14055)
- Face crops are located using the skeleton and the raw face image drives expression. Faces are small in typical full-body frames, so portrait-heavy data was added. — [Wan-Animate](https://arxiv.org/html/2509.14055)
- Retargeting anchors on the feet for full-body framing and on the neck for half-body/portrait framing, so framing class matters. Large body-shape differences can cause deformation in Replacement mode. — [Wan-Animate](https://arxiv.org/html/2509.14055)

**MimicMotion (2024)**
- Uses confidence-aware pose guidance: each keypoint and limb is drawn with intensity scaled by its DWPose confidence. A hand counts as reliable only if all its keypoints exceed a threshold (the value is not reported), and reliable hand regions get a loss weight of 10 vs 1. — [MimicMotion arXiv 2406.19680](https://arxiv.org/html/2406.19680)
- Reported artifact sources: large movements (hand distortion), self-occlusion, motion blur, duplicate detections, a hidden hand's keypoints assigned to the other hand, and an occluded elbow detected above threshold (front/back ambiguity). — [MimicMotion](https://arxiv.org/html/2406.19680)

**Animate Anyone 2 (2025)**
- ~100K character videos. Skeleton and depth come from Sapiens, and depth is kept only inside the skeleton mask to limit shape leakage. — [Animate Anyone 2 arXiv 2502.06145](https://arxiv.org/html/2502.06145)
- Reported failures: complex hand–object interactions that cover a small pixel area, and large source/target shape differences in intricate interactions. Object interaction quality depends on SAM segmentation. Multi-person scenes are not addressed. — [Animate Anyone 2](https://arxiv.org/html/2502.06145)

**Person-attribute datasets**
- Viewpoint, occlusion style and visible body parts are labeled as separate contextual fields (RAP, 2016, older). — [RAP arXiv 1603.07054](https://arxiv.org/pdf/1603.07054)

### Inferences
**Labels most likely to predict a usable driving segment**, each grounded in a filter or failure mode above:
1. No cut inside the segment (all pipelines).
2. A stable people count across the segment, i.e. nobody enters or leaves (HumanVid |n−round(n)|<0.01).
3. Main-person area ratio above ~0.07 of the frame (HumanVid).
4. Skeleton completeness and confidence: share of frames where the key joints are detected above threshold, no duplicate detections, no identity swaps (MimicMotion, Wan-Animate).
5. Occlusion level, especially person-on-person occlusion in two-person clips (MimicMotion; HumanVid's occlusion filter).
6. Motion inside a band, i.e. not static and not extreme (HumanVid Δp̄ > 0.01; OpenHumanVid flow 0.5–20; OpenVid and Panda extremes removed).
7. Camera steadiness: static or minimal shake, with large camera rotation/translation excluded (HumanVid, Koala).
8. Framing class full-body vs half-body, which changes the retarget anchor (Wan-Animate).
9. Face visible and face size large enough for the face-crop driver (Wan-Animate).
10. Hands visible and not tiny (MimicMotion, Animate Anyone 2).

**How these fit the platform's picker.** Its preference for "has skeleton", "has camera tag", "contact shown, natural layout", "stronger motion" and "face visible at first frame" matches items 4, 7, 6 and 9 of that list. Two things are missing: (a) a skeleton quality score rather than a has/has-not boolean, and (b) an occlusion field and a stable people-count field.

**Two-person clips.** The research datasets either cap people (≤4 in HumanVid) or require exactly one person (Wan-Animate). They give no guidance for driving videos that show two interacting people, so per-person skeleton quality and inter-person occlusion are the highest-risk labels for this use case.

**Measured vs judged fields.** Fields such as luminance (10–210), blur (CPBD), aesthetic (≥4.8 CLIP aesthetic), DOVER (≥0.09) and flow (0.5–20) can be computed automatically and stored as numbers, not human labels. Human labelers should spend their time on semantic fields (position class, contact/layout, viewpoint, occlusion type).

### Gaps
- Champ and UniAnimate-DiT data curation were not checked in this session.
- No source reports numeric cutoffs for pose-keypoint confidence. MimicMotion and OpenHumanVid both omit them.
- No source gives an empirical study of which tags predict driving-video success. The list above is inferred from filters and failure reports.
- No source gives face-size thresholds (e.g. minimum face height in pixels) for face-driven animation.

## 3. Temporal labels (segment start/end, cut detection, usable window, per-segment vs per-clip, motion phases)

### Takeaway
Label at the segment level with frame-accurate in/out points. Detect cuts automatically and verify them, trim unstable edges, and allow a segment to carry more than one shot-scale value when the camera moves (or split it). Exact action boundaries are inherently fuzzy, so keyframe-plus-context labeling (AVA) or "held for ≥1 s" rules (camera-distance study) are more reliable than asking annotators for precise phase boundaries.

### Cited Findings
- AVA (2017/2018, older):
  - Labels are assigned at 1 Hz keyframes with ±1.5 s of context, because "action boundaries … are inherently fuzzy, leading to significant inter-annotator disagreement".
  - Each 15-min clip is split into 897 overlapping 3 s segments with a 1 s stride.
  - Person boxes are proposed by a Faster R-CNN detector; annotators add ~5% missed boxes; boxes are linked across keyframes into 81,000 tracklets.

  — [AVA ar5iv 1705.08421](https://ar5iv.labs.arxiv.org/html/1705.08421); [AVA search excerpt](https://arxiv.org/pdf/1705.08421)
- Camera-distance study (2026):
  - Annotators select every distance category held for about 1 s or more, because camera movement (e.g. M moving into CU) can make several apply to one shot.
  - Clips with multiple distances (165 clips, 3.34%) were labeled by time span in a second phase, so "every frame belongs to exactly one distance category".
  - Shots were detected with TransNetV2.

  — [arXiv 2609.31734](https://arxiv.org/html/2609.31734v1)
- ShotBench: annotators marked start and end timestamps for camera-movement intervals in video; TransNetV2 was used for shot segmentation. — [ShotBench](https://arxiv.org/html/2506.21356)
- Koala-36M: a transition detector (color-histogram + edge-SSIM SVM with a 3σ temporal check) reaches accuracy 0.7741 / recall 0.9395 / precision 0.7547, vs PySceneDetect at 0.4421–0.4574 accuracy. — [Koala-36M](https://arxiv.org/html/2410.08260)
- Panda-70M:
  - PySceneDetect threshold 25, minimum 15 frames.
  - Artificial cuts every 5 s when no cut is found.
  - ImageBind checks between the 10% and 90% frames (≤1.0).
  - First and last 10% of each clip trimmed to drop unstable camera motion and transitions.

  — [Panda-70M](https://arxiv.org/html/2402.19479)
- OpenVid-1M uses a cascade of three cut detectors at different thresholds; OpenHumanVid uses PySceneDetect with a 2–20 s duration window. — [OpenVid-1M](https://arxiv.org/html/2407.02371); [OpenHumanVid](https://arxiv.org/html/2412.00115)
- MimicMotion trains on 16-frame clips. For long outputs it fuses overlapping segments (the ablation uses 6 overlapping frames between two 16-frame segments). — [MimicMotion](https://arxiv.org/html/2406.19680)
- CameraBench clips average 5.7 s. A "motion type" gate (none / simple / minor / complex) is answered before detailed labels. — [CameraBench](https://arxiv.org/html/2504.15376)

### Inferences
- **Two levels.**
  - Source-clip level: provenance/licence, resolution, fps, overall people, full-duration notes.
  - Segment level (~5 s): everything the picker uses.

  Store `seg_start_frame` / `seg_end_frame` plus `usable_in` / `usable_out`, which trims the transition and unstable edges, analogous to Panda's 10% trim.
- **Cut handling.** Run an automatic cut detector (TransNetV2 or similar). Mark `cut_inside_segment` and reject or split such segments. Store the detector name and version.
- **Changes inside a segment.** If the shot scale or position changes inside a 5 s segment, either split it or store a time-span list, following the camera-distance study's "held ≥1 s" rule. The picker should prefer segments with one stable value.
- **First-frame fields.** Some fields are tied to the first frame because the generator conditions on it: `face_visible_first_frame`, `skeleton_complete_first_frame`, and `first_frame_pose` (a still clean enough to serve as a first/last keyframe). Label these explicitly rather than as segment averages.
- **Motion phases.** Optional and low-agreement (AVA's boundary-fuzziness finding). If used, keep them coarse (e.g. `start_static`, `rhythmic_cycle`, `transition_between_positions`) and mark transitions as a separate segment type, since a position change mid-segment breaks the single-position assumption.

### Gaps
- No source reports agreement on human-labeled segment boundaries in seconds (e.g. mean boundary error).
- No source gives a reported optimal segment length for pose-driving templates. The ~5 s length comes from the platform's own design; CameraBench (5.7 s) and Panda (8.5 s) give typical research clip lengths only.

## 4. Controlled-vocabulary design, QA, and VLM auto-tagging accuracy

### Takeaway
Follow the AVA pattern for vocabulary design:
- atomic, generic, exhaustive labels;
- exactly one required, mutually exclusive posture label per person;
- multi-label fields only for co-occurring properties;
- an "other" escape.

Follow the CameraBench pattern for annotation:
- an explicit "not sure" value;
- guidelines with visual examples and edge cases;
- annotator training rounds;
- double labeling with adjudication.

VLMs are useful pre-labelers but not ground truth. Best measured exact accuracy is ~59–70% on shot size/angle and below 52% on camera movement. Results shift with label order and prompt wording, so log the model, prompt and taxonomy version with every auto-tag and have humans verify.

### Cited Findings

**Vocabulary design**
- AVA vocabulary design:
  - 80 atomic actions: 14 pose, 49 person-object, 17 person-person.
  - Built for generality, atomicity and exhaustivity, and iterated until it covered ~99% of annotated actions.
  - Each person gets exactly one pose label, up to 3 person-object and up to 3 person-person labels (max 7), plus an "other action" checkbox.
  - Interaction labels are multi-label, trained with per-class sigmoids.

  — [AVA ar5iv](https://ar5iv.labs.arxiv.org/html/1705.08421)
- AVA's 14 pose classes are stand, sit, walk, bend/bow (at the waist), lie/sleep, dance, run/jog, crouch/kneel, martial art, get up, fall down, jump/leap, crawl, swim. — [AVA ar5iv (Table 6)](https://ar5iv.labs.arxiv.org/html/1705.08421)
- AVA's rationale for atomic labels: "exhaustively listing high-level behavioral episodes is impractical", whereas at fine time scales actions are "very physical in nature and have clear visual signatures". — [AVA ar5iv](https://ar5iv.labs.arxiv.org/html/1705.08421)
- CineScale includes explicit "Not available (NA)" and "Insert" codes alongside the ordinal scale classes. — [CineScale](https://cinescale.github.io/shotscale)
- CameraBench answers detailed labels only when confident; otherwise the annotator selects "I am not sure" and the item is excluded. A free-text description is written after the structured labels. — [CameraBench](https://arxiv.org/html/2504.15376)

**QA practice**
- AVA: a two-stage propose → verify process; each clip is labeled by 3 independent annotators and a label is ground truth only if ≥2 verify it. Propose took ~22 s per segment, verify ~19.7 s. Verification roughly doubled recall for over half the classes. — [AVA ar5iv](https://ar5iv.labs.arxiv.org/html/1705.08421)
- CameraBench: two labelers per video plus a reviewer, then a full author re-review. The study reports a >15% expert vs non-expert accuracy gap and a benefit from multimodal (example-based) guidelines. — [CameraBench](https://arxiv.org/html/2504.15376)
- CineScale: two coders plus an adjudicator, Fleiss κ 0.64. MovieShots: 3 rounds, 95% consistency. MovieNet: each shot labeled 3 times. — [CineScale](https://cinescale.github.io/shotscale); [MovieShots arXiv 2008.03548](https://arxiv.org/pdf/2008.03548); [MovieNet arXiv 2007.10937](https://arxiv.org/pdf/2007.10937)
- ShotBench: pre-labels from ShotDeck metadata were verified by annotators against guidelines; label changes were expert-reviewed; multiple expert audit rounds. — [ShotBench](https://arxiv.org/html/2506.21356)

**VLM / automatic tagging accuracy**
- ShotBench (2025), 3,572 QA pairs from Oscar-nominated cinematography. Accuracy by dimension:

  | Model | Shot size | Camera angle | Camera movement | Overall |
  |---|---|---|---|---|
  | GPT-4o | 69.3% | 58.2% | 48.3% | 59.3% |
  | Qwen2.5-VL-72B | 75.1% | 56.7% | 48.9% | 59.1% |
  | Gemini-2.5-flash | 57.7% | 51.4% | 43.5% | 54.5% |

  Camera movement is the weakest dimension, with many models near chance (~25%). A fine-tuned 3B model (ShotVL, SFT + GRPO) reaches 65.1% overall (shot size 77.9, camera angle 68.8, camera movement 51.7). — [ShotBench](https://arxiv.org/html/2506.21356)
- CameraBench (2025):
  - Open-source VQA models perform "at or below chance" on camera-motion primitives.
  - GPT-4o beats discriminative VLMs but trails SfM/SLAM.
  - The best SfM (MegaSaM) reaches ~50% overall AP.
  - Qwen2.5-VL fine-tuned on ~1,400 videos roughly doubles its performance and matches MegaSaM. Full fine-tuning beats LoRA, and 8 fps beats 2 fps.

  — [CameraBench](https://arxiv.org/html/2504.15376)
- "A Framing Problem" (Nov 2026): 24 VLMs on 990 ShotDeck stills, 7 shot-size classes.
  - Best exact agreement 70.5% ("GPT-6 Astra"); others include Claude Opus 5 at 64.6%, GPT-5.5 at 63.0% and Claude Opus 5.5 at 62.9%.
  - Within-one agreement for the top 5 is 93.8–96.8%.
  - Typical errors are one class wider or tighter: ECU→CU, CU→MCU, extreme wide→wide. MCU is over-assigned.
  - Reversing label order changed up to 34.3% of predictions. Switching prompts changed 25.5–61.2% of predictions across 23 models.
  - Repeat-call modal agreement was >80% on average, but 31 cells were unanimous yet wrong. "Consistency does not guarantee agreement with the reference."
  - The reference labels (ShotDeck) were not expert-validated.

  — [arXiv 2612.00116](https://arxiv.org/html/2612.00116)
- The same authors recommend:
  - treating VLM labels as suggestions to inspect, not as filters;
  - recording the prompt and model configuration with every tag;
  - re-checking categories when the configuration changes;
  - making the intended subject explicit.

  — [arXiv 2612.00116](https://arxiv.org/html/2612.00116)
- Dedicated classifiers beat prompted VLMs when trained in-domain. A SigLIP 2 classifier for camera distance reaches 68.9% exact / 95.61% within-one, close to the human within-one level (95.4%). CineScale's VGG-16 reports 94% accuracy (2021, older; six directors, in-domain). — [arXiv 2609.31734](https://arxiv.org/html/2609.31734v1); [CineScale](https://cinescale.github.io/shotscale)

### Inferences

#### Draft schema v0.1 (proposal synthesized from the findings above; not from any single source)

Conventions: field types are `enum` (single choice), `multi` (multi-label), `num` (auto-computed), `bool`. Every enum includes `unsure`, and where relevant `not_applicable`. Picker-critical fields are marked ★.

**A. Provenance and technical (clip level; auto unless noted)**
- `clip_id`, `source_file`, `licence_ref` / `consent_ref` (human, required), `taxonomy_version` (e.g. `motion-tpl-v0.1`).
- `width`, `height`, `fps`, `duration_s`.
- `frame_orientation` enum: portrait / landscape / square.
- `overlay_text_or_logo` bool (OCR). Koala penalizes subtitles and logos.

**B. Segment timing**
- `seg_start_frame`, `seg_end_frame`, `usable_in`, `usable_out`.
- ★`cut_inside_segment` bool (auto, then human-verified).
- `position_change_inside` bool.

**C. People and position**
- ★`people_count` enum: 1 / 2 / 3+ / unsure.
- ★`people_count_stable` bool (nobody enters or leaves).
- ★`position_class` enum: single label from the versioned list, plus `other` / `unsure`. See Q5 for naming.
- `position_code`: compositional string (see Q5).
- Per person P1/P2:
  - `posture` enum (AVA-style support posture);
  - `torso_facing_camera` enum: front / front-¾ / side-left / side-right / back-¾ / back / unsure;
  - `head_visible` bool.
- ★`contact_shown` enum: yes / partial / no / unsure.
- ★`layout_natural` enum: yes / no / unsure.

**D. Camera**
- ★`shot_scale` enum (7-class ordinal: XCU, CU, MCU, M, MW/ML, W/L, XW/XL) + NA, judged on the declared primary subject or the pair.
- `camera_vertical_angle` enum: eye-level / high / low / overhead-top-down / ground-level / dutch / unsure.
- `pov` bool (camera held by a participant).
- `camera_height` enum (optional): floor / hip / eye / above-head.
- ★`camera_motion_type` enum: none / simple / minor / complex.
- ★`steadiness` enum: static / no-shake / minimal / unsteady / very-unsteady.
- `camera_primitives` multi: pan, tilt, roll, dolly-in/out, truck, pedestal, zoom, arc, tracking.
- `viewpoint_on_pair` enum (optional): front / side / back / ¾ / top.

**E. Visibility and quality for pose/depth driving**
- `body_coverage` enum: full / knees-up / waist-up / chest-up / partial-parts. It can be derived from shot scale, but storing it is useful for the full-body vs half-body retarget anchor.
- ★`face_visible_first_frame` bool.
- `face_size_frac` num (face box height / frame height).
- `face_yaw` enum: frontal / profile / away.
- `hands_visible` enum: both / one / none.
- ★`occlusion_level` enum: none / minor / major / unsure.
- `occluder` multi: other-person / object / frame-edge / clothing.
- `main_person_area_ratio` num (keep >0.07).
- ★`skeleton_ok` stored as numbers:
  - `kp_conf_mean`;
  - `frames_full_skeleton_pct`;
  - `duplicate_detections`;
  - `id_swaps`;
  - `pose_model` + version.
- `motion_score` num (keypoint displacement or UniMatch flow; keep inside a band, e.g. 0.5–20 flow as in OpenHumanVid) → derived `motion_intensity` enum: low / medium / high.
- `luminance` num (10–210 band), `blur_cpbd` num, `aesthetic` num, `technical_quality` num (DOVER).
- `lighting` enum: bright / normal / dim / mixed / backlit.
- `background_clutter` enum: low / medium / high.
- `clothing_coverage` enum (neutral): full / partial / minimal.

**F. Label provenance (every field)**
- `source`: human / auto.
- `annotator_id` or `model_id` + `prompt_version`.
- `confidence`.
- `reviewed_by`.
- `timestamp`.

**Process recommendations**
- **Workflow.**
  1. Auto-compute A, B and the numeric fields in E.
  2. A VLM pre-labels C/D (CameraBench/ShotBench show this is weakest for camera movement, so verify that field most).
  3. A human verifies.
  4. 10–20% of segments are double-labeled for agreement tracking.
  5. Disagreements go to an adjudicator.
- **Agreement metrics.**
  - Nominal fields: Cohen's κ for 2 raters, Fleiss' κ for >2 raters.
  - Ordinal fields (shot scale, steadiness, motion intensity): report exact agreement and within-one agreement.
  - Benchmarks to beat: shot-scale κ ≈ 0.64 (CineScale); within-one ≈ 95% (camera-distance study).
- **Guidelines.** For each enum value give a one-line definition, 2–3 example stills, and 1–2 "looks like X but is Y" edge cases (CameraBench's multimodal-guideline finding).
- **Versioning.** Bump `taxonomy_version` on any value add, rename or split. Keep a mapping table from old to new values, and never reuse a retired code.

### Gaps
- No source gave a recommended double-labeling sample rate. The 10–20% figure is an inference, not a cited number.
- The standard κ interpretation bands (e.g. Landis & Koch) were not re-sourced in this session.
- No benchmark measured VLM accuracy on body-orientation/viewpoint or people-count tagging in multi-person close contact. Expect it to be lower than shot size, but this is unmeasured.
- The 2612.00116 numbers use ShotDeck stills (cinema), not amateur or phone footage. Accuracy on handheld amateur clips is unknown.

## 5. Neutral, consistent naming of position classes (schema design only)

### Takeaway
Do not let colloquial position names be the primary key. Define each class by a compositional, anatomical description: each person's support posture (AVA-style atomic posture), each person's orientation relative to the other person and to the camera (RAP-style viewpoint), and relative placement (in front / behind / above / below / side by side). The colloquial term then becomes a display alias of a stable code. This mirrors how established datasets separate atomic pose labels from interaction labels.

### Cited Findings
- AVA separates one mandatory "pose" label per person (e.g. stand, sit, lie/sleep, crouch/kneel, bend/bow at the waist, crawl) from multi-label person-object and person-person interaction labels. It prefers atomic, physically visible labels over composite episodes, and adds an "other" fallback. — [AVA ar5iv](https://ar5iv.labs.arxiv.org/html/1705.08421)
- Person-attribute datasets record viewpoint, occlusion style and visible body parts as separate contextual fields from the attributes. Label reliability differs by viewpoint. — [RAP arXiv 1603.07054](https://arxiv.org/pdf/1603.07054)
- Wan-Animate retargets by limb-length ratios and anchors on feet (full body) or neck (half body). Body arrangement and framing therefore change how a driving skeleton maps onto a new character. — [Wan-Animate](https://arxiv.org/html/2509.14055)

### Inferences
- **Proposed compositional code (inference).** Fill these slots:
  `P1.support` × `P1.torso_orientation` × `P2.support` × `P2.relative_placement_to_P1` × `P2.facing_relative_to_P1` × `camera_side`.
  - `support` values: standing, kneeling-upright, kneeling-on-hands-and-knees (all-fours), sitting, lying-supine, lying-prone, lying-side, bent-forward-standing, squatting.
  - `relative_placement` values: behind, in-front, above, below, beside.
  - `facing_relative` values: same-direction, facing-each-other, perpendicular.
  - `camera_side` values: from P1's front / P1's side / P1's back / top.

  A colloquial class such as the platform's existing "doggy" class would be stored as an alias of one such code, e.g. P1 all-fours + P2 kneeling-upright, behind P1, same direction. Camera side is a separate field, so one position class can have front/side/back camera variants.
- **Mutual exclusivity.** `position_class` should be single-label (like AVA's one pose label). Supporting details (hand placement, contact region, transitions) go in multi-label fields, so the class stays mutually exclusive and testable for agreement.
- **Naming rules.**
  - Use lowercase snake_case codes; never rename a code, only deprecate it.
  - Each code gets a one-sentence anatomical definition, a stick-figure or still example, and the near-miss classes it is most often confused with.
  - Include `other` and `unsure`.
  - Treat transitions between positions as their own class (`transition`), not as either endpoint.
- **Why compositional.** An agent or VLM can tag each slot more reliably than a holistic colloquial name, and the slots map directly to things the motion pipeline cares about: skeleton anchors, occlusion likelihood (e.g. a person behind another is more occluded from a front camera), and face visibility.

### Gaps
- I found no published neutral taxonomy of multi-person body arrangements with agreement scores. This was expected: such sources would be adult-domain and were out of scope by constraint.
- Agreement levels for the compositional slots are unknown and should be measured on the first double-labeled batch.
- AVA's pose classes are for single, mostly upright everyday actions (2017/2018, older). Kneeling-on-all-fours vs crawling, and lying-prone vs lying-supine, are not separate AVA classes and would need in-house definitions.
