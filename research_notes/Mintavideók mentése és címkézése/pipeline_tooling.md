# Ingest pipeline tooling for a motion-template clip library (inspect → normalize → split → QC → dedupe → auto-tag → record)

Scope: tools, exact commands, thresholds and failure modes an agent on a Mac (Apple Silicon) or a Linux GPU box can use to process a newly collected, licensed clip of people before it enters a motion-template library. Segments are ~5 s and are later used for pose-skeleton and video-depth extraction. Researched 2026-12-24. No adult sites were visited and no videos were downloaded. All ffmpeg command checks below were run locally on **synthetic test patterns** (lavfi `testsrc2`/`mandelbrot`) with **ffmpeg 8.1.2 (Homebrew, macOS)**.

Age of sources (older info is marked in the text): TransNetV2 (2020), TMK+PDQF status note (2019), PyImageSearch blur article (2015), Panda-70M / OpenVid-1M / Open-Sora 1.2 / Koala-36M / OpenHumanVid papers (2024), Open-Sora 2.0 and CameraBench (2025), Video Depth Anything (Jan 2025, last update Sep 2025), Qwen3-VL (Sep–Nov 2025). I found no 2026 successors for these tools during this pass (see Gaps).

---

## 1. Inspecting: which ffprobe fields to record, VFR / rotation / HDR detection

### Takeaway
One `ffprobe -of json` call gives everything needed for the manifest (codec, profile, size, pix_fmt, r/avg frame rate, frame count, duration, bitrates, colour tags, rotation side data, audio). ffprobe does **not** flag VFR directly: compare `r_frame_rate` to `avg_frame_rate` and, to be sure, count distinct packet durations. Rotation lives only in the display-matrix side data. HDR means `color_transfer` is `smpte2084` (PQ) or `arib-std-b67` (HLG).

