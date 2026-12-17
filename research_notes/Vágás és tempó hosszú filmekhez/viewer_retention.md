# Viewer attention and retention for online video (adult, short-form, creator video)

Scope reminder: target system = AI-made adult films of 15 s – 5 min, built from 5–6 s generated clips joined into takes (one camera angle per take, cuts only between takes), amateur phone-realism look (POV, daylight). Text sources only; no explicit media opened. Research date: 2026-12-22.

Evidence-quality legend used below: **[peer-reviewed]**, **[measurement paper]** (network/CDN traffic study), **[platform-official]**, **[platform self-reported marketing data]** (e.g. Pornhub Year in Review, not audited), **[vendor/marketing claim]**, **[anecdote]**.

---

## 1. Adult-video viewing behaviour: how long people watch, what they skip, what gets replayed

### Takeaway
A visit to a big tube site lasts about 10 minutes and has stayed at 9.5–10.5 min for a decade. Single videos are rarely watched straight through. Measurement studies show heavy in-video skipping (75% of requests are for videos with at least one skip), mostly partial plays, and sessions that chain several videos. The typical tube video is about 15 min long, so viewers watch a fraction of each one and jump around inside it. No public per-moment "most replayed" data exists for adult sites.

### Cited Findings
**Visit length (Pornhub Year in Review, [platform self-reported marketing data])**
- 2016: average visit 9 min 36 s, up 16 s on 2015 — [IFLScience](https://www.iflscience.com/pornhub-reveal-what-porn-the-world-was-watching-in-2016-39722)
- 2018: average visit 10 min 13 s (+14 s) — [TechCrunch](https://techcrunch.com/2018/12/13/the-annual-pornhub-year-in-review-tells-us-what-were-really-looking-at-online)
- 2019: global average 10 min 28 s — [Hypebeast](https://hypebeast.com/2019/12/pornhub-2019-year-in-review-news)
- 2022: about 9 min 54 s, 20 s less than 2021 (reported by an anti-porn advocacy group, so treat the framing with care) — [Fight the New Drug](https://fightthenewdrug.org/?p=61295)
- 2025: time per visit across all traffic fell 9 s from 2024. US 10 min 14 s, Japan highest at 11 min 02 s. Phones were about 87% of traffic, down about 3.5 points — [TechSpot](https://www.techspot.com/news/110562-xbox-suffers-brutal-69-drop-pornhub-traffic-playstation.html); [UNILAD Tech](https://www.uniladtech.com/news/tech-news/adult-site-reveals-exact-time-each-country-spent-161798-20251210). Philippines 10 min 53 s, 96% from smartphones — [GMA Network](https://www.gmanetwork.com/news/showbiz/chikaminute/969786/filipinas-among-top-viewers-on-pornhub-in-2025-ph-is-3rd-top-country-overall-for-site-traffic/story/)
- 2026 (latest): Canada averaged 12 min 55 s per visit, which the article says is 2 min 31 s above the global average. The global average is therefore about 10 min 24 s (my derivation). Canadian traffic was 79% phones and 18% desktop. Sunday traffic surges and Friday is the least popular day — [MobileSyrup, 2026-12-08](https://mobilesyrup.com/2026/12/08/canada-climbs-to-pornhubs-sixth-largest-traffic-source/)

**Independent traffic measurement, sessions ([measurement paper], Morichetta, Trevisan & Vassio, PAM 2019; about 15k Italian broadband subscribers, Mar 2014 – Mar 2017, HTTP only)** — [arXiv 1904.11723](https://ar5iv.labs.arxiv.org/html/1904.11723)
- Typical sessions last under 15 min on PCs and under 10 min on smartphones. Sessions over one hour are sporadic.
- Half of active users spend under 18 min/day on porn sites, and about 25% reach 40 min.
- Median session is 5–6 web pages. 28% of sessions have only 1–2 pages. Smartphone sessions stay on one site 78% of the time.
- 76% of users are active on 5 or fewer days per month. Smartphone share of sessions grew from 27% to 42% over 2014–2017.
- Peaks are about 14:00–16:00 and 21:00–24:00.
- Limits: one ISP and one country. Mobile was measured on home Wi-Fi only. The data cannot tell video plays from thumbnail browsing.

**Per-video watching and skipping ([measurement paper], Grammenos, Raman, Böttger, Gilani, Tyson, "Dissecting the Workload of a Major Adult Video Portal", PAM 2020; CDN logs, 1 hour, 20.08M requests, 62k sessions, 2019)** — [arXiv 2002.00115](https://ar5iv.labs.arxiv.org/html/2002.00115)
- Mean video length is 920 s (about 15.3 min) and 80% of videos are under 16 min. Category means range from 657 s to 1,086 s.
- Videos are rarely watched in full. "The vast majority of video fetches result in under 10 chunks being served."
- 75.4% of requests are for videos with at least one skip, and some videos have skip ratios above 0.8. Authors: "viewers skip extensively within videos, and rarely download all chunks contiguously."
- Under 1% of streams fetch the first 90% of chunks but not the last 10%. Viewers who reach late in a video tend to finish it; abandonment and skipping happen early or in the middle.
- Views from the site homepage are shallow: 45.69% load under 25% of the video's bytes. Search referrals account for about 37% of videos but only about 5% of bytes.
- Chaining: 92.6% of accesses to a video page are followed by another video access from that page (related-video hopping).
- Popularity is very skewed: the top 10% of videos get 73.7% of accesses.
- Caveat: the paper's reported "access duration" means (1,086 s / 657 s) equal its content-duration means, which looks like a reporting error. Use the qualitative conclusion (access is much shorter than content) rather than those two numbers.
- The paper does not say whether skips go forward or back, or where viewers land.

**Replays / "most replayed" moments**
- YouTube shows a viewer-facing "Most replayed" heatmap on the seek bar, labelling the single highest peak. The Shorts player does not show it — [vidIQ (secondary)](https://vidiq.com/blog/post/most-replayed-scenes-youtube-video/). YouTube's creator "Hot Spots" graph of per-moment viewership dates back to 2008 — [YouTube Official Blog](https://blog.youtube/news-and-events/your-video-second-by-second/)
- No source documented a public Pornhub (or other tube-site) per-video replay heatmap or published aggregate "most replayed moment" data.

**Academic studies of viewing behaviour (peripheral)**
- Eye-tracking and viewing-time studies of sexual stimuli exist, but they use still photos in labs and measure interest, not skipping in real videos. Example: viewing time is "a good measure of categorical sexual interest but a poor measure of within-category" interest (2007, n=106) — [Archives of Sexual Behavior](https://link.springer.com/doi/10.1007/s10508-007-9246-4); 2007 eye-tracking of explicit photos, 15 men / 30 women — [PubMed 17362952](https://pubmed.ncbi.nlm.nih.gov/17362952/)

### Inferences
- A 15 s – 5 min film is shorter than a typical visit (~10 min) and much shorter than a typical tube video (~15 min). In a tube context it would be one stop in a chain of videos. It needs to pay off quickly and make the viewer want the next item.
- Real viewers scrub. Each take should therefore be visually distinct (pose, angle, framing), so that a scrub or thumbnail preview lands on clearly different content rather than near-duplicates. Ten near-identical 10 s takes would waste the scrub.
- Abandonment is early and mid-video, rarely at the end. The front of the film carries the risk, and a strong ending matters less for retention than for satisfaction and replays.
- About 80–90% of viewing is on phones, so vertical or phone-friendly framing and close framing fit. This matches the amateur phone-POV target look.

### Gaps
- No published per-second retention curves or replay heatmaps for adult tube sites. Pornhub publishes visit length, not per-video watch time or completion rate.
- No source split average visit time by device for the same year. A Fast Company figure (Android 10 min 08 s vs iOS 8 min 40 s per visit) came up in search results, but its date and article could not be confirmed, so it is left out.
- No peer-reviewed study of fast-forwarding or skip targets in porn viewing was found.
- The Grammenos dataset is a single anonymised portal over one hour. Long sessions are under-counted.

---

## 2. Retention curves and hooks in short-form video (TikTok, Reels, Shorts, YouTube)

### Takeaway
Platform guidance agrees on three points. Put the hook in the first 3–6 s; for long-form YouTube the first 30 s is the "intro" checkpoint. Completion and watch time are top ranking signals. Shorter videos keep a higher share of viewers, although longer ones can still earn more total watch time. Rigorous data on cut rate vs retention is thin. The best lab evidence (Lang et al.) says that with arousing content, faster cutting hurts audio processing, and overload starts around 10 unrelated cuts per 30 s.

### Cited Findings
**Platform guidance ([platform-official])**
- YouTube audience-retention help: the "Intro" key moment is the share of viewers still watching after the first 30 s. Dips mean viewers abandoned or skipped. Spikes mean rewatching or sharing, or confusion. "Videos on YouTube generally taper off during the playback period." If top moments come late, YouTube suggests putting compelling content earlier. Key moments need videos of at least 60 s with at least 100 views — [YouTube Help 9314415](https://support.google.com/youtube/answer/9314415)
- TikTok (2020): "whether a user finishes watching a longer video from beginning to end" is a strong signal that gets more weight than weak indicators. Early likes, comments and replays seed recommendations for new users — [TikTok Newsroom, 2020-06-18](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you)
- TikTok ads best practices: "Prioritize your hook in the first 6 seconds" and "Introduce your content proposition in the first 3 seconds." Also: use a DIY or less polished style that blends with user content; use transitions to hold view time; sound is a basic requirement — [TikTok Ads Help](https://ads.tiktok.com/help/article/creative-best-practices)
- TikTok recommends 21–34 s for In-Feed ads (5–60 s allowed) and says shorter performs better if the message fits. 9–15 s is the recommended length for TopView — [TikTok "7 Top Creative Tips" PDF](https://ads.tiktok.com/business/library/7TopCreativeTips.pdf); [TikTok Video Advertising Guide](https://ads.tiktok.com/business/en/guides/video-advertising-guide)
- Instagram (Mosseri, Jan 2025): the top three ranking signals are watch time, likes and sends. Creators should track average watch time, likes per reach and sends per reach — [Social Media Today](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-for-2025/738034/)

**Length vs retention (large datasets)**
- Wistia ([vendor data], large sample of Wistia-hosted videos, published 2020): the average drop in the "nose" (first 2% of the video) is 4.9% for 1–2 min videos and 17.3% for 5–10 min videos. End drop-off is highest for 10–20 min videos — [Wistia](https://wistia.com/library/understanding-audience-retention)
- Wistia 2024 State of Video: average engagement (share of video watched) is 43% for 3–5 min videos and 74% for instructional videos — [Wistia](https://wistia.com/learn/marketing/insights-state-of-video-report). Wistia's 2026 report (13M+ videos): shorter videos have higher engagement rates, but a 10 min video with lower engagement can still earn more total watch time than a 1 min one — [Wistia State of Video](https://wistia.com/about/state-of-video-2022). Older Wistia study: 564,710 videos and 1.3B plays; "proceed with caution after 12 minutes" — [Wistia blog](https://wistia.com/blog/optimal-video-length)
- Guo, Kim & Rubin, L@S 2014 ([peer-reviewed], 6.9M edX viewing sessions): "median engagement time is at most 6 minutes, regardless of total video length." Students often got less than halfway through videos over 9 min. For 0–3 min videos, 75% of sessions lasted over three-quarters of the video. Informal single-camera filming at a desk with direct eye contact ("personalization") beat a multi-million-dollar TV studio production, with nearly 3x the engagement time on videos over 12 min. Producers "tightly edit in post-production to remove" pauses — [Guo et al. 2014 PDF](https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf)
- Third-party completion-rate benchmarks ([vendor/marketing claim], definitions conflict) give TikTok about 64% and YouTube Shorts about 58% average completion. Other vendors claim 70–85% for under-60 s videos. Treat these as directional only — [Focus Digital](https://focus-digital.co/average-video-completion-rate/)

**Hooks**
- Semrush ([marketing analysis] of trending videos cut to their first 3 s): more than 1 in 3 viral TikToks show a person speaking in the first 3 s, and more than half use music as the main sound in the first 3 s — [Semrush](https://www.semrush.com/blog/hooks-of-viral-tiktoks/)
- Mishra 2025 ([preprint], 46,605 TikTok hooks, 20+ categories): emotional hooks are rare (about 3.2%) but earn proportionally more comments and shares. Curiosity-gap and urgency hooks beat direct address and how-to phrasing in most categories. Outcomes are likes, comments and shares, not retention — [OSF preprint via Sciety](https://sciety.org/articles/activity/10.31235/osf.io/rj2mz_v1)

**Cut rate / pacing**
- Lang, Bolls, Potter & Kawahara 1999 ([peer-reviewed], J. Broadcasting & Electronic Media 43(4)), as summarised by secondary sources: pacing means camera changes per unit time. As pacing rises, visual memory stays flat or improves for calm and arousing messages alike. Auditory memory falls as pacing rises in arousing messages. One review reports that overload does not appear until about 10 or more unrelated cuts per 30 s message — [LC4MP overview](https://www.wikipedia.org/wiki/LC4MP); [Niederdeppe 2005 review (PDF)](https://www.uky.edu/~ngrant/CJT780/readings/Day%2010/Niederdeppe2005.pdf)
- Tubefilter (Mar 2024, [anecdote/observational], one creator): a sampled minute of a 2023 MrBeast video had 38 cuts; a 2024 video had 23 cuts, with longer, zoomed-out shots and quieter dialogue. This is a deliberate slowdown by the top retention-optimised channel. No retention data was published — [Tubefilter](https://tubefilter.com/2024/03/04/mrbeast-editing-style-number-of-cuts-per-video/)
- A vendor blog reports one channel's average percentage viewed rising from 16–23% to 38% after "structural" retention editing — [AIR Media-Tech, vendor/anecdote](https://air.io/en/youtube-glossary/what-is-retention-editing)
- A 2026 conference paper (Dost & Huang) ran a 7-condition online experiment on jump-cut style and transition frequency vs liking and sustained engagement in short-form video. The full text was not reachable (404), so its results are unknown — [Marketing Trends Congress 2026 (listing)](https://archives.marketing-trends-congress.com/2026/pages/PDF/paper_professor_DOST_HUANG.pdf)

### Inferences
- For 15–60 s outputs: the first 3 s must show the person and the situation, and the first 6 s must carry the hook. With 5–6 s clips, clip 1 is the hook and has to stand alone.
- For 2–5 min outputs: the 30 s mark is the "intro" checkpoint. At least one strong change (a new take or angle with escalation) should land before 30 s. Expect about 15–20% of viewers to drop in the opening seconds (Wistia's 5–10 min nose figure).
- Cut-rate ceiling: 10 unrelated cuts per 30 s means about one cut per 3 s. Our 5–6 s clip grid cannot get close to that, so overload is not a risk. Lang's result points the other way for adult content: arousing material plus fast cutting hurts audio uptake (moans, dialogue). Slower take changes fit adult content better than TikTok-style rapid cutting.
- Platforms reward completion and rewatching. A short film that loops cleanly (end frame close to the start) can earn replays on short-form surfaces.

### Gaps
- No platform publishes a numeric "ideal cuts per minute". TikTok's often-quoted "63% of the highest-CTR ads deliver the key message in the first 3 s" and "71% decide in 3 s" could not be verified at a primary page. Both are left out as facts.
- The YouTube Shorts metrics help page ("viewed vs swiped away") could not be fetched (404). No official Shorts benchmark was found.
- No controlled study ties cut frequency to retention on TikTok, Reels or Shorts, and the Dost & Huang results are unavailable.

---

## 3. What adult creators and platforms say about clip lengths and structures that sell or retain

### Takeaway
The only platform-sourced length number is from iWantClips: top-selling clips average about 10 min (9:44) at $9.99. That is consistent with a 15 min mean on tube sites and a roughly $1/min pricing convention. Creator-agency advice on OnlyFans clusters around 10–15 s PPV previews, 15–60 s social teasers and 3–10 min paid videos, but it is marketing material without data. A 5 min ceiling puts our films at the short end of what sells as a paid clip. That suits teasers, previews or a "short" product tier.

### Cited Findings
- iWantClips ([platform self-reported, undated, no method]): "The most successful clips are priced at $9.99" with an average length of 9 min 44 s. 30% of all clips bought fall in $8.99–$12.99 and average 10 min 20 s. A common pricing rule is about $1.00/min + $0.99. The platform advises uploading 2–3 times a week and studying its "Top 100" lists — [iWantClips Success Tips](https://iwantempire.freshdesk.com/support/solutions/articles/44001685669-success-tips-for-iwantclips)
- Clips4Sale custom-clip orders allow 5–120 min. This is a product setting, not a sales result — [Clips4Sale Creator Help](https://clips4salecreator.freshdesk.com/en/support/solutions/articles/151000222996-custom-clips-creator-walkthrough)
- Tube-site supply: mean video 920 s, 80% under 16 min (2019 CDN data) — [Grammenos et al. 2020](https://ar5iv.labs.arxiv.org/html/2002.00115)
- OnlyFans agency/tool blogs ([vendor/marketing claim], conflicting, no data): 10–15 s preview inside a PPV message, 15–60 s teasers for social promotion, PPV main videos of 3–10 min (others say 3–15 min, or "5+ min sells most"). A teaser should "work like a film trailer", showing enough to intrigue but not enough to satisfy — [Sirency PPV preview checklist](https://www.sirency.com/blog/onlyfans-ppv-preview-checklist); [Aruna Talent PPV strategy](https://arunatalent.com/blog/onlyfans-ppv-strategy/); [Sirency video filming guide](https://www.sirency.com/blog/onlyfans-video-content-filming-guide-2026)
- 2026 Pornhub data: Canadians over-index on virtual reality versus global viewers, and VR is POV by construction — [MobileSyrup](https://mobilesyrup.com/2026/12/08/canada-climbs-to-pornhubs-sixth-largest-traffic-source/)

### Inferences
- 5 min max: as a paid clip it would sit at about half the length of a typical best-seller. As a free tube or social piece it fits within one visit. Natural product roles are (a) 15–60 s teasers/previews, (b) 1–3 min social or timeline posts, (c) 3–5 min "short scenes". Making clips longer than 5 min would need more takes rather than longer takes.
- The trailer logic (intrigue, not satisfy) suggests that 15–30 s outputs should sample 2–4 distinct takes and end before the climax.

### Gaps
- No ManyVids, Clips4Sale or OnlyFans platform-published data on length vs sales, completion or retention was found. "5/10/15 min" norms could not be verified beyond iWantClips.
- No data on teaser structure (number of shots, ordering) vs conversion.

---

## 4. Fewer, longer takes vs frequent angle changes in POV / amateur content

### Takeaway
No direct empirical study measures retention against take length or angle-change rate in POV or amateur adult video. Indirect evidence all points toward longer, continuous, handheld takes with motivated changes. The amateur/gonzo genre is defined by close handheld camera work and "lengthy scenes". Viewers value perceived authenticity, and visible production artifice breaks immersion. Informal single-camera, eye-contact filming beats studio polish in large engagement data. Fast cutting with arousing content hurts audio processing. Still, short-form data shows that some visual change keeps attention, so the answer is varied takes at a moderate rhythm, not one static shot.

### Cited Findings
- Genre definition: gonzo is "a ring-side view of the sexual action … close up filming, a rough and ready hand-held style and little evidence of formal plotting … lengthy scenes" (Clarissa Smith 2011, quoted in a Porn Studies article). The same article notes "pornography is conventionally comfortable with the point-of-view shot", which lets viewers insert themselves — [Essex repository, Porn Studies manuscript (2016)](https://repository.essex.ac.uk/18625/1/Visual%20Pleasure%20and%20Gonzo%20Cinema%20-%20REVISED%20VERSION.pdf)
- Gonzo means a camera inside the action, often operated by a participant, without the usual separation between camera and performers — [Wikipedia: Gonzo pornography](https://en.wikipedia.org/wiki/Gonzo_pornography). A German-language study of "post-truth porn" argues that gonzo's rough, amateurish look is built to suggest immediacy and authenticity (seen only as a search excerpt; book preview) — [Schüren Verlag excerpt (PDF)](https://www.schueren-verlag.de/images/verlag/medien/834-leseprobe.pdf)
- Authenticity matters to viewers: a study of 302 regular viewers (Sociology, 2024) found most "ascribe significant importance" to watching acts they perceive as authentic, while a significant minority do not. The abstract was seen via search; the full text was blocked (403) — [SAGE Sociology](https://journals.sagepub.com/doi/10.1177/00380385241232614)
- A Journal of Sex Research study on women viewers, summarised by Psychology Today, found that noticing the "work and labor" of the performance pulls viewers out of the moment. The citation details in the blog look inconsistent — [Psychology Today](https://psychologytoday.com/au/blog/myths-desire/202203/what-makes-porn-authentic-and-why-women-care)
- POV is described as the most recurrent stylistic model in VR pornography, which spreads 2D POV conventions to VR — [Torre, Anicon thematic section](https://riviste.unimi.it/index.php/anicon/article/view/28720)
- Non-adult analogue: informal single close-up camera with eye contact ("personalization") was more engaging than studio multi-camera production (6.9M sessions) — [Guo et al. 2014](https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf). TikTok officially recommends a DIY, less polished look — [TikTok Ads Help](https://ads.tiktok.com/help/article/creative-best-practices)
- Arousing content plus faster camera-change pacing lowers auditory memory; overload appears around 10 or more unrelated cuts per 30 s — [LC4MP overview](https://www.wikipedia.org/wiki/LC4MP); [Niederdeppe 2005 review](https://www.uky.edu/~ngrant/CJT780/readings/Day%2010/Niederdeppe2005.pdf)
- The top YouTube retention channel cut its cut rate from 38/min to 23/min in a sampled minute (2023→2024) in favour of longer shots — [Tubefilter](https://tubefilter.com/2024/03/04/mrbeast-editing-style-number-of-cuts-per-video/)

### Inferences (for the take/cut rules; not directly evidenced)
- Take length: with 5–6 s clips, a 2–4 clip take runs about 10–24 s. That matches "lengthy scenes" in amateur/gonzo style and stays far below Lang's overload rate. Single-clip takes (one angle shown for 5–6 s, then back) read as inserts or "bevágás". They clash with the one-continuous-phone-camera fiction of POV amateur footage. This agrees with the user's own rule that every angle needs more time.
- A plausible rhythm, to test: about 1 take change every 15–30 s in 2–5 min films (roughly 4–15 takes per film); about 1 change every 6–12 s in 15–30 s teasers (2–4 takes). Each change should bring something new (position, framing, escalation). Never cut back to the previous angle right away, since an A→B→A flip-flop makes the cut visible and pulls attention to production.
- Hook vs take length: in the short-form feed, the first take must already contain the hook in its first 3 s. The longer-take rule applies after the hook.
- POV amateur fiction implies a single operator. Angle changes should be ones a handheld phone user could plausibly make (re-framing, moving around, a pause-and-resume cut), not impossible multi-camera coverage.

### Gaps
- No empirical retention data on take length or angle-change frequency in adult video, POV or otherwise. No average-shot-length (ASL) studies of pornographic films were found; the Cinemetrics database does not mention adult titles.
- The Maina & Zecca 2016 stylistic analysis of gonzo could not be read in full. It is the most likely source of formal shot-length observations.
- No A/B data from tube sites or creator platforms on edited vs one-take amateur clips.
