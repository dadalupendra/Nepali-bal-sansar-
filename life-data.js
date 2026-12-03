/* Child-friendly, editable learning content. No targeted ads, login, or personal data. */
/* item fields: [emoji, English title, Nepali title, English explanation, Nepali explanation, 3D model, minAge] */
window.LIFE_CONTENT = [
{ id:'food', en:'What to eat', ne:'के खाने?', icon:'🥗', introEn:'Eat different kinds of nourishing food.', introNe:'विभिन्न प्रकारका पोषिलो खाना खाऔँ।', items:[
['🥗','Colorful vegetables','रङ्गीचङ्गी तरकारी','Vegetables provide nutrients. Try different colors over the week.','तरकारीले पोषक तत्त्व दिन्छ। हप्ताभरि विभिन्न रङका तरकारी खाऔँ।','vegetables',4],
['🍎','Fresh fruit','ताजा फलफूल','Choose a variety of fruit. Wash it before eating.','विभिन्न फलफूल खाऔँ। खानुअघि धोऔँ।','fruit',4],
['🍚','Rice, roti and whole grains','भात, रोटी र अन्न','Grains give energy for learning and play. Include whole grains when possible.','अन्नले सिक्न र खेल्न ऊर्जा दिन्छ। सम्भव भए साबुत अन्न पनि खाऔँ।','rice',4],
['🥚','Protein foods','प्रोटिनयुक्त खाना','Beans, lentils, eggs, fish or other suitable protein foods help the body grow.','दाल, गेडागुडी, अण्डा, माछा वा उपयुक्त प्रोटिनयुक्त खानाले शरीरको वृद्धि सघाउँछ।','egg',4],
['🥛','Milk or suitable alternatives','दूध वा उपयुक्त विकल्प','Dairy or fortified alternatives can provide useful nutrients; ask an adult about allergies and needs.','दूध वा पोषक तत्त्व थपिएका विकल्प उपयोगी हुन सक्छन्। एलर्जी भए ठूलालाई भनौँ।','milk',4],
['💧','Drink water','पानी पिऔँ','Drink water regularly, especially when active or thirsty. Choose water over sugary drinks often.','तिर्खा लाग्दा र खेल्दा नियमित पानी पिऔँ। गुलियो पेयभन्दा पानी रोजौँ।','water',4]
]},
{ id:'meals', en:'When and how to eat', ne:'कहिले र कसरी खाने?', icon:'🍽️', introEn:'Use a flexible family meal routine; no single clock time suits every child.',introNe:'परिवारअनुसार खाना खाने तालिका फरक हुन्छ; एउटै समय सबैका लागि अनिवार्य हुँदैन।',items:[
['🌅','Breakfast after waking','उठेपछि बिहानको खाना','Start the day with a nourishing breakfast before school or morning activities.','विद्यालय वा बिहानको कामअघि पोषिलो नास्ता खाऔँ।','rice',4],
['☀️','Lunch around midday','दिउँसो खाना','Eat lunch as part of your family or school routine.','विद्यालय वा घरको तालिकाअनुसार दिउँसो खाना खाऔँ।','plate',4],
['🍌','Snack when needed','आवश्यक पर्दा खाजा','Fruit, yogurt or other suitable snacks can help between meals.','खानाबीच भोक लागे फलफूल, दही वा उपयुक्त खाजा खाऔँ।','fruit',4],
['🌙','Dinner with family','परिवारसँग बेलुकाको खाना','Have a balanced evening meal at a time that works with your sleep routine.','सुत्ने तालिका मिलाएर परिवारसँग सन्तुलित बेलुकाको खाना खाऔँ।','plate',4],
['🧼','Wash hands before eating','खानुअघि हात धुने','Wash hands with soap and safe water before handling food.','खाना छुनुअघि साबुन र सफा पानीले हात धोऔँ।','soap',4],
['🍽️','Sit, chew, and notice hunger','बसेर बिस्तारै खाने','Sit safely, chew well, and stop when comfortably full; never force yourself to finish.','सुरक्षित बसेर राम्ररी चपाऔँ र अघाएपछि रोकिऔँ; जबरजस्ती नसकौँ।','plate',4]
]},
{ id:'day', en:'Daily routine', ne:'दैनिक दिनचर्या',icon:'⏰',introEn:'Simple routines make time for food, school, play and rest.',introNe:'खाना, विद्यालय, खेल र आरामलाई समय दिने बानी बसालौँ।',items:[
['🌅','Wake up and get ready','उठेर तयार हुने','Wake up at a regular time that allows enough sleep.','पर्याप्त निद्रा पुग्ने गरी नियमित समयमा उठौँ।','clock',4],
['🪥','Brush teeth','दाँत माझ्ने','Brush teeth twice each day using age-appropriate fluoride toothpaste with adult help as needed.','दिनमा दुईपटक उपयुक्त फ्लोराइडयुक्त मञ्जनले दाँत माझौँ; आवश्यक परे ठूलोको सहयोग लिऔँ।','toothbrush',4],
['🎒','Go to school ready','विद्यालयका लागि तयार','Check your bag, books and water bottle with an adult.','ठूलासँग झोला, किताब र पानीको बोतल जाँचौँ।','bag',4],
['🏃','Make time for play','खेल्न समय दिने','Move, play and enjoy outdoor activity in a safe place.','सुरक्षित ठाउँमा हिँडौँ, खेलौँ र बाहिर समय बिताऔँ।','ball',4],
['📚','Read a little every day','हरेक दिन केही पढ्ने','Read or listen to a story at a time that fits your day.','आफूलाई मिल्ने समयमा कथा पढौँ वा सुनौँ।','book',4],
['🌙','Prepare for bedtime','सुत्ने तयारी','Put away screens, tidy up and follow a calming bedtime routine.','मोबाइल पन्छाएर, सामान मिलाएर शान्त रूपमा सुत्न तयार होऔँ।','bed',4]
]},
{ id:'clean',en:'Cleanliness and health',ne:'सरसफाइ र स्वास्थ्य',icon:'🧼',introEn:'Small hygiene habits help lower the spread of germs.',introNe:'साना सरसफाइका बानीले कीटाणु फैलन कम गर्न सघाउँछ।',items:[
['🧼','Wash hands with soap','साबुनले हात धुने','Wash after using the toilet, after outdoor play and before eating.','शौचालयपछि, बाहिर खेलेपछि र खानाअघि साबुनले हात धोऔँ।','soap',4],
['🪥','Care for your teeth','दाँतको हेरचाह','Brush morning and night. Ask an adult for regular dental care.','बिहान–बेलुका दाँत माझौँ। दाँत जाँचबारे ठूलालाई भनौँ।','toothbrush',4],
['🚿','Keep the body clean','शरीर सफा राख्ने','Bathe as needed and wear clean clothes.','आवश्यकताअनुसार नुहाऔँ र सफा लुगा लगाऔँ।','water',4],
['🤧','Cover coughs and sneezes','खोक्दा मुख छोप्ने','Use your elbow or a tissue, then wash your hands.','कुहिनो वा टिस्युले मुख छोपौँ, अनि हात धोऔँ।','soap',4],
['🍎','Clean food and water','सफा खाना र पानी','Wash produce and drink safe water. Ask an adult to prepare food safely.','फलफूल धोऔँ र सुरक्षित पानी पिऔँ। खाना तयारीमा ठूलाको सहयोग लिऔँ।','fruit',4]
]},
{ id:'screen',en:'Mobile and screen habits',ne:'मोबाइल र स्क्रिन बानी',icon:'📱',introEn:'Screens can help learning but too much or unsuitable content can crowd out sleep, play and family time.',introNe:'स्क्रिनबाट सिक्न सकिन्छ, तर धेरै वा अनुपयुक्त प्रयोगले निद्रा, खेल र परिवारको समय घटाउन सक्छ।',items:[
['📱','Use with a trusted adult','विश्वासिलो ठूलासँग चलाउने','Choose age-appropriate learning activities with a parent or caregiver.','अभिभावकसँग उमेरअनुसार सिक्ने सामग्री छानौँ।','phone',4],
['👀','Rest your eyes','आँखालाई आराम दिने','After about 20 minutes, look away at something far for around 20 seconds.','लगभग २० मिनेटपछि करिब २० सेकेन्ड टाढा हेरौँ।','eyes',4],
['😴','Keep screens away at bedtime','सुत्नुअघि मोबाइल हटाउने','Make bedtime screen-free to help keep a healthy sleep routine.','स्वस्थ निद्राको बानीका लागि सुत्नुअघि स्क्रिनबाट टाढा बसौँ।','bed',4],
['🏃','Balance screens with play','मोबाइल र खेलको सन्तुलन','Spend time moving, reading, sleeping and talking to family—not only on screens.','मोबाइल मात्रै होइन, खेल, पढाइ, निद्रा र परिवारसँग कुरा गर्ने समय राखौँ।','ball',4],
['🔐','Do not share private details','व्यक्तिगत कुरा नपठाउने','Never share your home address, school, password or photos with strangers online.','अनलाइन अपरिचितलाई ठेगाना, विद्यालय, पासवर्ड वा फोटो नपठाऔँ।','lock',7],
['🙋','Tell an adult if something scares you','डर लागे ठूलालाई भन्ने','If an online message or video worries you, stop and tell a trusted adult.','अनलाइन सामग्रीले डर लागे बन्द गरेर विश्वासिलो ठूलालाई भनौँ।','people',4]
]},
{ id:'books',en:'Books and learning',ne:'किताब र सिकाइ',icon:'📚',introEn:'Reading can build vocabulary, comprehension and imagination. It does not guarantee a particular future career.',introNe:'पढाइले शब्दभण्डार, बुझाइ र कल्पनाशक्ति बढाउन सघाउन सक्छ। कुनै निश्चित भविष्य वा जागिरको ग्यारेन्टी गर्दैन।',items:[
['📚','Read together','सँगै किताब पढ्ने','Read with a parent, teacher or friend and talk about the pictures.','अभिभावक, शिक्षक वा साथीसँग चित्र हेर्दै पढौँ।','book',4],
['❓','Ask about new words','नयाँ शब्द सोध्ने','When you find a new word, ask its meaning and use it in a sentence.','नयाँ शब्दको अर्थ सोधौँ र वाक्यमा प्रयोग गरौँ।','book',4],
['🖍️','Draw what you read','पढेको चित्र बनाउने','After reading a story, draw or tell your favorite part.','कथा पढेपछि मन परेको भागको चित्र बनाऔँ वा सुनाऔँ।','pencil',4],
['🔍','Be curious','जिज्ञासु बन्ने','Ask how and why; check answers with trusted adults and books.','कसरी र किन भनेर सोधौँ; पुस्तक र ठूलासँग बुझौँ।','light',7],
['🎓','Practice many skills','धेरै सीप सिक्ने','Reading, play, kindness and practice can all support learning over time.','पढाइ, खेल, दयालु बानी र अभ्यासले समयसँगै सिकाइलाई सहयोग गर्छन्।','school',7],
['🌱','Your future has many possibilities','भविष्यका धेरै सम्भावना','No book can predict your future. Exploring interests can help you discover what you enjoy.','कुनै किताबले भविष्य ठोकुवा गर्दैन। रुचि खोज्दै जाँदा के मन पर्छ थाहा हुन्छ।','star',10]
]},
{ id:'sleep',en:'Sleep and rest',ne:'निद्रा र आराम',icon:'🛏️',introEn:'Most 4–5-year-olds need 10–13 hours including naps; children 6–12 generally need 9–12 hours per day.',introNe:'प्रायः ४–५ वर्षका बालबालिकालाई झप्कीसहित १०–१३ घण्टा र ६–१२ वर्षकालाई दिनमा ९–१२ घण्टा निद्रा आवश्यक हुन्छ।',items:[
['🌙','Regular bedtime','नियमित सुत्ने समय','Try to sleep and wake at similar times each day.','हरेक दिन सकेसम्म मिल्दो समयमा सुतौँ र उठौँ।','clock',4],
['🛏️','Quiet sleep space','शान्त सुत्ने ठाउँ','A comfortable, quiet space can help you rest.','आरामदायी, शान्त ठाउँमा सुत्दा आराम मिल्छ।','bed',4],
['📵','Screens outside bedtime','सुत्नुअघि स्क्रिन नहेर्ने','Put away phones and tablets before bedtime.','सुत्नुअघि मोबाइल वा ट्याब्लेट पन्छाऔँ।','phone',4],
['📖','Calm bedtime story','सुत्नुअघि कथा','Try a short, relaxing story or conversation with family.','परिवारसँग छोटो कथा वा शान्त कुराकानी गरौँ।','book',4],
['🗣️','Tell an adult if sleep is difficult','निद्रा नलागे ठूलालाई भन्ने','If you often cannot sleep, tell a parent or caregiver.','बारम्बार निद्रा नलागे अभिभावकलाई भनौँ।','people',4]
]},
{ id:'move',en:'Play and movement',ne:'खेल र शारीरिक गतिविधि',icon:'⚽',introEn:'Move in ways you enjoy, with age-appropriate and safe play.',introNe:'आफूलाई मन पर्ने तरिकाले सुरक्षित र उमेरअनुसार खेलौँ।',items:[
['🏃','Run and play','दौडने र खेल्ने','Active games can support fitness and coordination.','सक्रिय खेलले तन्दुरुस्ती र शरीरको तालमेलमा सहयोग गर्छ।','ball',4],
['🚶','Walk with family','परिवारसँग हिँड्ने','Try walks and explore safe outdoor spaces together.','परिवारसँग हिँडौँ र सुरक्षित बाहिरी ठाउँ हेरौँ।','tree',4],
['🕺','Dance and stretch','नाच्ने र तन्किने','Move to music and stretch gently when comfortable.','सङ्गीतमा नाचौँ र सहज भए हल्का तन्किऔँ।','ball',4],
['🪖','Use safety gear','सुरक्षाका सामान लगाउने','Wear a suitable helmet when cycling or skating.','साइकल वा स्केटिङ गर्दा उपयुक्त हेल्मेट लगाऔँ।','helmet',4],
['🧃','Water and rest breaks','पानी र आराम','Drink water and rest when you are hot, tired or thirsty.','गर्मी, थकाइ वा तिर्खामा पानी पिऔँ र आराम गरौँ।','water',4]
]},
{ id:'safe',en:'Safety at home and outside',ne:'घर र बाहिर सुरक्षा',icon:'🚦',introEn:'Practice simple safety rules with a trusted adult.',introNe:'विश्वासिलो ठूलासँग सामान्य सुरक्षा नियम अभ्यास गरौँ।',items:[
['🚦','Cross roads safely','सडक सुरक्षित काट्ने','Stop, look both ways and cross with a responsible adult where needed.','रोकेर दुवैतिर हेरौँ र आवश्यक परे ठूलासँग सडक काटौँ।','traffic',4],
['🔥','Stay away from hot things','तातो वस्तुबाट टाढा','Stoves, hot water and fire can burn. Ask an adult for help.','चुलो, तातो पानी र आगोले पोल्न सक्छ। ठूलाको मद्दत लिऔँ।','fire',4],
['💊','Never take unknown medicine','नचिनेको औषधि नखाने','Only take medicines given by a responsible adult following professional instructions.','जिम्मेवार ठूलाले स्वास्थ्यकर्मीको निर्देशनअनुसार दिएको औषधि मात्र लिऔँ।','firstaid',4],
['🆘','Ask a trusted adult for help','विश्वासिलो ठूलासँग मद्दत','If lost, hurt or unsafe, tell a trusted adult or nearby appropriate helper.','हराए, चोट लागे वा असुरक्षित भए विश्वासिलो ठूलो वा उपयुक्त सहयोगीलाई भनौँ।','people',4],
['👋','Know your trusted helpers','आफ्ना सहयोगी चिन्ने','Learn whom to contact in an emergency with your caregiver.','आपत् पर्दा कसलाई सम्पर्क गर्ने भनेर अभिभावकसँग सिकौँ।','firstaid',7],
['🚫','Respect personal boundaries','व्यक्तिगत सीमा बुझ्ने','You can say no to unwanted touch and tell a trusted adult.','मन नपर्ने स्पर्शलाई “हुँदैन” भन्न सक्छौँ र विश्वासिलो ठूलालाई भनौँ।','shield',7]
]},
{ id:'feel',en:'Feelings and confidence',ne:'भावना र आत्मविश्वास',icon:'💛',introEn:'Every feeling matters. Learn safe ways to express it.',introNe:'सबै भावना महत्त्वपूर्ण छन्। सुरक्षित रूपमा व्यक्त गर्न सिकौँ।',items:[
['😊','Name your feelings','आफ्नो भावना चिन्ने','Try saying “I feel happy, sad, angry or worried.”','“म खुसी, दुःखी, रिसाएको वा चिन्तित छु” भनेर भनौँ।','face',4],
['🌬️','Pause when upset','मन दुख्दा केही शान्त हुने','Take a gentle breath and ask for help if you need it.','हल्का सास फेरेर शान्त होऔँ; आवश्यक परे मद्दत मागौँ।','heart',4],
['🤝','Talk to someone you trust','विश्वासिलो मान्छेसँग कुरा','Share worries with a parent, caregiver or teacher.','चिन्ता अभिभावक, हेरचाहकर्ता वा शिक्षकसँग बाँडौँ।','people',4],
['🌱','Mistakes help us practice','गल्तीबाट सिक्ने','It is okay to make mistakes while learning. Try again with support.','सिक्दा गल्ती हुन सक्छ। सहयोग लिएर फेरि प्रयास गरौँ।','star',4],
['❤️','Be kind to yourself','आफूप्रति दयालु','Everyone learns at a different pace; avoid comparing yourself to others.','सबैको सिक्ने गति फरक हुन्छ; अरूसँग तुलना नगरौँ।','heart',7]
]},
{ id:'social',en:'Kindness and friendship',ne:'साथी र राम्रो व्यवहार',icon:'🤝',introEn:'Practice kindness, listening and cooperation.',introNe:'दयालु व्यवहार, सुन्ने बानी र मिलेर काम गर्ने अभ्यास गरौँ।',items:[
['🙏','Please and thank you','कृपया र धन्यवाद','Use polite words and appreciate others.','विनम्र शब्द प्रयोग गरौँ र अरूको कदर गरौँ।','people',4],
['👂','Listen when others speak','अरूको कुरा सुन्ने','Take turns and let others finish talking.','पालो पर्खौँ र अरूको कुरा पूरा सुन्न दिऔँ।','face',4],
['🧸','Share and take turns','साझेदारी र पालो','Practice sharing toys and respecting other people’s choices.','खेलौना बाँड्न र अरूको चाहनाको सम्मान गर्न सिकौँ।','toy',4],
['🤲','Help when you can','सक्दा सहयोग गर्ने','Offer simple help without putting yourself at risk.','आफू जोखिममा नपरी सानो सहयोग गरौँ।','people',4],
['🚫','Say no to bullying','हेपाइविरुद्ध बोल्ने','Do not hurt or bully others; tell a trusted adult if it happens.','अरूलाई नहेपौँ; कसैले हेपे विश्वासिलो ठूलालाई भनौँ।','shield',7]
]},
{ id:'school',en:'School and study',ne:'विद्यालय र पढाइ',icon:'🎒',introEn:'Build gentle learning habits and ask for help.',introNe:'सजिला अध्ययन बानी बसालौँ र सहयोग मागौँ।',items:[
['🎒','Pack school supplies','झोला तयार गर्ने','Check your books, notebook and supplies with an adult.','किताब, कापी र सामान ठूलासँग मिलाऔँ।','bag',4],
['✏️','Practice writing','लेख्ने अभ्यास गर्ने','Try letters and numbers a little at a time.','अक्षर र अङ्क विस्तारै लेख्ने अभ्यास गरौँ।','pencil',4],
['❓','Ask questions','प्रश्न सोध्ने','Ask a teacher when something is not clear.','नबुझेको कुरा शिक्षकलाई सोधौँ।','light',4],
['🧩','Solve small problems','सानो समस्या समाधान गर्ने','Try different ideas and learn from mistakes.','विभिन्न उपाय प्रयास गरौँ र गल्तीबाट सिकौँ।','light',7],
['⏰','Take breaks while studying','पढ्दा बीचमा आराम','Short breaks can make study more comfortable.','बीचबीचमा आराम गर्दा पढाइ सहज हुन सक्छ।','clock',4]
]},
{ id:'online',en:'Digital safety',ne:'इन्टरनेटमा सुरक्षा',icon:'🔐',introEn:'Use safe websites with adults and protect private information.',introNe:'ठूलासँग सुरक्षित वेबसाइट चलाऔँ र व्यक्तिगत जानकारी जोगाऔँ।',items:[
['👪','Browse with a caregiver','ठूलासँग इन्टरनेट चलाउने','Ask a trusted adult to help choose apps, videos and websites.','एप, भिडियो र वेबसाइट छान्दा ठूलाको सहयोग लिऔँ।','phone',4],
['🔒','Keep passwords private','पासवर्ड गोप्य राख्ने','Share passwords only with your parent or trusted caregiver when appropriate.','पासवर्ड आवश्यक परे अभिभावक वा हेरचाहकर्ताबाहेक अरूलाई नदिऔँ।','lock',7],
['📷','Ask before sharing a picture','फोटो पठाउनुअघि सोध्ने','Get adult permission before uploading photos or videos.','फोटो वा भिडियो अपलोड गर्नुअघि अभिभावकलाई सोधौँ।','phone',7],
['👤','Do not meet online strangers','अनलाइन अपरिचितसँग नभेट्ने','Never arrange a meeting with someone you know only online; tell an adult.','अनलाइनमा मात्र चिनेकासँग भेट्ने योजना नगरौँ; ठूलालाई भनौँ।','shield',7],
['🛑','Pause if content feels wrong','गलत सामग्री देखे रोक्ने','Close upsetting content and tell a trusted adult; do not reply to threats.','डर लाग्ने सामग्री बन्द गरेर ठूलालाई भनौँ; धम्कीको जवाफ नदिऔँ।','shield',4]
]},
{ id:'life',en:'Useful life skills',ne:'दैनिक उपयोगी सीप',icon:'🏡',introEn:'Practice helpful tasks with the right adult supervision.',introNe:'उपयुक्त ठूलोको निगरानीमा दैनिक उपयोगी काम सिकौँ।',items:[
['🧹','Tidy your space','आफ्नो ठाउँ मिलाउने','Put away toys and books after use.','खेलेपछि खेलौना र पढेपछि किताब मिलाऔँ।','broom',4],
['👕','Get dressed','लुगा लगाउने','Practice putting on suitable clothes and shoes.','उपयुक्त लुगा र जुत्ता लगाउन अभ्यास गरौँ।','shirt',4],
['🍽️','Set the table safely','खाने ठाउँ मिलाउने','Help put out safe plates and spoons; let adults handle hot or sharp items.','सुरक्षित थाल र चम्चा मिलाऔँ; तातो वा धारिलो सामान ठूलाले सम्हालून्।','plate',4],
['💰','Understand money','पैसाको अर्थ बुझ्ने','Learn saving, spending and asking adults before buying.','बचत र खर्च बुझौँ अनि सामान किन्नुअघि ठूलालाई सोधौँ।','coins',7],
['📅','Plan small tasks','सानो कामको योजना','Make a short plan for homework, play and rest.','गृहकार्य, खेल र आरामको सानो योजना बनाऔँ।','clock',7],
['🧑‍🍳','Cook only with adult help','ठूलासँग मात्र खाना बनाउने','Keep away from knives, heat and electricity unless an adult guides you.','ठूलाको निर्देशनबिना चक्कु, आगो र बिजुलीबाट टाढा बसौँ।','plate',7]
]},
{ id:'earth',en:'Nature and environment',ne:'प्रकृति र वातावरण',icon:'🌳',introEn:'Care for animals, plants and shared spaces.',introNe:'जनावर, बिरुवा र साझा ठाउँको ख्याल गरौँ।',items:[
['🌳','Care for plants','बिरुवाको हेरचाह','Water plants when needed with adult guidance.','आवश्यक परे ठूलोको निर्देशनमा बिरुवालाई पानी दिऔँ।','tree',4],
['🗑️','Put litter in bins','फोहोर डस्टबिनमा','Keep home, school and parks clean.','घर, विद्यालय र पार्क सफा राखौँ।','bin',4],
['🐦','Be gentle with animals','जनावरसँग नम्र हुने','Do not touch unfamiliar animals without adult permission.','ठूलाको अनुमति बिना नचिनेका जनावर नछोऔँ।','animal',4],
['💧','Save clean water','पानीको बचत','Turn taps off when finished and use water carefully.','पानी प्रयोग सकेपछि धारा बन्द गरौँ।','water',4],
['🌱','Enjoy outdoor nature','प्रकृति हेर्ने','Look at trees, birds and clouds with a trusted adult.','विश्वासिलो ठूलासँग रुख, चरा र बादल हेरौँ।','tree',4]
]},
{ id:'future',en:'Growing up and future skills',ne:'ठूलो हुँदा चाहिने सीप',icon:'🚀',introEn:'Good habits can support learning and wellbeing; nobody can predict a child’s future.',introNe:'राम्रा बानीले सिकाइ र स्वास्थ्यमा सहयोग गर्न सक्छन्; कसैले भविष्य ठ्याक्कै बताउन सक्दैन।',items:[
['📚','Reading opens new ideas','पढाइले नयाँ विचार दिन्छ','Stories and books can develop language and understanding over time.','कथा र पुस्तकले समयसँगै भाषा र बुझाइलाई सहयोग गर्न सक्छन्।','book',4],
['🧩','Thinking helps problem solving','सोचेर समाधान खोज्ने','Trying different ideas helps you practice solving problems.','विभिन्न उपाय सोच्दा समस्या समाधान गर्ने अभ्यास हुन्छ।','light',7],
['🧪','Explore interests','रुचि पत्ता लगाउने','Try art, music, sport, science and books to see what you enjoy.','चित्रकला, सङ्गीत, खेल, विज्ञान र किताबबाट आफ्नो रुचि खोजौँ।','star',7],
['🤝','Teamwork matters','मिलेर काम गर्न सिक्ने','Listen, share and work with people with different skills.','अरूको कुरा सुन्न, बाँड्न र फरक सीप भएका मानिससँग मिलेर काम गर्न सिकौँ।','people',7],
['🌈','Many futures are possible','भविष्यका धेरै बाटा','Jobs and interests can change. Keep learning rather than worrying about one fixed future.','जागिर र रुचि बदलिन सक्छन्। एउटा भविष्यलाई मात्र लिएर चिन्ता नगरौँ।','star',10]
]}
];
window.LIFE_MODEL_TYPES = ['vegetables','fruit','rice','egg','milk','water','plate','soap','toothbrush','clock','book','phone','eyes','bed','ball','lock','people','bag','pencil','light','star','helmet','tree','traffic','fire','firstaid','shield','face','heart','toy','broom','shirt','coins','bin','animal'];
