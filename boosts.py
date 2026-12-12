import json,glob
rows={}
for p in sorted(glob.glob('data/raw/*.json')):
    for r in json.loads(json.load(open(p))['response_raw'])['data']['results']: rows.setdefault(r['id'],r)
out=[]
for r in rows.values():
    v=r.get('viewsCount') or 0;f=r.get('profileFollowersCount') or 0
    if not v or not f: continue
    n=(r.get('likesCount') or 0)+(r.get('commentsCount') or 0)+(r.get('sharesCount') or 0)
    if n/v<0.01: out.append(dict(platform=r['platform'],views=v,interactions=n,engagement=round(n/v*100,3)))
out.sort(key=lambda x:-x['views'])
print(len(out));json.dump(out[:8],open('data/boosts.json','w'),indent=1);print(open('data/boosts.json').read())
