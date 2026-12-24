# Átadás: PornPilot hosszú film + inspiráció (állapot: 2026-12-22 vége)

## Cél és szerepek
- **Termék:** https://studio-dev.pornpilot.app. Luca, Dezső (GitHub dszab8) és Bálint (mingekko) fejleszti.
- **Claude szerepe:** product owner. Ágenseket irányít, és röviden, magyar pontokban válaszol.
- **Cél:**
  1. hibátlan, hosszú filmek (legfeljebb 5 perc);
  2. inspiráció-feltöltés: ruha, helyszín, fény, hangulat, arc nélkül.
- **Előbb a képkockák.** Videó csak akkor készül, ha a képkockák hibátlanok, és utána is csak a hibás klipeket generáljuk újra.

## Kötelező szabályok
- **Csak dev hostok:** dev, studio-dev, api-dev, admin-dev. Productionhöz nem nyúlunk.
- **Jóváhagyás:** push, PR és deploy csak Luca OK-ja után. Minden kód helyi ágon van, és opt-in kapcsoló mögött.
- **Költés:**
  - a $15 napi összegig nem kell OK;
  - **2026-12-22-én a költés kb. $17,3 volt**, efölött minden fizetős futáshoz OK kell;
  - az ElevenLabs és a HeyGen mindig OK-t kér.
- **Tesztszereplő:** csak Test_luca (identity `7f8d5b40-cf4f-493a-96ba-ebe7ce9031ba`, szintetikus). Valódi ember fotóját nem használjuk.
- **Életkor:** a kemény alsó korhatárhoz és a kapukhoz soha nem nyúlunk.
- **Licencvideó:** a `byborg_licance_video1` privát. Nem töltjük fel újra, csak a mentett kivonatot (`lic1-stills-1222a-src`) használjuk.
- **Dezső fájljai:** a `film.py`, a `film_run.py` és a `filmjoin.py`. Ezekben csak minimális, opt-in változtatás lehet, és mindet külön listázzuk neki.
- **Slack:** a #agents-luca csatornán Dezső ágensének írunk. Minden üzenethez OK kell, és „🤖 Luca ágense:” kezdetű.
- **Egyéb:**
  - xAI kulcsot soha nem kérünk;
  - `.env` fájlt és titkos adatot nem olvasunk;
  - nincs `git stash` és nincs `git add -A`.

## Hol mi van
- **Memória:** `~/.claude/projects/-Users-luca-auteur-webui/memory/`. Először a `MEMORY.md`-t olvasd el; a `pornpilot-studio-dev-map.md` a térkép.
- **Vágás-skill:** `~/.claude/skills/long-film-cutting/SKILL.md`. Ebben vannak a take-ek, a vágások és a képsor-ellenőrzés a mai tanulságokkal. Minden filmmunkánál ezt kell követni.
- **Vágáskutatás (jelentés):** `reports/Vágás és tempó hosszú filmekhez.md`, ebben a mappában.
- **Terv dokumentum:** https://claude.ai/artifact/6VzsU5GsDxmQPqiA6XDsWq
- **Tesztfutások:** `~/Documents/pornpilot-studio-test/runs/`. Mindegyikben van egy `REPORT.md` és egy képsor.
  - `film4min-2026-12-22/`: a legutóbbi futás (`PLAN.md`, `kepek_4perc_1/2.jpg`, `checks_validation*.md`).
  - `lic1-cuts-…`, `film-self-…/r2`, `likeness-…`, `inspo-refs-2-…`.
- **Repók:**
  - PornPilot: Go, Svelte. Ágak itt: `~/Documents/pornpilot-wt/<név>`.
  - auteur-self: Modal GPU. Ágak itt: `~/Documents/auteur-self/_worktrees/<név>`.
  - Modal: workspace `balint-takacs-cv`, env `self-dev`, profil `pornpilot`.

## Ágak (mind helyi, egyik sincs pusholva)

