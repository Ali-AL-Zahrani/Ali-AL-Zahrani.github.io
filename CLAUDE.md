# Portfolio Brief — Ali AlZahrani

> **How to use this file**
> - **Claude Code:** put this file at the root of the repo `Ali-AL-Zahrani/Ali-AL-Zahrani.github.io` and name it `CLAUDE.md`. Then ask: "Build the site described in CLAUDE.md, phase 1 first."
> - **Lovable:** paste the whole file as your first prompt. Then deploy by connecting the GitHub repo.
>
> Everything in **Content** is the source of truth. Do not invent facts, numbers, dates or links. If something is marked `[ASK ALI]`, leave a visible placeholder and list it at the end of your reply.

---

## 1. The concept

A personal portfolio where the visitor **sails through space**.

- Ali's **projects are planets** in one star system. The visitor flies between them and lands on one to read about it.
- His **club work and volunteering is a galaxy** in the distance. Clicking it flies the camera into the galaxy, where each club and each volunteer activity is its own small planet.
- His **experience** (co-op internship and Yaqth startup), training programmes and degree is a **space station / mothership** the voyage starts from.

The goal is a site that is **memorable for a human and fast for a recruiter**. A recruiter spends 6–10 seconds on a first look. They must see who Ali is, what he does and how to reach him **without flying anywhere**.

### Two modes (required)

