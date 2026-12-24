import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "pylib"))
import numpy as np, soundfile as sf
y,sr=sf.read("public/audio/narration-ms-xmas-ott.wav",dtype="float32")
n=int(sr*0.005)
def quiet(a,b):
    x=y[int(a*sr):int(b*sr)]; k=len(x)//n
    e=20*np.log10(np.sqrt(np.mean(x[:k*n].reshape(k,n)**2,axis=1))+1e-12); i=int(np.argmin(e)); return round(a+i*0.005+0.0025,3), round(float(e[i]))
gaps=[(3.24,3.71),(12.77,13.53),(21.33,21.80),(32.88,33.33),(39.40,39.90),(44.84,45.33),(54.48,54.69),(64.99,65.27),(69.88,70.31),(76.02,76.28),(85.65,86.36),(91.48,92.31),(103.30,103.75),(106.29,106.63)]
cuts=[quiet(a+0.04,b-0.04) for a,b in gaps]
print("cuts", ",".join(str(c[0]) for c in cuts)); print("dB", [c[1] for c in cuts])
P=lambda s:f"movies/xmas-ott/{s}.jpg"
order=["hail-mary","cosmic-samson","bachelor-party-deux","udumbanchola-vision","merrikutty-joseph-case","once-more","aakasamlo-oka-tara","vrushakarma","pehla-pyaar-doosri-baar","haiwaan","emily-in-paris-s6","harry-potter-series"]
def card(slug,title,ott,date,nar,lang,**k):
    return {"scene":"msCard","durationSec":6,"narration":nar,"props":dict(poster=P(slug),title=title,ott=ott,date=date,lang=lang,**k)}
