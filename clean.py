import json,glob,os
rows={};fetched=0;searches=[]
for p in sorted(glob.glob('data/raw/*.json')):
    d=json.load(open(p));j=json.loads(d['response_raw']);n=os.path.basename(p)[:-5]
    searches.append({'name':n,'totalCount':j['metadata']['pagination']['totalCount'],'credits':j['metadata'].get('creditsConsumed')})
    for r in j['data']['results']:
        fetched+=1
        x=rows.setdefault(r['id'],dict(r,_src=[]));x['_src'].append(n)
if __name__=='__main__':
    r=next(iter(rows.values()));print(json.dumps(r,indent=1)[:3500])
kept=[];drop=0;noviews=0
for r in rows.values():
    v=r.get('viewsCount') or 0;f=r.get('profileFollowersCount') or 0
    if not v or not f: noviews+=1;continue
    e=((r.get('likesCount') or 0)+(r.get('commentsCount') or 0)+(r.get('sharesCount') or 0))/v
    if e<0.01: drop+=1;continue
    r['_eng']=e;r['_mult']=v/f;kept.append(r)
json.dump(dict(searches=searches,fetched=fetched,unique=len(rows),kept=kept,boostsDropped=drop,noviews=noviews),open('data/clean.json','w'))
if __name__=='__main__':
    print(fetched,len(rows),len(kept),drop,noviews,sum(s['credits'] for s in searches))