1. **Flight mode** (default on desktop): the 3D space voyage.
2. **Log mode**: the same content as a clean, plain, readable one-page list (like a ship's log). A toggle `Flight / Log` is always visible in the top bar.
   - Log mode is the default on mobile, on devices without WebGL, and when `prefers-reduced-motion` is set.
   - All content must exist as real HTML text in both modes (for SEO, screen readers and copy/paste). The 3D canvas is decoration plus navigation, never the only place where content lives.

---

## 2. Design direction — must NOT look AI-generated or templated

The owner explicitly wants a site that does not look like it was made by an AI tool. Follow these rules strictly.

**Do not use:**
- Purple/blue/pink gradients, neon glow on everything, "glassmorphism" cards, gradient text.
- Emoji anywhere in the UI.
- Generic SaaS layouts: a hero with a centered gradient headline + three feature cards + a testimonials row.
- Lucide-style icon next to every heading.
- Buzzword copy ("passionate", "innovative", "cutting-edge", "leveraging", "unlock", "seamless").
- Rounded-2xl cards with drop shadows as the main layout unit.
- Default Tailwind/shadcn look left as-is.

**Do instead — think "mission control on a real spacecraft", not "sci-fi game":**
- Mostly darkness and empty space. Content sits on the void, not in boxes. Use thin 1px hairlines, tick marks, small coordinate labels and crosshairs like a real instrument panel (HUD).
- Real-looking space: stars with varied size and brightness (some warm, some cold), very slow parallax, no cartoon shapes. Planets get believable surfaces (noise-based shaders) and soft terminator shading, not flat circles.
- One accent colour only, used for active states and HUD marks.
- Editorial typography: a serif for big titles mixed with a mono for data. This combination is what makes it feel hand-designed.
- Small human details: real Riyadh coordinates in the HUD, mission-style labels (`MISSION 01`, `SECTOR 04`), a short line written in Ali's voice.
- **No dates anywhere on the site** (no years, months or date ranges). The owner asked for this. Use mission numbers or sector labels where a timeline would normally show a date.

### Palette

| Token | Value | Use |
|---|---|---|
| `--void` | `#07080B` | Background |
| `--deep` | `#0E1118` | Panels (when unavoidable) |
| `--star` | `#ECE7DC` | Main text (warm off-white, never pure white) |
| `--dim` | `#8A8F98` | Secondary text, labels |
| `--hair` | `rgba(236,231,220,0.12)` | Lines, borders |
| `--signal` | `#FF9F45` | The only accent: active state, HUD marks, links on hover |

Planets have their own natural colours (see each project), slightly desaturated. Never neon.

### Typography (Google Fonts)

- **Instrument Serif** — the name, section titles, planet names (use italic for emphasis).
- **IBM Plex Sans** — body text.
- **IBM Plex Mono** — HUD, labels, dates, metrics, tags (uppercase, letter-spacing 0.08em, small).
- **IBM Plex Sans Arabic** — the Arabic names (مرصاد، يقظ) shown next to the English ones.

### Motion

- Camera moves are slow and eased (`easeInOutCubic`, 1.2–1.8 s). No bouncing, no spinning logos.
- Planets rotate very slowly. Stars twinkle subtly.
- Respect `prefers-reduced-motion`: no camera flights, instant cuts, Log mode by default.
- Sound: optional ambient hum, **off by default**, small toggle in the HUD.

---

## 3. Tech stack and deployment

- **React + Vite + TypeScript + Tailwind CSS** (Tailwind only for layout; the custom tokens above override its defaults).
- **three.js via @react-three/fiber + @react-three/drei** for the scene. Planet surfaces with simple GLSL noise shaders (no heavy textures; keep the total page weight small).
- **framer-motion** for HTML panel transitions.
- Content lives in one file: `src/content.ts` (typed). Components read from it. No content hard-coded in components.
- Deep links: each project and each volunteer item has a hash URL (e.g. `#/planet/mirsad`, `#/galaxy/bug-bounty`) so a link can open directly on it.
- **Hosting: GitHub Pages** from the repo `Ali-AL-Zahrani/Ali-AL-Zahrani.github.io` (user site, so Vite `base: '/'`). Add a GitHub Actions workflow that builds and deploys to Pages on every push to `main`.
- Lazy-load the 3D scene after the first HTML paint. Target Lighthouse ≥ 90 on Performance and Accessibility, LCP under 2.5 s.
- Add `<title>`, meta description, Open Graph image (a still render of the star system with the name), favicon (a small planet with a ring, drawn as SVG).

---

## 4. Site structure (the voyage)

### 4.1 Launch screen (hero) — visible immediately, no scrolling or flying needed

Top bar (HUD): `ALI ALZAHRANI` · `24.71°N 46.68°E — RIYADH` · `Flight / Log` toggle · `LinkedIn ↗` · `GitHub ↗` · `Résumé`.
The LinkedIn and GitHub links must be visible on every screen (top bar in both modes, plus the hero and the contact section).

Main block:
- Name in Instrument Serif, very large: **Ali AlZahrani**
- Role line (mono): `AI ENGINEER — LLMs · RAG · EARTH-OBSERVATION AI`
- One short paragraph:
  > Computer Science graduate from IMSIU in Riyadh. I build AI systems that have to be right: retrieval assistants that cite their sources, satellite-change detection that an analyst can check, and health monitors that refuse bad sensor data.
- Buttons (text with hairline underline, not filled pills): `LinkedIn ↗` · `GitHub ↗` · `Résumé` · `Email`
  - LinkedIn → https://www.linkedin.com/in/ali-ahmed-alzahrani
  - GitHub → https://github.com/Ali-AL-Zahrani
- A prompt to start: `Begin voyage ↓` (flies to the station, then the star system).

### 4.2 The Station — experience and education

A slowly rotating space station (simple geometry: rings and modules, thin lines). Docking at it opens a log panel with **three separate groups**, in this order: Education first, then Experience, then Training programmes (Ali asked to keep them apart; do not mix them):

**Education**

**B.Sc. Computer Science — Imam Mohammad Ibn Saud Islamic University (IMSIU)** · Graduated

**Experience**

**Agentic AI Engineer Intern — APTWatch, Riyadh** · co-op training
- Built a secure, multi-tenant, bilingual (Arabic/English) RAG assistant for two enterprise platforms: IMTITHAL (governance, risk and compliance) and EMDAD (ERP and procurement), with answers that cite their sources.
- Designed an 11-stage FastAPI pipeline with two security gates (JWT, RBAC) that enforce tenant and role isolation inside Chroma vector queries: `0` isolation breaches, `14 / 14` evaluation cases passed, `179` automated tests.
- Raised the retrieval relevance margin `7×` with hybrid search and re-ranking; added multi-LLM fallback for resilience.
- Co-authored two published technical white papers: *Semantic Retrieval for Enterprise RAG Systems* (15 pages) and *Hardware Acceleration in Modern AI Infrastructure* (11 pages; wrote the TPU and DPU sections).

**Co-founder — Yaqth** · startup (past tense; it "detected", never "predicts")
- Co-founded a startup that built an Apple Watch safety app for people with epilepsy: it detected seizure-like movement and automatically alerted caregivers with the user's live location.
- Took the idea through a startup accelerator program, from concept to a working prototype.

**Training programmes**

**AI Foundation Program — Apple Developer Academy**
- Selected for the first AI-focused cohort. Intensive program on AI and data-driven product development, plus Swift and iOS.

**Full Stack AI Engineering Bootcamp — SAAI, Riyadh**

### 4.3 The Star System — projects (6 planets)

The camera pulls back to show a star with six planets on orbits (thin hairline ellipses). Hovering a planet shows its name and one line. Clicking flies to it and opens a side panel ("landing report").

Each landing report has the same structure:
1. Name (+ Arabic name if any) · context line (event / role / date)
2. One-sentence description
3. **What I built** (3–4 short bullets)
4. **Results** (2–3 numbers in big mono figures, only the ones given below)
5. Stack (mono tags, plain text separated by ` · `, not pill badges)
6. Links (`Code ↗`, `Live demo ↗` where given)
7. `← Back to orbit` and `Next planet →`

Order of planets on the orbits, inner to outer: Mirsad, TERRA-SENTINEL X, PCPS, Wheelchair Monitor, Yaqth, Galaxy Hunters.

---

#### Planet 1 — Mirsad (مرصاد)

- **Look:** a dry desert planet (sand and ochre tones) with a tiny satellite orbiting it that occasionally sweeps a faint scan line across the surface.
- **Badge on the planet label:** `3RD PLACE — GEOSPACE HACKATHON`
- **Context:** Solo project · GeoSpace Hackathon, IMSIU (AI & Defense Data Analytics track)
- **Description:** An AI early-warning system that detects change at sites from free satellite imagery (Sentinel-2 and Sentinel-1) and writes the alert report in Arabic for an analyst.
- **What I built:**
  - Change-detection pipeline: spectral filter (NDBI with cloud mask), then an FC-Siam-diff model in PyTorch trained on the OSCD dataset, then severity ranking of the changed areas.
  - Sentinel-1 radar cross-check that confirms optical alerts and still finds change under clouds.
  - Arabic reports written by ALLaM-7B (SDAIA) running locally through Ollama. The model writes only the narrative; every number is written by code and automatically checked against the detection output.
  - Human in the loop: the system takes no action on its own; an analyst confirms or rejects every alert in a right-to-left Arabic Streamlit app.
- **Results:**
  - `3rd place` at the GeoSpace Hackathon, IMSIU (solo entry)
  - `88.3%` object-level recall on the OSCD test set (574 of 650 real changes)
  - `75%` precision on the top 10 alerts after severity ranking
  - `0` wrong numbers in the generated Arabic reports (every figure computed in code and checked automatically)
- **Small note under results (dim text):** Demo sites are public civilian construction sites, used only as a simulation.
- **Stack:** Python · PyTorch · Sentinel-1/2 (Copernicus) · ALLaM-7B · Ollama · Streamlit
- **Links:** Code → https://github.com/Ali-AL-Zahrani/mirsad

#### Planet 2 — TERRA-SENTINEL X

- **Look:** an ocean planet (deep teal and blue) with a radar ring around it: a thin ring that pulses outward like a radar sweep every few seconds.
- **Badge on the planet label:** `1ST PLACE — RIYADH`
- **Context:** NASA Space Apps Challenge 2026 (Riyadh, Saudi Space Community) · Team ORBION (6 members) · Team lead & NISAR data engineer · Challenge: *Dancing with the SARs*
- **Description:** A web platform that maps floods through clouds by comparing NISAR L-band radar images from before and after a flood, and shows the evidence behind every detection.
- **What I built / led:**
  - Led a cross-disciplinary team of six (Computer Science, Electrical and Telecommunications Engineering).
  - Owned the NISAR data pipeline: scene search, download and co-registration of before/after radar scenes from ASF and NASA Earthdata.
  - The app: before/after slider, "Reveal Changes", an Evidence Card for every flagged area, and "Smart Doubt", which tests how stable each detection is across thresholds and marks areas that need review.
- **Results:**
  - `1st place` at the NASA Space Apps Challenge 2026, Riyadh local event
  - Advanced to NASA's global judging
- **Important for the builder:** this project uses explainable threshold-based change detection, **not machine learning**. Never describe it as an AI or ML model.
- **Stack:** Python · rasterio · GDAL · NISAR L-band SAR · GeoTIFF / GeoJSON · GitHub Actions
- **Links:** Live demo → https://4mohammedalqahtani-svg.github.io/terra-sentinel-x/ · Code → https://github.com/4mohammedalqahtani-svg/terra-sentinel-x

#### Planet 3 — PCPS (Pancreatic Cancer Prediction System)

- **Look:** a soft coral planet with six tiny moons on one thin orbit, one moon for each health indicator the model reads.
- **Badge on the planet label:** `1ST PLACE — CS DEPARTMENT EXHIBITION`
- **Context:** Graduation project · Team lead (team of 4) · IMSIU College of Computer and Information Sciences
- **Description:** An iOS and watchOS app that reads health indicators from the Apple Watch and estimates pancreatic cancer risk on the device, without sending health data anywhere.
- **What I built / led:**
  - Led a team of four from requirements to a working app.
  - On-device Core ML model (boosted tree classifier) that reads 6 HealthKit indicators from the Apple Watch.
  - Trained on 20K records; all inference runs on the device, so health data stays on the phone and watch.
- **Results:**
  - `1st place` at the IMSIU Computer Science department exhibition (by student vote)
  - `97%` validation accuracy
  - `6` HealthKit indicators read on-device
- **Stack:** Swift · iOS · watchOS · HealthKit · Core ML · pandas · NumPy
- **Links:** none (no public repo). Do not add a code link.

#### Planet 4 — Wheelchair Armrest Vital-Signs Monitor

- **Look:** a small warm-white planet with a soft glow that pulses slowly like a heartbeat (about 60 bpm).
- **Context:** AI in Disability Hackathon · Team with King Abdulaziz City for Science and Technology (KACST) · My part: the AI rehabilitation model and the link from the vital-sign readings into it
- **Description:** A wheelchair armrest that reads the user's vital signs, with an AI model that turns those readings into a rehabilitation programme made for that user instead of one generic plan.
- **What I built:**
  - The rehabilitation model: a random-forest classifier (scikit-learn) that recommends a personalised programme and shows which indicators drove each recommendation, so a clinician can check its reasoning.
  - The link from the armrest sensors to the model: heart rate, SpO₂, skin temperature and movement are read, and only validated readings are fed in, so the model never learns from sensor noise.
  - Model inputs built from each user's own data: resting baselines, longest immobile stretch and how quickly they respond to movement prompts.
- **Results:**
  - `4` vital signs read live and fed into the model
  - Every recommendation comes with the indicators behind it (explainable, not a bare label)
- **Builder note:** do not show an accuracy figure for this project (the model was trained on simulated data). Credit only the parts listed above to Ali.
- **Stack:** Python · scikit-learn · random forest · I²C sensors
- **Links:** Code → https://github.com/Ali-AL-Zahrani/wheelchair-vitals-monitor

#### Planet 5 — Yaqth (يقظ)

- **Look:** a night-side planet (dark indigo) with a soft green aurora that flickers near its pole. (Yaqth means "awake / vigilant".)
- **Context:** Startup · Co-founder · Completed a startup accelerator program · Reached prototype stage
- **Description:** An Apple Watch safety app for people with epilepsy that detects seizure-like movement and automatically alerts caregivers with the user's live location.
- **What I built:**
  - watchOS and iOS app that monitors motion continuously in the background with CoreMotion.
  - Automatic emergency alert with real-time GPS location, so help arrives even when the user cannot touch the device.
  - Took the idea through a startup accelerator as co-founder, from concept to a working prototype.
- **Results:** no numbers; show the line `Accelerator program — completed` instead.
- **Builder note:** say "detects", not "predicts". It must read as a finished startup chapter (past tense), not a current job.
- **Stack:** Swift · watchOS · iOS · CoreMotion · CoreLocation
- **Links:** Code → https://github.com/Ali-AL-Zahrani/YaqthApp

#### Planet 6 — Galaxy Hunters

- **Look:** a large banded gas giant (muted amber and cream). Every ~10 seconds a tiny planet crosses in front of the central star and a small light curve in the HUD shows a dip: this is the transit method used to find exoplanets, which is exactly what the project is about.
- **Context:** NASA Space Apps Challenge · Team STARS beyond Galaxies · Led the AI component
- **Description:** An educational machine-learning project that classifies exoplanet candidates from real NASA Kepler, K2 and TESS data.
- **What I built:**
  - End-to-end pipeline: raw NASA catalogues to cleaned features, training, batch prediction and analysis reports.
  - The classification model and its evaluation.
- **Results:**
  - `86.2%` accuracy
  - `0.93` ROC-AUC
- **Stack:** Python · scikit-learn · pandas · NASA Exoplanet Archive data
- **Links:** Code → https://github.com/Ali-AL-Zahrani/GalaxyHunters

---

### 4.4 The Galaxy — clubs and volunteering

A spiral galaxy floats far from the star system (always visible in the background). Label: `COMMUNITY — 63 VOLUNTEER HOURS`.

Clicking it flies the camera into the galaxy. Inside, the style is softer and more colourful than the project system (this is where the site gets playful): pastel planets with rings, small moons and different surfaces. Still no neon.

- **Galaxy core** (bright centre) shows: `63 certified volunteer hours · 6 activities · 2 student clubs` and the line `Certified by the National Volunteering Platform (Saudi Arabia)`.
- **Two large ringed planets = the clubs.**
- **Six smaller planets = the certified activities**, each with its own colour and shape.

Clicking any planet opens a small card: title, organisation, hours, one sentence. No dates.

**Clubs**

1. **CyberSecClub (Information Security Club), IMSIU** · Organizer, events & operations committee
   Planned and ran hackathons and technical workshops, delivered student training sessions, joined school outreach visits that teach students about cybersecurity, and helped secure sponsorships.
2. **Tuwaiq Club, IMSIU** · Public Relations, Operations & Quality department
   Handled communication with the club's sponsors.

**Certified activities** (College of Computer and Information Sciences, IMSIU)

| # | Activity (EN) | Arabic title | Hours |
|---|---|---|---|
| 1 | Organised the *Introduction to Bug Bounty* bootcamp | تنظيم معسكر Introduction to Bug Bounty | 20 |
| 2 | Private-school visits for International Volunteer Day, through technology | زيارة مدارس الأهلية وتفعيل يوم التطوع العالمي عن طريق التقنية | 5 |
| 3 | Student Clubs Introduction Day | يوم التعريف بالأندية الطلابية | 8 |
| 4 | Organised the Saudi National Day 95 corner, "Our Pride is in Our Nature" (Student Affairs) | تنظيم ركن احتفاء اليوم الوطني 95 "عزنا بطبعنا" | 10 |
| 5 | Organised the Cybersecurity Awareness Month booth | تنظيم بوث التوعية بشهر الأمن السيبراني | 10 |
| 6 | Organised the Student Clubs & Advisory Councils Introduction Day | تنظيم يوم التعريف بالأندية الطلابية والمجالس الاستشارية | 10 |

**Privacy rule:** do **not** embed, link or upload the certificate PDFs or images. They contain a national ID number. Use the text above only.

`← Back to the star system` button always visible inside the galaxy.

### 4.5 Instrument Panel — skills

Not a grid of logos. A thin instrument panel at the bottom of the star system (and a section in Log mode), grouped in mono text:

- **AI / ML & computer vision:** Python · PyTorch · TensorFlow / Keras · scikit-learn · YOLOv8 · transfer learning · change detection · pandas · NumPy
- **LLMs & agents:** RAG (hybrid retrieval, re-ranking, citations) · LangChain (tool calling) · CrewAI (multi-agent) · Ollama · ChromaDB
- **Engineering:** FastAPI · REST APIs · JWT / RBAC · SQL · Docker · Git · Streamlit · Java · AWS (foundational)
- **Earth observation:** Sentinel-1/2 · SAR / NISAR · rasterio · GDAL
- **Apple platforms:** Swift · iOS · watchOS · HealthKit · Core ML · CoreMotion
- **Languages:** Arabic (native) · English (fluent)

### 4.6 Transmission — contact (end of the voyage)

A short line in serif: *"Building something that has to be right? Send a transmission."*
- Email: ali.a.alzahrani2000@gmail.com
- LinkedIn: https://www.linkedin.com/in/ali-ahmed-alzahrani
- GitHub: https://github.com/Ali-AL-Zahrani
- Résumé: `/resume.pdf` — copy the file `CV_Ali_AlZahrani.pdf` (supplied by Ali) into `public/resume.pdf`. Every Résumé link points there and opens in a new tab.

Footer (mono, dim): `© Ali AlZahrani · Riyadh` and a small `Log mode` link.

---

## 5. Rules for content (do not break)

- Never invent numbers, dates, roles, awards or links. Use only what is in this file.
- Two projects won first place, each in a different event: TERRA-SENTINEL X (NASA Space Apps Challenge, Riyadh) and PCPS (IMSIU CS department exhibition, by student vote). Mirsad placed 3rd at the GeoSpace Hackathon (IMSIU). Show each award only on its own planet. Never add them up or write "two-time winner", "2× first place" or similar anywhere, including the hero and the meta description.
- TERRA-SENTINEL X is not machine learning. The APTWatch RAG assistant is not multi-agent.
- Yaqth is a past startup (co-founder), described in the past tense, and it "detects", not "predicts".
- **No dates anywhere**: no years, months, date ranges or durations, including in event names. **One exception, asked for by Ali:** TERRA-SENTINEL X shows "NASA Space Apps Challenge 2026" in its context line and its 1st-place result. No other year anywhere.
- No GPA. No phone number on the page. No national ID. No certificate files.
- English is the site language. Arabic appears only for the project names مرصاد and يقظ and in the volunteer table's Arabic titles (Log mode only).

## 6. Build phases

1. **Phase 1 — Log mode first.** Build `content.ts`, the full Log mode page with the design system (fonts, palette, HUD top bar), and the GitHub Pages workflow. This version must already be good enough to send to a recruiter.
2. **Phase 2 — The star system.** 3D scene, starfield, the six planets with their custom looks, hover labels, fly-to-planet, landing-report panel, deep links.
3. **Phase 3 — The station and the galaxy.** Station with the experience log; the galaxy with the fly-in and the eight planets inside.
4. **Phase 4 — Polish.** Reduced-motion and mobile fallbacks, Open Graph image, favicon, performance pass, accessibility pass (keyboard navigation between planets with arrow keys, focus states, alt text).

At the end of each phase, list anything still marked `[ASK ALI]`.
