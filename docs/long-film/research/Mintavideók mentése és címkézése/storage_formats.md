# Storing licensed source clips for a motion-template library (formats, cutting, specs, naming, fixity, backup)

Research date: 2026-12-24. Scope: how to save source clips (5 s to several minutes, phone and pro footage) so they stay lossless and usable for years as driving videos for pose (DWPose/RTMPose), video depth (Depth Anything V2 / Video Depth Anything) and motion transfer (Wan 2.2 Animate, Kling Motion Control, Viggle, Runway Act-Two, MimicMotion). No video was downloaded. Some sources could not be fetched: the FFmpeg trac wiki (trac.ffmpeg.org) is behind Anubis bot protection and its mirror timed out, so the FFmpeg H.264 numbers below come from search-result excerpts of that wiki, not a full read. Viggle and Runway publish no input spec that I could reach; their numbers are third-party and marked as such.

## 1. Keep the original untouched or transcode? Master / mezzanine / proxy, generational loss when cutting, re-encode settings

### Takeaway
Archive standards say: keep the file in its original resolution and frame rate and the format in which it was delivered, with no DRM, and use FFV1 v3 in Matroska or ProRes 422 HQ (or higher) when you need a preservation transcode; MP4/H.264 counts only as a viewing proxy. For this library that means a three-layer model: an untouched original (bit-for-bit, checksummed), one normalized "working master" made once from the original (CFR, rotation baked in, SDR), and disposable 5 s segments cut from the working master. Stream copy cuts can only start at keyframes (FFmpeg keeps the extra frames before the requested start), so frame-exact 5 s segments need a re-encode, which should be done once from the master, never from an earlier re-encode.

