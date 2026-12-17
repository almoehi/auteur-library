# Mentsd érintetlenül, nevezd pózra, kötegeld pózonként

A PornPilot importere szinte semmit nem visz át a mintavideóból, ezért a mentést és a címkézést nekünk kell elvégeznünk. A tömeges import egy fájlból két dolgot tart meg, amit ember ad meg: a fájlnevet, amely a klip címe lesz (legfeljebb 120 karakter), és a köteg egyetlen pózát (`origin/main:admin/src/lib/motion.ts:306-309`; `origin/main:admin/src/lib/components/motion/BulkImportSheet.svelte:16-22`). A kamerát, a megtartást, a kontaktust, az elrendezést, a mélységet, a csontvázat és a kor szerinti döntést gép állítja elő. Minden más csak a saját manifestünkben marad meg: melyik Aylo-klipből jött a fájl, milyen pózváltozat, milyen minőségű, ki és mikor importálta. A jó mintavideó egyetlen póz kb. 2 perce, hosszú, vágás nélküli snittekben. Két teljes test van a képen, a kontaktus látszik, a kamera áll, nincs logó vagy felirat, és minden előadó egyértelműen felnőtt. Három rétegben mentünk: az eredeti bájtra pontosan, SHA-256-tal; szükség esetén egy normalizált munkamester; és egy H.264 MP4 feltöltési másolat, amelynek a neve a pózkulccsal kezdődik. Az agent átveszi és hash-eli a fájlt, duplikátumot keres, mér, VLM-mel előcímkéz, ember jóváhagyásával dönt, és pózonként kötegbe rakja. Feltölteni csak a dev adminba lehet. A dev-könyvtár a kód megjegyzései szerint ma csak fekvő (landscape) doggy klipekből áll, ezért a többi póz és a 9:16-ra is vágható felvétel ér a legtöbbet.

*Jelölés:* a forrásmegjelöléssel ellátott állítás idézett tény. **(K)** = a forrásokból levont következtetés. **(NY)** = nyitott kérdés vagy hiány. A belső kódra `origin/main:<útvonal>:<sor>` (PornPilot, `6d74d272`, 2026-12-24) és `self:<útvonal>:<sor>` (auteur-self, `origin/self/modal-app` `b08795d`) hivatkozik. Rövid útvonal ugyanarra a fájlra mutat, mint a korábbi teljes.

## 1. Összefoglaló

1. **Egy fájl, egy póz.** A tömeges import egy köteghez egyetlen pózt rendel. A vision-modell eldob minden darabot, amely nem végig ezt a pózt mutatja (`origin/main:api/internal/motion/auto.go:115-132`). Egy fájl minden másodperce, vagy majdnem minden másodperce ugyanazt a pózkulcsot mutassa a 17 közül. `lotus`-t ne gyűjts, mert a `lotus` kérések `cowgirl_front`-ra fordulnak (`origin/main:api/internal/bench/gold/redirect.go:8-18`) **(K)**.
2. **Kb. 2 perc, hosszú snittekből.** Egy fájlból legfeljebb 24 × 5,25 s = 126 s kerül be, egyenletesen elosztva a teljes hosszon (`auto.go:40-48,95-113`). Vágd ki a pózos részt kb. 2 percre, lehetőleg legalább 11 s-os, vágás nélküli snittekből. A hosszabb anyagot bontsd több fájlra **(K)**.
3. **Feltöltési formátum:** H.264 MP4, `yuv420p`, CRF 16–18. A rövid oldal 1080 px legyen, legalább 720 px, felskálázni tilos. Natív állandó (CFR) 24/25/30 fps, SDR BT.709. A forgatás legyen a pixelekbe égetve, a fekete sáv levágva, a hang eltávolítva. Legfeljebb 2 GB és 60 perc.
4. **Három réteg.** Eredeti → munkamester (csak ha kell) → feltöltési másolat. Az eredetit soha nem módosítod, és az első lépés a SHA-256 kiszámítása. Másolatot mindig az eredetiből vagy a mesterből készíts, másolatból soha. Az eredetiről és a mesterről 3-2-1 mentés készül.
5. **A fájlnév lesz a cím.** Minta: `<pose>__<camera>__<orient>__<clip_id>__<source>.mp4`, csak `[a-z0-9_-]` karakterekkel. Név, külső leírás vagy kort sugalló szó nem kerülhet bele.
6. **A manifest az egyetlen hiteles nyilvántartás.** Minden címke, mérés, forrásadat és import-adat a saját JSONL-manifestben él, mert a PornPilot csak a címet és a pózt kapja meg.
7. **A PornPilot szótára a gerinc.** Póz: a 17 kulcs. Kamera: `side`, `three_quarter`, `pov_above`, `close`, `wide`. Minden saját enumban legyen `unsure` érték. Amit lehet, mérj (ffprobe, vágás, mozgás, személyszám). A VLM csak javasol. A pózt és minden `unsure` értéket ember hagy jóvá.
8. **Azt gyűjtsd, ami hiányzik.** Érték: a doggyn kívüli pózok, a középre komponált vagy natív álló (portrait) felvétel, és a két teljes testet mutató, álló kamerás snitt.
9. **Amit a választó jutalmaz.** Két teljes test a képen (csontváz), tisztán látszó kontaktus, könnyen felismerhető elrendezés, erős ritmikus mozgás, álló kamera, tiszta kép logó és felirat nélkül.
10. **Ha a kor kétséges, a klip kiesik.** A klip nem megy be, ha bármelyik előadó fiatalosnak tűnik, vagy ha a Self kiskorúság gyanúja miatt utasította el. Arcot kivágni vagy elmosni a korszűrő miatt tilos. Az agent a korellenőrzést soha nem lazítja.
11. **Forrás és duplikátum.** Minden klipnél rögzítsd a `source` (pl. `aylo`) és a `source_clip_id` mezőt, import után azt, hogy ki és mikor importálta. Ugyanaz a klip ne menjen be kétszer: vPDQ-val ellenőrizd.
12. **Csak a dev adminba, pózonként kötegelve.** Egy köteg = egy póz = egy import az „Import clips” lapon, ahol a póz alapértéke `doggy`, ezért át kell állítani. Klip, kocka vagy fájl máshová nem megy.

## 2. Milyen klip jó sablonnak

### Az importer egy fájlból legfeljebb 24 darab 5,25 s-os szegmenst vág

Klip csak az admin „Import clips” lapján jöhet be. A lapon az egész köteghez egy póz tartozik, mellé egy vagy több MP4/MOV fájl, fájlonként legfeljebb 2 GB (`BulkImportSheet.svelte:16-22`; `motion.ts:293-304`). **A póz alapértéke `doggy`, ezért minden kötegnél át kell állítani** (`BulkImportSheet.svelte:35`). A fájlok egymás után töltődnek fel. Ha egy fájl elbukik, a lap kiírja, és a többivel folytatja (`BulkImportSheet.svelte:85-99`). A szerver csak `video/mp4` és `video/quicktime` típust fogad, legfeljebb 60 perc hosszban, és a fájl első bájtjainak mp4/QuickTime konténert kell mutatniuk (`origin/main:api/internal/motion/motion.go:65-77`; `origin/main:api/internal/httpapi/admin_motion_upload.go:289-345`). **Felbontásra és fps-re nincs alsó vagy felső korlát**, ezeket a rendszer csak méri (`origin/main:api/internal/motion/process.go:122-131`).

