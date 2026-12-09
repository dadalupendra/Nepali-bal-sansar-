## 📝 Class 2 exam practice (M1: engine and content, no page yet)

- Maths (10 types, 50 marks) and English (9 types, 50 marks) practice built from the **pattern** of a school exam, with original, freshly generated questions and computed answer keys. Not an official exam or curriculum.
- Files: `exam-class2-data.js` (content bank), `exam-pattern.js` (seeded generator, marking, progress), `tests/exam-pattern.cjs` (independent key checks). Pattern notes: [docs/EXAM_PATTERN.md](docs/EXAM_PATTERN.md).
- The practice and mock-paper pages are the next milestone (M2).

## 🎬 Eight animated 3D Kids Daily Life stories

- **[Open Daily Life 3D Story Theater](https://dadalupendra.github.io/Nepali-bal-sansar-/life.html#life-cinema)** — prominent video-style, interactive stories with an original, procedurally modeled **3D child character** and 3D objects/animations. The child handles sweets and a phone, a tooth slowly develops a visible dark spot as an illustration of long-term cavity risk, hands wash with bubbles, a bedtime scene and a crossing scene animate; these are educational simulations, **not prerecorded video files or clinical demonstrations**.
- Eight complete five-scene films: **frequent sweets and tooth decay**, **long phone sessions and breaks**, **washing hands**, **varied foods**, **good sleep routines**, **safe road crossing**, **reading**, and **kindness**.
- Every scene has **Nepali and English subtitles**, Play/Pause, next/previous scene, narrated replay and adjustable slow Nepali speech rate (very slow 0.62×, slow 0.75×, normal 0.92×). Browser speech synthesis attempts Nepali `ne-NP`. **A supported Nepali voice is not guaranteed on every phone/PC/browser**; subtitles remain visible, and visual story progression works without speech or WebGL.
- After the first user tap to Play, five scenes advance automatically. The child can select another film at any time; reducing motion preference disables idle decorative movement.
- The dental story carefully illustrates **risk developing over repeated exposures over time**; it never claims one sweet immediately causes a cavity. Screen stories describe temporary eye strain and sleep challenges rather than incorrectly claiming that a phone immediately damages eyes.
- All story scripts, CSS and procedural 3D geometry are original; the 3D viewer uses Three.js through the existing import map when online, with 3D-style illustration fallback without WebGL. Animated scenes are not downloadable MP4 files.
- Validation: `node tests/life-demo.cjs` and ES-module syntax checks in CI.

## 🧭 Grade-specific games library and page-two deep link

- [Open 4th grade games, page 2](https://dadalupendra.github.io/Nepali-bal-sansar-/games.html?grade=4&page=2) to browse a **custom, original illustrated** library with the same general navigation pattern as popular educational resource sites (not an Education.com copy).
- Left filters: subject (English, Nepali, Math, Science, Life, Logic), suggested grade (Pre-K, KG, Grades 1–8), interactive game resource type. Search game titles and topics, sort by level, title or not yet won.
- Each catalogue page shows **up to 12 cards**, with a four-column layout on wide screens and 2 columns on smaller ones. Pagination, filter chips, clear filters and page links work together; query parameters preserve grade and page.
- All 60 thumbnails are labeled with their level and title using SVG backgrounds drawn from 12 **original illustration compositions**, stored inside the app with no third-party thumbnails copied.
- “Start/Continue level” guides children to their next unlocked game even when they opened a later gallery page. Winning a level unlocks its next level.
- Grade associations are **age/level-based suggestions**, not claims that every game precisely matches an official Grade 4 curriculum.

## 🎮 60 original educational arcade stages (ages 4–12)

- **[Play 60 Games](https://dadalupendra.github.io/Nepali-bal-sansar-/games.html)** — interactive gallery inspired by the general concept of educational games, but with original art, CSS scenes and mechanics; nothing copied from Education.com.
- **Six subjects × ten levels:** Nepali, English, Math, Science, Daily Life and Logic/Coding. Filter games by subject and recommended age (4–6, 7–9, 10–12).
- **Twelve distinct play mechanics**, repeated with age/subject-specific scenarios across the sixty levels:
  1. Build words using letter tiles.
  2. Flip cards and match Nepali/English pairs.
  3. Type answers from picture clues.
  4. Arrange words into sentences.
  5. Catch moving falling vocabulary cards.
  6. Move a frog across a number line.
  7. Select correct illustrated pizza fractions.
  8. Pay exact prices with coin buttons.
  9. Guide a dinosaur between moving answer lanes.
  10. Navigate a grid maze and collect stars.
  11. Program a robot through a grid using arrow commands.
  12. Sort safety/habit or living/nonliving cards into baskets.
- **Progress and unlocks.** Each game has 10 levels; level N+1 opens after level N is won. A game is complete when its Level 10 is won, and the next game of the *same* subject unlocks after that, or after scoring 80%+ on Level 10. Locked games can still be played and their results are saved. Progress bars show completed games per subject and overall, and each card shows its levels won. Best score, best percentage, win state and replay counts are stored per child in this browser (`game-progress.js` holds the rules).
- **Game variety.** Each of the 60 games has a theme (dinosaurs, treasure, cooking, space, jungle, Himalaya), an age group (4–6, 7–9, 10–12) and a game type (matching, quiz, drag-drop, typing, adjust). Filters for grade, age, theme and subject combine, and the age and theme choices are remembered on the device. "Drag-drop" in this app means placing, ordering or moving items by tapping.
- **Feedback and sound.** Correct and wrong answers flash the board green or red; a level win shows a celebration and a short fanfare. Sound is on by default and can be turned off with the Sound button (saved on the device). Motion respects `prefers-reduced-motion`. Ram and Sita are the original mascots.
- **[Interactive Daily Homework](https://dadalupendra.github.io/Nepali-bal-sansar-/homework.html)** uses the separate original practice-question bank based on parent-supplied age, class and subjects: 4, 6 or 8 questions by age range, with local progress.
- The practice generator offers 1000+ **question variations per subject**, **not** 1000 validated unique textbook questions or a complete official curriculum. Real school textbooks require authorized book content.
- Child data stays in browser local storage (not a cloud account), and the parent-configured learning time gate also runs on the games page.
- Tests: `npm test` runs the full suite, including `node tests/quality.cjs` (game count, question banks, solvable mazes), `node tests/arcade-smoke.cjs` (all 60 playable scenes create controls and handle input), and the progress, filter, feedback, sound, mascot, card-design and game-type checks.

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
