/* Class 2 exam practice: original content bank (plain JSON-compatible data).
   Written from the public PATTERN only (question types, marks, difficulty). No question,
   passage or wording is copied from any school paper. Not an official curriculum or exam.
   Only plain objects, arrays, strings and numbers, so it can be exported to JSON later. */
(function(root){
'use strict';
root.BalExamData = {
  version: 1,

  months: {
    ne: ['बैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुष','माघ','फागुन','चैत'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  },
  ordinalsNe: ['पहिलो','दोस्रो','तेस्रो','चौथो','पाँचौँ','छैटौँ','सातौँ','आठौँ','नवौँ','दसौँ','एघारौँ','बाह्रौँ'],
  neOnes: ['','एक','दुई','तीन','चार','पाँच','छ','सात','आठ','नौ'],

  units: {
    hour:   { ne: 'घण्टा', one: 'hour', many: 'hours' },
    minute: { ne: 'मिनेट', one: 'minute', many: 'minutes' },
    second: { ne: 'सेकेन्ड', one: 'second', many: 'seconds' },
    day:    { ne: 'दिन', one: 'day', many: 'days' },
    week:   { ne: 'हप्ता', one: 'week', many: 'weeks' },
    month:  { ne: 'महिना', one: 'month', many: 'months' },
    year:   { ne: 'वर्ष', one: 'year', many: 'years' },
    kg:     { ne: 'किलोग्राम', one: 'kg', many: 'kg' },
    g:      { ne: 'ग्राम', one: 'g', many: 'g' },
    m:      { ne: 'मिटर', one: 'm', many: 'm' },
    cm:     { ne: 'सेन्टिमिटर', one: 'cm', many: 'cm' },
    L:      { ne: 'लिटर', one: 'L', many: 'L' },
    mL:     { ne: 'मिलिलिटर', one: 'mL', many: 'mL' }
  },
  groupUnits: {
    hundreds: { ne: 'सय', en: 'hundreds' },
    tens:     { ne: 'दहाइ', en: 'tens' }
  },

  /* Item marks: how many marks one generated item is worth. */
  types: [
    { id: 'MQ1',  subject: 'maths',   itemMarks: 1, label: { ne: 'गणित १: सही उत्तर छान्नुहोस्', en: 'Maths 1: Correct answer' }, instruction: { ne: 'तीनमध्ये सही उत्तर छान्नुहोस्।', en: 'Choose the correct answer from 3 options.' } },
    { id: 'MQ2',  subject: 'maths',   itemMarks: 1, label: { ne: 'संख्याको नाम', en: 'Number names' }, instruction: { ne: 'शब्द-टाइलहरू मिलाएर संख्याको नाम लेख्नुहोस्।', en: 'Write the number name using the word tiles (or type it).' } },
    { id: 'MQ3',  subject: 'maths',   itemMarks: 1, label: { ne: 'अङ्क रूपान्तरण', en: 'Nepali and Arabic numerals' }, instruction: { ne: 'नेपाली र सामान्य अङ्कबीच बदल्नुहोस्।', en: 'Convert between Nepali and Arabic numerals.' } },
    { id: 'MQ4',  subject: 'maths',   itemMarks: 1, label: { ne: 'स्थानमान', en: 'Place value' }, instruction: { ne: 'सय, दहाइ र एकाइको अङ्क लेख्नुहोस्।', en: 'Write the hundreds, tens and ones.' } },
    { id: 'MQ5',  subject: 'maths',   itemMarks: 1, label: { ne: 'विस्तारित रूप', en: 'Expanded form' }, instruction: { ne: 'सही विस्तारित रूप छान्नुहोस्।', en: 'Choose the correct expanded form.' } },
    { id: 'MQ6',  subject: 'maths',   itemMarks: 1, label: { ne: 'सङ्ख्या तुलना', en: 'Compare numbers' }, instruction: { ne: '>, < वा = छान्नुहोस्।', en: 'Choose >, < or =.' } },
    { id: 'MQ7',  subject: 'maths',   itemMarks: 1, label: { ne: 'जोर र बिजोर सङ्ख्या', en: 'Even and odd numbers' }, instruction: { ne: 'घेरा लगाउनुहोस्, त्यसपछि क्रममा लेख्नुहोस्।', en: 'Circle the numbers, then write them in order.' } },
    { id: 'MQ8',  subject: 'maths',   itemMarks: 1, label: { ne: 'दहाइ र सय', en: 'Tens and hundreds' }, instruction: { ne: 'सही जोडी छान्नुहोस्।', en: 'Choose the matching value.' } },
    { id: 'MQ9',  subject: 'maths',   itemMarks: 1, label: { ne: 'जोड (४ अङ्कको)', en: 'Addition (4-digit)' }, instruction: { ne: 'स्तम्भमा जोड्नुहोस्।', en: 'Add in column form.' } },
    { id: 'MQ10', subject: 'maths',   itemMarks: 1, label: { ne: 'घटाउ (४ अङ्कको)', en: 'Subtraction (4-digit)' }, instruction: { ne: 'स्तम्भमा घटाउनुहोस्।', en: 'Subtract in column form.' } },
    { id: 'EQ1',  subject: 'english', itemMarks: 0, label: { ne: 'पढाइ बोध', en: 'Reading comprehension' }, instruction: { ne: 'अनुच्छेद पढेर प्रश्नको उत्तर दिनुहोस्।', en: 'Read the passage and answer the questions.' } },
    { id: 'EQ2',  subject: 'english', itemMarks: 1, label: { ne: 'विपरीत शब्द', en: 'Opposite words' }, instruction: { ne: 'सही विपरीत शब्द छान्नुहोस्।', en: 'Choose the opposite word.' } },
    { id: 'EQ3',  subject: 'english', itemMarks: 1, label: { ne: 'वाक्य मिलाउनुहोस्', en: 'Arrange the sentence' }, instruction: { ne: 'शब्दहरू सही क्रममा मिलाउनुहोस्।', en: 'Put the words in the correct order.' } },
    { id: 'EQ4',  subject: 'english', itemMarks: 1, label: { ne: 'बहुवचन', en: 'Plural nouns' }, instruction: { ne: 'सही बहुवचन छान्नुहोस्।', en: 'Choose the correct plural.' } },
    { id: 'EQ5',  subject: 'english', itemMarks: 1, label: { ne: 'a, an, the (आर्टिकल)', en: 'a, an, the' }, instruction: { ne: 'सही आर्टिकल छान्नुहोस्।', en: 'Choose the correct article.' } },
    { id: 'EQ6',  subject: 'english', itemMarks: 1, label: { ne: 'some र any', en: 'some or any' }, instruction: { ne: 'सही शब्द छान्नुहोस्।', en: 'Choose the correct word.' } },
    { id: 'EQ7',  subject: 'english', itemMarks: 1, label: { ne: 'How much / How many (कति र कतिवटा)', en: 'How much or How many' }, instruction: { ne: 'सही प्रश्न-शब्द छान्नुहोस्।', en: 'Choose the correct question word.' } },
    { id: 'EQ8',  subject: 'english', itemMarks: 1, label: { ne: 'कर्ता', en: 'Subject of the sentence' }, instruction: { ne: 'वाक्यको कर्ता थिच्नुहोस्।', en: 'Tap the subject of the sentence.' } },
    { id: 'EQ9',  subject: 'english', itemMarks: 5, label: { ne: 'छोटो निबन्ध', en: 'Short essay' }, instruction: { ne: 'सहायक शब्द र वाक्य-सुरुवात प्रयोग गरी लेख्नुहोस्। आमाबाबु वा आफैँले जाँच्नुहोस्।', en: 'Write using the starters and word bank. A parent or you check it with the rubric.' } }
  ],

  /* Paper patterns: marks per section, from the public pattern. Full = 50 marks, Short ~ 20 marks. */
  papers: {
    maths: {
      full:  [ { type: 'MQ1', marks: 10 }, { type: 'MQ2', marks: 5 }, { type: 'MQ3', marks: 5 }, { type: 'MQ4', marks: 5 }, { type: 'MQ5', marks: 5 }, { type: 'MQ6', marks: 5 }, { type: 'MQ7', marks: 5 }, { type: 'MQ8', marks: 5 }, { type: 'MQ9', marks: 3 }, { type: 'MQ10', marks: 2 } ],
      short: [ { type: 'MQ1', marks: 10 }, { type: 'MQ3', marks: 5 }, { type: 'MQ6', marks: 5 } ]
    },
    english: {
      full:  [ { type: 'EQ1', marks: 15 }, { type: 'EQ2', marks: 2 }, { type: 'EQ3', marks: 4 }, { type: 'EQ4', marks: 5 }, { type: 'EQ5', marks: 5 }, { type: 'EQ6', marks: 4 }, { type: 'EQ7', marks: 5 }, { type: 'EQ8', marks: 5 }, { type: 'EQ9', marks: 5 } ],
      short: [ { type: 'EQ2', marks: 2 }, { type: 'EQ3', marks: 4 }, { type: 'EQ4', marks: 5 }, { type: 'EQ5', marks: 5 }, { type: 'EQ6', marks: 4 } ]
    }
  },

  /* MQ1 fact bank: 66 entries. Answers are computed by the engine from these fields. */
  facts: [
    { k: 'conv', n: 1, from: 'hour', to: 'minute', f: 60 },
    { k: 'conv', n: 2, from: 'hour', to: 'minute', f: 60 },
    { k: 'conv', n: 3, from: 'hour', to: 'minute', f: 60 },
    { k: 'conv', n: 4, from: 'hour', to: 'minute', f: 60 },
    { k: 'conv', n: 5, from: 'hour', to: 'minute', f: 60 },
    { k: 'conv', n: 1, from: 'minute', to: 'second', f: 60 },
    { k: 'conv', n: 2, from: 'minute', to: 'second', f: 60 },
    { k: 'conv', n: 1, from: 'day', to: 'hour', f: 24 },
    { k: 'conv', n: 2, from: 'day', to: 'hour', f: 24 },
    { k: 'conv', n: 1, from: 'week', to: 'day', f: 7 },
    { k: 'conv', n: 2, from: 'week', to: 'day', f: 7 },
    { k: 'conv', n: 3, from: 'week', to: 'day', f: 7 },
    { k: 'conv', n: 4, from: 'week', to: 'day', f: 7 },
    { k: 'conv', n: 1, from: 'month', to: 'day', f: 30, note: true },
    { k: 'conv', n: 2, from: 'month', to: 'day', f: 30, note: true },
    { k: 'conv', n: 3, from: 'month', to: 'day', f: 30, note: true },
    { k: 'conv', n: 4, from: 'month', to: 'day', f: 30, note: true },
    { k: 'conv', n: 6, from: 'month', to: 'day', f: 30, note: true },
    { k: 'conv', n: 1, from: 'year', to: 'month', f: 12 },
    { k: 'conv', n: 2, from: 'year', to: 'month', f: 12 },
    { k: 'conv', n: 1, from: 'kg', to: 'g', f: 1000 },
    { k: 'conv', n: 2, from: 'kg', to: 'g', f: 1000 },
    { k: 'conv', n: 3, from: 'kg', to: 'g', f: 1000 },
    { k: 'conv', n: 1, from: 'm', to: 'cm', f: 100 },
    { k: 'conv', n: 2, from: 'm', to: 'cm', f: 100 },
    { k: 'conv', n: 3, from: 'm', to: 'cm', f: 100 },
    { k: 'conv', n: 1, from: 'L', to: 'mL', f: 1000 },
    { k: 'conv', n: 2, from: 'L', to: 'mL', f: 1000 },
    { k: 'ord', n: 1 }, { k: 'ord', n: 2 }, { k: 'ord', n: 3 }, { k: 'ord', n: 4 },
    { k: 'ord', n: 5 }, { k: 'ord', n: 6 }, { k: 'ord', n: 7 }, { k: 'ord', n: 8 },
    { k: 'ord', n: 9 }, { k: 'ord', n: 10 }, { k: 'ord', n: 11 }, { k: 'ord', n: 12 },
    { k: 'next', m: 0 }, { k: 'next', m: 1 }, { k: 'next', m: 2 }, { k: 'next', m: 3 },
    { k: 'next', m: 4 }, { k: 'next', m: 5 }, { k: 'next', m: 6 }, { k: 'next', m: 7 },
    { k: 'next', m: 8 }, { k: 'next', m: 9 }, { k: 'next', m: 10 }, { k: 'next', m: 11 },
    { k: 'seq', a: 1, s: 2 }, { k: 'seq', a: 2, s: 2 }, { k: 'seq', a: 11, s: 2 }, { k: 'seq', a: 20, s: 2 },
    { k: 'seq', a: 35, s: 2 }, { k: 'seq', a: 50, s: 2 }, { k: 'seq', a: 101, s: 2 }, { k: 'seq', a: 240, s: 2 },
    { k: 'div', total: 1000, by: 100, unit: 'hundreds' },
    { k: 'div', total: 1000, by: 10, unit: 'tens' },
    { k: 'div', total: 500, by: 100, unit: 'hundreds' },
    { k: 'div', total: 300, by: 100, unit: 'hundreds' },
    { k: 'div', total: 800, by: 100, unit: 'hundreds' },
    { k: 'div', total: 200, by: 10, unit: 'tens' }
  ],

  /* EQ2: 43 opposite pairs. Every word appears only once (checked by tests). */
  opposites: [
    ['short','long'], ['heavy','light'], ['day','night'], ['black','white'], ['hot','cold'],
    ['big','small'], ['up','down'], ['in','out'], ['open','closed'], ['fast','slow'],
    ['happy','sad'], ['old','new'], ['full','empty'], ['wet','dry'], ['clean','dirty'],
    ['hard','soft'], ['rich','poor'], ['strong','weak'], ['near','far'], ['first','last'],
    ['early','late'], ['win','lose'], ['true','false'], ['thick','thin'], ['wide','narrow'],
    ['sweet','sour'], ['loud','quiet'], ['left','right'], ['inside','outside'], ['beginning','end'],
    ['push','pull'], ['buy','sell'], ['give','take'], ['love','hate'], ['north','south'],
    ['east','west'], ['rough','smooth'], ['above','below'], ['tight','loose'], ['come','go'],
    ['yes','no'], ['dark','bright'], ['alive','dead']
  ],

  /* EQ4: plural words. The engine computes the plural; tests check it against a hand-written table. */
  plurals: ['bus','box','dish','watch','baby','city','story','boy','day','key','cat','book','tree','flower','child','man','foot','tooth','mouse','person'],
  pluralIrregular: { child: 'children', man: 'men', foot: 'feet', tooth: 'teeth', mouse: 'mice', person: 'people' },

  /* EQ5 */
  articleNouns: ['apple','egg','umbrella','orange','ant','igloo','elephant','owl','onion','ice cream','cat','book','ball','dog','tree','house','bird','car','kite','hat','pen','cup','goat','bag','school','hospital'],
  uniqueNouns: ['sun','moon','sky','Himalayas','Earth'],
  articleFrames: {
    indef: ['I can see ___ {n} in the picture.', 'Ram has ___ {n}.'],
    def:   ['Look at ___ {n}.']
  },

  /* EQ6 */
  someAnyNouns: ['water','rice','milk','sugar','tea','money','books','pencils','mangoes','flowers','eggs','friends'],
  someAnyFrames: {
    affirm:   'We have ___ {n} at home.',
    offer:    'Would you like ___ {n}?',
    neg:      'We do not have ___ {n} at home.',
    question: 'Do we have ___ {n} at home?'
  },

  /* EQ7 */
  howMany: {
    countable:   ['apples','books','pens','mangoes','goats','stones'],
    uncountable: ['water','rice','milk','sugar','tea','money','bread']
  },
  howManyFrame: '___ {n} do you need?',

  /* EQ8: subject sentences. Prefix phrases are added before the subject. */
  subjectSentences: [
    { subject: 'The little dog', predicates: ['runs fast in the park.', 'plays in the garden.'] },
    { subject: 'My friend Asha', predicates: ['reads a book.', 'lives in Darchula.'] },
    { subject: 'Ram', predicates: ['is very happy.', 'lives in Darchula.'] },
    { subject: 'The children', predicates: ['sing a song.', 'play in the garden.'] },
    { subject: 'Our teacher', predicates: ['helps us read.', 'teaches us numbers.'] },
    { subject: 'The yellow bird', predicates: ['sings a sweet song.', 'flies over the hill.'] },
    { subject: 'My mother', predicates: ['cooks rice for us.', 'works at the health post.'] },
    { subject: 'The big tree', predicates: ['is tall and green.', 'gives us shade.'] }
  ],
  subjectPrefixes: ['In the morning,', 'After school,', 'Every day,', 'In Darchula,'],

  /* EQ3: word-order sentences. free = index of a movable word (start or end), -1 for none. */
  sentences: [
    { words: ['Asha','walks','to','school','today'], free: 4 },
    { words: ['Ram','ate','rice','yesterday'], free: 3 },
    { words: ['Sita','reads','a','book','quietly'], free: 4 },
    { words: ['The','dog','barks','loudly'], free: 3 },
    { words: ['Pema','fed','the','goat','today'], free: 4 },
    { words: ['Ram','visited','Darchula','yesterday'], free: 3 },
    { words: ['My','mother','cooks','rice','today'], free: 4 },
    { words: ['Tihar','lights','are','bright','tonight'], free: 4 },
    { words: ['Birds','sing','loudly','today'], free: 3 },
    { words: ['I','like','mangoes'], free: -1 },
    { words: ['Dashain','is','a','festival'], free: -1 },
    { words: ['We','love','our','school'], free: -1 }
  ],

  /* EQ9 */
  essayRubric: [
    { ne: 'परिचय वाक्य लेखिएको', en: 'I wrote an opening sentence.' },
    { ne: 'कम्तीमा तीनवटा काम लेखिएको', en: 'I wrote at least three activities.' },
    { ne: 'मेरो भावना लेखिएको', en: 'I wrote how I felt.' },
    { ne: 'अन्तिम वाक्य लेखिएको', en: 'I wrote a closing sentence.' },
    { ne: 'ठूलो अक्षर र पूर्णविराम ठीक छन्', en: 'My capital letters and full stops are correct.' }
  ],
  essays: [
    {
      id: 'dashain',
      title: { ne: 'दशैं', en: 'Dashain' },
      starters: ['Dashain is my favourite festival because…', 'On the first day, my family…', 'My favourite part is…', 'In the end, I felt…'],
      wordBank: ['kite','tika','family','grandmother','blessings','delicious','happy','village'],
      model: 'Dashain is my favourite festival. On the first day, my family cleaned the house. My uncle and I flew a bright kite in the field. My grandmother cooked delicious rice and sel roti. In the evening, we received tika and blessings from our elders. I felt happy and thankful to be with my family.'
    },
    {
      id: 'tihar',
      title: { ne: 'तिहार', en: 'Tihar' },
      starters: ['Tihar is a festival of…', 'In the evening, my family…', 'We play…', 'I feel…'],
      wordBank: ['diyo','lights','oil','cards','sister','brother','sweets','bright'],
      model: 'Tihar is a festival of lights. In the evening, my family lights clay lamps called diyo outside our door. My sister and I make rangoli with coloured powder. We play cards with our cousins and eat sweets. I feel happy because my family is together.'
    },
    {
      id: 'school',
      title: { ne: 'हाम्रो विद्यालय', en: 'Our school' },
      starters: ['My school is…', 'Every morning, we…', 'My best friend is…', 'I like our school because…'],
      wordBank: ['bell','classroom','teacher','friends','playground','library','books','happy'],
      model: 'My school is near our village. Every morning, the bell rings and we line up in rows. In our classroom, our teacher helps us read and count. My best friend and I play together in the playground during break. I like our school because it is clean and my friends are kind.'
    }
  ],

  /* EQ1: six original passages. Body text is English learning text; blanks are [[1]] [[2]] [[3]].
     Each passage has 3 blanks, 4 choice questions (3 options) and 4 short answers (model + keywords). */
  passages: [
    {
      id: 'pema-calf',
      title: { ne: 'पेमा र बाच्छो', en: 'Pema and the calf' },
      text: 'Pema lives in a small village in Rasuwa. Her family keeps yaks and [[1]] on the green hills. One cold morning, a little yak calf was lost near the river. Pema walked slowly along the path and listened for the sound of a bell. She found the calf under a big [[2]], shivering and hungry. Pema gave it some warm [[3]] and called her father. Together they walked the calf home before the sun went down. Her mother smiled and said, "You showed kindness and patience today." Pema felt very proud.',
      bank: ['cows','rock','grass','bridge','river'],
      blanks: ['cows','rock','grass'],
      mcq: [
        { q: { en: 'Where does Pema live?', ne: 'पेमा कहाँ बस्छिन्?' }, correct: 'In a small village in Rasuwa', wrong: ['In a big city in Kathmandu', 'On a ship in the sea'] },
        { q: { en: 'Where was the calf lost?', ne: 'बाच्छो कहाँ हरायो?' }, correct: 'Near the river', wrong: ['In the school', 'In the market'] },
        { q: { en: 'Why did Pema call her father?', ne: 'पेमाले बुबालाई किन बोलाइन्?' }, correct: 'To help take the calf home', wrong: ['To buy a new bell', 'To go to school'] },
        { q: { en: "How did Pema's mother feel?", ne: 'पेमाकी आमा कस्तो भइन्?' }, correct: 'Pleased', wrong: ['Angry', 'Sleepy'] }
      ],
      shorts: [
        { q: { en: 'What did Pema hear that helped her search?', ne: 'खोज्न मद्दत गर्ने के सुनिन्?' }, model: 'She listened for the sound of a bell.', keywords: ['bell', 'sound'] },
        { q: { en: 'How did the calf feel when Pema found it?', ne: 'पेमाले बाच्छो भेट्दा त्यो कस्तो थियो?' }, model: 'It was shivering and hungry.', keywords: ['shiver', 'hungry'] },
        { q: { en: 'What did Pema do after she found the calf?', ne: 'बाच्छो भेटेपछि पेमाले के गरिन्?' }, model: 'She gave it warm grass and called her father.', keywords: ['grass', 'father'] },
        { q: { en: 'Why did Pema feel proud?', ne: 'पेमा किन गर्वित भइन्?' }, model: 'She was kind and patient and helped the calf get home.', keywords: ['kind', 'patient', 'home'] }
      ]
    },
    {
      id: 'asha-market',
      title: { ne: 'आशाको हाट दिन', en: "Asha's market day" },
      text: 'Asha lives in Darchula with her grandmother. On Saturday, they walk to the weekly [[1]] near the bus stop. Asha has Rs. 50 in her purse. She wants to buy three oranges and one notebook. An orange costs Rs. 5, and a notebook costs Rs. 25. Asha counts her [[2]] carefully. She pays for the oranges first and then for the notebook. Her grandmother helps her check the change. At home, Asha keeps the Rs. 10 left over in a small [[3]].',
      bank: ['market','money','box','river','flower'],
      blanks: ['market','money','box'],
      mcq: [
        { q: { en: 'How much money does Asha have?', ne: 'आशासँग कति पैसा छ?' }, correct: 'Rs. 50', wrong: ['Rs. 25', 'Rs. 15'] },
        { q: { en: 'How much does one orange cost?', ne: 'एउटा सुन्तलाको मूल्य कति हो?' }, correct: 'Rs. 5', wrong: ['Rs. 10', 'Rs. 25'] },
        { q: { en: 'How much money is left after shopping?', ne: 'किनमेलपछि कति पैसा बाँकी छ?' }, correct: 'Rs. 10', wrong: ['Rs. 5', 'Rs. 25'] },
        { q: { en: 'Who helps Asha check the change?', ne: 'आशालाई बाँकी पैसा जाँच्न कसले मद्दत गर्छ?' }, correct: 'Her grandmother', wrong: ['Her teacher', 'Her brother'] }
      ],
      shorts: [
        { q: { en: 'Where does Asha live?', ne: 'आशा कहाँ बस्छिन्?' }, model: 'Asha lives in Darchula with her grandmother.', keywords: ['darchula'] },
        { q: { en: 'What did Asha buy?', ne: 'आशाले के किनिन्?' }, model: 'She bought three oranges and one notebook.', keywords: ['orange', 'notebook'] },
        { q: { en: 'Why does Asha count her money carefully?', ne: 'आशा किन पैसा ध्यानपूर्वक गन्छिन्?' }, model: 'So she can pay correctly and know how much is left.', keywords: ['pay', 'left'] },
        { q: { en: 'Who walks with Asha on Saturday?', ne: 'शनिबार आशासँग कसले हिँड्छ?' }, model: 'Her grandmother walks with her.', keywords: ['grandmother'] }
      ]
    },
    {
      id: 'school-bell',
      title: { ne: 'विद्यालयको पुरानो घण्टी', en: 'The old bell at school' },
      text: 'Our school has an old [[1]] near the gate. Every morning, the bell rings at eight o\'clock. Students line up in neat [[2]] and sing a short prayer. Last week, the bell stopped ringing because the rope was broken. Our teacher, Mr. Thapa, asked the older students to repair it. Bikash tied a new [[3]] to the bell, and Sunita cleaned the metal with a soft cloth. The next morning, the bell rang loudly again. Everyone clapped. We learned that when we help each other, our school becomes a happy place.',
      bank: ['bell','rows','rope','cloth','gate'],
      blanks: ['bell','rows','rope'],
      mcq: [
        { q: { en: 'What time does the bell ring?', ne: 'घण्टी कति बजे बज्छ?' }, correct: 'At eight o\'clock', wrong: ['At six o\'clock', 'At noon'] },
        { q: { en: 'Why did the bell stop ringing?', ne: 'घण्टी किन बज्न छोड्यो?' }, correct: 'The rope was broken', wrong: ['It was raining', 'The teacher was sick'] },
        { q: { en: 'Who cleaned the metal?', ne: 'धातु कसले सफा गरिन्?' }, correct: 'Sunita', wrong: ['Bikash', 'Mr. Thapa'] },
        { q: { en: 'What did the students learn?', ne: 'विद्यार्थीले के सिके?' }, correct: 'Helping each other makes school happy', wrong: ['Bells are very expensive', 'Ropes are dangerous'] }
      ],
      shorts: [
        { q: { en: 'What do students do after the bell rings?', ne: 'घण्टी बजेपछि विद्यार्थीले के गर्छन्?' }, model: 'They line up in neat rows and sing a short prayer.', keywords: ['line', 'prayer'] },
        { q: { en: 'How did the bell ring again the next morning?', ne: 'भोलिपल्ट घण्टी फेरि कस्तो बज्यो?' }, model: 'It rang loudly again, and everyone clapped.', keywords: ['loud', 'clap'] },
        { q: { en: 'How did Sunita help?', ne: 'सुनिताले कसरी मद्दत गरिन्?' }, model: 'She cleaned the metal with a soft cloth.', keywords: ['clean', 'cloth'] },
        { q: { en: 'Who is Mr. Thapa in the story?', ne: 'कथामा श्री थापा को हुन्?' }, model: 'He is our teacher.', keywords: ['teacher'] }
      ]
    },
    {
      id: 'tihar-lamps',
      title: { ne: 'तिहारका दियो', en: 'Tihar lamps at home' },
      text: 'During Tihar, Nita\'s family cleans the house and makes it bright. Nita and her brother make small clay lamps called diyo. They fill each lamp with [[1]] and place a cotton wick inside. In the evening, the whole family lights the lamps outside the [[2]]. The lights look like tiny [[3]]. Nita\'s uncle sings a song for Laxmi, the goddess of wealth. Then the children play a card game with their cousins. Nita feels warm and happy because her family is together.',
      bank: ['oil','door','stars','sugar','drum'],
      blanks: ['oil','door','stars'],
      mcq: [
        { q: { en: "What is Nita's family doing during Tihar?", ne: 'तिहारमा नीताको परिवार के गर्छ?' }, correct: 'Cleaning the house and making it bright', wrong: ['Going to the hospital', 'Building a bridge'] },
        { q: { en: 'What is the name of the clay lamp?', ne: 'माटोको दियोको नाम के हो?' }, correct: 'Diyo', wrong: ['Lota', 'Kettle'] },
        { q: { en: 'When do they light the lamps?', ne: 'तिनीहरूले दियो कहिले बाल्छन्?' }, correct: 'In the evening', wrong: ['At midnight', 'In the morning'] },
        { q: { en: 'Who sings a song for Laxmi?', ne: 'लक्ष्मीका लागि गीत कसले गाउँछ?' }, correct: "Nita's uncle", wrong: ['The children', 'Their cousins'] }
      ],
      shorts: [
        { q: { en: 'What do Nita and her brother make?', ne: 'नीता र उनको भाइले के बनाउँछन्?' }, model: 'They make small clay lamps called diyo.', keywords: ['lamp', 'clay'] },
        { q: { en: 'What do they put in each lamp?', ne: 'प्रत्येक दियोमा तिनीहरू के राख्छन्?' }, model: 'They put oil and a cotton wick in each lamp.', keywords: ['oil', 'wick'] },
        { q: { en: 'What game do the children play?', ne: 'बालबालिकाले कुन खेल खेल्छन्?' }, model: 'They play a card game with their cousins.', keywords: ['card', 'game'] },
        { q: { en: 'How does Nita feel at the end, and why?', ne: 'अन्तमा नीता कस्तो महसुस गर्छिन्, र किन?' }, model: 'She feels warm and happy because her family is together.', keywords: ['happy', 'together'] }
      ]
    },
    {
      id: 'dashain-grandma',
      title: { ne: 'दशैंमा हजुरआमाको घर', en: "Dashain at grandmother's house" },
      text: 'Dashain is a long festival, and this year Ram travelled to his grandmother\'s village. On the first day, the family washed the windows and cleaned the courtyard. Ram helped his uncle fly a bright [[1]] over the fields. His grandmother cooked rice, lentil soup and sweet sel [[2]]. In the evening, elders gave [[3]] and blessings to the young. Ram received a new shirt and a small gift of money. He felt grateful and thanked everyone for the gift.',
      bank: ['kite','roti','tika','drum','flute'],
      blanks: ['kite','roti','tika'],
      mcq: [
        { q: { en: 'What kind of festival is Dashain in this story?', ne: 'यस कथामा दशैं कस्तो चाड हो?' }, correct: 'A long festival', wrong: ['A short school test', 'A sports match'] },
        { q: { en: 'Where did Ram travel?', ne: 'राम कहाँ गए?' }, correct: "To his grandmother's village", wrong: ['To a big city', 'To the market'] },
        { q: { en: 'What did the elders give to the young?', ne: 'बडाबडीले सानाहरूलाई के दिए?' }, correct: 'Tika and blessings', wrong: ['Homework and books', 'A bus ticket'] },
        { q: { en: 'What did Ram receive?', ne: 'रामले के पाए?' }, correct: 'A new shirt and some money', wrong: ['A bicycle', 'A football'] }
      ],
      shorts: [
        { q: { en: 'What did the family do on the first day?', ne: 'पहिलो दिन परिवारले के गर्‍यो?' }, model: 'They washed the windows and cleaned the courtyard.', keywords: ['window', 'courtyard'] },
        { q: { en: 'What did Ram do with his uncle?', ne: 'रामले काकासँग के गरे?' }, model: 'He helped his uncle fly a bright kite.', keywords: ['kite', 'fly'] },
        { q: { en: 'What food did the grandmother cook?', ne: 'हजुरआमाले कुन खाना पकाउनुभयो?' }, model: 'She cooked rice, lentil soup and sel roti.', keywords: ['rice', 'soup'] },
        { q: { en: 'How did Ram feel about the gift?', ne: 'उपहारको बारेमा रामलाई कस्तो लाग्यो?' }, model: 'He felt grateful and thanked everyone.', keywords: ['grateful', 'thank'] }
      ]
    },
    {
      id: 'rainy-day',
      title: { ne: 'भिजेको दिन', en: 'A rainy day' },
      text: 'It rained all morning in Darchula. Sita forgot her [[1]] at home, so she ran to school with her schoolbag over her head. Water splashed on her [[2]] and her socks became wet. Her friend Gita shared a large one with her. They walked together and talked about their favourite songs. At school, the teacher gave them warm [[3]] and a clean towel. Sita smiled and said, "Thank you for helping me, Gita." Their friendship grew stronger that day.',
      bank: ['umbrella','shoes','tea','bread','hat'],
      blanks: ['umbrella','shoes','tea'],
      mcq: [
        { q: { en: 'Why did Sita run to school with her bag over her head?', ne: 'सीता किन झोला टाउकोमाथि राखेर विद्यालय दौडिइन्?' }, correct: 'She forgot her umbrella', wrong: ['She missed the bus', 'She wanted to swim'] },
        { q: { en: "What happened to Sita's socks?", ne: 'सीताका मोजा के भयो?' }, correct: 'They became wet', wrong: ['They became new', 'They were lost'] },
        { q: { en: 'Who shared a large umbrella with Sita?', ne: 'सीतासँग ठूलो छाता कसले बाँड्यो?' }, correct: 'Gita', wrong: ['The teacher', 'Her mother'] },
        { q: { en: 'How did Sita feel?', ne: 'सीता कस्ती भइन्?' }, correct: 'Grateful', wrong: ['Angry', 'Bored'] }
      ],
      shorts: [
        { q: { en: 'What was the weather like in the morning?', ne: 'बिहान मौसम कस्तो थियो?' }, model: 'It rained all morning.', keywords: ['rain'] },
        { q: { en: 'How did Sita protect her head on the way?', ne: 'बाटोमा सीताले टाउको कसरी बचाइन्?' }, model: 'She used her schoolbag to cover her head.', keywords: ['schoolbag'] },
        { q: { en: 'What did the teacher give them?', ne: 'शिक्षकले तिनीहरूलाई के दिनुभयो?' }, model: 'The teacher gave them warm tea and a clean towel.', keywords: ['tea', 'towel'] },
        { q: { en: 'What did Sita learn about Gita?', ne: 'सीताले गीताको बारेमा के सिकिन्?' }, model: 'Gita is a kind and helpful friend.', keywords: ['kind', 'help'] }
      ]
    }
  ]
};
})(typeof window !== 'undefined' ? window : globalThis);
