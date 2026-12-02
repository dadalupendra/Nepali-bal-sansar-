# 🇳🇵 नेपाली बाल संसार — Study + Games

बालबालिकाका लागि नेपाली भाषामा नि:शुल्क पढाइ र खेल चल्ने **Public Web App**।

## App मा उपलब्ध
- क–ज्ञ, नेपाली स्वर वर्ण, शब्द, १–३० अंक
- अक्षर चिन्ने, गणित, चित्र Memory, नेपाली Quiz
- सिक्का समात्ने 2D Canvas Game
- हिमाल यात्रा 3D Game (Three.js CDN + WebGL र Internet आवश्यक)
- चार नेपाली बालकथा, तारा र स्थानीय प्रगति
- अभिभावक क्षेत्र र सानो बच्चाका लागि सामान्य जाँच

## Website
GitHub Pages deployment enable र सफल भएपछि:
https://dadalupendra.github.io/Nepali-bal-sansar-/

## Hosting / Deployment
- Public GitHub Repository
- `main` मा `index.html` र GitHub Actions Pages workflow
- सजिलो तरिका: Repository **Settings → Pages → Build and deployment → Source: Deploy from a branch** छानेर **Branch: main**, **Folder: /(root)** राखी **Save** गर्नुहोस्। GitHub Actions बाट पनि deploy गर्न workflow राखिएको छ।
- Branch deployment छानेपछि Pages सेटिङमा प्रकाशित URL जाँच्नुहोस्। GitHub Actions Source छानेको भए **Actions** मा deployment सफल भएको जाँच्नुहोस्।
- Deployment 24/7 uptime guarantee होइन; GitHub Pages सेवा र नेटवर्कको उपलब्धतामा निर्भर हुन्छ।

## Privacy
नयाँ खाता, बच्चाको नाम/तस्बिर, सार्वजनिक च्याट वा भुक्तानी आवश्यक छैन। खेलको तारा र प्रगति आफ्नै Browser को localStorage मा रहन्छ। बच्चाले प्रयोग गर्ने Device मा उचित समय सीमा र वयस्क सुपरिवेक्षण उपयोगी हुन्छ। अभिभावक जाँच वास्तविक authentication होइन।

## Development
- HTML, CSS, JavaScript को self-contained version — build command आवश्यक छैन
- Three.js बाहिरी CDN बाट लोड हुन्छ; कुनै उपकरणमा WebGL/Internet नभए 3D Game नचल्न सक्छ
- कुनै subscription र विज्ञापन छैन

License: यो Repository को सामग्री प्रयोग गर्नुअघि उपयुक्त इजाजत/LICENSE नीति निर्धारण गर्नुहोस्।