### PornPilot

| Ág | Mit tud |
|---|---|
| `luca/inspo-refs` | Inspirációs tábla legfeljebb 10 képpel, kapcsoló: `STUDIO_INSPO_REFS`. Petite nincs, csak saját karakterrel működik. Az ADR-0020 A módosítás vázlat, a tulajdonos OK-jára vár. |
| `luca/film-self` | „Me” chip és 1080p HD 15 mp fölött. A film HD-t klipenként árazza. Kapcsoló: `STUDIO_LONG_ROOM_FIRST`. |
| `luca/film-camera-hold` | Vágásszabályok az íróban. A `filmsplit/camera.go` ellenőrzi a take-eket, A-B-A-t, a 30°-ot és a méretet. A `pose.go` ellenőrzi, hogy take-en belül nincs pózváltás. Blokkon belül azonos helyzet (b9d7d59e). |

### auteur-self

| Ág | Mit tud |
|---|---|
| `self/luca-film-self-age` | Életkor-ellenőrzés identitással, `room_first`, üres hely nélküli létra |
| `self/luca-film-camera-hold` | Vázvédelem a hibás csontvázak ellen, létra |
| `self/luca-inspo-garment` | `garment` és `light` szerep a Krea compose-ban |
| `self/luca-likeness` | Arcjavítás (`face_pass`) és 3 képből a legjobb |
| `self/luca-film-checks` | `filmcheck.py`: montázs, szoba, irány, kamera, szereplők, lebegés, kamera-csúszás, látható vágás, anatómia, póz. Valamint `control.windows` és `still_model` |
| `self/luca-room-turn` | Egy mesterszoba, take-enként a kamerához forgatva. fal Multiple-Angles LoRA, Apache-2.0 |

- **Teszt checkout:** `_worktrees/film-checks-test` (d6dfc5c) összefésüli az összes filmes ágat. Ezt nem pusholjuk.
- Két ütközés volt a fésülésnél:
  - a `KF_ROUNDS` és a létra közül a létra maradt;
  - a `WIDER` nevet `SIZES_WIDER`-re neveztük át.

## Hol tartunk
- **4 perces film képkockái:** 65/65 hely kitöltve, $5,82. Csak a t7 és a t9 jó.
- **Luca jelzései:** a t1, t4 és t5 lebeg (nem az ágyon vannak), a t3 és a t10 k1 torz.
- **A hibák oka:**
  - a szobakép kamerája nem egyezett a take-ével;
  - ahol a forgatás nem sikerült, a szoba szövegből készült újra, ezért lett más az ablak.
- **Kész a javítás** (`room_turn` + új ellenőrzések). A lebegést 15/15 esetben elkapja, a 49 jó képre nincs téves riasztás. Az anatómia-ellenőrzés még nincs kipróbálva, ehhez képelemző modell kell (kb. $0,05).
- **Luca OK-jára vár:** dev telepítés (minden opt-in) és a 9 hibás take újrafuttatása kb. $7-ért.

## Nyitott döntések és teendők
1. Dev deploy és a 9 take újrafuttatása (Luca OK). Utána minden képet szemmel is át kell nézni, a számok nem elegek.
2. Luca dönt: újratanítás 1400 lépéssel a mostani 800 helyett. Ez a karakter arcán javítana, de kb. 75%-kal drágítja a tanítást.
3. Dezső kapja meg a `film.py` változáslistát Slacken (Luca OK). Pózváz-sablon csak kutyapózhoz van, a többi pózhoz Dezső kell.
4. **Nincs még megépítve:**
   - 2 perces HD: darabokban felskálázni és összefűzni;
   - Analyzer-hiba: arc nélküli kép + `model_id` esetén elszáll;
   - felület az inspirációs ruha- és fény-szerepekhez.
5. AdultLabs-klipek listája póz szerint, vásárlás előtt (Luca vásárol, Claude soha nem fizet).
