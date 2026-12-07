## 🎬 Eight animated 3D Kids Daily Life stories

- **[Open Daily Life 3D Story Theater](https://dadalupendra.github.io/Nepali-bal-sansar-/life.html#life-cinema)** — prominent video-style, interactive stories with an original, procedurally modeled **3D child character** and 3D objects/animations. The child handles sweets and a phone, a tooth slowly develops a visible dark spot as an illustration of long-term cavity risk, hands wash with bubbles, a bedtime scene and a crossing scene animate; these are educational simulations, **not prerecorded video files or clinical demonstrations**.
- Eight complete five-scene films: **frequent sweets and tooth decay**, **long phone sessions and breaks**, **washing hands**, **varied foods**, **good sleep routines**, **safe road crossing**, **reading**, and **kindness**.
- Every scene has **Nepali and English subtitles**, Play/Pause, next/previous scene, narrated replay and adjustable slow Nepali speech rate (very slow 0.62×, slow 0.75×, normal 0.92×). Browser speech synthesis attempts Nepali `ne-NP`. **A supported Nepali voice is not guaranteed on every phone/PC/browser**; subtitles remain visible, and visual story progression works without speech or WebGL.
- After the first user tap to Play, five scenes advance automatically. The child can select another film at any time; reducing motion preference disables idle decorative movement.
- The dental story carefully illustrates **risk developing over repeated exposures over time**; it never claims one sweet immediately causes a cavity. Screen stories describe temporary eye strain and sleep challenges rather than incorrectly claiming that a phone immediately damages eyes.
- All story scripts, CSS and procedural 3D geometry are original; the 3D viewer uses Three.js through the existing import map when online, with 3D-style illustration fallback without WebGL. Animated scenes are not downloadable MP4 files.
- Validation: `node tests/life-demo.cjs` and ES-module syntax checks in CI.

## 🎮 3D सिकाइ खेल · 3D Learning Games (ages 4–12)

Single game entry point: [math-adventure-3d.html](https://dadalupendra.github.io/Nepali-bal-sansar-/math-adventure-3d.html). It is one static, dependency-free page (HTML, CSS, JavaScript, canvas 3D).

- **60 games:** 6 subjects (English, Nepali, Math, Science, Daily Life, Logic & Coding) × 10 levels. Eight game types: Gem Catch, Bubble Sum, Memory Tiles, Sky Typing, Sort Crates, Robot Path, Count & Pick, Odd One Out.
- **Age groups:** levels 1–3 for ages 4–6, levels 4–6 for ages 7–9, levels 7–10 for ages 10–12. Filter by subject and age group.
- **Clear rules:** each game shows its goal, what wins, what loses, and lives/time on screen. Retry or go to the next level from the result screen.
- **Progress:** winning a level unlocks the next level of the same subject. Stars are saved only in this browser (localStorage key `bal-sansar-3d-suite-v1`); no account or data upload.
- **Language:** Nepali (default) and English; the choice is saved in `bal-sansar-language`.
- **Controls:** tap or drag on the board; keyboard arrows for Gem Catch; on-screen keys for typing and arrow buttons for Robot Path. Buttons are at least 44 px tall.
- Tests: `npm test` runs smoke, quality, link/offline-cache checks and `tests/math-adventure.cjs` (60 games, age bands, bilingual rules, every stage running in a stubbed DOM, unlock and save rules, win/lose paths).

## 👨‍👩‍👧 Parent Center · Child Profiles · Daily Homework

- [Parent Center](https://dadalupendra.github.io/Nepali-bal-sansar-/parent.html) — no login or PIN needed to open the site or play games; optional local child profiles (name, age 4–12, class, optional school, subjects).
- Separate weekly permitted hours (Sun–Sat), daily active minutes and learning-page lock after the configured limit. **Only the Nepali Bal Sansar website is gated**; the device, other apps, browser tabs and operating system are not shut down.
- Rotating **original example** homework based on selected age, grade and subjects; per-child daily checkboxes and optional book title/chapter supplied by parents. This is **not a verified curriculum or published textbook content**. To use exact books, supply authorized book material and curriculum/grade.
- All child profiles and progress are saved **only in this browser's localStorage**, not an online identity service; no cross-device sync, no account recovery and no remote parent monitoring. Browser data can be deleted, and a technically capable user may bypass local restrictions. The PIN verifier uses PBKDF2 but is not equivalent to a backend authenticated account or OS parental controls.
- **Android:** open website in Chrome and choose Install App/Add to Home Screen when offered.
- **iOS:** open website in Safari → Share → Add to Home Screen. iOS PWA behavior depends on system version and browser settings.
- **Windows / PC:** open website in Edge/Chrome → menu → Apps → Install this site as an app (if offered).
- The current app is an installable **PWA**, not a signed native Android APK/AAB or iOS IPA. Native packages require an additional build/signing and, for App Store publication, Apple developer tooling.

# 🇳🇵 नेपाली बाल संसार — Study + 3D Games

**नेपाली बालबालिकाका लागि निःशुल्क सिकाइ र खेल**। HTML, CSS, JavaScript र Three.js प्रयोग भएको मोबाइल-अनुकूल Web App।

## वर्तमान एपमा उपलब्ध

- 🌐 नेपाली र English भाषा परिवर्तन; चयन यही Browser मा सुरक्षित रहन्छ
- 👨‍👩‍👧 अभिभावक क्षेत्रबाट स्थानीय प्रगतिको JSON ब्याकअप/Restore
- 💬 सुझाव TXT फाइलमा डाउनलोड गर्न सकिने (स्वचालित रूपमा कतै पठाइँदैन)
- 🛠️ व्यक्तिगत जानकारी नपठाई स्थानीय त्रुटिको संख्या/समय हेर्न सकिने
- 📱 Offline status, PWA install, accessibility skip link, SEO sitemap
- 📋 विकास योजना: [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md); Coding rules: [AGENTS.md](AGENTS.md)

**महत्त्वपूर्ण:** यो GitHub Pages मा चल्ने static app हो। Backend, वास्तविक Login, Supabase Database, cloud sync र बाहिरी Analytics अहिले सक्रिय छैनन्। बालबालिकाको गोपनीयताका लागि तिनीहरू स्वतः थपिएका छैनन्। भविष्यको Parent-only database schema छैन (यो संस्करणमा Login र Supabase schema हटाइएको छ)।

## 🌈 4–12 वर्ष: दैनिक जीवन सीप, 3D चित्र र खेल

- [Kids Daily Life World](https://dadalupendra.github.io/Nepali-bal-sansar-/life.html) — 16 विषय, 80+ बालमैत्री चित्रसहितका bilingual सामग्री (Nepali / English)।
- खाना **के खाने, कसरी खाने र कहिले खाने**; बिहान/दिउँसो/बेलुकाको लचिलो उदाहरण, पानी, हातधुने, पोषिलो खाना र एलर्जीबारे अभिभावकीय सहयोग।
- **मोबाइल/स्क्रिन**: सामग्रीको गुणस्तर, परिवारसँग सीमा, आँखालाई आराम, निद्रा र खेलसँग सन्तुलन।
- **पुस्तक/भविष्य**: पढ्ने अभ्यासले सिकाइमा सहयोग गर्न सक्छ, तर कुनै निश्चित भविष्य वा जागिरको ग्यारेन्टी गर्दैन।
- सुत्ने बानी, खेल, सरसफाइ, सडक/घर सुरक्षा, भावना, मित्रता, विद्यालय, अनलाइन गोपनीयता, दैनिक सीप र वातावरण।
- उमेर समूह **4–6 / 7–9 / 10–12**, Search, विषय छनोट, Quiz, दैनिक बानीको Checklist र परिवारअनुकूल Schedule।
- **Blender Python ले 35 वटा मूल low-poly विषयगत 3D Models** `models/life/` मा GitHub Actions Deploy को समयमा बनाउँछ। सबै कार्डमा सम्बन्धित चित्र (emoji) छ र सम्बन्धित वर्गको 3D वस्तु घुमाएर हेर्न सकिन्छ।
- 3D fallback: Browser/WebGL/Internet unavailable हुँदा चित्र/विवरण र अन्य शैक्षिक सामग्री उपलब्ध रहन्छ। 3D चित्र वैज्ञानिक/चिकित्सकीय simulation होइन।
- Health/Screen/Sleep: CDC, American Academy of Pediatrics, American Academy of Ophthalmology का Public Guidance लिंक `life.html` मा समावेश।
- व्यक्तिगत जानकारी वा login सङ्कलन गर्दैन; Quiz र Checklist progress स्थानीय ब्राउजरमा रहन्छ।

## 🧸 Blender 3D objects + games (4–12 years)

- [3D Learning World](https://dadalupendra.github.io/Nepali-bal-sansar-/3d-world.html) — 26 A–Z object models with English words, Nepali meanings, English pronunciation and drag-to-rotate.
- Interactive 3D games: **Find Word**, **Find Letter**, and **Count 3D**. Choices scale from 2 for ages 4–6 to 3/4 for older age groups; stars are saved on this device.
- Each ABCD word card links to its 3D model; all main app sections can access the 3D World from the top navigation.
- **Python + Blender are used during the GitHub Actions build**, not in the browser. The Blender generator `scripts/blender_generate.py` creates 26 original low-poly GLB files at `models/A.glb` … `models/Z.glb` inside the deployed website.
- GitHub Pages cannot run Python/backend services. Games run in browser JavaScript with Three.js; the Blender-produced 3D models load with GLTFLoader.
- If you have Blender installed locally: `blender --background --python scripts/blender_generate.py -- --output models`, then `python scripts/check_models.py models` and `npm run dev`.
- Requires Internet on the first visit for Three.js CDN (and 3D models); unsupported/offline environments show an illustrated fallback. Do not imply full offline 3D support or photorealism.

## नयाँ 3D Learning Experience

- 🧸 उचालिएका 3D-style Buttons, रंगीन Learning Cards र ठूलो Letter View
- 🔊 अक्षर, शब्द वा कथा थिच्दा उपकरणको नेपाली Text-to-Speech बाट उच्चारण गर्ने प्रयास
- ✍️ बिन्दु जोडेर (Dotted Tracing) औँला, Stylus वा Mouse बाट लेख्ने
- 📝 खाली अभ्यास Canvas मा अक्षर आफैँ लेख्ने
- ✅ चित्रित नमुनासँग रेखाको नजिकपन र फैलावट तुलना गरेर **अनुमानित** लेखाइ प्रतिक्रिया
- ⭐ अभ्यास राम्रोसँग पूरा भएपछि तारा र प्रशंसा
- 🌸 🐄 🐟 🌳 🏠 3D procedural चित्र र घुम्ने वस्तुको पुरस्कार (फूल, गाई, माछा, रुख, घर, चरा, जनावर, घडी, छाता, गाडी लगायत)
- 🚀 सँगै सिकेको अक्षर/शब्द पहिचान गर्ने ३ चरणको Mission
- 🏆 प्रत्येक बच्चाको प्रगति त्यसै Browser को localStorage मा रहने

## अन्य विशेषता

- स्वर वर्ण, व्यञ्जन वर्ण, शब्द र १–३० अङ्क
- पहिलेकै ६ Games: अक्षर, गणित, Memory, Quiz, Coin Catcher, 3D Himalaya
- ४ नेपाली बालकथा
- अभिभावक क्षेत्र (सरल गणितीय Gate; **सुरक्षित Authentication होइन**)
- कुनै विज्ञापन, भुक्तानी, विज्ञापन ट्र्याकिङ वा बच्चाको व्यक्तिगत Account छैन

## GitHub Repository
https://github.com/dadalupendra/Nepali-bal-sansar-

## GitHub Pages कसरी Public गर्ने (छुट्टै Repository)

तपाईंको आफ्नै Repository बाट चल्ने अपेक्षित URL:
https://dadalupendra.github.io/Nepali-bal-sansar-/

Pages **Source: GitHub Actions** मा सेट गरिएको छ। `main` मा Commit गरेपछि `Publish Nepali Bal Sansar Website` workflow ले Deploy गर्छ। नयाँ बदलाव नदेखिए Refresh/Cache जाँच गर्नुहोस्।

यो App **Portfolio Repository मा राखिएको छैन**। यसकै आफ्नै Repo बाट Host हुने गरी Code र Files तयार छन्।

## 📱 मोबाइलमा App जस्तै प्रयोग गर्ने
- वेबसाइट खुलिसकेपछि iPhone Safari मा Share → Add to Home Screen थिच्न सकिन्छ। Android Chrome मा Install App / Add to Home Screen विकल्प आउन सक्छ।
- Install भएपछि मुख्य सिकाइ, कथाहरू र 2D खेलहरू पहिले Download भएको Cache बाट Offline पनि चल्न सक्छन्।
- 3D चित्र र 3D हिमाल खेललाई Three.js CDN चाहिन्छ; पहिलो पटक Internet आवश्यक हुन सक्छ।

## Local development (Node.js 20+)

```bash
npm run dev
# Open http://127.0.0.1:4173
npm test
npm run check
```

यसका लागि `npm install` वा बाहिरी Package चाहिँदैन।

## Testing
- `index.html`, `experience.css`, `experience.js`, `i18n.js`, `app-ops.js` प्रयोग गरिएका छन्।
- Local: `node tests/smoke.cjs` र `node tests/quality.cjs`।
- Syntax: `node --check experience.js && node --check i18n.js && node --check app-ops.js && node --check sw.js`।
- GitHub Actions: `Validate Nepali Bal Sansar` — JavaScript Syntax र Static Integration Checks
- WebGL आवश्यक हुने 3D चित्रका लागि Internet र Three.js CDN चाहिन्छ। Internet वा 3D Support नभए Animated 2D Emoji Fallback आउँछ।
- Text-to-Speech मा नेपाली आवाज उपकरणमा नभए उच्चारण स्पष्ट नहुन सक्छ।

## Important accuracy note
Writing Check **हस्तलिपि चिन्न सक्ने AI/OCR होइन**। Tracing र स्वतन्त्र लेखाइको नमुना तुलनाबाट अनुमानित परिणाम निकाल्छ। गलत लेखाइलाई निश्चित सही मानेर प्रमाणित गर्ने सुविधा छैन।

## Privacy
Data स्थानीय Browser मा मात्रै रहने बनाइएको छ। Browser Data हटाएपछि Progress हराउन सक्छ। बालबालिकाको प्रयोगमा अभिभावकको निरीक्षण आवश्यक छ।

## Future upgrade
- Recording-based verified Nepali voice packs
- थप Character-specific 3D object models; अहिले धेरैका लागि मूलभूत 3D रूप र केहीका लागि Generic Toy प्रयोग गरिएको छ
- Advanced handwriting recognition trained on Nepali glyphs
- More original stories, level progression and age-adaptive games
