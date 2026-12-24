# Licence, consent and provenance records for licensed adult clips used as AI motion-template sources

Scope: what paperwork and metadata to keep with each licensed adult clip (and each performer in it) when the clip is used only as motion source (pose/depth extraction driving AI video of synthetic characters). Platform: EU-based (Hungary), users worldwide incl. US. Research as of 2026-12-24. This is research, not legal advice; every "lawyer must confirm" item below is a real open legal question, not a formality. Only legal/policy pages and licence text were read.

## 1. US 18 U.S.C. § 2257 / 28 CFR Part 75 — who is a producer, what records, does motion-only extraction trigger it?

### Takeaway
The licensor (the studio that filmed the clip) is the primary producer and holds the full 2257 records. Whether the platform becomes a "secondary producer" only by keeping and copying a clip it never publishes is open, and a US lawyer has to decide it. The cheap, conservative choice is to keep secondary-producer records for every source clip anyway: copies of the primary producer's records plus the primary producer's name and address. AI output of synthetic characters with no performer pixels is probably outside 2257, because the statute is tied to images of an "actual human being". If any performer pixels leak into the output, that output can become a "computer-manipulated image of an actual human being" and is then covered.

### Cited Findings
- The statute covers whoever produces any "book, magazine, periodical, film, videotape, digital image…" that contains visual depictions of actual sexually explicit conduct made after 1 Nov 1990. It explicitly includes a "digitally- or computer-manipulated image of an actual human being" (§ 2257(a), and (h)(2)(A)(i) for creating one). The text is tied to an actual human being and does not address images with no real person depicted. — [18 U.S.C. § 2257, Cornell LII](https://www.law.cornell.edu/uscode/text/18/2257)
- Records the producer must keep (§ 2257(b)): the performer's name and date of birth, ascertained "by examination of an identification document", plus any other name the performer has ever used. — [18 U.S.C. § 2257](https://www.law.cornell.edu/uscode/text/18/2257)
- "Actual sexually explicit conduct" means actual, not simulated, conduct (§ 2257(h)(1)). Simulated conduct is covered separately by § 2257A (not read in this session, see Gaps). — [18 U.S.C. § 2257](https://www.law.cornell.edu/uscode/text/18/2257)
- "Produces" (§ 2257(h)(2)(A)) includes actually filming or photographing, creating a picture or digital image, digitizing or publishing covered images, and inserting a covered image on a computer site or managing a site's sexually explicit content. Excluded (§ 2257(h)(2)(B)): photo/film processing and duplication, distribution, activities that do not involve hiring, contracting for, managing or arranging the performers' participation, telecom/internet access, and transmitting, storing or hosting without selecting or altering the content. — [18 U.S.C. § 2257](https://www.law.cornell.edu/uscode/text/18/2257)
- Penalties: up to 5 years' imprisonment for a first violation (failing to keep records, false entries, refusing inspection), 2–10 years for a repeat violation (§ 2257(f), (i)). — [18 U.S.C. § 2257](https://www.law.cornell.edu/uscode/text/18/2257)
- **Primary producer** (28 CFR 75.1(c)(1)): "any person who actually films, videotapes, photographs, or creates" a depiction of an actual human being in actual or simulated sexually explicit conduct. **Secondary producer** (75.1(c)(2)): any person who "produces, assembles, manufactures, publishes, duplicates, reproduces, or reissues" such a depiction, including by inserting it on a computer site or managing the site's sexually explicit content. — [28 CFR 75.1, Cornell LII](https://www.law.cornell.edu/cfr/text/28/75.1)
- Activities excluded from "producer" (75.1(c)(4)): processing, printing and duplication by a business with no other commercial interest in the material; distribution; telecom; transmitting, storing or hosting "without selection or alteration of the content"; and disseminating a depiction "without having created it or altered its content". — [28 CFR 75.1](https://www.law.cornell.edu/cfr/text/28/75.1)
- "Picture identification card" (75.1(b)): a document issued by the United States or a State government (the excerpt read was cut off; see Gaps on foreign IDs) that bears the person's photo, name and date of birth and is valid as of the original production date. "Copy" of an ID (75.1(e)(1)) means "a photocopy, photograph, or digitally scanned reproduction". — [28 CFR 75.1](https://www.law.cornell.edu/cfr/text/28/75.1)
- Required records per performer (75.2(a)):
  - (1) Legal name and date of birth from a picture ID examined before production, with a legible copy of that ID. Also a copy of the depiction and, if it is published online, its URL or another "uniquely identifying reference".
  - (2) Every other name used (maiden name, alias, stage name), indexed by title or identifying number of the work. The producer may rely in good faith on what the performer says about these names.
  - (3) Records organised alphabetically or numerically by legal name, cross-referenced to each alias and each title.
  - (4) The primary producer records the date of original production.

  — [28 CFR 75.2](https://www.law.cornell.edu/cfr/text/28/75.2)
- Secondary producers (75.2(b)) may meet the rule by accepting copies of the primary producer's records, plus keeping the primary producer's name and address. Non-essential information may be redacted, but the ID number may not. — [28 CFR 75.2](https://www.law.cornell.edu/cfr/text/28/75.2)
- Records must be kept separate from all other records (75.2(e)). They may be digital if scanned ID copies are included and a custodian can authenticate each record (75.2(f)). A non-employee custodian may hold them, but the producer stays liable (75.2(h)). — [28 CFR 75.2](https://www.law.cornell.edu/cfr/text/28/75.2)
- Retention (75.4): "seven years from the date of creation or last amendment or addition". Five years after the producer ceases business, and five years after an organisation dissolves. — [28 CFR 75.4](https://www.law.cornell.edu/cfr/text/28/75.4)
- Custodian-of-records statement (75.6) on covered material:
  - the title or identifying number of the work;
  - a street address where the records are available ("A post office box address does not satisfy this requirement");
  - for an organisation, the title and business address of the person responsible;
  - if an outside custodian is used, that custodian's name and business address.

  The information must be accurate as of the production date, and there are type size and contrast rules. — [28 CFR 75.6](https://www.law.cornell.edu/cfr/text/28/75.6)
- eCFR (ecfr.gov) blocked automated access, so the CFR text above comes from Cornell LII's mirror. Its currency date was not visible. — [eCFR redirect observed](https://www.ecfr.gov/current/title-28/chapter-I/part-75)

### Inferences
- For a licensed clip, the licensor is the **primary producer**. The AdultLabs licence names the licensor as custodian of records (see Q3).
- The platform downloads the clip, copies it into a library, decodes frames and extracts skeleton/depth. That arguably "duplicates/reproduces" the depiction. But the platform does not publish it, and the 75.1(c)(4) exclusions are written for distribution and hosting, not for internal derivative processing. The status is therefore **genuinely unclear**, and a US counsel decision is needed. Conservative default: treat the platform as a secondary producer for source clips. Hold copies of the primary producer's records per 75.2(b), keep the primary producer's name and address, segregate the records per 75.2(e), and keep them 7 years per 75.4.
- **Output side:** a video of a synthetic character driven only by a pose skeleton or depth map shows no "actual human being", so it is likely not a covered depiction. This holds only if no performer pixels survive. Pixels can survive through video-to-video with low denoise, a background plate taken from the source, face or skin textures, or an init frame from the clip. Then the output can be a "computer-manipulated image of an actual human being", and 2257 duties attach to the output. So every clip record should hold the extraction mode, and the pipeline should assert "no source pixels in output".
- Depth maps keep body shape, and sometimes tattoos or other identifying contours. Whether a depth video of a performer is itself a "depiction" is not addressed in any source found. Treat depth files as sensitive derived data (see Q4).
- Related but out of scope: outputs that depict real users (for example, a self-model built from a user's own photos) are an "actual human being" case. They raise a separate 2257 and consent question that this note does not resolve.

### Gaps
- § 2257A (records for simulated sexually explicit conduct, and its certification alternative) was not read. Its relevance is low for licensed hardcore clips, but it is unverified.
- The current status of 2257 enforcement and inspections after the Free Speech Coalition v. Attorney General litigation (3rd Cir.) was not researched. A lawyer must confirm which parts of Part 75 are currently enforceable.
- The full text of 75.1(b) on foreign-government IDs (relevant to non-US performers and to an EU licensee) was cut off in the excerpt read and needs confirming.
- 75.3 (categorisation), 75.5 (inspection), 75.7 (exemption statement) and 75.8 (location of the statement on websites) were not read.
- No source found addresses a licensee that extracts motion only and never publishes the clip. This needs a lawyer.

## 2. Card-network rules (Mastercard AN 5196, Visa VIRP) — source material vs published output

### Takeaway
Both networks require the merchant to prove that every person depicted in content it sells is an adult and has consented, and to run a fast complaint and takedown process: Mastercard 7 business days, Visa 5 business days. These rules are written for content on the merchant's site, but acquirers audit the whole operation. For source clips the platform must therefore be able to produce the licensor's age and consent proof quickly. For outputs the rules still demand pre-publication review and **no marketing or search terms that suggest minors or non-consent**, which binds the tag vocabulary of the motion library.

### Cited Findings
- Mastercard announced in April 2021 that banks must certify adult merchants have documented age and identity verification for all people depicted and all uploaders, "clear, unambiguous and documented consent", content review, and a complaint process that resolves illegal or non-consensual content within seven business days. The direct fetch of Mastercard's page failed (connection reset), so these points come from search excerpts of that page. — [Mastercard, 2021](https://mastercard.com/news/perspectives/2021/protecting-our-network-protecting-you-preventing-illegal-adult-content-on-our-network)
- Law-firm explainer (secondary, dated 27 Apr 2021, older info; it notes the text might still change):
  - Effective date 15 Oct 2021.
  - The content-provider rules (Standards 9.4.1) apply where a merchant lets third parties upload. The provider must keep written consent from everyone depicted covering (a) being depicted, (b) public distribution/upload and (c) downloading, if allowed. The provider must verify that all depicted persons are adults and produce documents on request.
  - The merchant must review all uploaded content before publication.
  - The merchant must not market content or allow search terms suggesting child exploitation or non-consensual activity.
  - The merchant must resolve complaints within 7 business days. Any depicted person can appeal for removal. If consent cannot be established, the content must be removed immediately, and disputes over whether consent is void go to an independent neutral party at the merchant's cost.
  - Monthly reports to the acquirer, an anti-trafficking policy, and temporary paywall access for Mastercard on request.
  - The explainer does not address licensed or studio content that is not user-uploaded.

  — [AdultBizLaw (law firm explainer)](https://adultbizlaw.com/2021/04/27/mastercards-new-rules-the-details-for-paysite-and-platform-owners-operators/)
- Visa (primary, undated page read 2026-12-24): merchants must "verify that every person depicted in their content is of legal age" and has consented, using procedures and records. They must offer a complaint process and "resolve complaints within five business days"; illegal content must be removed immediately. Acquirers register adult merchants under the Visa Integrity Risk Program (VIRP) and regularly confirm compliance, and risk noncompliance assessments or suspension if they don't. — [Visa network integrity](https://corporate.visa.com/en/about-visa/visa-network-integrity.html)
- Secondary/vendor summaries of VIRP:
  - User-generated-content platforms must document their creator age/ID verification and the third-party tools they use.
  - Consent and ID of every other person in the content must be obtained.
  - Adult content is a Tier 1 high-integrity-risk category under MCC 5967.

  These are vendor sources; the Visa guide itself was not retrieved. — [Segpay](https://segpay.com/blog/visa-integrity-risk-program-high-risk-merchants/); [LegitScript](https://www.legitscript.com/regulatory-and-card-brand-compliance/visa-integrity-risk-program/); [VerifyMy](https://verifymy.io/resources/regulation/card-brand-requirements)
- Conflict: the complaint window is 7 business days (Mastercard, 2021) vs 5 business days (Visa, current page). — [Mastercard](https://mastercard.com/news/perspectives/2021/protecting-our-network-protecting-you-preventing-illegal-adult-content-on-our-network); [Visa](https://corporate.visa.com/en/about-visa/visa-network-integrity.html)

### Inferences
- **Source clips (not published):** the merchant duties to verify depicted persons and hold consent are aimed at content the merchant sells. Still, an acquirer or LegitScript audit, or a removal appeal from a source performer, can ask the platform to show that the people whose motion drives the product were adults and consented. The platform should be able to show the licensor's ID and consent documents (or the custodian reference plus the licensor's written attestation) within the **5-business-day** window, the stricter of the two.
- Mastercard's consent bundle is (a) depiction, (b) distribution and (c) download. For motion-template use the useful equivalent is consent to (a) recording, (b) commercial licensing to third parties and (c) **AI processing / derivative synthetic works**. This is an inference by analogy, not a card rule.
- **Outputs (published):** they depict synthetic characters, so there is no depicted person to hold consent from. Pre-publication review, the complaint and appeal process, and the ban on suggestive marketing still apply to the merchant. The clip library's tags flow into prompts, titles and search, so the **library taxonomy must not contain age-suggestive or non-consent terms** (for example "teen", "schoolgirl", "sleeping", "drunk", "forced"; these examples are my inference from the rule, not a card-network list).
- An appeal by a source performer could reach the platform even though no performer pixels are shown, for example if they claim their motion or likeness is used. Each clip record should therefore allow quick lookup by licensor product ID and a fast purge of all derived assets (see Q5).

### Gaps
- The full text of Mastercard AN 5196 and of the current Mastercard Security Rules and Procedures was not retrieved. Whether the rules were changed after 2021 (for example for AI-generated content) is unverified.
- No card-network source found addresses AI-generated content, or source material used only for pose extraction. Ask the acquirer's compliance team before launch.
- The Visa Integrity Risk Program guide itself (current version) was not retrieved.

## 3. Licence terms to capture (AdultLabs "AI Model & Synthetic Identity License" and generally)

### Takeaway
The AdultLabs licence page allows AI training, pose/depth/wireframe extraction and synthetic-identity retargeting. It also carries several conditions that the library must track:
- a list of at most 10 domains;
- blocking of Russia and Ukraine;
- no broadcast/VOD/DVD use;
- no real names or "factual details" of the model;
- automatic termination with a duty to **destroy derived AI assets**.

The page is a template, so the signed licence for each purchase must be saved with the clip.

### Cited Findings
(All from the licence page as read on 2026-12-24. The clause numbers are as reported by the page fetch.)
- Title on the page: "AI Model & Synthetic Identity License", offered as "AI Model (non-exclusive rights) 2x price". The page shows "LICENSE AGREEMENT 12345" and an effective date placeholder `-=date=-`, so the page is a **template**. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Licensor: RANZAI INVESTMENTS LIMITED, Lefkosia (Nicosia), Cyprus. Governing law (Sec. 8): "The laws of the State of Residence of the Licensor". The page names no jurisdiction beyond the address. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Grant (Sec. 3): "a Non-Exclusive license to use, transform, and distribute the Product". The licensor may issue the same product "to other companies". — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Permitted uses (Sec. 2, 6):
  - AI training and generation, including LoRA and checkpoints;
  - **pose, depth and wireframe extraction (e.g., OpenPose, ControlNet)**;
  - synthetic identity retargeting onto synthetic characters;
  - derivative works, including commercial distribution of AI-generated assets;
  - "Adult Virtual Companion Product" applications;
  - banners and web design.

  — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Prohibited:
  - depicting underage persons, or real adults "without their consent" (Sec. 2);
  - infringing third-party IP rights, or bypassing the laws that regulate AI adult content (Sec. 2);
  - publishing the model's real name or "any factual details" (Sec. 4);
  - "defamatory or illegal content" (Sec. 4);
  - using the original **or generated** material for **broadcast, VOD or DVD** distribution (Sec. 2);
  - reselling, renting, transferring, redistributing or re-licensing the raw Product files (Sec. 4, 5).

  — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Territory (Sec. 2): worldwide except Russia and Ukraine, which "must be blocked". No posting to Russian websites (Sec. 4). — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Domains (Sec. 2, 9): up to ten domains or URLs, and the licensee "must provide a complete list of ten domains". Mobile, subscription and free tube sites are also listed. No seat or project limits are stated. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Term and price (Sec. 2): "one-time lifetime fee", "All sales are final". The word "perpetual" is not used. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Termination (Sec. 7): the licence "will automatically terminate without notice" on non-compliance. The licensee must then "immediately destroy the copies of images and AI assets derived from the Product". No formal takedown process is given; queries go to a listed email address. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Records (Sec. 8): the images "are in compliance with the 18 USC Section 2257". "The Licensee will receive a copy of the models, IDs and model release", and the Licensor is the custodian of records. The records must not be revealed except to legal authorities. — [AdultLabs licence 16](https://adultlabs.com/license/16)
- Responsibility (Sec. 10): the licensee is "responsible for the final output of AI generation and its correct use". No warranties or indemnities are stated. — [AdultLabs licence 16](https://adultlabs.com/license/16)

### Inferences
- **Fields to capture per licence** (for AdultLabs and any other licensor):
  - licensor legal entity and address;
  - storefront / brand;
  - licence name, the page URL, and a **dated snapshot (PDF or HTML archive) of the licence text as accepted**, because the page is a template and can change;
  - the purchase-specific licence or agreement number and effective date;
  - order or invoice ID, price and buyer entity;
  - grant scope flags: AI training, generative training, pose/depth/wireframe extraction, synthetic retargeting, derivative commercial distribution;
  - exclusivity;
  - term;
  - territory and blocked countries;
  - the domain list submitted to the licensor;
  - prohibited uses (as structured flags);
  - sublicensing / redistribution of raw files: no;
  - attribution requirement;
  - termination triggers and the destroy-derived-assets duty;
  - the licensor's contact address for notices and takedowns;
  - governing law;
  - where the 2257 / model-release copies are stored.
- **"VOD" ban vs the platform's model:** Sec. 2 bans "broadcast, VOD or DVD" use of original **or generated** material, while the domains clause allows subscription and tube sites. If the platform streams generated videos on demand to paying users, a lawyer must say whether that is "VOD" in the licence's sense, or get written clarification from AdultLabs **before** clips are bought at scale. This is the most material licence risk found.
- **Ten-domain cap:** whether production, staging and development subdomains, API hosts and white-label sites each count as a "domain" is not defined. Record every hostname where generated output can appear, and confirm the counting rule with the licensor.
- **Territory:** output delivery must geo-block Russia and Ukraine for any content derived from AdultLabs clips. Store a `territory_blocklist` per clip and enforce it at output delivery.
- **Termination purge:** "AI assets derived from the Product" can reasonably include pose JSON, depth videos, LoRAs and possibly generated videos. The library needs a lineage graph (clip → derived artifacts → generated outputs) so that a termination can be met, and it needs a lawyer's reading of how far "derived" reaches.
- **Name and identity data:** the ban on publishing real names or factual details means performer legal names, stage names and IDs must **never** appear in tags, filenames, prompts, captions or C2PA manifests on outputs. Keep them only in the segregated records store.
- **The licence is only as good as the model release:** the licensor can grant AI rights only if the performers' releases cover them. Store the release itself and check that it contains an AI/derivative clause (see Q6).

### Gaps
- Other licensors' AI licence terms were not researched. The capture fields above are generic and should be checked against each licensor.
- Whether AdultLabs actually delivers ID and release copies automatically or on request, and in what format, could not be determined from the page.
- No governing-law clause names a jurisdiction explicitly. Cyprus is inferred only from the address.

## 4. EU: GDPR, EU AI Act (Art. 50, GPAI), Hungarian specifics

### Takeaway
Explicit clips of identifiable performers are personal data and, more importantly, "data concerning a natural person's sex life" under GDPR Art. 9. That is true whether or not faces are processed as biometrics. So the platform needs an Art. 9(2) exception: explicit consent passed through the licensor's release, or arguably "manifestly made public". It also needs an Art. 6 basis, and it should minimise hard: keep skeleton/depth in the working library and lock the raw clip away. Under the AI Act the platform, as provider of the generator, must machine-mark outputs as AI-generated (Art. 50(2)). Art. 50(2) applies from 2 Aug 2026, with a grace period to 2 Dec 2026 for systems placed on the market before 2 Aug 2026; both dates have passed as of this note. Outputs of non-resembling synthetic characters are probably not "deep fakes". In Hungary, Ptk. 2:48 requires consent to both making and using a person's image, and consent to recording ≠ consent to further use.

### Cited Findings
- Art. 9(1) GDPR prohibits processing of special categories, including biometric data "for the purpose of uniquely identifying a natural person" and "data concerning a natural person's sex life or sexual orientation". Exceptions include 9(2)(a) "explicit consent … for one or more specified purposes", 9(2)(e) data "manifestly made public by the data subject", and 9(2)(f) the "establishment, exercise or defence of legal claims". — [GDPR Art. 9 (gdpr-info.eu)](https://gdpr-info.eu/art-9-gdpr/)
- Recital 51: photographs should not systematically be treated as special-category data. They are biometric data only when processed through specific technical means that allow unique identification. — [GDPR Recital 51](https://gdpr-info.eu/recitals/no-51/)
- EDPB Guidelines 3/2019 on video devices: video footage is not in itself biometric data under Art. 9 unless it has been "specifically technically processed" to contribute to identifying an individual. Where it is, both an Art. 9 exemption and an Art. 6 basis are needed, and explicit consent is often required. (Read via search excerpts.) — [EDPB Guidelines 3/2019](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf); [Pinsent Masons summary](https://www.pinsentmasons.com/out-law/news/video-guide-retailers-targeted-advertising)
- AI Act Art. 50(2): providers of AI systems generating synthetic audio, image, video or text must ensure outputs are "marked in a machine-readable format and detectable as artificially generated or manipulated". This does not apply to assistive standard editing or to output that does not substantially alter the input. — [AI Act Art. 50](https://artificialintelligenceact.eu/article/50/)
- AI Act Art. 50(4): deployers of systems generating or manipulating deep fakes "shall disclose that the content has been artificially generated or manipulated". For evidently artistic, creative, satirical or fictional works the duty is lighter: disclosure that does not hamper enjoyment of the work. A deep fake (Art. 3(60), as cited on the page) is AI-generated or manipulated content "that resembles existing persons" and would falsely appear authentic. — [AI Act Art. 50](https://artificialintelligenceact.eu/article/50/)
- Art. 50 applies from 2 Aug 2026 per Art. 113 (as stated on the page). — [AI Act Art. 50](https://artificialintelligenceact.eu/article/50/)
- The Digital Omnibus on AI was published as Regulation (EU) 2026/1744. Providers of generative systems placed on the market **before 2 Aug 2026** have "until 2 December 2026" to comply with Art. 50(2). No change to Art. 50(4) or to the GPAI Art. 53 duties is mentioned. — [Orrick, 29 Jul 2026 (law firm)](https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)
- The Omnibus was signed on 8 Jul 2026, published in the Official Journal on 24 Jul 2026 and in force from 27 Jul 2026 (search-result excerpts from law-firm alerts). — [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act); [Lewis Silkin](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today-102nedo)
- Pre-adoption sources disagreed on whether the Art. 50(2) grace period covers only legacy systems or all systems. — [Simmons & Simmons](https://www.simmons-simmons.com/en/publications/cmoveo6ke00icuxskpgueb0od/ai-omnibus-update); [Taylor Wessing](https://taylorwessing.com/en/insights-and-events/insights/2026/05/the-eu-digital-omnibus-on-ai-what-the-political-deal-means)
- Hungary:
  - Under Ptk. 2:48, making and using a person's image or voice recording requires the person's consent. Exceptions cover crowd shots and public appearances in public life.
  - NAIH (the Hungarian data protection authority): consent to making a recording never also means consent to its further use or publication.
  - NAIH: consent under the Civil Code needs no prior information, whereas consent under the Privacy Act (Infotv.) needs detailed prior information.
  - The NAIH statements found date from 2012–2019 (older info).

  — [NAIH statement on consent to photography](https://www.naih.hu/files/Adatved_allasfoglalas_Hozzajarulas-fenykepkesziteshez.pdf); [NAIH on staff photos](https://naih.hu/files/Adatved_allasfoglalas_Munkavallalok-fenykepenek-kezelese.pdf)

### Inferences
- **Special category regardless of faces:** an explicit clip of an identifiable performer reveals data about that person's sex life. So Art. 9 applies even if the platform never runs face recognition. The biometric question (Recital 51, EDPB 3/2019) only adds a second trigger if the platform ever runs identification on faces. The pipeline must therefore **never** run face recognition or identity matching on source clips; doing so would create biometric processing as well.
- **Lawful basis options, all needing a lawyer:**
  - (a) Art. 9(2)(a) explicit consent. The performer's release must name AI processing and third-party licensees as purposes, so the release text has to be stored and checked.
  - (b) Art. 9(2)(e), on the argument that a performer in commercially published porn has "manifestly made public" the data. This is contested and fits a stage-name persona better than legal-name records.
  - (c) Plus an Art. 6 basis, most likely legitimate interests or contract via the licensor (Art. 6 text not fetched this session).
  - Legal names and ID scans held for 2257 are ordinary personal data of high sensitivity. Holding them may rely on 9(2)(f) "legal claims" for the defence aspect, but **US** record-keeping law is not an EU/member-state "legal obligation", so that basis is doubtful. Lawyer must confirm.
- **Data minimisation design:**
  1. Keep the raw clip in a restricted, encrypted "source vault" accessible only to the extraction job and the compliance owner.
  2. The working motion library stores only the skeleton (OpenPose/DWPose keypoints) and, where needed, depth, with faces masked or blurred in any preview or thumbnail.
  3. No performer names in the library.
  4. Retention: keep the raw clip only as long as needed for re-extraction and audit. There is a real tension between the 2257 7-year retention for secondary producers and GDPR storage limitation. If counsel says the platform is not a secondary producer, keep a custodian reference instead of ID scans.
- **Transparency to performers:** GDPR Art. 14 (data not obtained from the data subject) likely applies. Practical route: the licensor's release and privacy notice should cover onward licensing for AI use, and the clip record stores a reference to it. Lawyer must confirm.
- **AI Act:** the platform is very likely a "provider" of the generative system, since it places the system or service on the market under its own name, and so is bound by Art. 50(2) machine-readable marking of outputs, already applicable. Outputs of synthetic characters that do not resemble an existing person are likely not "deep fakes" under Art. 3(60). If an output resembles a source performer through likeness leakage, it becomes a deep fake of a real person: Art. 50(4) disclosure applies, and the licence ban on depicting real adults without consent is breached. Store a per-output "likeness check" result.
- **GPAI Art. 53 training-data summary:** it applies to providers of general-purpose AI *models*. A platform that only conditions an existing video model with pose/depth, or trains narrow LoRAs, is most likely not a GPAI model provider. This is unverified this session; see Gaps.
- **Hungary:** Ptk. 2:48 and NAIH's "recording consent ≠ use consent" line mean that, for any Hungarian-recorded or Hungarian-resident performer, the release must expressly cover the AI/derivative *use*, not just the filming.

### Gaps
- GDPR Art. 6, Art. 14 and Art. 5(1)(e) texts, and any EDPB guidance on AI training data (e.g. EDPB Opinion 28/2024 on AI models), were not fetched this session.
- No Hungarian law, NAIH decision or court ruling specific to AI use of adult performer footage was found.
- Whether the Art. 50(2) grace to 2 Dec 2026 covers systems first placed on the market after 2 Aug 2026 is described differently by different firms; the Official Journal text was not read. Practically both dates have passed (today is 2026-12-24), so marking is required now either way.
- The Art. 53 GPAI scope as applied to fine-tuning or LoRA creation was not verified.
- The Commission's draft Art. 50 transparency guidelines and code of practice on marking were mentioned in search results but not read.

## 5. Provenance: C2PA / content credentials, chain of custody, AI-use permission per performer

### Takeaway
No provenance standard is legally required for source clips. The records the law and licences do require already define the chain-of-custody fields:
- 2257 asks for a "uniquely identifying reference" for each depiction;
- the licence asks for a purge of "AI assets derived from the Product";
- the card networks ask for fast takedown.

C2PA / CAWG gives a machine-readable way to state AI-training permission (`cawg.training-mining`) and to mark outputs as AI-generated, which can meet AI Act Art. 50(2). These flags are declarations; they do not enforce anything.

### Cited Findings
- The CAWG Training and Data Mining assertion lets a human actor state whether an asset may be used for data mining or AI/ML training. Keys are `cawg.data_mining`, `cawg.ai_inference`, `cawg.ai_training` and `cawg.ai_generative_training`, each set to allowed, notAllowed or constrained; custom keys are allowed. Generative training is kept separate from non-generative uses. — [CAWG Training and Data Mining Assertion 1.1 draft](https://creator-assertions.github.io/training-and-data-mining/1.1-draft); [IPTC metawatch](https://metawatch.iptc.org/ai-policy/cawg-training-mining/)
- The older `c2pa.training-mining` labels from C2PA spec 1.4 were replaced by the CAWG assertion. — [CAI open-source docs](https://opensource.contentauthenticity.org/docs/manifest/writing/assertions-actions); [C2PA 1.4 AI/ML guidance](https://c2pa.org/specifications/specifications/1.4/ai-ml/ai_ml.html)
- Community discussion describes these training flags as declarative preferences, not enforceable restrictions (a forum opinion, not official). — [Adobe community thread](https://community.adobe.com/feature-requests-676/p-marking-your-photos-as-not-to-be-used-for-ai-training-c2pa-do-not-train-assertions-666214)
- C2PA published a 2026 paper on using Content Credentials to tell synthetic from non-synthetic content (title seen in search results only, not read). — [C2PA, Jul 2026](https://c2pa.org/wp-content/uploads/sites/33/2026/07/Use-of-Content-Credentials-to-Identify-Synthetic-and-Non-Synthetic-Content.pdf)
- 2257 records must include a copy of the depiction and, for online depictions, a URL or "uniquely identifying reference" (75.2(a)(1)). — [28 CFR 75.2](https://www.law.cornell.edu/cfr/text/28/75.2)
- SAG-AFTRA's AI terms (union reference model, mainstream entertainment) require additional consent for use in additional projects. Any change in how a digital replica is used needs new consent, and use cannot exceed what the performer agreed to. (Read via search excerpts.) — [SAG-AFTRA AI TV/Theatrical summary](https://www.sagaftra.org/sites/default/files/sa_documents/AI%20TVTH.pdf); [SAG-AFTRA AI FAQs](https://www.sagaftra.org/sites/default/files/sa_documents/AIFAQs.pdf)
- ACTRA Toronto's AI Best Practices Guide (May 2025): 48 hours' advance notice before a digital replica is made; AI should not modify intimate scenes without written consent; best efforts to involve an intimacy coordinator. (Read via search excerpts.) — [ACTRA Toronto A.I. Best Practices Guide](https://actratoronto.com/uncategorized/2025/05/a-i-best-practices-guide/)
- Practitioner advice (secondary): treat consent as a bundle of separate written permissions (training, cloning, distribution, monetisation, post-term use), and keep the signed consent, every version of the intended-use description, payment records and takedown correspondence. — [itechguides](https://www.itechguides.com/how-to-protect-performers-likeness-voice-and-work-when-using-generative-ai/); [Kaufman & Canoles](https://www.kaufcan.com/newsroom/news/part-2-ai-replica-rights-and-entertainment-contracts-what-entertainment-companies-should-be-doing-now)

### Inferences
- **Chain-of-custody fields per clip:**
  - SHA-256 of the file exactly as received;
  - licensor product ID and product page URL;
  - download URL or delivery method;
  - acquired-at timestamp;
  - importer (person or agent ID);
  - licence record ID;
  - original filename;
  - storage location in the source vault;
  - container, codec, resolution, fps and duration;
  - per derived artifact (pose JSON, depth video, masks, LoRA): artifact hash, parent clip hash, tool and version, parameters, created-at;
  - per generated output: list of parent artifact hashes.

  This gives the lineage needed for the licence's destroy-on-termination clause and for card-network takedowns.
- **Per-performer AI-use permission, a structured record from the release** (not the release itself): release date; release version and template name; and yes/no/unknown flags for each of the following:
  - recording;
  - commercial distribution;
  - licensing to third parties;
  - AI training;
  - generative AI training;
  - pose/motion extraction;
  - synthetic retargeting onto other characters;
  - likeness or face reuse (should be **no** for this use);
  - revocation terms.

  These flags map naturally onto `cawg.ai_training` / `cawg.ai_generative_training` values. A clip should be blocked if any performer has "unknown" for AI training or extraction.
- **Outputs:** attach a C2PA manifest marking the video as AI-generated to meet Art. 50(2). **Do not** list source clips or performer info as ingredients in the public manifest, since the licence forbids publishing the model's factual details. Keep the lineage internal.
- **Source clips usually carry no C2PA:** record "c2pa_present: false/true" and, if present, the manifest's training-mining values. A `notAllowed` value from the licensor would contradict the licence and should block import until clarified.

### Gaps
- The C2PA 2.x core spec (ingredient and hash-binding rules, `digitalSourceType` values for AI-generated media) was not read this session, so the exact assertion names for "AI-generated" output marking need checking against the current spec.
- The RSL Media "Human Consent Standard" (2026) appeared in results but was not read. — [Venable, Jun 2026](https://www.venable.com/insights/publications/2026/06/a-new-framework-for-ai-permissions-in)
- No adult-industry-specific model release template with AI clauses was found.

## 6. Industry bodies (Free Speech Coalition, ASACP) on AI use of adult performer footage, 2025–2026

### Takeaway
No published Free Speech Coalition or ASACP guidance on AI use of performer footage was found in three searches; this is a real gap, not a confirmed absence. The nearest benchmarks are union AI terms (SAG-AFTRA, ACTRA) and new US laws on AI intimate imagery: the TAKE IT DOWN Act's 48-hour removal duty and the pending NO FAKES Act. All of them point the same way: specific, written, per-use consent to AI processing, plus fast takedown.

### Cited Findings
- (Research-process note, not a sourced claim: three searches for FSC and ASACP AI guidance, including site-restricted ones, returned no page from either organisation. See Gaps.)
- TAKE IT DOWN Act (secondary source, lower reliability): it criminalises knowingly publishing non-consensual intimate images of an identifiable person, including AI-generated ones. Since 19 May 2026, covered platforms must remove reported images within 48 hours of a valid request. — [LegesGPT blog (secondary)](https://www.legesgpt.com/blog/deepfake-laws)
- A revised NO FAKES Act (a federal right over voice and visual likeness) was introduced in May 2026. It is a bill, not law. — [Sen. Blackburn press release, May 2026](https://www.blackburn.senate.gov/2026/5/technology/blackburn-coons-salazar-dean-colleagues-introduce-revised-version-of-no-fakes-act)
- An academic article (April 2025) reports that adult performers say AI undermines affirmative-consent principles. — [Politikon, Vol. 59, 2025](https://politikon.iapss.org/index.php/politikon/article/download/473/422/927)
- CDT found that platform policies often conflate AI-generated non-consensual intimate imagery with lawful sexual content. — [CDT](https://cdt.org/insights/toward-evidence-based-interventions-foundation-model-mitigations-of-ai-generation-of-non-consensual-intimate-imagery-ncii-and-their-gaps/)
- Union benchmarks (SAG-AFTRA, ACTRA) are as in Q5: new consent for new uses, and no AI modification of intimate scenes without written consent. — [SAG-AFTRA](https://www.sagaftra.org/sites/default/files/sa_documents/AI%20TVTH.pdf); [ACTRA Toronto](https://actratoronto.com/uncategorized/2025/05/a-i-best-practices-guide/)

### Inferences
- Without FSC or ASACP guidance, the defensible standard is the union pattern applied to adult performers. Each source performer's release should expressly cover AI processing and motion extraction by third-party licensees. A release signed before AI clauses became common (roughly pre-2023) should be treated as **not** covering AI use unless it says so.
- TAKE IT DOWN targets images of an identifiable person. Pose-driven synthetic characters should not be such images, but the 48-hour clock is the tightest takedown window found. The platform's takedown runbook (covering output and lineage purge) should meet 48 hours, which also covers Visa's 5 and Mastercard's 7 business days.

### Gaps
- FSC and ASACP positions on AI were not found. Check their websites manually, or ask them directly.
- The TAKE IT DOWN Act text and FTC enforcement guidance were not read; only a secondary blog was used.

## 7. Consolidated checklist — what an import agent must verify per clip and per performer

### Takeaway
A clip enters the motion library only when four groups of records are complete: the **licence record** (scope covers pose/depth extraction and AI generation), the **performer records** (adult, ID-verified by the custodian, release with an AI clause), the **provenance record** (hash, source, importer, lineage root) and **compliance flags** (territory, domains, VOD question, no name leakage, safe tags). Anything marked "lawyer" below is a policy choice to settle once, not per clip.

### Cited Findings
- Sources for each row are given inline in the table below. They are the same sources cited in Q1–Q6.

### Inferences

**A. Per licence (one record, linked from every clip bought under it)**

| Field | Required? | Reason / source |
|---|---|---|
| licensor_legal_name, address, contact for notices | must | Termination and queries go to the licensor ([licence Sec. 7](https://adultlabs.com/license/16)); 2257 secondary producers keep the primary producer's name and address ([75.2(b)](https://www.law.cornell.edu/cfr/text/28/75.2)) |
| licence_title, licence_url, licence_snapshot_file (PDF/HTML + SHA-256), accepted_at | must | The page is a template with placeholders and can change ([licence page](https://adultlabs.com/license/16)) |
| licence_agreement_no, effective_date, order_id / invoice, price, buyer_entity | must | Proof of purchase; "All sales are final" ([Sec. 2](https://adultlabs.com/license/16)) |
| scope flags: ai_training, generative_training, pose_depth_extraction, synthetic_retargeting, derivative_commercial | must, all true for motion use | Grant ([Sec. 2, 3, 6](https://adultlabs.com/license/16)) |
| exclusivity (non-exclusive), term ("lifetime fee"), sublicensing_raw (no) | must | [Sec. 3, 4](https://adultlabs.com/license/16) |
| territory_blocklist (e.g. RU, UA) | must, enforced at output delivery | [Sec. 2, 4](https://adultlabs.com/license/16) |
| licensed_domains[] (≤10, the list as submitted) | must | "must provide a complete list of ten domains" ([Sec. 2, 9](https://adultlabs.com/license/16)) |
| prohibited_uses[] incl. broadcast/VOD/DVD, real name/factual details, real-person likeness | must | [Sec. 2, 4](https://adultlabs.com/license/16); **lawyer: does on-demand streaming of outputs count as "VOD"?** |
| termination_clause: auto-terminate + destroy derived AI assets | must | [Sec. 7](https://adultlabs.com/license/16); drives the lineage requirement |
| governing_law | should | [Sec. 8](https://adultlabs.com/license/16) |
| custodian_of_records statement (name/title, street address, no P.O. box) | must | [75.6](https://www.law.cornell.edu/cfr/text/28/75.6); licence names the licensor as custodian ([Sec. 8](https://adultlabs.com/license/16)) |

**B. Per performer (segregated, access-restricted records store; never in tags or filenames)**

| Field | Required? | Reason / source |
|---|---|---|
| performer_internal_id (opaque), stage_name(s) | must | Index for cross-reference ([75.2(a)(2)–(3)](https://www.law.cornell.edu/cfr/text/28/75.2)); stage names stay internal ([licence Sec. 4](https://adultlabs.com/license/16)) |
| legal_name, date_of_birth, age_at_production ≥ 18 | must (or a custodian attestation, see note) | [§ 2257(b)](https://www.law.cornell.edu/uscode/text/18/2257); [75.2(a)(1)](https://www.law.cornell.edu/cfr/text/28/75.2); card networks: every depicted person of legal age ([Visa](https://corporate.visa.com/en/about-visa/visa-network-integrity.html)) |
| id_copy_file (legible scan, ID number not redacted), id_type, issuing_country, valid_at_production | conservative: must; minimal: custodian reference | [75.1(b), (e)(1)](https://www.law.cornell.edu/cfr/text/28/75.1); [75.2(b)](https://www.law.cornell.edu/cfr/text/28/75.2); licence says the licensee "will receive a copy of the models, IDs and model release" ([Sec. 8](https://adultlabs.com/license/16)). **Lawyer: secondary-producer status vs GDPR minimisation** |
| model_release_file, release_date, release_template_version | must | Licence rights depend on it; Mastercard's written consent to depiction and distribution ([AdultBizLaw](https://adultbizlaw.com/2021/04/27/mastercards-new-rules-the-details-for-paysite-and-platform-owners-operators/)); Ptk. 2:48 consent to *use* ([NAIH](https://www.naih.hu/files/Adatved_allasfoglalas_Hozzajarulas-fenykepkesziteshez.pdf)) |
| release_ai_flags: ai_training / generative_training / motion_extraction / third_party_licensees / synthetic_retargeting = yes/no/unknown; likeness_reuse = no | must; **block the clip if any value is unknown or no** | GDPR Art. 9(2)(a) explicit consent for specified purposes ([Art. 9](https://gdpr-info.eu/art-9-gdpr/)); union pattern of new consent for new uses ([SAG-AFTRA](https://www.sagaftra.org/sites/default/files/sa_documents/AI%20TVTH.pdf)) |
| consent_revocation_terms, takedown_contact | should | Mastercard and Visa appeal and complaint windows of 7 / 5 business days ([AdultBizLaw](https://adultbizlaw.com/2021/04/27/mastercards-new-rules-the-details-for-paysite-and-platform-owners-operators/); [Visa](https://corporate.visa.com/en/about-visa/visa-network-integrity.html)) |
| gdpr_basis (Art. 6 + Art. 9 exception chosen), privacy_notice_ref (licensor's) | must, set once by policy | [Art. 9](https://gdpr-info.eu/art-9-gdpr/); **lawyer** |
| retention_until (2257: 7 years from creation or last amendment) | must if records are held | [75.4](https://www.law.cornell.edu/cfr/text/28/75.4) |

**C. Per clip (motion library record + source vault)**

| Field | Required? | Reason / source |
|---|---|---|
| clip_id, sha256_as_received, original_filename, licensor_product_id, product_url | must | 2257 "uniquely identifying reference" ([75.2(a)(1)](https://www.law.cornell.edu/cfr/text/28/75.2)); takedown lookup |
| licence_record_id, performer_ids[] (every person visible) | must | Links A and B; card networks: *every* depicted person ([Visa](https://corporate.visa.com/en/about-visa/visa-network-integrity.html)) |
| date_of_original_production (from licensor) | must | [75.2(a)(4)](https://www.law.cornell.edu/cfr/text/28/75.2) |
| acquired_at, delivery_method, imported_by (person/agent), source_vault_path | must | Chain of custody |
| c2pa_present, training_mining values if present | should | [CAWG assertion](https://creator-assertions.github.io/training-and-data-mining/1.1-draft); a `notAllowed` value contradicting the licence blocks import |
| extraction_mode (pose-only / pose+depth), tool + version, params; derived_artifacts[] with hash and parent hash | must | Licence purge of "AI assets derived" ([Sec. 7](https://adultlabs.com/license/16)); evidence that no performer pixels reach the output (2257 "computer-manipulated image of an actual human being", [§ 2257(a)](https://www.law.cornell.edu/uscode/text/18/2257)) |
| no_source_pixels_in_output = true (pipeline assertion), likeness_check on outputs | must | 2257 output risk; AI Act deep fake = "resembles existing persons" ([Art. 50](https://artificialintelligenceact.eu/article/50/)); licence ban on real adults without consent ([Sec. 2](https://adultlabs.com/license/16)) |
| face_handling: faces masked/blurred in previews and thumbnails; no face recognition run | must | Avoid biometric processing ([Recital 51](https://gdpr-info.eu/recitals/no-51/); [EDPB 3/2019](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf)); minimisation |
| tags checked against the banned vocabulary (no age-suggestive / non-consent terms; no performer names) | must | Mastercard ban on suggestive marketing and search terms ([AdultBizLaw](https://adultbizlaw.com/2021/04/27/mastercards-new-rules-the-details-for-paysite-and-platform-owners-operators/)); licence ban on names and factual details ([Sec. 4](https://adultlabs.com/license/16)) |
| territory_blocklist, licensed_domains (inherited from licence) | must | [Sec. 2, 9](https://adultlabs.com/license/16) |
| raw_clip_retention_until, purge_status | must | GDPR storage limitation vs 2257 7-year retention (**lawyer**) |

**D. Per generated output (downstream, so lineage closes)**
- `parent_clip_ids[]`, `parent_artifact_hashes[]`, C2PA manifest marking the output as AI-generated (AI Act Art. 50(2), in force; [Art. 50](https://artificialintelligenceact.eu/article/50/); grace for legacy systems ended 2 Dec 2026 per [Orrick](https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)), with no source or performer info in the public manifest, `pre_publication_review` status ([AdultBizLaw](https://adultbizlaw.com/2021/04/27/mastercards-new-rules-the-details-for-paysite-and-platform-owners-operators/)), and `territory_blocklist` enforced.

**Import gate (agent rule):** reject or quarantine a clip if any "must" field in A, B (for every visible performer) or C is missing, if any `release_ai_flags` value is unknown or no, if a tag hits the banned vocabulary, or if the licence scope lacks pose/depth extraction. Note: the AdultLabs page says the licensee "will receive" ID and release copies; if they have not arrived, the clip stays quarantined.

**One-time policy decisions for a lawyer (US + EU/HU):**
1. Is the platform a 2257 secondary producer for source clips it never publishes? This decides whether ID scans are held and kept for 7 years.
2. The GDPR Art. 6 and Art. 9 basis for holding explicit performer footage and IDs, and Art. 14 notice.
3. Whether the platform's output delivery is "VOD" under the AdultLabs licence, and the domain-count rule.
4. How far "AI assets derived from the Product" reaches on termination (does it include generated videos?).
5. Whether depth maps count as depictions or personal data needing the same handling as the raw clip.

### Gaps
- The checklist is synthesised from primary rules that were not written for motion-only AI use. No regulator, card network or industry body found addresses that use case directly.
- Retention for licence and purchase records under Hungarian accounting and tax law was not researched; it typically sets its own minimum periods, to be confirmed by an accountant.
