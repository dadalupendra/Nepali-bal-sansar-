# 🇳🇵 नेपाली बाल संसार — Study + 3D Games

**नेपाली बालबालिकाका लागि निःशुल्क सिकाइ र खेल**। HTML, CSS, JavaScript र Three.js प्रयोग भएको मोबाइल-अनुकूल Web App।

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

यदि माथिको URL 404 देखिन्छ भने:
1. [Repository Pages Settings](https://github.com/dadalupendra/Nepali-bal-sansar-/settings/pages) खोल्नुहोस्।
2. **Build and deployment → Source: Deploy from a branch** छान्नुहोस्।
3. **Branch: main / Folder: /(root)** छान्नुहोस्, त्यसपछि **Save**।
4. Pages मा सफलतापूर्वक प्रकाशन भएको स्थिति देखिएपछि माथिको URL खोल्नुहोस्।

यो App **Portfolio Repository मा राखिएको छैन**। यसकै आफ्नै Repo बाट Host हुने गरी Code र Files तयार छन्।

## 📱 मोबाइलमा App जस्तै प्रयोग गर्ने
- वेबसाइट खुलिसकेपछि iPhone Safari मा Share → Add to Home Screen थिच्न सकिन्छ। Android Chrome मा Install App / Add to Home Screen विकल्प आउन सक्छ।
- Install भएपछि मुख्य सिकाइ, कथाहरू र 2D खेलहरू पहिले Download भएको Cache बाट Offline पनि चल्न सक्छन्।
- 3D चित्र र 3D हिमाल खेललाई Three.js CDN चाहिन्छ; पहिलो पटक Internet आवश्यक हुन सक्छ।

## Testing
- `index.html`, `experience.css`, `experience.js` प्रयोग गरिएका छन्।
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