### Cited Findings
- Library of Congress Recommended Formats Statement, video, file-based formats in order of preference: 1) IMF (MXF), 2) FFV1 version 3 only (RFC 9043) in Matroska (.mkv), 3) ProRes in QuickTime (.mov) with 4444 XQ, 4444 or 422 HQ, 4) MPEG-2, 5) XDCAM in MXF. An MPEG-4 (.mp4) file is named only as a viewing proxy, not a preservation format. H.264 is not listed as a preservation format. — [LoC RFS, Moving Image Works](https://www.loc.gov/preservation/resources/rfs/moving.html)
- LoC: keep the work at "the original production resolution and frame rate", in the file format delivered; files "must contain no measures (such as digital rights management [DRM] technologies or encryption)"; keep audio tracks in "original channel structure and audio resolution". — [LoC RFS, Moving Image Works](https://www.loc.gov/preservation/resources/rfs/moving.html)
- FFV1 v3 adds "embedded Cyclic Redundancy Check (CRC) data to support fixity verification of the encoding"; v3 was flagged stable on 2013-08-17; RFC 9043 covers versions 0, 1, 3. Used for preservation masters by LoC (NAVCC), NYPL, BFI, Smithsonian Institution Archives, Indiana University MDPI, City of Vancouver Archives, Duke, Stanford; IASA-TC 06 recommends Matroska + FFV1 for several video classes. — [LoC Format Description FFV1 (fdd000341)](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)
- FFV1 size: "roughly 65% less data than a comparable file using the v210 codec" (v210 = uncompressed 10-bit 4:2:2), varying because FFV1 is variable bit rate. No fixed ratio published. — [LoC FFV1 fdd000341](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)
- ProRes 422 HQ is for "full-width, 4:2:2 video sources at 10-bit pixel depths"; 4444 XQ supports up to 12 bits per channel. — [Apple Support: About Apple ProRes (published 2025-03-03)](https://support.apple.com/en-us/102207)
- FFmpeg `-ss` as an input option "will seek to the closest seek point before position. When transcoding and -accurate_seek is enabled (the default), this extra segment between the seek point and position will be decoded and discarded. When doing stream copy or when -noaccurate_seek is used, it will be preserved." I.e. a `-c copy` cut starts at the previous keyframe, not at the requested frame. — [FFmpeg documentation, ffmpeg.html](https://ffmpeg.org/ffmpeg.html)
- FFmpeg `-copytb` "is sometimes required to avoid non monotonically increasing timestamps when copying video streams with variable frame rate" (stream copy of phone VFR is fragile). — [FFmpeg documentation](https://ffmpeg.org/ffmpeg.html)
- x264 CRF scale is 0–51: 0 = lossless, 23 = default, 51 = worst; "+6 is roughly half the bitrate, -6 roughly twice"; for output that is roughly "visually lossless" use CRF "around 17 or 18" (older revision: 18). — [FFmpeg wiki Encode/H.264 (search excerpts; page itself blocked to automated fetch)](https://trac.ffmpeg.org/wiki/Encode/H.264?version=87); same +6 rule repeated in [dev.to CRF guide](https://dev.to/javidjamae/ffmpeg-crf-explained-quality-vs-file-size-guide-o6m)
- OpenHumanVid (52.3 M human clips, 70.6 K hours; 13.2 M after filtering) standardized all source codecs to H.264 before processing — i.e. large human-animation dataset pipelines do re-encode to a common codec. — [OpenHumanVid, arXiv 2412.00115](https://arxiv.org/html/2412.00115v3)

### Inferences
- Layer 0, ORIGINAL: store the licensed file exactly as received (same bytes, same container, same name kept in metadata). Never edit, re-mux, strip metadata or "fix" it. Compute SHA-256 (and/or SHA-512, see section 4) at ingest. This satisfies LoC's "original resolution and frame rate / format delivered" rule and preserves the licence evidence.
- Layer 1, WORKING MASTER (mezzanine), made once per clip from the original: needed only when the original is VFR, rotated by metadata, HDR/HLG/Dolby Vision, interlaced, or in an exotic codec. Two sensible choices:
  - Mathematically lossless: FFV1 v3 in MKV (LoC preferred; built-in CRCs; ~1/3 of uncompressed size per LoC's v210 figure) — best for "lasts for years".
  - Visually lossless and widely decodable: ProRes 422 HQ in MOV (LoC-acceptable; ~1.65 GB/min at 1080p29.97, see section 5).
  - Pro camera footage that is already ProRes / DNxHR / XAVC Intra can serve as its own master (no transcode).
- Layer 2, SEGMENTS (~5 s, the files that go into pose/depth/motion tools): cut from the working master with a re-encode for frame accuracy. Recommended (derived from the CRF scale above): libx264, CRF 16–18, preset slow or slower, `-pix_fmt yuv420p` for maximum tool compatibility, keyframe at frame 0 of each segment, short GOP (e.g. `-g` = fps, 1 s) so any later sub-cut is cheap, `-movflags +faststart`. Because 5 s is small, a lossless segment (`libx264 -qp 0` or FFV1) is affordable when a segment is a long-lived "template" rather than a throwaway.
- Rule against generational loss: every segment is cut from Layer 1 (or Layer 0 when it needs no normalization), never from another segment or from a tool output. Re-generate segments from the master if settings change; segments are disposable, the master is not.
- Stream copy (`-c copy`) is acceptable only for lossless trimming of a long original into rough pieces where an extra fraction of a second at the start is fine (e.g. splitting a 10-minute file into scenes), not for frame-exact 5 s templates.

### Gaps
- Could not read the full FFmpeg H.264/H.265 wiki pages (bot-protected); x265 default CRF and the wiki's 10-bit guidance are not verified here. The x264 preset list and the "slowest preset you have patience for" advice are from memory, not verified this session.
- No archive standard (LoC, FADGI, NARA, IASA) addresses ML driving footage specifically; the three-layer model is an inference from general preservation practice.
- FADGI and NARA video guidance pages were not fetched (budget); only LoC RFS and LoC FFV1 description were read.

## 2. Resolution, fps, bitrate, aspect ratio and technical normalization for pose, depth and motion-transfer tools

### Takeaway
The tools themselves work at modest resolution: Wan 2.2 Animate resizes the driving video to the area of 1280×720 at 30 fps by default; Video Depth Anything infers at 518 with a 1280 maximum; DWPose looks at a person crop of 256×192 or 384×288; MimicMotion generates 576×1024; Kling Motion Control wants 3–30 s, ≤100 MB, MP4/MOV, single continuous shot. So 1080p (short side ≥1080) at the native 25/30 fps is the sensible ideal for stored masters, 720p short side is the practical minimum, and 4K originals should be kept as-is but are not needed for the segments. Phone footage must be normalized: VFR → CFR, rotation baked in, HDR/HLG → BT.709 SDR.

### Cited Findings
**Wan 2.2 Animate (preprocessing of the driving video)**
- `preprocess_data.py` defaults: `--resolution_area 1280 720` ("the video is resized to have a total area equivalent to width * height"), `--fps 30` ("Target FPS for the driving video. Set to -1 to use the video's original FPS."); no max frame count or duration in the script. — [Wan2.2 preprocess_data.py](https://raw.githubusercontent.com/Wan-Video/Wan2.2/main/wan/modules/animate/preprocess/preprocess_data.py)
- Generation runs in segments of 77 frames (`segment_frame_length=77`, "clip_len in original code") with 1 conditioning frame carried over (`refert_num 1`); Diffusers example exports at fps=30. — [Wan2.2 README](https://github.com/Wan-Video/Wan2.2)
- Replacement mode also needs background and mask videos (`src_bg.mp4`, `src_mask.mp4`) produced by preprocessing (SAM2). — [Wan2.2 README](https://github.com/Wan-Video/Wan2.2); [preprocess_data.py](https://raw.githubusercontent.com/Wan-Video/Wan2.2/main/wan/modules/animate/preprocess/preprocess_data.py)

**Video Depth Anything**
- Default inference `--input_size 518`, default `--max_res 1280`; `--max_len` (-1 = no limit), `--target_fps` (-1 = original); fp16 by default; "arbitrarily long videos"; benchmarks measured on input shape 1×32×518×518 on one A100; latest news 2025-09-12 (streaming mode for metric models). — [Video-Depth-Anything README](https://github.com/DepthAnything/Video-Depth-Anything)

**DWPose (pose skeletons used by Wan-Animate-era and MimicMotion pipelines)**
- Whole-body model input sizes: DWPose-t/s/m/l at 256×192, DWPose-l also at 384×288; detector is YOLOX-l (`yolox_l.onnx`); ControlNet/MimicMotion use `dw-ll_ucoco_384.onnx`. — [DWPose README](https://github.com/IDEA-Research/DWPose); [MimicMotion README](https://github.com/Tencent/MimicMotion)

**MimicMotion**
- Checkpoint "supports generating videos with a maximum of 72 frames at a 576x1024 resolution"; 16 GB VRAM for a 35 s demo. — [MimicMotion README](https://github.com/Tencent/MimicMotion)

**Kling Motion Control (2.6 / 3.0)**
- Reference video: `.mp4`/`.mov`, ≤100 MB, dimensions 340–3850 px, min 3 s; max 10 s when `characterOrientation='image'`, max 30 s when `'video'`; single continuous shot, character always visible, "Avoid cuts or camera movements", single person (largest person is used), full body or clear upper body, avoid overly fast actions; needs ≥3 s of usable continuous motion. Doc last updated 2026-11-17. — [Vercel AI Gateway: Motion Control](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control)
- Comfy's Kling 2.6 node docs state a different minimum: "Minimum resolution: 720px width and height", formats MP4, MOV, WEBM, M4V, GIF, ≤100 MB, 3–30 s; match aspect ratio of image and video (both 16:9 or both 9:16). — [Comfy docs: Kling Motion Control](https://docs.comfy.org/tutorials/partner-nodes/kling/kling-motion-control) — conflicts with the 340 px minimum in [Vercel](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control).
- `keepOriginalSound` defaults to `'yes'` (reference audio is carried into the output). — [Vercel AI Gateway: Motion Control](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control)
- Kling 4.0 reference-video input (different feature): up to 5 videos, total ≤30 s. — [Kling 4.0 user guide (via search excerpt)](https://kling.ai/quickstart/kling-4-model-user-guide?lang=en)

**Runway Act-Two (third-party / tutorial info only)**
- Best results when driving video and character "are facing the same general direction and taking up similar screen space". — [Runway Academy: Act-Two](https://academy.runwayml.com/acttwo/acttwo-expressive-character-performances)
- Driving video 3–30 s per third-party API docs; not verified on Runway's own help center (403 to automated fetch). — [AIML API docs: act_two](https://docs.aimlapi.com/api-references/video-models/runway/act_two)

**Viggle (no official spec found)**
- Third-party: upload max 1 min (Free) / 10 min (paid). — [VidRush comparison](https://vidrush.ai/alternatives/viggle); output 720p free, 1080p paid. — [Flowith FAQ (2026-03-19)](https://flowith.io/blog/viggle-2-5-faq-motion-transfer-custom-characters-commercial-rights); Viggle's own page: Pro users get up to 1080p; images shortest side ≥512 px recommended. — [Viggle image-to-video page](https://viggle.ai/tools/image-to-video-ai)

**Dataset curation reference (human video)**
- OpenHumanVid: 720P/1080P source footage, H.264 standardization, black-border crop, subtitle removal (CRAFT), scene split (PySceneDetect), clips kept 2–20 s; filters include motion score in [0.5, 20] and DOVER technical score ≥0.09. Secondary summaries add luminance [10, 210], CPBD blur [0.05, 1.0), aesthetic ≥4.8 and 24 fps training sampling (not verified in the paper text). — [OpenHumanVid arXiv 2412.00115](https://arxiv.org/html/2412.00115v3); [chatpaper summary](https://chatpaper.com/paper/86954)

**Phone footage normalization**
- `-fps_mode cfr`: "Frames will be duplicated and dropped to achieve exactly the requested constant frame rate"; `passthrough` keeps demuxer timestamps; `auto` (default) picks cfr or vfr by muxer. — [FFmpeg documentation](https://ffmpeg.org/ffmpeg.html)
- Phone video is usually VFR and "most editors can't deal properly with variable frame rate video"; advice: convert to CFR at the source's main rate (e.g. 30, even if it dips to 15). — [VideoHelp forum](https://forum.videohelp.com/showthread.php?p=2762336); [Shotcut forum](https://forum.shotcut.org/t/video-with-variable-rate/44639)
- Rotation: FFmpeg autorotate is on by default; when transcoding, "the video will be rotated at the filtering stage"; otherwise (stream copy) the rotation is only written as metadata. — [FFmpeg documentation](https://ffmpeg.org/ffmpeg.html)
- iPhone HLG files are tagged BT.2020, Dolby Vision, HEVC 10-bit; HLG's high black point can confuse tonemappers; a dedicated HLG→Rec.709 LUT is recommended there. — [Cinelerra-GG list, 2025-04](https://lists.cinelerra-gg.org/pipermail/cin/2025-April/009646.html)
- Generic HDR→SDR FFmpeg chain: `zscale=transfer=linear:npl=100, format=gbrpf32le, zscale=primaries=bt709, tonemap=tonemap=hable:desat=0, zscale=transfer=bt709:matrix=bt709:range=tv, format=yuv420p` (needs zscale/zimg in the build). — [dev.to, 2026 guide](https://dev.to/masonwritescode/ffmpeg-hdr-to-sdr-tone-mapping-that-doesnt-look-washed-out-2026-24ie); a user reported a strong red shift on HLG with hable. — [FFmpeg-user 2023-10](https://ffmpeg.org/pipermail/ffmpeg-user/2023-October/057044.html)

### Inferences
- Resolution rule for stored clips: ideal short side ≥1080 px (1080×1920 portrait or 1920×1080 landscape); acceptable minimum short side 720 px (meets Comfy's stricter Kling minimum and Wan-Animate's 1280×720 area); reject or flag <720 px. 4K originals: keep the original as-is, but make the working master / segments at 1080p — every tool above downsizes to ≤1280 long side (VDA max_res 1280; Wan area ≈ 0.92 MP; MimicMotion 576×1024).
- Person size: DWPose crops the person to 384×288 at most, so the person should be ≥~400 px tall in the frame for clean body keypoints; hands and face need more (larger in frame), so prefer full-body framing where the body fills ≥50% of frame height. (Derived from the DWPose input size; no source states a minimum person size.)
- Frame rate: keep native 30 (or 25/24/60) in the master as CFR; do not interpolate up. For segments, 30 fps CFR matches Wan-Animate's default; 60 fps sources can be kept at 60 in the master and resampled to 30 per segment. Record the original nominal fps and whether the source was VFR in the sidecar.
- Aspect ratio: never crop or pad the master; store native 9:16 or 16:9. Crops for a specific tool are made per segment (Kling/Comfy advise matching the character image's aspect ratio).
- Segment length: 5 s at 30 fps = 150 frames — within Kling's 3–30 s window, about two Wan-Animate 77-frame windows, two MimicMotion 72-frame windows. Each segment must be a single continuous shot, no cuts, one main person, minimal camera motion (Kling's own rules).
- Upload proxies: Kling's 100 MB cap for a 30 s clip implies ≤~26 Mbps average; a 5 s 1080p CRF 18 segment is far below that.
- HDR phone clips: keep the HDR original untouched (Layer 0); make the SDR BT.709, limited-range (tv), 8-bit yuv420p working master with an HLG→709 LUT or the zscale+tonemap chain, and eyeball-check one frame for color shift. Pose and depth models are trained on SDR web video, so feeding HDR-tagged 10-bit files is risky.
- Rotation: bake rotation into pixels when making the master (transcode with autorotate) so ML frame readers that ignore the display matrix do not get sideways frames.
- Interlacing: pro/broadcast sources that are interlaced should be deinterlaced (e.g. bwdif/yadif) in the master; phone footage is progressive.

### Gaps
- No official Viggle input spec (resolution, fps, length, size) found; Runway's help center blocked automated fetch, so Act-Two numbers are secondhand.
- Did not fetch VACE, UniAnimate, Animate Anyone, Champ or the Wan-Animate paper for their training-data preprocessing (resolution/fps); only OpenHumanVid and MimicMotion were checked.
- No source found on whether OpenCV/decord/torchvision readers honor MP4 display-matrix rotation; the "bake rotation in" rule is a precaution, not a verified failure.
- No primary source found for interlacing handling or full-vs-limited color range pitfalls specific to these tools.
- DWPose README does not state a minimum person height; the ~400 px figure is derived.

## 3. Audio: keep, strip or separate track

### Takeaway
Keep the original audio untouched in the original file (LoC: original channel structure and resolution), but strip audio from the segments sent to motion-transfer tools, because at least Kling carries the reference audio into the output by default.

### Cited Findings
- LoC: audio should be kept complete, each mix keeping "its original channel structure and audio resolution". — [LoC RFS, Moving Image Works](https://www.loc.gov/preservation/resources/rfs/moving.html)
- Kling Motion Control `keepOriginalSound` "Keep audio from reference video. Defaults to `'yes'`." — [Vercel AI Gateway: Motion Control](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control)
- TMK+PDQF video hashes use only the visual track, not audio. — [Meta announcement 2019](https://about.fb.com/news/2019/08/open-source-photo-video-matching/amp/)

### Inferences
- Layer 0 original: audio stays in the file as delivered.
- Layer 1 master: copy audio stream unchanged (`-c:a copy`) or, if the master is FFV1/MKV, keep it as PCM/FLAC; optionally also export a separate lossless `.flac` or `.wav` for sound-design reuse.
- Layer 2 segments for pose/depth/motion: no audio (`-an`), or set Kling `keepOriginalSound: 'no'`, so licensed audio does not leak into generated outputs.

### Gaps
- No source found on whether Wan-Animate, Viggle or Runway read or carry audio from the driving video.

## 4. Naming, folder structure, sidecar metadata, checksums, fixity and deduplication

### Takeaway
Use stable IDs with no spaces or accents, ISO 8601 dates and zero-padded sequence numbers; package each clip (or ingest batch) BagIt-style with a payload manifest (SHA-512 default, SHA-256 also required by spec) and a JSON sidecar; run periodic fixity checks; detect duplicates across sources with perceptual video hashes (TMK+PDQF for robust matching, videohash for a quick 64-bit check).

### Cited Findings
**Naming**
- Archives guidance: avoid spaces (many systems cannot handle them) and special characters (~ ! @ # $ % ^ & * ( ) ` ; < > ?); use underscores or hyphens; a period only before the extension; dates as YYYYMMDD or YYYY-MM-DD (ISO 8601) so files sort chronologically; zero-pad sequence numbers (001…999) and plan enough digits up front. — [NC State Archives: File naming](https://archives.ncdcr.gov/government/digital-records/digital-preservation-and-access/file-naming); [NARA Records Express: Best practices for file naming](https://records-express.blogs.archives.gov/2017/08/22/best-practices-for-file-naming); [Harvard Medical School data management](https://datamanagement.hms.harvard.edu/collect/file-naming-conventions); [Bentley Library, U-Michigan](https://bentley.umich.edu/records-management/policies-and-guidance/naming-directories-and-files/)
- LoC metadata to record when no EIDR/ISAN exists: title, release/production date, production company/producer, distributor, country of origin, language, duration. — [LoC RFS, Moving Image Works](https://www.loc.gov/preservation/resources/rfs/moving.html)

**BagIt (RFC 8493)**
- Required: `bagit.txt`, `data/` payload directory, at least one `manifest-<alg>.txt` listing every payload file; optional `tagmanifest-<alg>.txt`, `bag-info.txt` (Source-Organization, External-Identifier, Bagging-Date YYYY-MM-DD, Bag-Size, Payload-Oxum etc.), `fetch.txt` for remote payload. — [RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html)
- "Starting with BagIt 1.0, bag creation and validation tools MUST support the SHA-256 and SHA-512 algorithms" and "SHOULD enable SHA-512 by default when creating new bags"; MD5 only "for backwards compatibility". Payload-Oxum (byte count + file count) is a quick completeness check, not a replacement for checksums. Complete = all listed files present; valid = complete and every checksum matches. — [RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html)
- FFV1 v3 carries embedded CRCs for fixity of the encoding itself. — [LoC FFV1](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)

**Deduplication / perceptual hashing**
- Meta open-sourced TMK+PDQF (video) and PDQ (image, 256-bit) in August 2019; TMK reduces a video to a ~256 KB signature, visual track only; code in the ThreatExchange repo (BSD); a clustering tool exists (tmk-clusterize); vPDQ is a simpler frame-level PDQ matcher; a 2024 study used similarity threshold 0.7 following Meta's whitepaper. — [Meta announcement](https://about.fb.com/news/2019/08/open-source-photo-video-matching/amp/); [ThreatExchange repo](https://github.com/facebook/ThreatExchange); [arXiv 2401.02395 (threshold use)](https://arxiv.org/pdf/2401.02395)
- `videohash` (Python): 64-bit hash from a collage of frames resized to 144×144 (wavelet hash XOR dominant-colour pattern); compare with Hamming distance / `.is_similar()`; robust to resize, transcode, watermark, colour shift, frame-rate change, crop and black bars; not robust to reversal or rotation >~10°; cannot detect that one video is contained in another. Maintained fork: `videohash2`. — [videohash on PyPI](https://pypi.org/project/videohash/); [videohash2 on PyPI](https://pypi.org/project/videohash2/)

### Inferences
- Clip ID: opaque, never reused, ASCII only, e.g. `mt-000123` (motion template) assigned at ingest; segments `mt-000123_s003` (3-digit zero-padded). Human-readable parts go in the sidecar, not in the ID, so renaming a scene never breaks links.
- Suggested filename pattern (inferred from the guidance above): `<clipid>__<YYYYMMDD-ingest>__<source-slug>__<layer>.<ext>`, lowercase, `[a-z0-9_-]` only, e.g. `mt-000123__20261224__lic-acme__orig.mov`, `mt-000123__20261224__lic-acme__master.mkv`, `mt-000123_s003__seg.mp4`.
- Folder layout (one bag per clip keeps fixity, licence and media together):
  ```
  library/
    mt-000123/                 # BagIt bag
      bagit.txt
      bag-info.txt             # Source-Organization, External-Identifier=licence id, Bagging-Date
      manifest-sha512.txt      # + manifest-sha256.txt for tool compatibility
      tagmanifest-sha512.txt
      data/
        original/  mt-000123__...__orig.<ext>     # untouched
        master/    mt-000123__...__master.mkv     # FFV1 or ProRes 422 HQ
        licence/   licence.pdf, consent/release docs
        clip.json  # sidecar: ids, source, licence, ffprobe facts, VFR/HDR/rotation flags, perceptual hashes, tags
    segments/ mt-000123/ mt-000123_s001__seg.mp4 ...   # disposable, regenerable, NOT in the bag
    manifest.parquet|csv       # one row per clip/segment, rebuilt from the clip.json files
  ```
- Sidecar next to the file is the source of truth (survives copying); a central manifest/database is a rebuildable index. Store in the sidecar: original filename, original SHA-256/512, ffprobe dump (codec, w×h, nominal and average fps, VFR yes/no, rotation, color_transfer/primaries, bit depth, duration, audio), licence ID and expiry, person-consent reference, ingest date, ingest tool versions, TMK and videohash values, and per-segment in/out frame numbers.
- Dedup at ingest: compute videohash (cheap first pass) and TMK+PDQF (robust second pass) on the original; flag any pair over the threshold for human review before assigning a new ID; record "duplicate_of" in the sidecar rather than deleting.
- Fixity: verify all bag manifests on every copy/migration and on a schedule (e.g. quarterly full pass; FFV1 masters can also be checked with their internal CRCs).

### Gaps
- No primary source fetched for TMK+PDQF accuracy figures or recommended thresholds beyond the 0.7 used in one study.
- No standard found for sidecar schema specific to ML motion datasets; field list above is inferred (LoC metadata + ffprobe facts + licence).
- Fixity check interval: no source fetched with a numeric recommendation (e.g. NDSA Levels of Preservation) — the quarterly figure is a suggestion, not cited.

## 5. Storage tiers, backup, object storage and immutability; space per minute

### Takeaway
Follow 3-2-1 (3 copies, 2 media types, 1 offsite) and put the original/master layer in an object store with versioning and Object Lock (governance mode to start). Space per minute ranges from ~0.06–0.17 GB for phone HEVC originals to ~1.65 GB for 1080p ProRes 422 HQ masters and ~6 GB for 4K iPhone ProRes originals.

### Cited Findings
**Backup and immutability**
- CISA: 3-2-1 rule — 3 copies of important files, 2 different types of storage media (e.g. hard drive and cloud); secondary sources add at least 1 copy offsite. — [CISA: Back Up Business Data](https://www.cisa.gov/back-business-data); [Backblaze: 3-2-1 backup strategy](https://www.backblaze.com/blog/the-3-2-1-backup-Strategy/)
- Vendor sources note 3-2-1 assumes accidental, not adversarial, failure and propose 3-2-1-1-0 (adds an immutable copy and zero-error verification). Vendor marketing, not an official standard. — [Acronis: backup rule (2025-09-19)](https://www.acronis.com/en/blog/posts/backup-rule/)
- Amazon S3 Object Lock requires versioning (enabled automatically; cannot be disabled afterwards). Compliance mode: no user, including root, can overwrite/delete a locked version or shorten retention. Governance mode: users with `s3:BypassGovernanceRetention` can change retention or delete with an explicit header; AWS suggests most customers use governance mode and use it to test before compliance mode. — [AWS S3 docs: Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)

**Data rates and space**
- ProRes target data rates at 1920×1080, 29.97 fps: 4444 XQ ~500 Mbps, 4444 ~330, 422 HQ ~220, 422 ~147, 422 LT ~102, 422 Proxy ~45 Mbps. — [Apple Support: About Apple ProRes](https://support.apple.com/en-us/102207)
- LoC: ProRes 422 HQ at that rate ≈ 97 GB per hour; uncompressed HD 10-bit ≈ 560 GB per hour. — [LoC format description (fdd000403) via search](https://www.loc.gov/preservation/digital/formats/fdd/fdd000403.shtml)
- iPhone ProRes: one minute of 10-bit ProRes ≈ 1.7 GB at 1080p and ≈ 6 GB at 4K. — [Apple Support: About Apple ProRes on iPhone](https://support.apple.com/109041)
- iPhone HEVC (older figures, not current models): ~60 MB/min 1080p30, ~90 MB/min 1080p60, ~170 MB/min 4K30 (H.264 4K30 300–400 MB/min). Apple publishes no current per-minute data rates for iPhone 18 Pro. — [MacRumors: save storage recording video](https://www.macrumors.com/how-to/save-storage-space-recording-video-iphone-ipad/); [iMore 4K storage](https://www.imore.com/how-shoot-trim-edit-and-share-4k-video-iphone); [MacObserver: iPhone 18 Pro storage math](https://www.macobserver.com/tips/round-ups/iphone-18-pro-4k120-prores-storage-math/)
- FFV1 ≈ 65% less data than v210 uncompressed 10-bit 4:2:2. — [LoC FFV1](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)

### Inferences
- GB per minute (decimal, computed from the cited rates; 1 Mbps = 0.0075 GB/min):
  | Layer / format | Rate | GB per minute | GB per hour |
  |---|---|---|---|
  | Phone HEVC original 1080p30 | ~8 Mbps (60 MB/min) | ~0.06 | ~3.6 |
  | Phone HEVC original 4K30 | ~23 Mbps (170 MB/min) | ~0.17 | ~10 |
  | ProRes 422 HQ master 1080p29.97 | 220 Mbps | ~1.65 | ~99 (LoC: ~97) |
  | ProRes 422 master 1080p29.97 | 147 Mbps | ~1.10 | ~66 |
  | FFV1 10-bit 4:2:2 master 1080p | ~35% of v210 (~560 GB/h) | ~3.3 | ~196 |
  | iPhone ProRes original 1080p / 4K | — | 1.7 / 6 | 102 / 360 |
  | Kling upload ceiling (100 MB / 30 s) | ~26.7 Mbps | ~0.2 | — |
- FFV1 for an 8-bit 4:2:0 phone source should be well under the 10-bit 4:2:2 figure (fewer samples per pixel: 1.5 vs 2 per pixel at lower bit depth), so ~1.5–2.5 GB/min at 1080p is a plausible planning number — to be measured on real clips, not cited.
- Budget example: 100 hours of mixed originals (~10 GB/h phone HEVC 4K) + ProRes 422 HQ 1080p masters (~99 GB/h) ≈ 11 TB per copy; ×3 copies (3-2-1) ≈ 33 TB. Segments are regenerable and can live on cheap, non-backed-up storage.
- Tiers: (a) originals + masters + licences in versioned object storage with Object Lock (governance mode first; switch to compliance once the workflow is stable — compliance cannot be undone), plus one offsite copy at another provider/region; (b) segments and derived pose/depth maps on hot storage, not backed up (rebuildable from (a)); (c) local working copy on the GPU box.
- Object paths should mirror the bag layout, e.g. `s3://<bucket>/library/mt-000123/data/master/mt-000123__20261224__lic-acme__master.mkv`, with no spaces or accents (same rules as filenames), so the object key equals the bag path.

### Gaps
- No current, official per-minute sizes for 2025–2026 iPhone/Android HEVC modes; the 60/170 MB/min figures are older articles.
- No measured bitrate for x264 CRF 16–18 at 1080p30 on this kind of footage (content-dependent); should be measured on a sample batch.
- Did not research specific cold-storage pricing/durability (S3 Glacier, Backblaze B2, Wasabi) or Object Lock equivalents at other providers.
- NDSA Levels of Preservation and FADGI audio-visual guidance were not fetched; storage-tier recommendations rest on CISA 3-2-1 and AWS Object Lock docs.
