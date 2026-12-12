import json,os,io,statistics,datetime,urllib.request,concurrent.futures as cf
from PIL import Image
c=json.load(open('data/clean.json'));K=c['kept']
CAT={'food':'food and drink','beauty':'beauty and fashion','travel':'places and travel','fitness':'fitness and wellness','home':'home and lifestyle'}
T=[
("hyrox-race-day","HYROX race day stories","fitness","Racers are posting their finish times, relay partners and first-timer stories from HYROX events in Utrecht, Nashville and the UK.",[122,132,138,144,154,162,193]),
("diy-christmas-crafts","DIY Christmas crafts","home","Makers show cheap handmade decorations, like snowmen from old baubles, a cotton wall tree and crocheted star garlands, as an alternative to buying them.",[409,417,410,422,428,430]),
("asmr-scrub-cleaning","ASMR scrub cleaning","home","Cleaners post satisfying sound-on scrubbing of sinks, pans and kitchens under #cleantok and #asmr.",[403,426,404,405]),
("zara-winter-hauls","Zara winter hauls","beauty","Shoppers share their new-in Zara Christmas looks, boots and the ski collection, with item references in the captions.",[52,57,121,66]),
("restaurant-worker-skits","Restaurant worker skits","food","Baristas, bartenders and restaurant crews act out relatable shift moments like panicking managers and the friend discount.",[249,241,256,278,235,277]),
("loaded-chocolate-desserts","Loaded chocolate desserts","food","Bakeries and cafes are showing off over-filled chocolate bakes such as Ferrero cookie pies, a chocolate cloud cake and chocolate souffle for their December menus.",[267,270,269,274,238,292]),
("ground-beef-dinners","Ground beef dinner recipes","food","Home cooks post full ingredient lists for quick dinners built on ground beef, from Salisbury steak to loaded tots and a curry broth bowl.",[247,254,261]),
("must-eat-in-my-city","Must Eat In My City","food","Creators tag local food spots with #musteatinmycity, and one caption says you can order the food on TikTok by tapping the green tag.",[258,283,303]),
("makeup-therapy-routines","Makeup therapy routines","beauty","Creators call doing their makeup their favourite form of therapy and list every product they used in the caption.",[22,25,104]),
("adventure-motorbike-trips","Adventure motorbike trips","travel","Riders share off-road trips on adventure bikes through Ladakh, the Victorian high country and on the Ducati DesertX.",[479,488,494]),
("hyrox-dubai-race-weekend","HYROX Dubai race weekend","fitness","Athletes and gyms are sharing race photos, relay wins and on-course moments tagged #hyroxdubai.",[131,196,197,200]),
("uae-national-day-55","UAE National Day 55","home","Government pages, artists and residents posted greetings, a 100-car UAE flag formation and concert clips for the 55th Eid Al Etihad on 2 December.",[598,600,601,602,620,629,646,385,313,436]),
("abu-dhabi-grand-prix","Abu Dhabi Grand Prix weekend","travel","Fans posted paddock and trackside clips from the F1 finale at Yas Marina, including Kim Kardashian with Lewis Hamilton at Ferrari and the Imagine Dragons show.",[594,603,606,615,632,105]),
("dubai-skyline-views","Dubai skyline views","travel","Photographers and visitors share striking looks at the Dubai skyline, from a sunrise framed from 85 km away to the view from the top of the Burj Khalifa.",[599,608,567,535]),
("dubai-hairstylists-at-work","Dubai hairstylists at work","beauty","Dubai salons and stylists post their bobs, blowouts and salon-floor moments under #dubaihairstylist.",[619,623,102,64]),
("uae-outdoor-evening-escapes","Outdoor evening escapes","travel","Creators recommend outdoor places for cooler evenings, like beach camping and BBQ at Faqait Beach, stargazing on the beach and Al Marmoom Oasis.",[565,566,533,536]),
("uae-wedding-looks","UAE wedding looks","beauty","Makeup artists and brides share bridal makeup, the look for the groom's mother and favourite wedding-day looks.",[636,107,67]),
]
def dl(url,path):
    if os.path.exists('public/'+path): return path
    if not url: return None
    for _ in range(3):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
            b=urllib.request.urlopen(req,timeout=30).read()
            Image.open(io.BytesIO(b)).convert('RGB').save('public/'+path,'JPEG',quality=85)
            return path
        except Exception as e: err=e
    print('FAIL',url,err);return None
