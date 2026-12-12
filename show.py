import json,sys
d=json.load(open('data/clean.json'))['kept']
for g in sys.argv[1:]:
    n,ids=g.split(':');print('###',n)
    for i in map(int,ids.split(',')):
        r=d[i];c=' '.join((r.get('caption') or '').split())
        print(' ',i,r['platform'][:2],r['profileHandle'],r['publishedAt'][5:10],'v',r['viewsCount'],'m',round(r['_mult'],1),'|',c[:330])
