import json,sys,re
d=json.load(open('data/clean.json'))['kept']
pat=re.compile(sys.argv[1],re.I)
L=int(sys.argv[2]) if len(sys.argv)>2 else 260
for i,r in enumerate(d):
    c=' '.join((r.get('caption') or '').split())
    if pat.search(c) or pat.search(str(i)+'#') and 0:
        s=r['_src'];tag=','.join(sorted(set(x.split('_')[0][:3]+('U' if '_uae_' in x else 'G')+('c' if 'catching' in x else 'e') for x in s)))
        print(i,tag,r['platform'][:2],r['profileHandle'],r['publishedAt'][5:10],'v',r['viewsCount'],'m',round(r['_mult'],1),'|',c[:L])