shots=[
 {"scene":"msWall","durationSec":4,"narration":"Christmas holidays alle, major aaya OTT updates ellam ethokke aanennu nokkiyaalo?","props":{"posters":[P(s) for s in order],"kicker":"CHRISTMAS WEEK","title":"OTT Releases","dates":"DEC 24 – 25","titleAt":1.2,"dateAt":2.2}},
 card("hail-mary","Hail Mary","netflix","DEC 24","Malayalam-il aadyam Hail Mary December 24-nu release aavunnundu. Nammude Chackochan-um Suraj Venjaramood-um abhinayicha movie aanu. Netflix-il aanu movie release aavunnathu. Theatre-il nalla response aayirunnu movie-kku.","MALAYALAM",langIntro=True,posterAt=1.25,titleAt=1.3,dateAt=2.1,cast="Kunchacko Boban · Suraj Venjaramoodu",castAt=4.0,platAt=6.0),
 card("cosmic-samson","Cosmic Samson","netflix","DEC 25","Aduthathu Cosmic Samson, Sandeep Pradeep-inte superhero movie aanu. Theatre-il oru mixed response aayirunnu kittiyirunnathu. December 25-nu Netflix-il aanu movie release aavunnathu.","MALAYALAM",posterAt=0.12,titleAt=0.5,cast="Sandeep Pradeep",castAt=1.65,dateAt=5.3,platAt=6.1),
 card("bachelor-party-deux","Bachelor Party D'eux","zee5","DEC 25","Aduthathu Bachelor Party Dua... Duets... aa movie release aavunnundu. Naslen-um Kunchacko Boban-um okke abhinayicha movie aanu. Theatre-il athra response alla kittiyirunnathu. December 25-nu Zee5-il aanu movie release aavunnathu.","MALAYALAM",posterAt=0.12,titleAt=0.6,cast="Naslen · Kunchacko Boban",castAt=4.8,dateAt=8.5,platAt=9.7),
 card("udumbanchola-vision","Udumbanchola Vision","sunnxt","DEC 24","Ithinodoppam nammude Mathew Thomas-inte Udumbanchola Vision varunnundu. December 24-nu Sun NXT-il aanu movie release aavunnathu.","MALAYALAM",posterAt=0.12,titleAt=1.9,cast="Mathew Thomas",castAt=1.95,dateAt=3.55,platAt=4.6),
 card("merrikutty-joseph-case","Merikutty Joseph Case","manoramamax","DEC 24","Ithukoodathe Malayalam-il Marykutty Joseph Case ennoru movie koode varunnundu, December 24-nu Manorama Max-il.","MALAYALAM",posterAt=0.12,titleAt=1.2,dateAt=3.2,platAt=4.1),
 card("once-more","Once More","sonyliv","DEC 24","Ini Tamil-il nokkiyaal Once More ennulla Arjun Das-inte movie varunnundu. Oru romantic movie aanu. Theatre-il oru mixed response aayirunnu movie-kku kittiyirunnathu. SonyLIV-il aanu December 24-nu ee movie release aavunnathu.","TAMIL",langIntro=True,posterAt=1.25,titleAt=1.3,cast="Arjun Das",castAt=2.2,platAt=6.4,dateAt=7.3),
 card("aakasamlo-oka-tara","Aakasamlo Oka Tara","netflix","DEC 25","Ini Telugu-il nokkiyaal nammude DQ-inte Aakasam Lo Oka Tara ennulla movie release aavunnundu. Netflix-il December 25-nu aanu. Movie-kku nalla response aayirunnu kittiyirunnathu. Ithu Malayalam dub koode aa divasam thanne release aavunnathayirikkum.","TELUGU",langIntro=True,posterAt=1.55,titleAt=2.4,cast="Dulquer Salmaan",castAt=1.7,platAt=4.3,dateAt=4.95,note="Malayalam dub same day",noteAt=8.0),
 card("vrushakarma","Vrushakarma","zee5","DEC 25","Ithukoodathe Naga Chaitanya-yude Vrishakarma ennulla movie-um Zee5-il 25-nu release aavunnundu.","TELUGU",posterAt=0.12,titleAt=1.7,cast="Naga Chaitanya",castAt=0.9,platAt=2.85,dateAt=3.35),
 card("pehla-pyaar-doosri-baar","Pehla Pyaar Doosri Baar","netflix","DEC 24","Ini Hindi-il nokkiyaal Pehla Pyaar Doosri Baar ennulla movie release aavunnundu. December 24-nu Netflix-il aanu movie release aavunnathu.","HINDI",langIntro=True,posterAt=1.1,titleAt=1.15,dateAt=3.7,platAt=4.65),
 card("haiwaan","Haiwaan: The Exclusive Cut","sonyliv","DEC 25","Ithinodoppam Haiwaan-te exclusive cut koode varunnundu. Nammude Akshay Kumar-um Saif Ali Khan-um koode abhinayicha nammude Oppam movie-yude remake aanu ithu. SonyLIV-il December 25-nu aanu ee movie release aavunnathu.","HINDI",posterAt=0.12,titleAt=0.6,cast="Akshay Kumar · Saif Ali Khan",castAt=1.5,note="Remake of Oppam",noteAt=5.2,platAt=6.8,dateAt=7.45),
 card("emily-in-paris-s6","Emily in Paris","netflix","DEC 24","Ithukoodathe Emily in Paris-inte Season 6 Netflix-il December 24-nu release aavunnundu.","SERIES",posterAt=0.12,titleAt=0.75,cast="Season 6",castAt=1.95,platAt=2.85,dateAt=3.55),
 card("harry-potter-series","Harry Potter and the Philosopher's Stone","jiohotstar","DEC 25","Ithukoodathe Harry Potter-inte series aayittulla Harry Potter and the Philosopher's Stone-te first randu episode-um naale JioHotstar-il release aavunnathayirikkum. Baakkiyulla episode-ukal ellam ella thingalaazhcha aayittu avaru air cheyyunnathayirikkum.","SERIES",posterAt=0.12,titleAt=0.8,cast="Episodes 1 & 2",castAt=4.3,dateAt=5.3,platAt=5.75,note="New episode every Monday",noteAt=9.0),
 {"scene":"msPick","durationSec":3.5,"narration":"Ithil ningalude first choice ethayirikkum? Comment cheyyu.","props":{"posters":[P(s) for s in order],"commentAt":2.1}},
 {"scene":"msFollow","durationSec":6,"narration":"More movies and series updates-inayi follow cheyyu, Danish of All Trades. Thank you.","props":{"buttonAt":1.75,"nameAt":2.4}},
]
story={"id":"ms-xmas-ott","seriesTitle":"Movies & Series Suggestions","title":"Christmas OTT Releases (Dec 24–25, 2026)","transitionSec":0.3,"transition":"fade","platform":"youtube","theme":"movies","season":"xmas","shots":shots,
 "audio":{"bgm":"audio/bgm-ms-xmas-ott.wav","bgmVolume":0.75,"duckDb":-9,"sfx":{"volume":0.3}}}
json.dump(story,open("src/data/stories/ms-xmas-ott.json","w"),indent=1,ensure_ascii=False)