def url(r):
    p=r['platform'];i=r['platformId']
    return {'instagram':f'https://www.instagram.com/reel/{i}/','tiktok':f"https://www.tiktok.com/@{r['profileHandle']}/video/{i}",'youtube':f'https://www.youtube.com/shorts/{i}'}[p]
jobs={}
for t in T:
    for i in t[4]:
        r=K[i];jobs[('t',r['id'])]=(r.get('thumbnailMediaUrl'),f"assets/thumbs/{r['id']}.jpg");jobs[('a',r['profileId'])]=(r.get('profilePictureUrl'),f"assets/avatars/{r['profileId']}.jpg")
with cf.ThreadPoolExecutor(12) as ex:
    res=dict(zip(jobs,ex.map(lambda v:dl(*v),jobs.values())))
WTO='2026-12-12';import re;AD=re.compile(r'#\w*(ad|sponsored|partner)\b|\bAD\s*\||paid partnership|collaboration',re.I);trends=[]
for tid,name,cat,why,ids in T:
    vs=[];cfn=0;uae=0
    assert len(set(ids))==len(ids)
    ids=[i for i in ids if K[i]['_mult']>=1]
    for i in ids:
        r=K[i]
        if AD.search(r.get('caption') or ''): print('AD?',name,i,r['profileHandle'])
        cfn+=(any('catching-fire' in s for s in r['_src']) or (all(s.startswith('uae_open') for s in r['_src']) and r['viewsCount']<=150000));uae+=any('uae' in s for s in r['_src'])
        vs.append(dict(id=r['id'],platform=r['platform'],url=url(r),handle=r['profileHandle'],displayName=r.get('profileDisplayName') or r['profileHandle'],followers=r['profileFollowersCount'],views=r['viewsCount'],likes=r.get('likesCount'),comments=r.get('commentsCount'),shares=r.get('sharesCount'),multiple=round(r['_mult'],2),publishedAt=r['publishedAt'],caption=r.get('caption') or '',thumb=res[('t',r['id'])],avatar=res[('a',r['profileId'])],duration=(r.get('media') or [{}])[0].get('duration'),_p=r['profileId']))
    creators=len({v['_p'] for v in vs});assert creators>=3,name
    vs.sort(key=lambda v:-v['multiple'])
    first=min(v['publishedAt'] for v in vs)
    d=datetime.date.fromisoformat(first[:10]);end=datetime.date.fromisoformat(WTO);spread=[];cum=0
    while d<=end:
        cum+=sum(v['views'] for v in vs if v['publishedAt'][:10]==d.isoformat());spread.append({'date':d.isoformat(),'views':cum});d+=datetime.timedelta(1)
    for v in vs: del v['_p']
    m=statistics.median(v['multiple'] for v in vs);assert m>=2,name
    if 'uae' in tid or 'dubai' in tid or 'abu-dhabi' in tid: assert all(v['multiple']>=2 for v in vs),name
    trends.append(dict(id=tid,name=name,category=CAT[cat],region='UAE' if uae*2>len(ids) else 'global',lane='catching-fire' if cfn*2>len(ids) else 'everywhere',whySpreading=why,multiple=round(statistics.median(v['multiple'] for v in vs),2),creators=creators,totalViews=sum(v['views'] for v in vs),platforms=sorted({v['platform'] for v in vs}),firstSeen=first,spread=spread,videos=vs))
trends.sort(key=lambda t:-t['multiple'])
out=dict(generatedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),window={'from':'2026-11-28','to':WTO},
 stats=dict(searches=[{'name':s['name'],'totalCount':s['totalCount']} for s in c['searches']],fetched=c['fetched'],unique=c['unique'],kept=len(K),boostsDropped=c['boostsDropped']),trends=trends)
json.dump(out,open('data/trends.json','w'),ensure_ascii=False,indent=1)
th=[v for k,v in res.items() if k[0]=='t'];av=[v for k,v in res.items() if k[0]=='a']
print('thumbs',sum(x is not None for x in th),len(th),'avatars',sum(x is not None for x in av),len(av))
for t in trends: print('|',t['name'],'|',t['region'],'|',t['lane'],'|',t['creators'],'|',f"{t['totalViews']:,}",'|',t['multiple'],'|',len(t['videos']),t['platforms'])