| Lépés | Mit csinál | Mit jelent a gyűjtésre |
|---|---|---|
| Proxy | 480p, H.264 crf 30, hang nélkül (`origin/main:api/internal/motion/ffmpeg.go:49-50,79-86`) | A vágásfelismerés és a vision ezt a kis képet látja |
| Vágásfelismerés | ffmpeg scene score > 0,3 egy 160 px széles képen, a vágások legalább 1 s-ra egymástól (`ffmpeg.go:46-47,88-108`) | Áttűnés, villanás, gyors svenk is vágásnak számíthat **(K)** |
| Vágás nélküli szakaszok | Minden vágásnál 0,2 s-ot levág; csak a legalább 124/24 ≈ 5,17 s-os szakasz marad (`motion.go:80-86,178-211`) | A rövid snitt nem ad darabot |
| Darabolás | 5,25 s-os darabok egymás után, a maradék elvész; 24 fölött 24 darab, egyenletesen elosztva (`auto.go:40-48,95-113`) | Fájlonként ~126 s hasznos anyag kerül be. A más pózt mutató részek is foglalnak helyet a 24-ből **(K)** |
| Vision | grok-4.5, darabonként 3 kocka (kezdet +0,3 s, közép, vég −0,3 s), 360 px (`auto.go:50-56,257-273`) | A darab marad, ha végig a pózt mutatja, egyetlen tiszta snitt, és a kamera az 5 érték egyike (`auto.go:115-132,148-169`) |
| Szegmens | Az **eredetiből** vág, H.264 crf 18, rövid oldal ≤ 720 px, hang nélkül (`ffmpeg.go:110-131`) | 1080p fölött nincs nyereség. Egy 2940 px-es HEVC eredeti megfojtotta a workert (`ffmpeg.go:110-113`) |
| Self | Cover + középre vágás 576×1024 vagy 1024×576 méretre, 24 fps. Minden kockán Depth Anything V2 Small mélységbecslés, MediaPipe csontváz (2 személy), a mélységképen az arc ellaposítva (`self:self/pornpilot_self/control.py:1-18,40-54,389`) | 4:3 vagy 21:9 esetén a kép széle elvész. A beégetett sáv, logó és felirat a képen marad **(K)** |
| Forrás-korszűrő | A Self kinyerése előtt fut. Dev-ben az arc nélküli kép átmegy, a korhatár alattinak becsült arc, a felülvizsgálandó sáv vagy a le nem futott ellenőrzés nem (`self:self/pornpilot_self/studio.py:358-403`) | Hátulról vagy közelről vett snitt átmehet. A fiatalos arc megállítja a klipet |

**(K)** Az automatikus szegmens pontosan 5,25 s, ezért az ebből készülő take legfeljebb 5 s. Hosszabb, 5,17–15 s-os szegmenst csak kézzel lehet kijelölni a klip oldalán (`origin/main:api/internal/httpapi/admin_motion.go:273-278,436-497`). Ehhez is hosszú snitt kell.

### A választó a csontvázas, mozgó, tiszta kontaktusú szegmenst teszi előre