### Cited Findings
- **Recommended probe command** (I checked it locally with ffmpeg 8.1.2 on a synthetic clip; the field names below appeared in the JSON output) — [ffprobe/ffmpeg docs](https://ffmpeg.org/ffmpeg.html):
  ```bash
  ffprobe -v error \
    -show_entries format=filename,format_name,duration,size,bit_rate:stream=index,codec_type,codec_name,profile,width,height,pix_fmt,field_order,r_frame_rate,avg_frame_rate,nb_frames,duration,bit_rate,color_range,color_space,color_transfer,color_primaries,sample_rate,channels:stream_side_data=side_data_type,rotation \
    -of json in.mp4 > in.probe.json
  ```
  On a phone-style clip with rotation metadata, the stream showed `"side_data_list": [{"side_data_type": "Display Matrix", "rotation": 90}]`. Colour fields are **omitted** when the file does not tag them, so the parser must treat a missing value as "unspecified". (Local test.)
- **r_frame_rate vs avg_frame_rate.** On the ffmpeg-devel list, `r_frame_rate` is described as "NOT guaranteed to be a frame rate of anything" — [ffmpeg-devel 2024-09](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333929.html). An FFmpeg-user post calls it the lowest rate that represents all timestamps accurately, while `avg_frame_rate` is the total frame count over the duration — [ffmpeg-user 2021-03](https://ffmpeg.org/pipermail/ffmpeg-user/2021-March/052432.html). One forum file showed 30 fps by `r_frame_rate`, but its frames alternated between 1/30 and 1/20 s, so the true average was 24 fps — [VideoHelp](https://forum.videohelp.com/showthread.php?p=2583705).
- ffprobe does not report VFR directly; users check packet durations and timestamps instead — [Shotcut forum](https://forum.shotcut.org/t/why-shotcut-think-the-mp4-as-variable-frame-rate/48999). One developer's heuristic, not a standard: use `avg_frame_rate` when it is more than 10% below `r_frame_rate` — [ffmpeg-devel](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333929.html). `avg_frame_rate` can come back as `0/0` (seen on WMV) — [ffmpeg-user 2024-03](https://ffmpeg.org/pipermail/ffmpeg-user/2024-March/057759.html). `r_frame_rate` values changed for the same input between FFmpeg 6.0 and 6.1, so the ffmpeg version belongs in the manifest — [ffmpeg-devel thread "A change in r_frame_rate values after upgrade to FFmpeg 6.1"](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333880.html).
- **Robust VFR check, verified locally.** For a synthetic VFR file made by dropping every 3rd frame with `-fps_mode vfr`, ffprobe reported `r_frame_rate=30000/1001` but `avg_frame_rate=860625/43043` (≈20.0). Its packet durations had two distinct values (230× 0.033367 s, 229× 0.066733 s). The CFR source had a single value (689× 0.033367). Command (local test; [ffmpeg docs](https://ffmpeg.org/ffmpeg.html)):
  ```bash
  ffprobe -v error -select_streams v:0 -show_entries packet=duration_time -of csv=p=0 in.mp4 | sort | uniq -c | sort -rn | head
  ```
- **Rotation.** Rotation used to be exported as a `rotate` pseudo-tag but now comes only from display-matrix side data — [FFmpeg trac #9452](https://fftrac-bg.ffmpeg.org/ticket/9452). Test references show `side_data_type` "3x3 displaymatrix" plus a derived `rotation` such as -90 — [ffmpeg-devel 2023-10](https://ffmpeg.org/pipermail/ffmpeg-devel/2023-October/315403.html). A 2022 patch guards against a NaN rotation that could produce invalid JSON — [ffmpeg-devel 2022-09](https://ffmpeg.org/pipermail/ffmpeg-devel/2022-September/301869.html). ffmpeg's `-autorotate` ("Automatically rotate the video according to file metadata. Enabled by default") rotates during filtering when transcoding. With stream copy, the matrix is written into the output instead — [ffmpeg docs](https://ffmpeg.org/ffmpeg.html).
- **HDR.** `color_transfer` = `smpte2084` (PQ) or `arib-std-b67` (HLG) indicates HDR — [Radiant Media Player](https://www.radiantmediaplayer.com/blog/how-to-tell-if-my-video-file-is-hdr.html). Edge case: some SDR broadcasts are tagged `bt2020-10`, so a fallback that checks BT.2020 primaries plus bit depth is only a hint — [Firecore forum](https://community.firecore.com/t/chroma-siting-or-color-transfer-function-cause-infuse-to-not-recognize-hlg-hdr-dv/54927.md).
- **Intake rejects used by Open-Sora 2.0 (Mar 2025):** duration < 2 s, bits-per-pixel < 0.02, fps < 16, aspect ratio outside [1/3, 3], and the H.264 "Constrained Baseline" profile. Output was normalized to < 30 fps, long side ≤ 1080 px, H.264. Black borders were cropped — [Open-Sora 2.0 report](https://arxiv.org/html/2503.09642).
- **Black-border detection, `cropdetect` defaults** (local `ffmpeg -h filter=cropdetect`, ffmpeg 8.1.2): `limit=0.0941176` (≈24/255), `round=16`, `skip=2`, `reset=0`, `mode=black|mvedges`, `mv_threshold=8` — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html). The `mvedges` mode detects "motion and edged surrounding the video", which is useful for letterbox-in-letterbox or blurred-side-pillar phone videos.

### Inferences
- Record per source: `sha256` of the original bytes, the full probe JSON, the ffmpeg/ffprobe version string, `rotation`, the `is_vfr` flag (more than one distinct packet duration, or an `avg`/`r` mismatch over ~1%), `is_hdr`, and `bpp = bit_rate / (width × height × fps)`, to compare with Open-Sora's 0.02 floor.
- **Normalize once, before shot detection,** into a mezzanine file so every later tool sees the same frames:
  ```bash
  ffmpeg -i in.mp4 -map 0:v:0 -an \
    -vf "fps=30,scale=-2:'min(1080,ih)':flags=lanczos,format=yuv420p" -fps_mode cfr \
    -c:v libx264 -crf 18 -preset medium -g 30 -movflags +faststart norm.mp4
  ```
  Autorotate is applied automatically because this transcodes. In the local test, `fps=30 -fps_mode cfr` turned the VFR file into uniform 0.033333 s packets (689×). Keep audio in a separate file if needed. Pick the target fps (24/25/30) to match the downstream pose/depth/driving model; this choice was not researched here.
- HDR sources need tone-mapping to SDR BT.709 before any SDR-trained model (pose, depth, aesthetic) sees them. The usual route is `zscale` + `tonemap` (requires libzimg). That command was **not verified** in this research.
- Overall order this research supports: probe → reject/flag → normalize (CFR, rotation baked in, SDR, ≤1080p, crop borders) → shot detection → cut segments inside shots → per-segment QC → dedupe → VLM tags → human review → manifest/version.

### Gaps
- No official ffprobe documentation describes VFR detection. The heuristics above come from mailing lists and forums, plus my local test.
- The exact `-show_entries` section name for stream side data (`stream_side_data`) worked on ffmpeg 8.1.2, but I did not check older builds such as 4.x/5.x.

---

## 2. Shot/cut detection: PySceneDetect vs TransNetV2 vs AutoShot (and why a segment must not cross a cut)

### Takeaway
Use a learned detector (TransNetV2, threshold 0.5) as the primary cut finder and PySceneDetect `detect-adaptive` as a cheap CPU cross-check. Merge both, and treat any disagreement as "uncertain" so the segment is dropped. On a curated benchmark, PySceneDetect alone misses many gradual transitions: about 31–41% recall on the Koala-36M test set.

### Cited Findings
- **PySceneDetect v0.7.4 defaults** — [PySceneDetect detectors API](https://www.scenedetect.com/docs/latest/api/detectors.html):
  - ContentDetector: `threshold=27.0` (average pixel-intensity change), `min_scene_len=15` frames, `weights=(1.0,1.0,1.0,0.0)`, `luma_only=False`, `kernel_size=None` (auto).
  - AdaptiveDetector: `adaptive_threshold=3.0` (rolling-average ratio, helps with fast camera motion), `min_content_val=15.0`, `window_width=2`, `min_scene_len=15`.
  - HashDetector: `threshold=0.35`, `size=8`, `lowpass=2`. HistogramDetector: `threshold=0.2`, `bins=128` (Y channel).
  - ThresholdDetector (fades to black): `threshold=12`, `fade_bias=0.0`.
  - The CLI default for `-m/--min-scene-len` is `0.6s`.
- **CLI usage** — [PySceneDetect CLI](https://www.scenedetect.com/docs/latest/cli.html): `scenedetect -i video.mp4 detect-adaptive`, `detect-content`, `list-scenes`, `split-video`, `save-images --num-images 5`. The `-s/--stats CSV` option writes per-frame scores: `content_val` for detect-content and `adaptive_ratio` for detect-adaptive. The `--drop-short-scenes` option drops short scenes instead of merging them. The `-fs 1` option processes about 50% of frames. Backends: `opencv` (default), `pyav`, `moviepy`.
  ```bash
  scenedetect -i norm.mp4 -s norm.stats.csv detect-adaptive list-scenes -f norm.scenes_adaptive.csv
  scenedetect -i norm.mp4 detect-content -t 27 list-scenes -f norm.scenes_content.csv
  ```
- **Panda-70M (2024)** split with ContentDetector at **threshold 25** and **min scene length 15 frames**. Cut-free clips longer than 5 s were split every 5 s. A clip was kept only if the ImageBind feature distance between its first 10% and last 90% was ≤ 1.0, which removes hidden transitions. The first and last 10% of every clip were trimmed — [Panda-70M](https://arxiv.org/html/2402.19479).
- **TransNetV2 (2020)** reports F1 of 77.9 on ClipShots, 96.2 on BBC Planet Earth and 93.9 on RAI — [TransNetV2 README](https://github.com/soCzech/TransNetV2). Run it with `python transnetv2.py /path/video.mp4 [--visualize]` or `transnetv2_predict`, or with Docker (`docker run --gpus 1 ... transnetv2_predict /tmp/video.mp4`). The pinned dependency is `tensorflow==2.1`. Weights come from git-lfs (`git lfs pull`). Outputs: `video.mp4.scenes.txt` (start/end frame index pairs, 0-based, **both inclusive**) and `video.mp4.predictions.txt` (per-frame probabilities from 2 heads). Results "may differ slightly" depending on the ffmpeg version — [TransNetV2 inference README](https://github.com/soCzech/TransNetV2/tree/master/inference). A PyTorch inference port exists in `inference-pytorch` — [README](https://github.com/soCzech/TransNetV2).
- TransNetV2 internals: `predictions_to_scenes(predictions, threshold: float = 0.5)`. Frames are decoded through ffmpeg to `rgb24` at `s="48x27"`. Inference runs on 100-frame windows with a stride of 50, keeping the middle 50 frames (indices 25–74) of each window — [transnetv2.py](https://raw.githubusercontent.com/soCzech/TransNetV2/master/inference/transnetv2.py).
- **AutoShot (CVPR-W 2023, MIT license)** was found by neural architecture search. It reports +4.2% F1 over TransNetV2 on its SHOT short-video dataset (853 videos, 11,606 shot annotations) and +1.1/+0.9/+1.2% F1 over the previous state of the art on ClipShots/BBC/RAI. The repo is evaluation-oriented: real inference requires uncommenting a block in `compare_inference_baseline_groundtruth_v2.py`. It has no releases — [AutoShot](https://github.com/wentaozhu/AutoShot).
- **Koala-36M (Oct 2024)** measured accuracy on 10,000 annotated clips, about half with transitions: PySceneDetect (HSL) acc 0.4421 / recall 0.3096 / precision 0.5920; PySceneDetect (HSL+edge) 0.4574 / 0.4146 / 0.5854; Koala's Color-Struct SVM 0.7741 / 0.9395 / 0.7547. CPU cost per frame at 1080p: Koala 12.26 ms, PySceneDetect HSL 26.16 ms, HSL+edge 70.11 ms — [Koala-36M](https://arxiv.org/html/2410.08260).
- **ffmpeg built-in `scdet`**: `threshold` from 0 to 100, **default 10**; `sc_pass` default false (local `ffmpeg -h filter=scdet`, 8.1.2). I verified it locally on a synthetic hard cut at t=3 s. It logged `lavfi.scd.score: 17.976, lavfi.scd.time: 3`, and `metadata=print` also exposes `lavfi.scd.mafd` — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html).
  ```bash
  ffmpeg -i norm.mp4 -vf "scdet=threshold=10,metadata=print:file=scdet.txt" -f null -
  ```
- Open-Sora 2.0 split shots with ffmpeg libavfilter scene scores (no threshold published) and used PySceneDetect only for a **camera-jitter** flag: average frame-to-frame change above a threshold — [Open-Sora 2.0](https://arxiv.org/html/2503.09642). OpenHumanVid split with PySceneDetect and trimmed clips to 2–20 s — [OpenHumanVid](https://arxiv.org/html/2412.00115). OpenVid-1M used a cascade of three cut detectors at different thresholds, from Stable Video Diffusion — [OpenVid-1M](https://arxiv.org/html/2407.02371).

### Inferences
- **Why a motion segment must not cross a cut:** pose tracking (person IDs, keypoint smoothing) and video depth (temporal attention across frames) both assume one continuous camera. A cut makes the skeleton teleport and causes a depth-scale jump that becomes a visible pop in the driven video. Panda-70M's ImageBind first-vs-rest check and trimming the first/last 10% exist for exactly this reason: removing hidden transitions and fades. Neither paper states this rationale for pose or depth explicitly.
- Practical rule: compute TransNetV2 cuts (single-frame head probability > 0.5) and the PySceneDetect adaptive cuts. Take the union. Add a guard band of about 3–5 frames around every cut and around any `scdet` score above 10. Only place segments fully inside a shot. Dissolves and fades are where PySceneDetect fails (low recall in the Koala test), so also run `blackdetect`/ThresholdDetector for fades.
- On a Mac, PySceneDetect and `scdet` are CPU-only and fine. TransNetV2's TF 2.1 pin is awkward on Apple Silicon, so use the PyTorch port or run it on the Linux box. TransNetV2 works at 48×27, so it is light even on CPU; I found no published speed numbers.

### Gaps
- I found no published speed (fps) numbers for TransNetV2 or AutoShot, and no head-to-head on amateur or phone footage, which is the target domain.
- Panda-70M's minimum clip length is printed as "22 seconds" in the HTML render, apparently a duplicated-digit typo for 2 s. Not verified against the PDF.

---

## 3. Splitting: frame-accurate cutting vs stream copy, seeking, keyframes, fixed-length segments

### Takeaway
Re-encode every segment. Stream copy (`-c copy`) cannot start between keyframes, so it is not frame-accurate. For exact segments, either use `trim=start_frame:end_frame` by frame number on the CFR mezzanine, or force keyframes every N seconds and use the segment muxer. Both were verified locally and produced exactly 150 frames per 5 s at 29.97/30 fps.

### Cited Findings
- `-ss` before `-i` "seeks in this input file to position". After `-i`, it "decodes and discards input until the timestamps reach position". When transcoding, `accurate_seek` is enabled by default and the extra frames are decoded and discarded. "When doing stream copy or when -noaccurate_seek is used, it will be preserved". In most formats ffmpeg seeks to "the closest seek point before position". `-t` and `-to` are mutually exclusive and `-t` has priority — [ffmpeg docs](https://ffmpeg.org/ffmpeg.html).
- PySceneDetect's `split-video --copy` is "Faster but less precise", labelled "not frame accurate". The default re-encode args are `-map 0:v:0 -map 0:a? -map 0:s? -c:v libx264 -preset veryfast -crf 22 -c:a aac`. `-hq` means `crf 17` with `preset slow`. The filename template is `$VIDEO_NAME-Scene-$SCENE_NUMBER` — [PySceneDetect CLI](https://www.scenedetect.com/docs/latest/cli.html).
- `-force_key_frames expr:gte(t,n_forced*5)` forces a keyframe "at the first frame having timestamp equal or greater than" each computed time. The docs warn: "forcing too many keyframes is very harmful for the lookahead algorithms of certain encoders" — [ffmpeg docs](https://ffmpeg.org/ffmpeg.html).
- Segment muxer options (local `ffmpeg -h muxer=segment`, 8.1.2): `segment_time` (default 2), `segment_times`, `segment_frames` (split by frame numbers), `break_non_keyframes` (default false), `reset_timestamps` (default false). `-avoid_negative_ts` accepts `make_non_negative`/`make_zero` — [ffmpeg docs](https://ffmpeg.org/ffmpeg.html).
- **Local verification (synthetic 23 s, 29.97 fps source):**
  ```bash
  # fixed 5 s segments, no overlap, re-encoded
  ffmpeg -i norm.mp4 -map 0:v:0 -an -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
    -force_key_frames "expr:gte(t,n_forced*5)" -f segment -segment_time 5 -reset_timestamps 1 seg_%03d.mp4
  ```
  This produced segments of 150, 150, 150, 150 and **89** frames. Each full segment lasted 5.005 s, not 5.000, because 150 frames at 29.97 fps = 5.005 s. The last remainder segment must be dropped by rule.
  ```bash
  # frame-exact range (frames 30..179 inclusive = 150 frames)
  ffmpeg -i norm.mp4 -vf "trim=start_frame=30:end_frame=180,setpts=PTS-STARTPTS" -an -c:v libx264 -crf 18 out.mp4
  ```
  This produced exactly 150 frames. `-ss 1.5 -i src -t 5` produced 150 frames when re-encoded and **152 frames with `-c copy`**, so copy mode did not give the requested frame count — [ffmpeg docs](https://ffmpeg.org/ffmpeg.html).
- Panda-70M split cut-free clips every 5 s, recursively, with no overlap mentioned — [Panda-70M](https://arxiv.org/html/2402.19479). Open-Sora 2.0 split shots longer than 8 s into 8 s clips and discarded shots under 2 s — [Open-Sora 2.0](https://arxiv.org/html/2503.09642).

### Inferences
- Define segments in **frame numbers on the CFR mezzanine** (for example `[shot_start + k·stride, + L)` with L = 150 at 30 fps), not in seconds. Then cut with `trim=start_frame/end_frame` or `segment_frames`. This avoids the 5.005 s drift and makes IDs reproducible.
- Overlap: for a template library, a stride of L with no overlap avoids near-duplicates. Optional half-overlap (stride L/2) doubles candidates for picking the best-QC window. Deduplicate overlapping windows afterwards by keeping the highest-QC window per shot region. This is a design choice; no source compares the options.
- Leave a 3–5 frame guard band after each cut and drop the shot tail if it is shorter than L, or shorter than the model's minimum frame count.
- Re-encode intermediate segments at CRF 16–18 (visually lossless for x264) so pose and depth models do not see compression artifacts. The CRF values are a judgment call, not from a source.

### Gaps
- The FFmpeg wiki "Seeking" page was behind bot protection (Anubis) and could not be read. Seeking facts here come from the main ffmpeg docs and local tests.
- I did not research the downstream model's required frame count per segment (for example 81 frames at 16 fps for some video models). The segment length should be fixed from that model's spec.

---

## 4. Quality checks: blur, exposure, compression, motion/shake, people/pose, depth stability, aesthetics

### Takeaway
Large open datasets use the same set of cheap filters, but most publish **only ranges or percentiles, not hard numbers**. The only explicit numbers found are from OpenHumanVid (human-centric, closest to this use case): luma 10–210, CPBD blur 0.05–1.0, aesthetic ≥ 4.8, UniMatch flow 0.5–20, DOVER ≥ 0.09. The rest must be calibrated on a hand-labelled sample of your own clips.

### Cited Findings
**Blur / sharpness**
- Variance of Laplacian: `cv2.Laplacian(gray, cv2.CV_64F).var()`. The default threshold is **100**, which "seemed to work well for my dataset". The author calls the choice "quite domain dependent" (Sept 2015, old) — [PyImageSearch](https://pyimagesearch.com/2015/09/07/blur-detection-with-opencv/).
- Open-Sora 2.0 checks Laplacian variance on **5 uniformly spaced frames, majority vote**, with a configurable threshold (no value published) — [Open-Sora 2.0](https://arxiv.org/html/2503.09642).
- OpenHumanVid keeps CPBD blur scores in **[0.05, 1.0)** — [OpenHumanVid](https://arxiv.org/html/2412.00115).
- ffmpeg `blurdetect` defaults (local `-h filter=blurdetect`, 8.1.2): `high=0.117647`, `low=0.0588235`, `radius=50`, `block_pct=80`, `planes=1`. On a test pattern it logged `blur mean: 4.73` — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html).

**Exposure / black / frozen**
- OpenHumanVid keeps mean luminance (0.2126R + 0.7152G + 0.0722B) in **[10, 210]** — [OpenHumanVid](https://arxiv.org/html/2412.00115).
- ffmpeg `blackdetect` defaults: `d=2` s, `pic_th=0.98`, `pix_th=0.1`. `freezedetect` defaults: `n=0.001` (noise), `d=2` s (local `-h filter=…`, 8.1.2) — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html).

**Compression**
- Open-Sora 2.0 drops sources with **bits-per-pixel < 0.02** and the Constrained Baseline profile — [Open-Sora 2.0](https://arxiv.org/html/2503.09642).
- DOVER's technical branch is the learned alternative. OpenVid-1M keeps the **top 30%** by DOVER-Technical within the set that passed its other filters — [OpenVid-1M](https://arxiv.org/html/2407.02371).

**Motion / camera shake**
- OpenHumanVid keeps UniMatch optical-flow scores in **[0.5, 20]**, using global and local scores — [OpenHumanVid](https://arxiv.org/html/2412.00115).
- OpenVid-1M computes a UniMatch flow score and removes the highest and lowest clips, with no numbers given. It also removes near-static clips (very high adjacent-frame CLIP similarity) and flickering clips (very low similarity) — [OpenVid-1M](https://arxiv.org/html/2407.02371).
- Open-Sora 2.0 uses the **VMAF motion score** from ffmpeg libavfilter and drops extreme lows and highs. Camera jitter is flagged via PySceneDetect's average frame change — [Open-Sora 2.0](https://arxiv.org/html/2503.09642). ffmpeg's `vmafmotion` has one option, `stats_file` (local `-h filter=vmafmotion`) — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html).
- Open-Sora v1.3 scoring tool (2024): `torchrun --standalone --nproc_per_node 8 tools/scoring/optical_flow/inference.py meta.csv` writes a `flow` column, where higher means more motion. No cutoff is published — [Open-Sora v1.3 scoring README](https://github.com/hpcaitech/Open-Sora/blob/v1.3/tools/scoring/README.md).
- Koala-36M's human labelling counted a "motion area" of more than 30% of the frame as a criterion — [Koala-36M](https://arxiv.org/html/2410.08260).

**Aesthetics / overall quality**
- LAION improved aesthetic predictor: an MLP on CLIP embeddings. Weights `sac+logos+ava1-l14-linearMSE.pth`, license Apache-2.0 — [improved-aesthetic-predictor](https://github.com/christophschuhmann/improved-aesthetic-predictor).
- Open-Sora v1.3 runs it on the first, middle and last frames and scores 1–10. The README calls 5.5 "fair" and 6.5 "high"; the example filter is `--aesmin 5.0` — [Open-Sora v1.3 scoring README](https://github.com/hpcaitech/Open-Sora/blob/v1.3/tools/scoring/README.md).
- Open-Sora 1.2 (2024) filtered aesthetic < 4.5 for stage 2 — [Open-Sora report_03](https://github.com/hpcaitech/Open-Sora/blob/main/docs/report_03.md). Open-Sora 2.0 data mostly falls in 4.5–5.5 — [Open-Sora 2.0](https://arxiv.org/html/2503.09642). OpenHumanVid uses ≥ 4.8 — [OpenHumanVid](https://arxiv.org/html/2412.00115). OpenVid-1M keeps the top 20% of Panda-50M clips — [OpenVid-1M](https://arxiv.org/html/2407.02371).
- **DOVER:** `python evaluate_one_video.py -v <VIDEO>` gives a fused aesthetic+technical score on a [0,1] scale. Without `-f`, it gives percentile ranks against LIVE-VQC, KoNViD-1k, LSVQ and YouTube-UGC. The normalized scores follow N(0,1), and the README warns that absolute scores are not comparable across datasets. DOVER-Mobile (`-o dover-mobile.yml`) takes about 1.4 s per video on CPU vs 3.6 s for DOVER, with 9.86M params and < 1.9 GB GPU memory — [DOVER](https://github.com/VQAssessment/DOVER). OpenHumanVid's cutoff of DOVER ≥ 0.09 suggests a different (raw) scale than the [0,1] fused output — [OpenHumanVid](https://arxiv.org/html/2412.00115).
- Koala-36M trains a single "Video Training Suitability Score" (VTSS) model (PLCC 0.8974) and keeps **VTSS > 2.5**, which took 48M clips down to 36M. Clarity, aesthetic and motion sub-scores serve as inputs — [Koala-36M](https://arxiv.org/html/2410.08260).

**People, pose, face**
- OpenHumanVid's human filter uses the number of detected people, the size of the human and face regions, and human motion velocity. **No numbers are published.** Skeletons come from **DWPose** — [OpenHumanVid](https://arxiv.org/html/2412.00115).
- DWPose COCO-WholeBody val AP — [DWPose](https://github.com/IDEA-Research/DWPose):

  | Model | Input | Whole AP | Body | Hand |
  |---|---|---|---|---|
  | DWPose-m | 256×192 | 0.606 | 0.685 | 0.527 |
  | DWPose-l | 384×288 | 0.665 | 0.722 | 0.621 |

  Hands are the weakest part.
- DWPose ONNX files: `dw-ll_ucoco_384.onnx` (pose) and `yolox_l.onnx` (detector). The code is based on MMPose (configs under `rtmpose/ubody`) — [DWPose](https://github.com/IDEA-Research/DWPose).
- **rtmlib** (Apache-2.0) runs RTMPose/DWPose/RTMO/ViTPose without mmcv/mmpose on `onnxruntime`, `opencv` or `openvino`, with device `cpu`, `cuda` or `mps`, so it works on a Mac. Layouts: 17 (body), 26 (halpe26), 133 (WholeBody: RTMW/DWPose). Usage: `keypoints, scores = Wholebody(mode='balanced', backend='onnxruntime', device='cuda')(img)`. The examples draw with `kpt_thr=0.5`, or `0.43` in the PoseTracker example — [rtmlib](https://github.com/Tau-J/rtmlib).

**Video depth (Video Depth Anything)**
- Install: `git clone … && pip install -r requirements.txt && bash get_weights.sh`. Run: `python3 run.py --input_video in.mp4 --output_dir out --encoder vitl [--metric] [--save_npz] [--grayscale] --max_res 1280 --input_size 518 --target_fps -1 --max_len -1`. The default is FP16; `--fp32` switches precision — [Video Depth Anything](https://github.com/DepthAnything/Video-Depth-Anything).
- **License: Small (28.4M) is Apache-2.0. Base (113.1M) and Large (381.8M) are CC-BY-NC-4.0**, and commercial use requires contacting the author. The metric models' license is not stated — [Video Depth Anything](https://github.com/DepthAnything/Video-Depth-Anything).
- Cost on an A100 for a 32×518×518 clip: Large FP16 takes 14 ms and 23.6 GB VRAM; Small FP16 takes 7.5 ms and 6.8 GB. Temporal consistency is reported as TAE (lower is better): ScanNet TAE is 1.09 for VDA-L-Metric vs 2.73 for DepthPro. Streaming mode (`run_streaming.py`, experimental) loses accuracy (ScanNet δ1 0.926 → 0.836). Last update: 2025-09-12 — [Video Depth Anything](https://github.com/DepthAnything/Video-Depth-Anything).

### Inferences
- **Suggested per-segment QC record** (all cheap except pose, depth and DOVER):
  - `lap_var_median` over 5 frames, with majority vote below the calibrated threshold.
  - `luma_mean`: keep 10–210.
  - `black` / `freeze` intervals from `blackdetect` / `freezedetect` (reject if any).
  - `bpp` of the source.
  - `flow_mean` (UniMatch or RAFT) plus `vmaf_motion`.
  - `aes` from first/mid/last frames.
  - `dover_overall`.
  - `n_persons`, `person_bbox_area_ratio`, `mean_kpt_score` per body part.
  - `pct_frames_all_core_kpts_visible`, `face_visible_ratio`.
  - `depth_temporal_jitter`.
- Start thresholds from OpenHumanVid's numbers, then calibrate. Hand-label about 200 segments as keep/reject, and set each threshold at the point where precision on "keep" reaches ~95%. Koala's sensitivity analysis shows that combining several thresholds compounds misfiltering (250K → 340K of 48M wrongly filtered with ±10% deviation) — [Koala-36M](https://arxiv.org/html/2410.08260).
- For pose-driven use, pose confidence matters more than aesthetics. Reject segments where a tracked person's core body keypoints (shoulders, hips, knees) fall below a score of about 0.3–0.5 on more than ~10% of frames, or where the person count changes mid-segment. The 0.3–0.5 band follows rtmlib's 0.43/0.5 drawing thresholds. It is not a validated QC cutoff.
- Depth stability proxy (inferred, not from a source): after scale/shift alignment between consecutive frames, compute the median absolute frame-to-frame change of depth in static background pixels. Spikes indicate flicker or a hidden cut.
- **Licensing matters for a commercial platform:** VDA-Small is the only clearly commercial-friendly relative-depth checkpoint. Base and Large are CC-BY-NC.
- Mac vs GPU box: ffmpeg filters, Laplacian, luma and rtmlib (mps or onnxruntime CPU) run on the Mac. UniMatch/RAFT flow, Video Depth Anything Large, DOVER and VLM tagging belong on the CUDA box.

### Gaps
- No source gave published per-dataset numeric thresholds for Laplacian blur, VMAF motion, OCR area or jitter (Open-Sora 2.0 calls them "configurable/predefined").
- I did not fetch speed or accuracy comparisons for **RAFT vs Farneback**. They are not cited here; the datasets above use UniMatch or VMAF motion.
- I did not verify the YOLO person-detector license (Ultralytics is widely reported as AGPL-3.0; check before commercial use) or the DWPose repo license.
- I found no source with a validated threshold for "body-in-frame ratio" or "face visibility". OpenHumanVid names these criteria without numbers.
- The exact scale behind OpenHumanVid's "DOVER ≥ 0.09" is unclear.

---

## 5. Deduplication: perceptual video hashing and thresholds

### Takeaway
Use two levels:
- **Source level:** Meta's **vPDQ** (per-frame PDQ at about 1 fps, bag-of-hashes matching; finds a clip inside a longer video). Example thresholds: frame distance 31, quality ≥ 50, ≥ 80% of frames matched.
- **Segment level:** a fixed-length hash such as **TMK+PDQF** (level-1/level-2 ≥ 0.7; ≥ 0.9 for exact) or an embedding-distance rule like Panda-70M's.

`videohash` is simple but cannot match sub-clips.

### Cited Findings
- **videohash (MIT):** takes one frame per second, resized to 144×144, builds a collage and a wavelet hash, and combines it with a dominant-colour bit-list into a **64-bit** hash. Comparing with `a - b` gave 0–2 for similar videos and 34 for unrelated ones. `is_similar()` has no documented threshold. It is claimed robust to resize, transcode, watermark, crop, black bars and fps/aspect changes. It **cannot** detect that one video is part of another, and fails on reversed video or rotations above 10° — [videohash](https://github.com/akamhy/videohash).
- **TMK+PDQF (Meta ThreatExchange):** build with `cd cpp && make`; requires ffmpeg. Tools: `tmk-hash-video -f $(which ffmpeg) -i video.mp4 -d outdir`, `tmk-compare-two-tmks`, `tmk-two-level-score --c1 0.7 --c2 0.7`, `tmk-clusterize`, `tmk-query`. Level-1 is the cosine of the average features (−1 to 1); level-2 is computed only if level-1 passes (0 to 1). Suggested thresholds are **0.7 / 0.7**, and **≥ 0.9** for exact matches. It is "weak at matching clips". The status note is dated **2019-01-18 (old)** — [TMK](https://github.com/facebook/ThreatExchange/tree/main/tmk).
- **vPDQ:** PDQ hash per frame with a 0–100 quality score and timestamp; hashing about 1 frame/s is suggested. Matching treats each video as an unordered bag of hashes. Example parameters: **D = 31** (PDQ Hamming distance), **F = 50** (quality floor), **Pc = 80%**, **Pq = 0%**. It supports sub-sequence and clip matching, unlike TMK. Build: `cmake -S . -B build && cmake --build build -j` (gives `vpdq-hash-video`, `match-hashes-brute`). Python: `pip install vpdq` (Linux/macOS) — [vPDQ](https://github.com/facebook/ThreatExchange/tree/main/vpdq).
- **ffmpeg `signature` (MPEG-7 video signature)** defaults (local `-h filter=signature`, 8.1.2): `detectmode=off|full|fast`, `th_d=9000`, `th_dc=60000`, `th_xh=116`, `th_di=0` (minimum matching sequence length in frames), `th_it=0.5`, `format=binary|xml` — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html).
- **Embedding-based dedupe (Panda-70M):** a clip is kept only if its average ImageBind feature is at Euclidean distance **> 0.3** from all preceding clips — [Panda-70M](https://arxiv.org/html/2402.19479).

### Inferences
- The same source video often arrives twice: re-uploaded, re-encoded, trimmed or mirrored. Run vPDQ on the **normalized source** against the library's source index. If ≥ 80% of the shorter video's frames match (D ≤ 31, quality ≥ 50), link the new file to the existing `source_id` instead of ingesting it again.
- Mirrored copies: PDQ-family and videohash hashes are not flip-invariant according to these READMEs (videohash explicitly fails on >10° rotation and reversal). Hash both the original and an `hflip` version if mirrored re-uploads are expected. This is an inference; flip robustness is not documented.
- Segment-level near-duplicates (overlapping windows, or the same motion re-shot): use cosine distance between CLIP or SigLIP mean embeddings plus the pose-sequence distance, and keep the best-QC member of each cluster.

### Gaps
- I found no published precision/recall for videohash, TMK or vPDQ on short (5 s) human-motion clips. All thresholds above are the maintainers' suggestions, not benchmarks.
- I did not find out whether the `pip install vpdq` wheel is current as of 2026.

---

## 6. Auto-tagging with vision-language models (self-hosted, adult-capable), camera-motion accuracy, fixed vocabulary + JSON

### Takeaway
Self-host **Qwen3-VL** (Apache-2.0; 2B to 235B; native video at 2 fps by default; vLLM ≥ 0.11) for video-level tags. Community "abliterated" Qwen3-VL variants exist for content that stock models refuse; their authors note that only the text side was modified. **JoyCaption Beta One** is an openly uncensored captioner, but it is **image-only**, so use it on keyframes. Camera-motion tags from VLMs are unreliable (best overall AP around 50–59% even after fine-tuning, per CameraBench). Treat them as suggestions for human review, or derive camera motion geometrically.

### Cited Findings
- **Qwen3-VL:** Dense 2B/4B/8B/32B and MoE 30B-A3B/235B-A22B, each in Instruct and Thinking editions, with FP8 checkpoints. Released 2025-09-23 to 2025-10-21; tech report 2025-11-27; Apache-2.0. Video sampling is **2 fps by default** (`fps=4`, or `num_frames=128` with `fps=None`). Per-video `min_pixels`/`max_pixels`/`total_pixels` apply; keep `total_pixels` < 24576×32×32. Native context is 256K. Requires `transformers>=4.57.0`, `qwen-vl-utils==0.0.14` and `vllm>=0.11.0`. Example: `vllm serve Qwen/Qwen3-VL-235B-A22B-Instruct-FP8 --tensor-parallel-size 8 …`, with per-request `extra_body={"mm_processor_kwargs": {"fps": 2, "do_sample_frames": True}}`. FP8 needs H100+. The README gives no JSON/structured-output guidance — [Qwen3-VL](https://github.com/QwenLM/Qwen3-VL).
- **Abliterated Qwen3-VL** (community, unverified claims):
  - huihui-ai publishes 8B, 30B-A3B and 32B variants. The author notes that "only the text part was processed, not the image part" — [huihui-ai 30B-A3B](https://huggingface.co/huihui-ai/Huihui-Qwen3-VL-30B-A3B-Instruct-abliterated), [huihui-ai 8B Thinking](https://huggingface.co/huihui-ai/Huihui-Qwen3-VL-8B-Thinking-abliterated).
  - prithivMLmods publishes 2B–32B variants aimed at "descriptive captioning … for datasets typically excluded from mainstream models" — [prithivMLmods 32B](https://huggingface.co/prithivMLmods/Qwen3-VL-32B-Instruct-abliterated-v1/blob/main/README.md).
- **JoyCaption Beta One:** "free, open, and uncensored", with "Equal coverage of SFW and NSFW concepts", built for diffusion-training captions. Modes include Descriptive, Straightforward and booru-style tag lists. Run: `vllm serve fancyfeast/llama-joycaption-beta-one-hf-llava --max-model-len 4096 --enable-prefix-caching`. About 17 GB VRAM in bf16. Apache-2.0, Llama 3.1-based, **images only** — [JoyCaption](https://github.com/fpgaminer/joycaption).
- **Hosted APIs (Gemini):** `sexually_explicit` is an *adjustable* filter, and default thresholds are "Off for Gemini 2.5 and later models". Built-in protections (for example child safety) are "always blocked and cannot be adjusted". Applications using less restrictive settings "may be subject to review", and the Terms of Service govern use — [Gemini safety settings](https://aistudio.google.com/docs/safety-settings). The filter is therefore not on by default. Whether the model itself refuses, and what the Terms of Service allow, are separate questions this page does not settle.
- **CameraBench (Apr 2025):**
  - Taxonomy of 50+ camera-motion primitives (steadiness, translation, rotation, zoom, object-centric movement); 3,381 videos, 150K+ binary labels.
  - Learning-based SfM (MegaSaM) beats COLMAP. Generative VLMs beat discriminative ones but are weaker than SfM/SLAM. **Roll** is "particularly challenging" for VLMs. SfM fails on low-parallax, rotation-only motion.
  - Fine-tuning Qwen2.5-VL on about 1,400 videos gives roughly 1–2× improvement and matches MegaSaM's overall AP. Ablation average AP (Qwen2.5-VL-7B): full SFT 56.8 / 58.4 / 59.3 at 2 / 4 / 8 fps; LoRA 51.3 / 54.2 / 56.7; MegaSaM 45.9 / 49.0 / 50.2.
  - Expert annotators beat non-experts by more than 15%, and training improves accuracy by 10–20%. The paper recommends a "label-then-caption" workflow with dual labelling and reviewer consensus — [CameraBench](https://arxiv.org/html/2504.15376).
- How human-video datasets caption: OpenHumanVid used MiniCPM + CogVLM with voting, Llama 3.1 for reformatting, and BLIP2 to select. Its structured fields are human appearance, human motion, face motion and environment, plus a 20–30-word short caption — [OpenHumanVid](https://arxiv.org/html/2412.00115). OpenVid-1M used LLaVA-v1.6-34B — [OpenVid-1M](https://arxiv.org/html/2407.02371). Panda-70M picked from 31 teacher captioners with a fine-tuned UMT retrieval model — [Panda-70M](https://arxiv.org/html/2402.19479).

### Inferences
- **Prompting pattern:** give the VLM the segment at 2–4 fps, at ≤ 448–640 px long side, plus a **closed vocabulary**. Each field gets an enum list (for example `n_people: 1|2|3+`, `camera_motion: static|handheld_slight|pan_left|…`, `framing: full_body|knee_up|waist_up|close`, `body_orientation: front|three_quarter|profile|back`, plus the action/pose vocabulary from the taxonomy notes). Require JSON matching a schema, with an `"unsure"` option per field and a per-field confidence.
- Enforce the schema with the serving engine's structured or guided decoding (vLLM supports JSON-schema-guided decoding, which I did not verify in this research). Then validate with a JSON-schema check and re-ask once on failure.
- **Derive what can be measured instead of asking the VLM:** `n_people`, framing and orientation from pose keypoints; camera motion from global optical flow or the depth+pose geometry. CameraBench shows VLMs below SfM on this unless fine-tuned. Use the VLM for semantic tags (setting, wardrobe, lighting, action label) and let geometry override VLM camera tags.
- **Human-in-the-loop:** route a segment to review when any field is `unsure`, when the VLM and a geometric signal disagree, when QC is borderline, or as a random 5–10% audit sample. CameraBench's expert-vs-novice gap argues for a short labelling guide with examples before reviewers start.
- **Mac vs GPU:** Qwen3-VL-8B (and abliterated 8B variants) can run on a 24–48 GB GPU, which I did not verify. 30B-A3B or 32B need a bigger GPU or quantization. JoyCaption needs about 17 GB in bf16. On Apple Silicon, MLX/llama.cpp ports may exist but were not checked.

### Gaps
- **Not researched or fetched:** InternVL3.5, Gemma 3, LLaVA-Video. I have no sourced comparison of their video-tagging accuracy or refusal behaviour.
- I found **no source for CameraCLIP** results.
- No published benchmark measures VLM refusal rates on adult-but-legal content, for self-hosted or hosted models. The claim that "hosted APIs often refuse" is not substantiated by the one hosted-API doc I read (Gemini), which leaves the filter adjustable and off by default. OpenAI's policy was not checked.
- The JoyCaption page names Llama 3.1 as the base model, so Llama license terms may also apply. Not verified.
- Abliteration quality on video inputs is unverified. The model cards are vendor-written.

---

## 7. Annotation/review tools, export formats, dataset manifests, versioning and IDs

### Takeaway
For **time-range tags on video**, Label Studio's `TimelineLabels` is the most direct fit: frame-range JSON per label. For **per-frame skeleton correction**, use CVAT (skeleton tracks; export as CVAT-for-video XML or Datumaro). Keep the library manifest as JSONL (one row per segment) and/or Parquet. Package media + sidecar JSON as WebDataset tar shards for training-style reads. Version large binaries with DVC or Git LFS; GitHub LFS caps files at 2 GB on Free/Pro.

### Cited Findings
- **Label Studio `TimelineLabels`:** classifies a single frame or a span of frames and must be paired with `<Video>`. A `timelineHeight` parameter on `<Video>` enlarges the timeline. The page gives no version requirement — [TimelineLabels](https://labelstud.io/tags/timelinelabels). Config from the docs:
  ```xml
  <View>
    <Video name="video" value="$video" />
    <TimelineLabels name="timelineLabels" toName="video">
      <Label value="Nothing"/><Label value="Movement"/>
    </TimelineLabels>
  </View>
  ```
  Result: `{"value": {"ranges": [{"start": 3, "end": 5}], "timelinelabels": ["Moving"]}}`, one range per region. The docs do not say whether the values are frames or seconds — [TimelineLabels](https://labelstud.io/tags/timelinelabels). An older template uses `<Labels>` on an `<Audio>` track synced to the video — [LS video timeline template](https://labelstud.io/templates/video_timeline_segmentation).
- **Label Studio exports:** JSON, JSON_MIN, CSV, TSV, COCO, YOLO, Pascal VOC, CoNLL2003, ASR_MANIFEST, brush→NumPy/PNG. Only JSON/CSV/TSV cover all project types. The native JSON has `data`, `annotations[].result[]` (`from_name`, `to_name`, `type`, `value`), and `predictions[]` (for pre-annotations, such as VLM tags). Community Edition UI exports are synchronous and can time out at about 90 s on large projects; the workaround is SDK snapshot export or `label-studio export` — [LS export](https://labelstud.io/guide/export).
- **CVAT video-capable formats:** CVAT for video 1.1 XML (skeletons yes), CVAT for images 1.1 (skeletons + tags), COCO Keypoints 1.0, Datumaro 1.0 (broadest: skeletons + tags + all attributes), MOT 1.1 (boxes only), Ultralytics YOLO Pose. Tag behaviour in video exports is undocumented — [CVAT formats](https://docs.cvat.ai/docs/dataset_management/formats/).
- **WebDataset (BSD-3):** tar shards named `name-{000000..012345}.tar`. Files sharing a basename form one sample (for example `seg123.mp4` + `seg123.json`). Read with `wds.WebDataset(url).shuffle(1000).decode(...).to_tuple("mp4","json")` — [WebDataset](https://github.com/webdataset/webdataset).
- **Git LFS on GitHub:** max file size 2 GB (Free/Pro), 4 GB (Team), 5 GB (Enterprise Cloud). Files over the limit are rejected — [GitHub LFS docs](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage).
- **Dataset-pipeline manifests in practice:** the Open-Sora tools pass a CSV `meta.csv` with a `path` column through each scorer, which appends columns (`aes`, `flow`, `ocr` = count of text boxes with confidence > 0.3, `match`). Per-node part files are merged with `tools.datasets.datautil` — [Open-Sora v1.3 scoring README](https://github.com/hpcaitech/Open-Sora/blob/v1.3/tools/scoring/README.md).

### Inferences
- **IDs (content-addressed, reproducible):**
  - `source_id` = first 16 hex characters of the sha256 of the original file bytes.
  - `mezz_id` = sha256 of the normalized file, together with the normalize-recipe version.
  - `segment_id` = `{source_id}_{shot_idx:03d}_{start_frame:06d}-{end_frame:06d}`.
  - Because segments are defined in frames on the CFR mezzanine (section 3), re-running the pipeline regenerates identical IDs.
- **Suggested manifest row (JSONL, one per segment):**
  - Identity and provenance: `segment_id`, `source_id`, `license_ref`/consent record ID, `collected_at`.
  - Source description: `source_probe` (codec, fps, is_vfr, rotation, is_hdr, bpp), `ffmpeg_version`, `pipeline_version`.
  - Segment geometry: `shot` (start/end frame, detector agreement), `segment` (start/end frame, fps, n_frames, w×h).
  - `qc` (every metric value + pass/fail + threshold version).
  - `dedupe` (vpdq cluster ID, nearest-neighbour distance).
  - `tags` (VLM JSON + model ID + prompt version) and `review` (reviewer, status, edits, timestamp).
  - `artifacts` (paths/hashes of the pose `.npz`, depth `.npz`, thumbnails).
  - Use Parquet for analytics. Keep JSONL as the append-only source of truth.
- Label Studio flow: import tasks with VLM tags as `predictions`. Reviewers accept or correct them in a TimelineLabels or Choices config, and export via SDK snapshot. Use CVAT only if skeleton keypoints need manual correction.
- **Versioning:** keep code and the manifest schema in git. Keep media and model outputs in object storage (or DVC-tracked), addressed by sha256. Snapshot the manifest per library release. Git LFS's 2 GB per-file cap on GitHub Free/Pro is fine for 5 s segments, but storage and bandwidth quotas (not fetched) will matter at scale.

### Gaps
- I did **not fetch DVC documentation**, so no DVC commands or remote-storage details are cited here.
- The Label Studio TimelineLabels page does not say whether `start`/`end` are frame indices or seconds, nor which version introduced the tag. Verify on the installed version.
- I did not check Parquet or Lance tooling or the recommended WebDataset shard size; the README does not give one.
- I did not check whether CVAT exports video-level tags or time ranges.
