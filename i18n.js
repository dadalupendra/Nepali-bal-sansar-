/* Nepali Bal Sansar: bilingual interface (Nepali / English).
   Learning letters and tappable Nepali story words stay in Nepali. */
(() => {
  'use strict';
  const KEY = 'bal-sansar-language';
  const getSaved = () => {
    try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'ne'; }
    catch (_) { return 'ne'; }
  };
  let language = getSaved();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  let updating = false;

  const ui = {
    'नेपाली बाल संसार':'Nepali Bal Sansar',
    'मुख्य सामग्रीमा जानुहोस्':'Skip to main content',
    'मुख्य नेभिगेसन':'Main navigation',
    'पढौँ • खेलौँ • रमाऔँ':'Learn • Play • Have Fun',
    'नेपाली बाल संसार • बालबालिकाका लागि निःशुल्क सिकाइ र खेल':'Nepali Bal Sansar • Free learning and games for children',
    'घर':'Home', 'सिकाइ':'Learn', 'खेल':'Games', 'कथा':'Stories',
    'पुरस्कार':'Rewards', 'अभिभावक':'Parents', 'अभ्यास':'Practice', 'मिशन':'Missions',
    'सानो पाइला,':'Small Steps,', 'ठूलो सिकाइ! 🌈':'Big Learning! 🌈',
    'नेपाली अक्षर, गणित, चार रमाइला कथा र छवटा खेल सबै एउटै ठाउँमा। सबैका लागि निःशुल्क!':'Learn Nepali letters and math, read four fun stories and play six games — all free!',
    'पढ्न सुरु गरौँ':'Start Learning', 'खेल्न जाऔँ':'Play Games',
    'आज के गर्ने?':'What Shall We Do Today?',
    'नेपाली सिकाइ':'Learn Nepali', 'स्वर, व्यञ्जन र शब्द':'Vowels, consonants and words',
    'गणित':'Math', '१–३० सम्म गन्न सिकौँ':'Learn to count from 1 to 30',
    'खेल संसार':'Game World', '६ प्रकारका रमाइला खेल':'Six fun games',
    'चित्रकथा':'Picture Stories', 'नेपाली बालकथा पढौँ':'Read Nepali stories',
    'ठूलो अक्षर, सजिलो लेखाइ':'Big Letters, Easy Writing',
    'हेरौँ, सुन्नौँ, थोप्ला जोडौँ र औँलाले लेखौँ।':'Look, listen, connect the dots and write with your finger.',
    'क बाट सुरु गरौँ':'Start with क',
    '3D उपहार र साहसिक मिशन':'3D Rewards and Adventures',
    'लेखाइ अभ्यासपछि घुम्ने 3D चित्र र नयाँ मिशन।':'Practice writing, explore a rotating 3D picture and try new missions.',
    'मिशन खोलौँ':'Open Missions',
    'रमाइलो सिकाइ संसार':'Fun Learning World',
    'अक्षर, शब्द वा अङ्क छान्नुहोस्। ठूलो अक्षर, नेपाली आवाज, थोप्ला पछ्याउने अभ्यास र 3D पुरस्कार पाउनुहोस्।':'Choose a letter, word or number. See big letters, hear Nepali pronunciation, trace dots and earn 3D rewards.',
    'नेपाली आवाज तपाईंको उपकरणमा उपलब्ध आवाजमा निर्भर गर्छ। अक्षर थिचेपछि आवाज सुन्न र लेख्न अभ्यास गर्न सक्नुहुन्छ।':'Nepali speech depends on the voices installed on your device. Tap a letter to hear it and practice writing.',
    'स्वर वर्ण':'Vowels', 'व्यञ्जन वर्ण':'Consonants',
    'शब्द संसार':'Word World', 'अङ्क संसार':'Number World',
    'उपयोगी शब्द':'Useful Words', '१ देखि ३० सम्म':'From 1 to 30',
    'थिचेर सिकौँ':'Tap to learn', 'अभ्यास गर्नुहोस्':'Practice',
    'स्वर पाठ पूरा':'Finish Vowel Lesson', 'व्यञ्जन पाठ पूरा':'Finish Consonant Lesson',
    'शब्द पाठ पूरा':'Finish Word Lesson', 'गन्ती पाठ पूरा':'Finish Counting Lesson',
    'हाम्रो सिकाइ':'Our Learning',
    'अक्षर वा शब्द थिचेर आवाज सुन्न सकिन्छ (उपकरणअनुसार)।':'Tap a letter or word to hear it (depending on your device).',
    'अक्षर अभ्यास':'Letter Practice', 'अक्षर मिशन':'Letter Mission',
    '3D उपहार':'3D Reward', 'सबै पाठ':'All Lessons',
    'उच्चारण सुन्नुहोस्':'Hear Pronunciation',
    'अक्षर वा शब्द सुन्न तल थिच्नुहोस्।':'Tap below to hear the letter or word.',
    'थोप्लामा लेखौँ':'Trace the Dots',
    'अर्को पाठ':'Other Lessons',
    '१. हेरौँ':'1. Look', '२. थोप्ला':'2. Trace', '३. लेखौँ':'3. Write',
    '४. उपहार':'4. Reward', '५. मिशन':'5. Mission',
    'थोप्ला पछ्याएर लेखौँ':'Trace the Dotted Letter',
    'अब आफैँ लेखौँ':'Now Write It Yourself',
    'बिन्दुहरू जोड्दै अक्षर पूरा गर्नुहोस्। औँला वा माउसले लेख्नुहोस्।':'Connect the dots to complete the letter. Use your finger or mouse.',
    'माथि देखिएको अक्षर सम्झेर तलको खाली ठाउँमा लेख्नुहोस्।':'Remember the letter shown above and write it in the space below.',
    'मेटाएर फेरि लेखौँ':'Clear and Try Again',
    'लेखाइ जाँचौँ':'Check Writing',
    'अर्को चरण':'Next Step', 'सुन्नुहोस्':'Listen',
    'लेखाइको जाँच अक्षरको नमुना र तपाईंको रेखा कति मिल्यो भन्ने अनुमान मात्र हो; यो हस्तलिपि चिन्न सक्ने AI होइन।':'Writing feedback estimates how closely your strokes match a sample. It is not AI handwriting recognition.',
    'स्याबास! राम्रो प्रयास!':'Well Done! Great Effort!',
    'अभ्यास सफल भयो। अब 3D उपहार घुमाएर हेरौँ।':'Practice complete! Now explore your rotating 3D reward.',
    'अक्षरको मिशन खेलौँ':'Play the Letter Mission',
    'अक्षरको साहसिक मिशन':'Letter Adventure Mission',
    'फेरि सुन्नुहोस्':'Listen Again',
    'पाठमा फर्कौँ':'Back to Lesson',
    'मेरो सिकाइ मिशन':'My Learning Missions',
    'अक्षर लेख्ने अभ्यास पूरा गरेपछि यसको मिशन खेल्न पाइन्छ। तीनवटा चुनौती पूरा गरेर तारा जितौँ!':'Finish letter-writing practice to unlock its mission. Complete three challenges to earn stars!',
    'मिशन पूरा':'Mission Complete', 'खेल सुरु':'Start Game',
    'मिशन अनलक गर्न सिकौँ':'Learn to Unlock Missions',
    'पहिलो अक्षर छानेर थोप्ला र लेखाइ अभ्यास पूरा गर्नुहोस्।':'Choose your first letter and complete tracing and writing practice.',
    'सिकाइमा जाऔँ':'Go to Learning',
    'मिशन पूरा भयो!':'Mission Complete!',
    'स्याबास! अर्को अक्षर पनि सिकौँ।':'Great job! Learn another letter.',
    'नयाँ पाठ':'New Lesson', 'सबै मिशन':'All Missions',
    'फेरि प्रयास गरौँ! 🔎 सही चित्र वा अक्षर खोजौँ।':'Try again! 🔎 Find the correct picture or letter.',
    'राम्रो! सही उत्तर!':'Great! Correct Answer!',
    'अझै केही रेखा थपौँ। औँला चलाएर पूरा अक्षर लेखौँ।':'Add more strokes to complete the letter.',
    'अक्षर अलि ठूलो बनाएर लेखौँ।':'Try writing the letter a little larger.',
    'स्याबास! अभ्यास राम्ररी भयो।':'Well done! Great practice.',
    'अर्कोपटक अक्षरको आकार र रेखा अझ मिलाएर प्रयास गरौँ।':'Next time, try matching the letter shape and strokes more closely.',
    'सबै खेल':'All Games',
    'आफूलाई मन परेको खेल छानौँ!':'Choose a game you like!',
    'अक्षर चिनौँ':'Recognize Letters',
    'चित्रको पहिलो अक्षर छानौँ':'Choose the first letter of the picture',
    'गणित खेल':'Math Game', 'जोड र घटाउ गरौँ':'Practice addition and subtraction',
    'चित्र सम्झौँ':'Memory Game', 'चित्रहरूको जोडी मिलाऔँ':'Match pairs of pictures',
    'नेपाल चिनौँ':'Discover Nepal', 'सामान्य ज्ञानको प्रश्नोत्तर':'General knowledge quiz',
    'सिक्का समातौँ':'Catch the Coins', 'टोकरी चलाएर सिक्का समातौँ':'Move the basket to catch coins',
    'हिमाल यात्रा 3D':'Mountain Journey 3D', 'हिमाली बाटोमा सिक्का बटुलौँ':'Collect coins on a mountain trail',
    'यो शब्दको पहिलो अक्षर कुन हो?':'What is the first letter of this word?',
    'सही उत्तर छानौँ':'Choose the correct answer',
    'नेपालको राजधानी कुन हो?':'What is the capital of Nepal?',
    'सूर्य कुन दिशाबाट उदाउँछ?':'In which direction does the sun rise?',
    'नेपालको राष्ट्रिय फूल कुन हो?':'What is the national flower of Nepal?',
    'वर्षमा कति महिना हुन्छन्?':'How many months are in a year?',
    'हाम्रो वर्णमालामा क पछि के आउँछ?':'Which letter comes after क?',
    'तिहारमा कुन चरालाई पूजा गरिन्छ?':'Which bird is worshipped during Tihar?',
    'हात धुनु किन राम्रो?':'Why is washing hands good?',
    'सगरमाथा कुन देशमा छ?':'Which country is Mount Everest in?',
    'काठमाडौं':'Kathmandu', 'पोखरा':'Pokhara', 'धरान':'Dharan', 'चितवन':'Chitwan',
    'पश्चिम':'West', 'पूर्व':'East', 'उत्तर':'North', 'दक्षिण':'South',
    'गुलाब':'Rose', 'कमल':'Lotus', 'लालीगुराँस':'Rhododendron', 'सूर्यमुखी':'Sunflower',
    'काग':'Crow', 'चील':'Eagle', 'तोता':'Parrot', 'परेवा':'Pigeon',
    'सफा रहन':'To stay clean', 'फोहोर हुन':'To get dirty', 'पानी बिगार्न':'To waste water', 'निदाउन':'To sleep',
    'नेपाल':'Nepal', 'भुटान':'Bhutan', 'पाकिस्तान':'Pakistan', 'बंगलादेश':'Bangladesh',
    'मिल्यो!':'Correct!', 'नतिजा हेर्नुहोस्':'See Results',
    'अर्को प्रश्न':'Next Question',
    'टोकरीलाई औँला वा ← → ले चलाउनुहोस्। ३० सेकेन्ड खेलौँ।':'Move the basket with your finger or ← → keys. Play for 30 seconds.',
    'बायाँ/दायाँ चलाएर सिक्का बटुलौँ। ३० सेकेन्डमा सकेसम्म धेरै!':'Move left or right to collect as many coins as you can in 30 seconds!',
    'बायाँ':'Left', 'दायाँ':'Right',
    'स्याबास!':'Well Done!', 'फेरि खेलौँ':'Play Again',
    'सबै जोडी मिल्यो!':'All Pairs Matched!',
    'नेपाली चित्रकथा':'Nepali Picture Stories',
    'खरायो र कछुवा':'The Hare and the Tortoise',
    'सानो बीउ':'The Little Seed',
    'मिलेर काम':'Working Together',
    'साहसी चरा':'The Brave Bird',
    'पढौँ र सिकौँ':'Read and Learn',
    'फर्कनुहोस्':'Go Back',
    'कथा सुनौँ':'Listen to the Story (Nepali)',
    'कथा पूरा':'Finish Story',
    'लगातार प्रयास गर्दा सफलता मिल्छ।':'Steady effort brings success.',
    'धैर्य र हेरचाह महत्त्वपूर्ण छन्।':'Patience and care matter.',
    'एकतामा बल हुन्छ।':'There is strength in unity.',
    'अभ्यासले आत्मविश्वास बढ्छ।':'Practice builds confidence.',
    'मेरो उपलब्धि':'My Achievements',
    'जम्मा तारा':'Total Stars',
    'सिक्दै जाँदा थप तारा कमाऔँ!':'Earn more stars as you learn!',
    'अभिभावक क्षेत्र':'Parents Area',
    'यो एपमा बच्चाको नाम, स्थान, फोटो वा ईमेल मागिँदैन। उपलब्धि यही Browser मा मात्रै रहन्छ। विज्ञापन, सार्वजनिक Chat र भुक्तानी छैन।':'This app does not ask for a child’s name, location, photo or email. Progress stays in this browser. There are no ads, public chat or payments.',
    'अभिभावक विकल्प खोल्न: १२ + ५ कति हुन्छ?':'To open parent settings: What is 12 + 5?',
    'उत्तर':'Answer', 'खोलौँ':'Open',
    'स्थानीय प्रगति':'Local Progress',
    'यो उपकरणको प्रगति मेटाउने':'Reset Progress on This Device',
    'बस्ने ठाउँ':'A place to live', 'पढ्ने सामग्री':'Reading material',
    'बोटमा फुल्ने फूल':'A flower that blooms on a plant',
    'पिउने वस्तु':'Something to drink', 'ठूलो बिरुवा':'A large plant',
    'उड्ने प्राणी':'An animal that flies', 'पानीको प्राणी':'An animal that lives in water',
    'आफ्नो माता':'Mother', 'उज्यालो दिने तारा':'The star that gives us light',
    'दूध दिने जनावर':'An animal that gives milk',
    'फेरि प्रयास गर्नुहोस्।':'Please try again.'
  };

  const meanings = {
    'अनार':'Pomegranate','आमा':'Mother','इमली':'Tamarind','ईश्वर':'God',
    'ऊन':'Wool','ऊखु':'Sugarcane','ऋषि':'Sage','एक':'One','ऐना':'Mirror',
    'ओखर':'Walnut','औषधि':'Medicine','कमल':'Lotus','खरायो':'Rabbit',
    'गाई':'Cow','घडी':'Clock','ङकार':'Nga sound','चरा':'Bird',
    'छाता':'Umbrella','जहाज':'Airplane','झण्डा':'Flag','ञकार':'Nya sound',
    'टोपी':'Cap','ठेला':'Cart','डमरु':'Drum','ढोका':'Door','णकार':'Na sound',
    'तरकारी':'Vegetables','थाल':'Plate','दाँत':'Teeth','धनुष':'Bow',
    'नाक':'Nose','पानी':'Water','फूल':'Flower','बाघ':'Tiger',
    'भालु':'Bear','माछा':'Fish','यात्रा':'Journey','रुख':'Tree',
    'लट्टू':'Spinning top','वन':'Forest','शंख':'Conch','षट्कोण':'Hexagon',
    'स्याउ':'Apple','हात्ती':'Elephant','क्षमा':'Forgiveness',
    'त्रिशूल':'Trident','ज्ञान':'Knowledge','घर':'House',
    'किताब':'Book','सूर्य':'Sun'
  };
  const storyTranslations = [
    'The hare could run very fast. He challenged the tortoise to a race. The hare made the mistake of falling asleep along the way. The tortoise kept walking slowly but steadily. In the end, the tortoise won.',
    'A little seed lay in the soil. With sunlight and water, it sprouted. Slowly, it grew into a beautiful plant. It gave shade to the birds.',
    'There was a large rock on the village path. Nobody could move it alone. The friends pushed it together. The rock moved, and the path was clear.',
    'A little bird was afraid to fly. Its mother encouraged it. It tried again. At last, it spread its wings and flew.'
  ];
  const digits = s => String(s).replace(/[०-९]/g, ch => String('०१२३४५६७८९'.indexOf(ch)));
  const patterns = [
    [/तारा:/g,'Stars:'],[/खेल:/g,'Games:'],[/पाठ:/g,'Lessons:'],
    [/खेल पूरा:/g,'Games completed:'],[/पाठ पूरा:/g,'Lessons completed:'],
    [/प्रश्न /g,'Question '],[/सही उत्तर:/g,'Correct answer: '],
    [/सही /g,'Correct '],[/जोडी:/g,'Pairs:'],[/चाल:/g,'Moves:'],
    [/सिक्का:/g,'Coins:'],[/समय:/g,'Time:'],[/समय सकियो!/g,'Time is up!'],
    [/यात्रा पूरा!/g,'Journey complete!'],
    [/सिक्का बटुल्नुभयो।/g,'coins collected.'],
    [/मिशन /g,'Mission '],
    [/ को चित्र छानौँ/g,': choose the picture'],
    [/ अक्षर छानौँ/g,': choose the letter'],
    [/फेरि /g,'Find '],[/ भेटाऔँ/g,' again'],
    [/ अभ्यास सफल भयो। अब 3D उपहार घुमाएर हेरौँ।/g,' practice complete. Explore the rotating 3D reward.'],
    [/ अभ्यास:/g,' Practice:'],
    [/ नमुनासँग अनुमानित मिलान /g,' approximate match: '],
    [/। अब अर्को चरणमा जाऔँ!/g,'. Continue to the next step!'],
    [/ को पाठ खोल्नुहोस्/g,' — open lesson'],
    [/ उच्चारण/g,' — pronunciation'],
    [/ लेख्ने ठाउँ/g,' writing area']
  ];
  function translate(source, node) {
    const parent = node.parentElement;
    if (parent && parent.closest('.exp-glyph,.exp-big-letter,.exp-story-word,.exp-feature-emoji,.symbol,.lesson,.big-question')) return source;
    const trimmed = source.trim();
    if (!trimmed) return source;
    if (parent && parent.closest('.exp-card-name,.exp-voice') && meanings[trimmed]) {
      return source.replace(trimmed, trimmed + ' · ' + meanings[trimmed]);
    }
    if (parent && parent.closest('#nav') && ui[trimmed]) return source.replace(trimmed, ui[trimmed]);
    if (ui[trimmed]) return source.replace(trimmed, ui[trimmed]);
    let result = trimmed;
    const pairs = Object.entries(ui).filter(([ne]) => ne.length >= 7).sort((a,b)=>b[0].length-a[0].length);
    for (const [ne,en] of pairs) {
      if (result.includes(ne)) result = result.split(ne).join(en);
    }
    for (const [pattern,replacement] of patterns) result = result.replace(pattern,replacement);
    if (result !== trimmed) result = digits(result);
    return source.replace(trimmed,result);
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      const last = originals.get(node);
      const current = node.nodeValue;
      const source = last && last.rendered === current ? last.source : current;
      const output = language === 'en' ? translate(source,node) : source;
      if (current !== output) node.nodeValue = output;
      originals.set(node,{source,rendered:output});
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.id === 'language-select' || node.closest('[data-i18n-skip]')) return;
    for (const attr of ['aria-label','title','placeholder']) {
      if (!node.hasAttribute(attr)) continue;
      let state = attributes.get(node);
      if (!state) { state = {}; attributes.set(node,state); }
      const current = node.getAttribute(attr);
      const last = state[attr];
      const source = last && last.rendered === current ? last.source : current;
      const translated = language === 'en' ? translate(source,{parentElement:node}) : source;
      if (translated !== current) node.setAttribute(attr,translated);
      state[attr] = {source,rendered:translated};
    }
    for (const child of node.childNodes) walk(child);
  }
  function syncStory() {
    const story = document.querySelector('#storyspace .story');
    const old = document.querySelector('#storyspace .exp-story-english');
    if (language !== 'en' || !story) {
      if (old) old.remove();
      return;
    }
    const heading = document.querySelector('#storyspace h2');
    const index = heading ? stories.findIndex(s => heading.textContent.includes(s[1]) || heading.textContent.includes(ui[s[1]])) : -1;
    if (index < 0) return;
    if (old) {
      if (old.dataset.storyIndex !== String(index)) {
        old.textContent = storyTranslations[index];
        old.dataset.storyIndex = String(index);
      }
    } else {
      const paragraph = document.createElement('p');
      paragraph.className = 'exp-story-english';
      paragraph.dataset.storyIndex = String(index);
      paragraph.textContent = storyTranslations[index];
      paragraph.setAttribute('lang','en');
      story.insertAdjacentElement('afterend',paragraph);
    }
  }
  function apply() {
    if (updating) return;
    updating = true;
    try {
      document.documentElement.lang = language;
      document.title = language === 'en' ? 'Nepali Bal Sansar — Learn & Play' : 'नेपाली बाल संसार 🇳🇵';
      walk(document.querySelector('.skip-link'));
      walk(document.querySelector('header'));
      walk(document.getElementById('root'));
      walk(document.querySelector('footer'));
      syncStory();
      const control = document.getElementById('language-select');
      if (control && control.value !== language) control.value = language;
    } finally { updating = false; }
  }
  const control = document.getElementById('language-select');
  if (!control) return;
  const style = document.createElement('style');
  style.textContent = '.language-actions{display:flex;align-items:center;gap:10px}.language-picker{display:flex;align-items:center;gap:5px;background:#f3f6ff;border:1px solid #c7d6ee;border-radius:13px;padding:3px 8px;white-space:nowrap}.language-picker select{font:inherit;font-size:15px;font-weight:800;background:transparent;border:0;color:#24466f;min-height:42px;max-width:115px;cursor:pointer}.language-picker select:focus-visible{outline:2px solid #245ca1;border-radius:5px}.exp-story-english{padding:15px 18px;background:#f1f7ff;border-left:4px solid #407fd2;border-radius:12px;font-size:17px;line-height:1.8}@media(max-width:430px){.language-actions{gap:5px}.language-picker{padding:2px 4px}.language-picker select{font-size:13px;max-width:89px}.logo{font-size:17px!important}.tag{font-size:11px}#header-stars{font-size:13px}}';
  document.head.appendChild(style);
  control.addEventListener('change', () => {
    language = control.value === 'en' ? 'en' : 'ne';
    try { localStorage.setItem(KEY,language); } catch (_) {}
    apply();
  });
  const observer = new MutationObserver(() => apply());
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  apply();
})();