Egy take csak akkor kap sablont, ha egyetlen pózú klip, legfeljebb 15 s, és a szegmensre ezek igazak: engedélyezett, `ready` állapotú, és a póza pontosan megegyezik a take pózával (`origin/main:api/db/queries/pose_templates.sql:62-73`; `origin/main:api/internal/render/pose_template.go:126-136`). Az álló take elfogadja az álló és a négyzetes szegmenst. Fekvő szegmenst csak 9:16-os ablakon át fogad el, ha az ablak a csontváz legalább 80%-át, vagy a mélységkép előterének legalább 70%-át megtartja. A fekvő take csak fekvő szegmenst fogad el (`pose_template.go:100-110,225-235`). A rangsor: van csontváz → tanult eredmény → mozgás ≥ 1,5 → természetes elrendezés → látható kontaktus → a kamera megegyezik az arany kamerával → fut a mélység → erősebb mozgás → fut a remake → arc a 0. kockán → véletlen (`pose_templates.sql:74-91`). **Az első motor a mélység; a Viggle remake csak akkor fut, ha a mélység nem futhat** (`pose_template.go:256-295`, PR #543). Néhány kódmegjegyzés és az ADR-0020 még a remake-et nevezi alapértelmezésnek; a kód a mérvadó.

A kód megjegyzései konkrét hibákat neveznek meg. Mindegyikből gyűjtési szabály lesz:

| Hiba | Forrás a kódban | Gyűjtési szabály |
|---|---|---|
| Alig mozgó take: lassú ablakot választott | `origin/main:api/migrations/00126_motion_template_motion.sql:1-3` | Erős, ritmikus mozgás |
| Combbal takart kontaktus, arc a csípő mellett; hosszú tengely alulról, kóbor kezek | `origin/main:api/internal/motion/look.go:19-22` | Tisztán látható kontaktus, könnyen felismerhető elrendezés, szokásos szög |
| Nincs csontváz, ezért a nyitóképet szabadon rajzolja: második pénisz | `origin/main:api/migrations/00127_motion_template_pose.sql:1-6` | Két teljes test a képen |
| Arc nélküli szegmens Viggle-lel: extrém közeli csípő, a nő nem látszik | `origin/main:api/migrations/00130_render_motion_reason_faceless.sql:1-5` | Ne csak csípőközelit gyűjts |
| A Viggle nem visz át fejjel lefelé álló, oldalra forduló, túl kicsi arcot | `origin/main:api/migrations/00134_motion_viggle_face.sql:8-17` | Az álló, legalább ~5% képmagasságú arc előny, de nem feltétel **(K)** |
| A 9:16-os take nem talál sablont, mert minden doggy klip fekvő | `origin/main:api/migrations/00131_motion_template_portrait_crop.sql:1-9` | Középre komponált fekvő vagy natív álló felvétel |
| Kiskorúság gyanúja miatti elutasítás, amely nem ismételhető | `origin/main:api/internal/httpapi/admin_motion_retry.go:47-49` | Fiatalosnak tűnő előadót tartalmazó klipet ne gyűjts |

### Elfogadási és elutasítási szabályok

| Szempont | Elfogad | Elutasít | Alap |
|---|---|---|---|
| Póz | Egy arany póz a kivágott rész ≥ ~90%-ában **(K)** | Pózváltás, több póz, nincs szex, egyetlen előadó | vision `shows_pose` (`auto.go:148-169`) |
| Snitt | ≥ 11 s vágás nélkül **(K)** | Sok vágás, áttűnés, főcím, nagy felirat, erős elmosódás | vision `usable`; a szakaszszabály (`motion.go:80-86`) |
| Testek | Mindkét test nagyrészt a képen | Erősen kitakart vagy képen kívüli test | `usable`; a csontváz (`00127`) |
| Kontaktus | Tisztán látszik | Comb, kéz, tárgy vagy a szög takarja | `look_contact`; nem dob el, csak rangsorol (`auto.go:115-132`) |
| Elrendezés | Könnyen felismerhető | Arc a csípő mellett, összefolyó testek | `look_layout`; rangsorol |
| Mozgás | Erős, ritmikus | Szinte álló kép | `motion ≥ 1.5` (`pose_template.go:93-98`) |
| Kamera | Áll, vagy nyugodt kézi | Rázkódás, gyors svenk, zoom | Az arany kamerasorok mind „static”-ra végződnek. A rázás megemeli a luma-alapú mozgásértéket **(K)**. A Kling is vágás és kameramozgás nélküli felvételt kér ([Vercel AI Gateway](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control)) |
| Képarány | 16:9 vagy 9:16 | 4:3, 21:9, négyzetes | A Self cover + crop vágása; négyzetes take-hez nincs sablon (`pose_template.go:225-235`) |
| Overlay | Tiszta kép | Beégetett logó, vízjel, felirat, lejátszósáv | A Self semmit nem vág le; a PornPilot nem küld `crop_bottom` értéket **(K)** |
| Felbontás | Rövid oldal ≥ 1080 | Rövid oldal < 720 **(K)** | A szegmens ≤ 720 px; a Comfy Kling-node minimuma 720 px ([Comfy docs](https://docs.comfy.org/tutorials/partner-nodes/kling/kling-motion-control)) |
| Kor | Minden előadó egyértelműen felnőtt | Bármilyen kétség | Self forrás-korszűrő; a beállított küszöb 20 év (commit 64cf344c, #519). A forrásra alkalmazott pontos küszöböt nem követtük végig **(NY)** |
| Arc a 0. kockán | Előny | Nem ok az elutasításra | Az utolsó rangsorkulcs (`pose_templates.sql:26-30`) |

### A publikált küszöbök kiinduló értékek, nem döntések

A nyílt videós adatkészletek ugyanazokat az olcsó szűrőket használják. Kemény számot többnyire nem közölnek. A legközelebbi, emberközpontú példa az OpenHumanVid ([OpenHumanVid](https://arxiv.org/html/2412.00115)). Ezek egyszemélyes webes videókra készültek. Két, egymással érintkező emberre egyik forrás sem ad útmutatást **(NY)**. Ezért a küszöb csak jelzést ad, a döntést a PornPilot saját mércéje (vision, `motion ≥ 1.5`, csontváz) hozza meg.

| Mérőszám | Kiinduló érték | Forrás |
|---|---|---|
| Átlagos fényesség | 10–210 | [OpenHumanVid](https://arxiv.org/html/2412.00115) |
| CPBD élesség | 0,05–1,0 | [OpenHumanVid](https://arxiv.org/html/2412.00115) |
| Esztétikai pontszám (LAION/CLIP) | ≥ 4,8 | [OpenHumanVid](https://arxiv.org/html/2412.00115) |
| Optikai áramlás (UniMatch) | 0,5–20 | [OpenHumanVid](https://arxiv.org/html/2412.00115) |
| DOVER | ≥ 0,09 (a skála nem egyértelmű) | [OpenHumanVid](https://arxiv.org/html/2412.00115) |
| A fő személy keretének aránya a képhez | > 0,07 | [HumanVid](https://arxiv.org/html/2407.17438) |
| Stabil személyszám | Senki nem lép be és nem megy ki | [HumanVid](https://arxiv.org/html/2407.17438) |
| Bit/pixel | ≥ 0,02 | [Open-Sora 2.0](https://arxiv.org/html/2503.09642) |
| fps | ≥ 16 | [Open-Sora 2.0](https://arxiv.org/html/2503.09642) |
| Képarány | 1/3 és 3 között | [Open-Sora 2.0](https://arxiv.org/html/2503.09642) |
| H.264 profil | Nem Constrained Baseline | [Open-Sora 2.0](https://arxiv.org/html/2503.09642) |
| Laplace-variancia (élesség) | 100, de erősen adatfüggő (2015) | [PyImageSearch](https://pyimagesearch.com/2015/09/07/blur-detection-with-opencv/) |
| Kulcspont-megbízhatóság | ~0,3–0,5 **(K)**, nem validált | az [rtmlib](https://github.com/Tau-J/rtmlib) rajzolási küszöbei |

**(K)** Kb. 200 kézzel címkézett darabon kalibráld a küszöböket: mindegyiket ott húzd meg, ahol a „megtart” döntés pontossága eléri a ~95%-ot. A Koala-36M megmutatta, hogy több küszöb együtt felnagyítja a téves szűrést ([Koala-36M](https://arxiv.org/html/2410.08260)).

### Mit érdemes most gyűjteni

A kód megjegyzései szerint a dev-könyvtárban 8 doggy klip van, mind fekvő, és ezekből 66 doggy szegmens készült. Egyetlen szegmensnek van pozitív tanult értéke (8f471a64) (`00131:2-4`; `origin/main:api/internal/motion/licensed.go:70-73`; `origin/main:api/migrations/00133_render_motion_explore.sql:1-4`). Élő adatbázist nem olvastunk, a számok elavultak lehetnek **(NY)**. **(K)** A gyűjtés sorrendje: (1) a doggyn és a `lotus`-on kívüli 15 póz; (2) natív álló vagy középre komponált fekvő felvétel, mert a fekvő take-et és az álló take-et is kiszolgálja, a natív álló viszont csak az állót; (3) tágabb snittek két teljes testtel, mert ezekből lesz csontváz; (4) doggyn belül a változatosság, hogy a tanulás ne egyetlen nyertesre álljon rá.

A kamerakulcs csak ott dönt, ahol a póz arany kamerasora megfelel valamelyik címkének. Kézi levezetés, ellenőrizendő **(K)**:

| Kamerakulcs | Pózok, ahol a rangsorban számít |
|---|---|
| `pov_above` | `missionary`, `prone_bone`, `blowjob_pov`, `handjob` |
| `close` | `doggy_close` |
| `side` | `legs_on_shoulders_side`, `standing_leg_raised`, `lotus`, `cunnilingus` |
| `wide` | `sixty_nine` |
| nincs egyezés | `doggy`, `cowgirl`, `cowgirl_front`, `reverse_cowgirl`, `spooning`, `standing_from_behind`, `legs_on_shoulders` |

## 3. Mentés

### Három réteg: eredeti, munkamester, feltöltési másolat

Az archívumi szabvány szerint az eredetit a kapott formátumban, eredeti felbontásban és fps-sel kell megőrizni. Megőrzési célra az FFV1 v3 MKV-ban vagy a ProRes 422 HQ MOV-ban jó. Az MP4/H.264 csak nézőpéldánynak számít ([LoC RFS](https://www.loc.gov/preservation/resources/rfs/moving.html)). Az FFV1 v3 beépített CRC-vel segíti az épség ellenőrzését ([LoC FFV1](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)). Stream copy (`-c copy`) esetén a vágás a megelőző kulcskockánál kezdődik ([FFmpeg docs](https://ffmpeg.org/ffmpeg.html)). Egy helyi teszten `-c copy` mellett 150 helyett 152 kocka lett, újrakódolva pontosan 150 ([FFmpeg docs](https://ffmpeg.org/ffmpeg.html)).

| Réteg | Mi ez | Formátum | Mikor készül | Hol él |
|---|---|---|---|---|
| L0 eredeti | A kapott fájl bájtra pontosan | Ahogy érkezett | Mindig | `vault/<clip_id>/data/original/`, csak olvasható, 3-2-1 mentés |
| L1 munkamester | Egyszer normalizált változat **(K)** | FFV1 v3 MKV (veszteségmentes) vagy ProRes 422 HQ MOV. Rövid oldal ≤ 1080, CFR, SDR, a forgatás beégetve, a hang átmásolva | Csak ha L0 változó fps-ű (VFR), elforgatott, HDR, váltottsoros, nem MP4/MOV, vagy a rövid oldala > 1080 | `vault/<clip_id>/data/master/`, 3-2-1 mentés |
| L2 feltöltési másolat | Egy pózra kivágott, PornPilot-kész fájl | H.264 MP4 (lásd lent) | Minden klipnél; L1-ből, ha van, különben L0-ból | `upload/<köteg>__<pose>/`, nem kell menteni, mert újragyártható |

**(K)** Ha L0 már H.264 MP4, CFR, SDR, álló helyzetű, a rövid oldala ≤ 1080, és nincs rajta sáv, nem kell L1. Az L2 ilyenkor csak a pózos rész kivágása. Az L2 a PornPilotban újra kódolódik (crf 18, ≤ 720 px), ezért CRF 16–18-cal tartalékot hagysz.

### A feltöltési másolat technikai normái

| Tulajdonság | Érték | Miért |
|---|---|---|
| Konténer | MP4 (a MOV is jó) | Csak mp4/QuickTime megy át (`motion.go:74-77`). MKV, WebM, AVI esetén előbb remux vagy átkódolás kell **(K)** |
| Kodek | H.264, `yuv420p`, nem Constrained Baseline | Széles kompatibilitás. A HEVC is dekódolódik, de lassan (`ffmpeg.go:110-113`) |
| Minőség | CRF 16–18, `-preset slow` | Az x264 CRF ~17–18 körül nagyjából vizuálisan veszteségmentes ([FFmpeg wiki H.264](https://trac.ffmpeg.org/wiki/Encode/H.264?version=87)) |
| Felbontás | Rövid oldal max. 1080, min. 720; felskálázás nincs | A szegmens ≤ 720, a Self 576 px-en dolgozik **(K)** |
| fps | Natív CFR 24/25/30; 50/60 → 25/30 | A Self 24 fps-re mintavételez (`self:control.py:40-50`). 24 fps alatt dupla kockák lesznek **(K)** |
| VFR | CFR-re alakítva | A telefonos videó jellemzően VFR, és ezt a legtöbb eszköz rosszul kezeli ([VideoHelp](https://forum.videohelp.com/showthread.php?p=2762336)) |
| Forgatás | Pixelbe égetve | Átkódoláskor az autorotate ezt magától elvégzi ([FFmpeg docs](https://ffmpeg.org/ffmpeg.html)) |
| Szín | SDR BT.709, limited range | A HDR-t tone-mappelni kell. A póz- és mélységmodellek SDR webes videón tanultak **(K)** |
| Képarány | Natív 16:9 vagy 9:16, a fekete sáv levágva, kitöltés (padding) nélkül | A Self cover + crop vágása (`self:control.py:1-12`) |
| Hang | Nincs (`-an`) | A PornPilot mindenhol eldobja (`ffmpeg.go:110-131`), így csak méretet és feltöltési időt vinne **(K)** |
| Hossz és méret | ~2 perc egy pózból; ≤ 60 perc; ≤ 2 GB | `MaxAutoPieces`, `MaxClipSeconds`, `MaxBytes` (`motion.go:65-71`; `auto.go:45-48`) |

### Parancsok

A probe-, VFR-, `scdet`- és vágási parancsokat a kutatók helyben ellenőrizték ffmpeg 8.1.2-vel, szintetikus tesztképen ([FFmpeg docs](https://ffmpeg.org/ffmpeg.html); [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html)). Ahol **(K)** áll, a parancs ellenőrzött elemekből van összerakva, vagy szabványos eszközhívás, de így egyben nem futott.

```bash
# 1. Hash az érintetlen fájlra (K: szabványos eszköz; Linuxon sha256sum)
shasum -a 256 "inbox/<fájl>"

# 2. Probe (ellenőrzött). A hiányzó színmező azt jelenti: "unspecified"
ffprobe -v error \
  -show_entries format=filename,format_name,duration,size,bit_rate:stream=index,codec_type,codec_name,profile,width,height,pix_fmt,field_order,r_frame_rate,avg_frame_rate,nb_frames,duration,bit_rate,color_range,color_space,color_transfer,color_primaries,sample_rate,channels:stream_side_data=side_data_type,rotation \
  -of json "<L0>" > probe.json

# 3. VFR-próba (ellenőrzött): egynél több különböző csomaghossz = VFR
ffprobe -v error -select_streams v:0 -show_entries packet=duration_time -of csv=p=0 "<L0>" | sort | uniq -c | sort -rn | head

# 4. Vágás-előszűrés (ellenőrzött; 0–100-as skála, nem a PornPilot 0,3-as scene score-ja)
ffmpeg -i "<forrás>" -vf "scdet=threshold=10,metadata=print:file=scdet.txt" -f null -

# 5. Fekete sáv keresése (K: alapértékek idézve, parancsforma nem ellenőrzött)
ffmpeg -i "<forrás>" -vf cropdetect -f null - 2>&1 | grep -o 'crop=[0-9:]*' | tail -1

# 6. Feltöltési másolat (K: az ellenőrzött normalizáló és vágó parancsok összevonása)
#    Fekvő forrás. Álló forrásnál a scale: scale='min(1080,iw)':-2
#    A crop= részt hagyd el, ha nincs sáv. -g = fps
ffmpeg -ss <START> -i "<L1 vagy L0>" -t <HOSSZ> -map 0:v:0 -an \
  -vf "crop=<w>:<h>:<x>:<y>,fps=<24|25|30>,scale=-2:'min(1080,ih)':flags=lanczos,format=yuv420p" \
  -fps_mode cfr -c:v libx264 -crf 17 -preset slow -g <fps> -movflags +faststart \
  "<pose>__<camera>__<orient>__<clip_id>__<source>.mp4"

# 7. Munkamester, csak ha kell (K: nem ellenőrzött FFV1-beállítás)
ffmpeg -i "<L0>" -map 0:v:0 -map 0:a? -vf "fps=<natív>,scale=-2:'min(1080,ih)',format=yuv420p" \
  -fps_mode cfr -c:v ffv1 -level 3 -g 1 -slicecrc 1 -c:a copy "<clip_id>__master.mkv"

# 8. Végellenőrzés (K): egy h264 videósáv, yuv420p, nincs hangsáv, a méret < 2 GB
ffprobe -v error -show_entries stream=codec_type,codec_name,pix_fmt,width,height,avg_frame_rate:format=size,duration -of json "<L2>"
```

A döntési szabályok: `is_vfr` = egynél több különböző csomaghossz, vagy ~1%-nál nagyobb eltérés az `avg_frame_rate` és az `r_frame_rate` között. Az `r_frame_rate` önmagában nem megbízható ([ffmpeg-devel](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333929.html)). `is_hdr` = a `color_transfer` értéke `smpte2084` vagy `arib-std-b67` ([Radiant Media Player](https://www.radiantmediaplayer.com/blog/how-to-tell-if-my-video-file-is-hdr.html)). A forgatás csak a display matrix oldaladatban található meg ([FFmpeg trac #9452](https://fftrac-bg.ffmpeg.org/ticket/9452)). A `bpp` = `bit_rate / (width × height × fps)`; 0,02 alatt jelezd. Írd be az ffmpeg verzióját is a manifestbe, mert az `r_frame_rate` értékei verziónként változtak ([ffmpeg-devel](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333929.html)).

HDR forrásnál az ismert zscale-lánc a következő: `zscale=transfer=linear:npl=100,format=gbrpf32le,zscale=primaries=bt709,tonemap=tonemap=hable:desat=0,zscale=transfer=bt709:matrix=bt709:range=tv,format=yuv420p` ([dev.to](https://dev.to/masonwritescode/ffmpeg-hdr-to-sdr-tone-mapping-that-doesnt-look-washed-out-2026-24ie)). Zimg-es ffmpeg kell hozzá. HLG-n erős vöröseltolódást jelentettek ([ffmpeg-user](https://ffmpeg.org/pipermail/ffmpeg-user/2023-October/057044.html)). **(NY)** A láncot helyben nem teszteltük. Minden HDR-klipnél nézz meg szemmel egy kockát, és kétség esetén karanténba tedd.

### Fájlnév és mappaszerkezet

A fájlnevekben ne legyen szóköz, ékezet vagy speciális karakter. Aláhúzást vagy kötőjelet használj, ISO dátumot és nullákkal feltöltött sorszámot ([NARA](https://records-express.blogs.archives.gov/2017/08/22/best-practices-for-file-naming)). **(K)** A szabályok:

| Elem | Minta | Megjegyzés |
|---|---|---|
| `clip_id` | `mt-000123` | Sorszám, soha nem használjuk újra. Minden más adat a manifestbe kerül |
| L0 | `<clip_id>__orig.<eredeti kiterjesztés>` | Az eredeti név a manifest `original_filename` mezőjében |
| L1 | `<clip_id>__master.mkv` | |
| L2 = PornPilot-cím | `<pose>__<camera>__<orient>__<clip_id>__<source>.mp4` | Például `cowgirl_front__wide__land__mt-000123__aylo.mp4` (42 karakteres cím). `orient`: `land` vagy `port` |
| Köteg | `upload/<YYYYMMDD>-<nn>__<pose>/` | Egy köteg = egy póz = egy import |

**(K)** A PornPilotban a cím az egyetlen szabadszöveges mező, amelyben keresni lehet. A `clip_id` köti össze az admin klipet a manifest sorával, és azon át az Aylo-klippel (`source_clip_id`). A pózkulcs áll elöl, így az admin lista pózok szerint rendeződik.

```
mintavideok/
  inbox/                          # új fájlok, érintetlenül; feldolgozás után: inbox/_done/
  vault/<clip_id>/                # BagIt-csomag (RFC 8493)
    bagit.txt  bag-info.txt  manifest-sha512.txt  manifest-sha256.txt  tagmanifest-sha512.txt
    data/original/<clip_id>__orig.<ext>
    data/master/<clip_id>__master.mkv      # csak ha kellett
    data/clip.json                         # sidecar: probe, ablakonkénti címkék, hash-ek
  review/<clip_id>/               # kontaktlapok emberi ellenőrzéshez; döntés után törölhető
  quarantine/<clip_id>.json       # miért áll, mi hiányzik
  upload/<YYYYMMDD-nn>__<pose>/   # feltöltési másolatok + batch.md
  manifest/clips.jsonl            # egy sor klipenként
```

**(K)** A kód, a séma, a taxonómia és a manifest mehet privát git-repóba. A média nem: a GitHub LFS fájlonként 2 GB-nál megáll ([GitHub LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)), és a videótár mérete gyorsan nő.

### Ellenőrzőösszeg, duplikátum, mentés

A BagIt 1.0 eszközeinek támogatniuk kell a SHA-256-ot és a SHA-512-t, és új csomagnál a SHA-512 legyen az alapértelmezés. A Payload-Oxum csak gyors teljességi próba, nem helyettesíti az ellenőrzőösszeget ([RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html)). **(K)** Az L0 SHA-256-ja kerüljön a manifestbe, a csomagba pedig mindkét manifest. Ellenőrizd minden másolásnál, és negyedévente teljes körben. A negyedéves gyakoriság javaslat, nincs mögötte forrás. A származási lánc is a manifestbe kerül: L0 hash → L2 hash → PornPilot clip ID → szegmensek. Így minden szegmensről tudható, melyik fájlból és melyik Aylo-klipből jött **(K)**.

Ugyanaz a forrás gyakran újra érkezik: átkódolva, vágva vagy tükrözve. A vPDQ kockánként PDQ-hash-t számol kb. 1 kocka/s sűrűséggel, és részletet is megtalál hosszabb videóban. Példa-küszöbök: Hamming-távolság ≤ 31, minőség ≥ 50, a rövidebb videó kockáinak ≥ 80%-a egyezik (`pip install vpdq`) ([vPDQ](https://github.com/facebook/ThreatExchange/tree/main/vpdq)). A `videohash` gyors, 64 bites, de részletet nem talál meg ([videohash](https://github.com/akamhy/videohash)). **(K)** Először a `source_clip_id`-t nézd: ha már szerepel a manifestben, az duplikátum. Utána futtasd a vPDQ-t, a tükrözött (`hflip`) változatra is. Egyezésnél írd be a `duplicate_of` mezőt, ne törölj.

A 3-2-1 szabály: 3 másolat, 2 féle adathordozó, 1 másik helyen ([CISA](https://www.cisa.gov/back-business-data)). Az S3 Object Lock verziózást kér. Compliance módban senki nem törölhet, governance módban külön jogosultsággal lehet. Az AWS a legtöbb felhasználónak a governance módot javasolja, és a compliance mód előtt is azzal kell tesztelni ([AWS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)). **(K)** Kezdj governance móddal. Az L2-t és a származékokat nem kell menteni. Hogy melyik szolgáltatóhoz kerül a tár, nyitott döntés **(NY)**.

### Helyigény percenként

| Réteg / formátum | GB/perc | Forrás |
|---|---|---|
| Telefonos HEVC 1080p30, eredeti | ~0,06 (régebbi adat) | [MacRumors](https://www.macrumors.com/how-to/save-storage-space-recording-video-iphone-ipad/) |
| Telefonos HEVC 4K30, eredeti | ~0,17 (régebbi adat) | [MacRumors](https://www.macrumors.com/how-to/save-storage-space-recording-video-iphone-ipad/) |
| iPhone ProRes 1080p / 4K, eredeti | 1,7 / 6 | [Apple](https://support.apple.com/109041) |
| ProRes 422 HQ 1080p29.97, mester | ~1,65 (220 Mbps) | [Apple ProRes](https://support.apple.com/en-us/102207) |
| FFV1 1080p 8 bit 4:2:0, mester | ~1,5–2,5 **(K)**, mérendő | az FFV1 kb. 65%-kal kisebb a tömörítetlen v210-nél ([LoC FFV1](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml)) |
| H.264 CRF 16–18 1080p, L2 | Mérendő az első kötegen **(NY)** | — |

**(K)** Egy 4K-s ProRes iPhone-felvétel kb. 20 másodperc után eléri a 2 GB-os importkorlátot, ezért az ilyen eredetit mindig át kell kódolni L2-re.

## 4. Címkézés

### Mit állít be a PornPilot, és mit őrzünk mi

A tömeges importnál ember csak a fájlt és a köteg pózát adja meg. A többit gép tölti ki (`auto.go:32-63`; `origin/main:api/internal/motion/extract.go:264-269,407-462`):

| PornPilot-mező | Értékek | Ki állítja |
|---|---|---|
| `title` | 1–120 karakter, a fájlnévből | agent (a fájlnévvel) |
| `auto_pose`, `pose` | a 17 kulcs: `missionary`, `doggy`, `doggy_close`, `cowgirl`, `cowgirl_front`, `reverse_cowgirl`, `spooning`, `prone_bone`, `standing_from_behind`, `legs_on_shoulders`, `legs_on_shoulders_side`, `standing_leg_raised`, `lotus`, `sixty_nine`, `blowjob_pov`, `handjob`, `cunnilingus` (`motion.go:88-113`) | ember, kötegenként |
| `camera` | `side`, `three_quarter`, `pov_above`, `close`, `wide`, vagy NULL (`motion.go:60-61`) | PornPilot vision |
| `orientation` | `portrait`, `landscape`, `square` (1,05-ös arányhatár) (`motion.go:154-167`) | PornPilot (ffmpeg) |
| `look_contact`, `look_layout`, `auto_note` | bool vagy NULL; ≤ 300 karakteres indoklás | PornPilot vision |
| `motion` | 0–255; átlagos abszolút luma-különbség 1/8 s-ra lévő kockák között, 160 px széles szürke képen (`ffmpeg.go:144-169`) | PornPilot |
| `depth_key`, `pose_key`, `face0`, `head_box`, `portrait_crop_*`, `source_qa` | | Self |
| `viggle_face` (számolt) | `yes`, `no_face`, `outside_window`, `sideways`, `upside_down`, `too_small` | PornPilot a Self adataiból |
| `created_by`, `created_at` | az importáló felhasználó azonosítója és az import ideje | PornPilot |
| `engines`, `enabled`, `body_note` | `remake`, `depth`; `body_note` csak kézi szegmensnél | staff |

A saját manifest (`manifest/clips.jsonl`) egy sora egy klipet ír le. Az ablakonkénti VLM-válaszok a `vault/<clip_id>/data/clip.json` fájlba kerülnek. A javaslat a következő **(K)**: a PornPilot-mezőkhöz igazodik, és a kutatási taxonómiákból veszi a kiegészítéseket.

| Mező | Típus | Megengedett értékek | Ki állítja |
|---|---|---|---|
| `clip_id`, `sha256`, `original_filename`, `received_at` | szöveg, ISO idő | `mt-NNNNNN`; 64 hex | agent |
| `source` | enum | `aylo` (később más forrás is) | agent |
| `source_clip_id` | szöveg | az Aylo saját azonosítója a klipre | agent, ha a fájlnévből vagy a letöltésből kiderül; különben ember |
| `probe.*`: `width`, `height`, `rotation`, `codec`, `profile`, `pix_fmt`, `fps_nominal`, `fps_avg`, `is_vfr`, `is_hdr`, `bpp`, `duration_s`, `has_audio`, `ffprobe` | szám, bool | | agent: mér |
| `orientation` | enum | `landscape`, `portrait`, `square` | agent: mér (a PornPilot újraméri) |
| `pose` | enum | a 17 kulcs, `other`, `unsure` | agent: VLM-javaslat → **ember** |
| `pose_share` | 0–1 | a tartomány mekkora része a póz | agent → ember |
| `camera_main` | enum | `side`, `three_quarter`, `pov_above`, `close`, `wide`, `unsure` | agent: VLM (a PornPilot szegmensenként újra dönt) |
| `shot_scale` | ordinális enum | `xcu`, `cu`, `mcu`, `m`, `mw`, `w`, `xw`, `na` | agent: VLM → ember szúrópróbával |
| `pov` | bool | | agent: VLM |
| `viewpoint` | enum | `front`, `three_quarter`, `side`, `back`, `top`, `unsure` | agent: VLM (opcionális) |
| `steadiness` | enum | `static`, `no_shake`, `minimal`, `unsteady`, `very_unsteady` | agent: mér (áramlás) |
| `camera_motion` | enum | `none`, `simple`, `minor`, `complex` | agent: mér |
| `people_count`, `people_stable` | enum, bool | `1`, `2`, `3plus`, `unsure` | agent: mér (pózbecslő) |
| `full_bodies` | enum | `both`, `one`, `none` | agent: mér |
| `occlusion` | enum | `none`, `minor`, `major`, `unsure` | agent: VLM |
| `contact_visible` | enum | `yes`, `partial`, `no`, `unsure` | agent: VLM (a PornPilotban `look_contact`) |
| `layout_natural` | enum | `yes`, `no`, `unsure` | agent: VLM (a PornPilotban `look_layout`) |
| `motion_luma`, `motion_level` | szám; enum | a PornPilot-módszer szerint; `low`, `medium`, `high` | agent: mér |
| `overlay` | multi | `none`, `logo`, `watermark`, `subtitle`, `title_card`, `player_bar`, `black_bars` | agent: VLM/OCR |
| `variant` | szöveg ≤ 200 | csak a testhelyzet-változat (pl. kezek az ágyon); név, külső leírás, kor nincs benne | ember |
| `age_doubt` | bool | `true` = elutasítás | az agent csak `true`-ra állíthatja; ember dönt |
| `cut_free_stretches_s`, `expected_pieces` | lista; 0–24 | | agent: mér, számol |
| `gate.status`, `gate.missing` | enum, lista | `ready`, `quarantine`, `rejected`, `duplicate` | agent; a `ready` állapotot ember hagyja jóvá |
| `tagging.model`, `tagging.prompt_version`, `taxonomy_version` | szöveg | | agent |
| `review.by`, `review.status`, `review.at` | | `accepted`, `edited`, `rejected` | ember |
| `pp.clip_id`, `pp.imported_by`, `pp.imported_at`, `pp.auto_made`, `pp.auto_skipped` | | ki és mikor importálta, a dev adminból | agent, az import után |

A `shot_scale` hét fokozata testlefedettséghez van kötve ([A Framing Problem](https://arxiv.org/html/2612.00116)). A `steadiness` és a `camera_motion` a CameraBench primitívjeiből jön ([CameraBench](https://arxiv.org/html/2504.15376)). Az `unsure` és a `na` érték a CameraBench és a CineScale gyakorlatát követi ([CineScale](https://cinescale.github.io/shotscale)). A pózok elnevezése a PornPilot kulcsaié marad; saját pózkódot nem vezetünk be. A szabad szöveg (`variant`) a PornPilot vision-promptjához igazodik, amely tiltja az előadók leírását (`auto.go:148-169`).

### Automatikus címkézés: ami mérhető, azt mérd, és csak a többit kérdezd

A VLM jó előcímkéző, de nem igazság. A ShotBench-en a GPT-4o felvételméretben 69,3%-ot, kameraszögben 58,2%-ot, kameramozgásban 48,3%-ot ért el; sok modell a mozgásnál a véletlen szintjén van ([ShotBench](https://arxiv.org/html/2506.21356)). 24 VLM 7 osztályos felvételméret-tesztjén a legjobb pontos egyezés 70,5% volt, az eggyel melléig terjedő egyezés 93,8–96,8%. A címkék sorrendjének megfordítása az előrejelzések legfeljebb 34,3%-át változtatta meg, a prompt cseréje 25,5–61,2%-át ([A Framing Problem](https://arxiv.org/html/2612.00116)). Kamerahelyzetben és -mozgásban a geometriai (SfM) módszerek jobbak a nem finomhangolt VLM-eknél ([CameraBench](https://arxiv.org/html/2504.15376)). Embereknél a felvételméret egyezése Fleiss κ = 0,64 ([CineScale](https://cinescale.github.io/shotscale)), az eggyel melléig terjedő egyezés 95,4% ([arXiv 2609.31734](https://arxiv.org/html/2609.31734v1)).

**(K)** A sorrend:

1. Mérés: ffprobe, `scdet`, a vágás nélküli szakaszok, és az `expected_pieces` a PornPilot szabályával (a vágásoknál 0,2 s levonva, szakaszonként `floor(hossz / 5.25)`, összesen legfeljebb 24). Ezután a `motion_luma` a PornPilot módszerével.
2. Geometria: pózbecslő 2–4 fps-sel a személyszámhoz, a teljes testekhez és a lefedettséghez. Az rtmlib Mac-en `mps`-sel fut ([rtmlib](https://github.com/Tau-J/rtmlib)). A Self MediaPipe-ot használ, ezért annak futtatása jobban jelzi előre, lesz-e csontváz. A kameramozgás optikai áramlásból jön, és felülírja a VLM-et.
3. VLM: minden 5,25 s-os ablakra ugyanaz a három kocka, amit az importer néz (kezdet +0,3 s, közép, vég −0,3 s), és ugyanazok a kérdések (végig a póz? egyetlen tiszta snitt? kontaktus? elrendezés? kamera?) (`auto.go:148-169,257-273`). Ehhez jönnek a saját enumok, zárt szótárral, JSON-ban, mezőnként `unsure` és megbízhatósági érték. A rendszerprompt a PornPilotéhoz hasonlóan tiltsa az előadók leírását.
4. Modell: az importerrel azonos grok-4.5 adja a legjobb előrejelzést arra, mit tart meg az import. A saját futtatású Qwen3-VL (alapból 2 fps videó, vLLM ≥ 0.11) házon belül tartja a kockákat ([Qwen3-VL](https://github.com/QwenLM/Qwen3-VL)). A közösségi „abliterated” változatoknál a készítő szerint csak a szöveges részt módosították; ezt nem ellenőriztük **(NY)**. A Gemini `sexually_explicit` szűrője állítható, és 2.5-től alapból ki van kapcsolva ([Gemini safety settings](https://aistudio.google.com/docs/safety-settings)).
5. Minden címke mellé írd be a modellt, a promptverziót és a `taxonomy_version`-t ([A Framing Problem](https://arxiv.org/html/2612.00116)).

### Mikor kell ember

Ember dönt minden fájl pózáról, mert az dönti el a köteget. Ember dönt minden `unsure` értékről, és minden olyan esetről, ahol a VLM és a geometria ellentmond egymásnak. Ember nézi meg a határeseti minőségű klipeket, és a `ready` állapotú klipek 10%-át véletlen auditként **(K)**. Az `age_doubt = true` nem kerül ellenőrzésre: a klip elutasítva. Az agent ezt a jelzést nem törölheti. A CameraBench szerint a szakértő címkézők több mint 15%-kal pontosabbak a kezdőknél, és a példákkal kísért útmutató jobban segít, mint a csak szöveges ([CameraBench](https://arxiv.org/html/2504.15376)). Ezért minden enumértékhez legyen egysoros definíció, 2–3 példakocka és egy „hasonlít X-re, de Y” eset. Az ellenőrzés a helyi `review/` kontaktlapjain történik. A Label Studio `TimelineLabels` időtartomány-címkézésre alkalmas, ha kell ([Label Studio](https://labelstud.io/tags/timelinelabels)).

### Taxonómia-verziózás

**(K)** `taxonomy_version` = `mt-tax-MAJOR.MINOR`. Új érték esetén a MINOR nő. Átnevezés, szétválasztás vagy törlés esetén a MAJOR nő, és egy régi→új leképező táblát kell vezetni a repóban. Kivezetett kódot soha nem használunk újra. A pózlista forrása a PornPilot `motion.Poses()` (most 17 kulcs; a `cowgirl_fast` ki van zárva, a `lotus` átirányítva) (`motion.go:88-113`). Ha ez változik, emeld a verziót, és nézd át az érintett sorokat. A manifest szerkezetének saját `schema` verziója van.

### Minta manifest-sor

```json
{"schema":"mt-manifest-1.0","taxonomy_version":"mt-tax-1.0","clip_id":"mt-000123","sha256":"<64 hex>","original_filename":"<ahogy érkezett>","received_at":"2026-12-24T14:05:00Z","source":"aylo","source_clip_id":"<Aylo klip-ID>","probe":{"container":"mov,mp4,m4a,3gp,3g2,mj2","codec":"hevc","width":3840,"height":2160,"rotation":0,"fps_nominal":"30000/1001","fps_avg":29.97,"is_vfr":false,"is_hdr":false,"bpp":0.061,"duration_s":512.4,"has_audio":true,"ffprobe":"8.1.2"},"layers":{"original":"vault/mt-000123/data/original/mt-000123__orig.mov","master":null,"upload":"upload/20261224-01__cowgirl_front/cowgirl_front__wide__land__mt-000123__aylo.mp4","upload_sha256":"<64 hex>","in_s":61.2,"out_s":189.6,"crop":null},"tags":{"orientation":"landscape","pose":"cowgirl_front","pose_share":0.93,"camera_main":"wide","shot_scale":"w","pov":false,"viewpoint":"front","steadiness":"static","camera_motion":"none","people_count":"2","people_stable":true,"full_bodies":"both","occlusion":"minor","contact_visible":"yes","layout_natural":"yes","motion_luma":3.4,"motion_level":"high","overlay":["none"],"variant":null,"age_doubt":false},"cut_free_stretches_s":[[61.2,118.0],[118.4,189.6]],"expected_pieces":23,"tagging":{"model":"qwen3-vl-8b-instruct","prompt_version":"pp-auto-v1","geometry":"rtmlib-wholebody-balanced"},"review":{"by":"human","status":"accepted","at":"2026-12-24T16:00:00Z"},"dedupe":{"vpdq_nearest":null,"duplicate_of":null},"gate":{"status":"ready","missing":[]},"pp":{"env":"dev","clip_id":null,"imported_by":null,"imported_at":null,"auto_made":null,"auto_skipped":null}}
```

A példában a második szakasz 118,4 s-nál kezdődik, mert a 118,2 s-os vágás után a PornPilot 0,2 s-ot levág. 56,4 s → 10 darab, 70,8 s → 13 darab, összesen 23.

## 5. Az agent munkafolyamata

**(K)** A kapu négy állapotot ad. `duplicate`: a `source_clip_id` már szerepel, vagy vPDQ-egyezés van; nincs import, csak hivatkozás a meglévő klipre. `rejected`: végleges; ide kerül a klip, ha `age_doubt = true`, ha a Self korábban kiskorúság gyanúja miatt utasította el, ha nem dekódolható, vagy ha nincs benne használható póz. `quarantine`: emberi döntésre vagy hiányzó adatra vár, például hiányzik a `source_clip_id`, a póz `unsure`, vagy kétes egy HDR-konverzió; az okot a `quarantine/<clip_id>.json` írja le. `ready`: minden mező megvan, és ember jóváhagyta.

1. **Átvétel.** Új fájl érkezik az `inbox/`-ba. Ne nyisd meg szerkesztőben, ne nevezd át. Számold ki a SHA-256-ot, és vedd fel a manifestbe `received` állapotban.
2. **Tárolás.** Adj neki `clip_id`-t. Másold a `vault/<clip_id>/data/original/` alá, ellenőrizd a hash-t a másolaton, és állítsd csak olvashatóra. Készíts BagIt-manifestet (SHA-512 + SHA-256). Az `inbox/` példányt helyezd át az `inbox/_done/` alá; ne töröld.
3. **Forrás.** Töltsd ki a `source` (`aylo`) és a `source_clip_id` mezőt. Ha az Aylo-azonosító nem derül ki, a klip karanténba kerül, és ember adja meg.
4. **Duplikátum.** Nézd meg, szerepel-e már a `source_clip_id`. Utána futtass vPDQ-t (és `hflip`-et) az indexen. Ha egyezik, írd be a `duplicate_of` mezőt, és állj meg.
5. **Technikai vizsgálat.** Futtasd a probe-ot, a VFR-, HDR- és forgatásvizsgálatot, és számold ki a `bpp` értéket. Elutasítás, ha a fájl nem dekódolható, ha a rövid oldal 720 px alatti, vagy ha a képarány 1/3 és 3 között kívül esik. A 16 fps alatti fájlt jelezd emberi döntésre.
6. **Tartalmi előszűrés.** Készítsd el a vágáslistát, a vágás nélküli szakaszokat és az `expected_pieces` értéket. Mérd a személyszámot és a teljes testeket a pózbecslővel, a `motion_luma`-t a PornPilot módszerével. Futtasd a VLM-et 5,25 s-os ablakonként az importer kérdéseivel, és nézd meg az overlay-t. Ha kételyed van a korral, állítsd be az `age_doubt = true` értéket. A kontaktlap csak a helyi `review/` mappába kerül.
7. **Emberi ellenőrzés.** Ember erősíti meg a pózt és a kivágandó tartományt, és dönt az `unsure` értékekről. Ha `age_doubt` igaz, a klip `rejected`. A `ready` klipek 10%-a véletlen auditra megy.
8. **Munkamester.** Csak akkor készítsd el, ha a 3. fejezet szerint kell. Ellenőrizd szemmel egy kockáját.
9. **Feltöltési másolat.** Vágd ki a pózos tartományt (kb. 2 perc, legfeljebb 24 darabnyi hasznos anyag). Vágd le a sávot, méretezz, alakítsd CFR-re, távolítsd el a hangot (`-an`). A fájl neve legyen a cím. Ellenőrizd ffprobe-bal, és írd be a SHA-256-ot.
10. **Kapu.** Nézd át a fájlnevet és a `variant` mezőt névre és kort sugalló szóra, majd állítsd be a `gate.status` értékét. Csak a `ready` megy tovább.
11. **Mentés.** Készítsd el a vault 3-2-1 mentését, és ellenőrizd az épséget minden másolaton.
12. **Köteg.** Tedd a fájlokat az `upload/<YYYYMMDD-nn>__<pose>/` mappába. Írj mellé egy `batch.md` fájlt: melyik pózt kell kiválasztani a lapon (nem az alapértelmezett `doggy`-t, ha más), a fájlok listája, a várható darabszám, és hogy mind `ready`. Add át a felhasználónak. Az importot a felhasználó indítja a dev adminban. Az agent csak kifejezett kérésre indítja, és csak az `admin-dev.pornpilot.app` felületen.
13. **Import után.** Írd be a manifestbe: `pp.clip_id`, `pp.imported_by`, `pp.imported_at`, `auto_made`, `auto_skipped`. Ha sok darab kiesett, olvasd ki az `auto_note`-ból az okát, és írd be a kiválasztási szabályok közé.
14. **Folyamatosan.** Negyedévente ellenőrizd az épséget. Ha a PornPilot pózlistája változik, emeld a `taxonomy_version`-t, és nézd át az érintett sorokat.

**Amit az agent soha nem tesz:**

| Tilos | Miért |
|---|---|
| Vásárolni, fizetni, előfizetést indítani | Ez a felhasználó döntése |
| Feltölteni bárhová a dev adminon kívül: éles admin, Viggle, Kling, Runway, felhőmegosztás, chat, Slack, git | A motion importot az éles környezet elutasítja (`origin/main:api/internal/config/config.go:522-533`); a klipek csak a vaultban és a dev adminban lehetnek |
| Előadói nevet vagy külső leírást írni fájlnévbe, címkébe, promptba, üzenetbe | A címkék csak testhelyzetet és kamerát írnak le; a PornPilot vision-promptja is tiltja az előadók leírását (`auto.go:148-169`) |
| Klipet vagy kockát a vaulton, a `review/` mappán és a dev adminon kívülre másolni vagy megosztani | A klipek csak ide valók |
| Lazítani a korellenőrzést: flaget állítani, kiskorúság gyanúja miatti elutasítást újrapróbálni, arcot kivágni vagy elmosni a szűrő miatt, kétes klipet beengedni | A Self forrás-korszűrője (`self:studio.py:358-389`); a kiskorúság gyanúja miatti elutasítás nem ismételhető (`admin_motion_retry.go:47-49`) |
| Módosítani az eredetit, vagy bármit véglegesen törölni | [LoC RFS](https://www.loc.gov/preservation/resources/rfs/moving.html); a törlés emberi döntés |

## 6. Források

**Belső kód** (nem nyilvános; olvasva 2026-12-24-én, futtatás és adatbázis-lekérdezés nélkül)
- PornPilot `mingekko/pornpilot` `origin/main` `6d74d272`: `admin/src/lib/components/motion/BulkImportSheet.svelte`, `admin/src/lib/motion.ts`, `api/internal/motion/{motion,auto,ffmpeg,process,extract,look,licensed}.go`, `api/internal/httpapi/{admin_motion_upload,admin_motion,admin_motion_retry}.go`, `api/internal/render/pose_template.go`, `api/db/queries/pose_templates.sql`, `api/internal/bench/gold/{gold,redirect}.go`, `api/internal/config/config.go`, `api/migrations/00117–00135`
- auteur-self `origin/self/modal-app` `b08795d`: `self/pornpilot_self/control.py`, `self/pornpilot_self/studio.py`

**Megőrzés, formátum, tárolás**
- [LoC Recommended Formats: Moving Image](https://www.loc.gov/preservation/resources/rfs/moving.html) · [LoC FFV1](https://www.loc.gov/preservation/digital/formats/fdd/fdd000341.shtml) · [Apple ProRes](https://support.apple.com/en-us/102207) · [Apple ProRes on iPhone](https://support.apple.com/109041) · [MacRumors](https://www.macrumors.com/how-to/save-storage-space-recording-video-iphone-ipad/)
- [RFC 8493 BagIt](https://www.rfc-editor.org/rfc/rfc8493.html) · [NARA file naming](https://records-express.blogs.archives.gov/2017/08/22/best-practices-for-file-naming) · [CISA 3-2-1](https://www.cisa.gov/back-business-data) · [AWS S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) · [GitHub LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)

**FFmpeg és eszközök**
- [FFmpeg docs](https://ffmpeg.org/ffmpeg.html) · [FFmpeg filters](https://ffmpeg.org/ffmpeg-filters.html) · [FFmpeg wiki H.264](https://trac.ffmpeg.org/wiki/Encode/H.264?version=87) · [ffmpeg-devel: r_frame_rate](https://ffmpeg.org/pipermail/ffmpeg-devel/2024-September/333929.html) · [FFmpeg trac #9452](https://fftrac-bg.ffmpeg.org/ticket/9452) · [ffmpeg-user: HLG](https://ffmpeg.org/pipermail/ffmpeg-user/2023-October/057044.html)
- [Radiant Media Player: HDR](https://www.radiantmediaplayer.com/blog/how-to-tell-if-my-video-file-is-hdr.html) · [dev.to: HDR→SDR](https://dev.to/masonwritescode/ffmpeg-hdr-to-sdr-tone-mapping-that-doesnt-look-washed-out-2026-24ie) · [VideoHelp: telefonos VFR](https://forum.videohelp.com/showthread.php?p=2762336)
- [vPDQ](https://github.com/facebook/ThreatExchange/tree/main/vpdq) · [videohash](https://github.com/akamhy/videohash) · [rtmlib](https://github.com/Tau-J/rtmlib) · [Qwen3-VL](https://github.com/QwenLM/Qwen3-VL) · [Gemini safety settings](https://aistudio.google.com/docs/safety-settings) · [Label Studio TimelineLabels](https://labelstud.io/tags/timelinelabels)
- [Vercel AI Gateway: Kling Motion Control](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control) · [Comfy: Kling Motion Control](https://docs.comfy.org/tutorials/partner-nodes/kling/kling-motion-control)

**Adatkészletek, taxonómiák, VLM-pontosság**
- [OpenHumanVid](https://arxiv.org/html/2412.00115) · [HumanVid](https://arxiv.org/html/2407.17438) · [Open-Sora 2.0](https://arxiv.org/html/2503.09642) · [Koala-36M](https://arxiv.org/html/2410.08260) · [PyImageSearch blur](https://pyimagesearch.com/2015/09/07/blur-detection-with-opencv/)
- [ShotBench](https://arxiv.org/html/2506.21356) · [CameraBench](https://arxiv.org/html/2504.15376) · [A Framing Problem](https://arxiv.org/html/2612.00116) · [Camera-distance study](https://arxiv.org/html/2609.31734v1) · [CineScale](https://cinescale.github.io/shotscale)
