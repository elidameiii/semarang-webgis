import json, re, math, csv
import pandas as pd
A='/mnt/user-data/attachments/4b85b920-451c-5471-9bfb-9413d0b8b790/'
OUT='/home/claude/semarang-webgis/data/'
norm=lambda s: re.sub(r'\s+','',str(s)).lower()

p24=pd.read_excel(A+'d64a8f18-Jumlah_Penduduk_Menurut_Kecamatan_Luas_Wilayah_dan_Kepadatan_Penduduk_2024.xlsx',dtype=str)
p25=pd.read_excel(A+'5f746ad6-Jumlah_Penduduk_Menurut_Kecamatan_Luas_Wilayah_dan_Kepadatan_Penduduk_2025.xlsx',dtype=str)
t24=pd.read_excel(A+'054b8d0f-Jumlah_Taman_yang_dikelola_Disperkim_Kota_Semarang_Menurut_Kecamatan_2024.xlsx',dtype=str)
t25=pd.read_excel(A+'f410fb6c-Jumlah_Taman_yang_dikelola_Disperkim_Kota_Semarang_Menurut_Kecamatan_2025.xlsx',dtype=str)
for d in (p24,p25,t24,t25): d['k']=d.iloc[:,0].map(norm)
P24=p24.set_index('k'); P25=p25.set_index('k'); T24=t24.set_index('k'); T25=t25.set_index('k')

def dp(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy); idx=-1; md=0
    for i in range(1,len(pts)-1):
        x,y=pts[i]
        d=math.hypot(x-a[0],y-a[1]) if L==0 else abs(dy*x-dx*y+b[0]*a[1]-b[1]*a[0])/L
        if d>md: md,idx=d,i
    if md>tol: return dp(pts[:idx+1],tol)[:-1]+dp(pts[idx:],tol)
    return [a,b]
def ring(r,tol=0.00004):
    pts=[(x[0],x[1]) for x in r]
    s=dp(pts,tol)
    if len(s)<4: s=pts[:4] if len(pts)>=4 else pts
    return [[round(x,5),round(y,5)] for x,y in s]
def area_cent(r):
    A=cx=cy=0
    for (x0,y0),(x1,y1) in zip(r,r[1:]):
        c=x0*y1-x1*y0; A+=c; cx+=(x0+x1)*c; cy+=(y0+y1)*c
    A/=2
    return A,(cx/(6*A),cy/(6*A)) if A else (0,(r[0][0],r[0][1]))

g=json.load(open(A+'b155598b-kotamsg.geojson'))
feats=[]; issues=[]
for f in g['features']:
    pr=f['properties']; nm=pr['WADMKC']; k=norm(nm)
    luas=float(P25.loc[k,'Luas_Wilayah']); 
    rec=dict(nama=nm,
      luas=luas,
      p24=int(P24.loc[k].iloc[2]), p25=int(P25.loc[k,'Jumlah_Penduduk']),
      k24=float(P24.loc[k].iloc[3]), k25=float(P25.loc[k,'Kepadatan_Penduduk']),
      t24=int(T24.loc[k].iloc[1]), t25=int(T25.loc[k].iloc[1]))
    # cross-check with geojson attributes
    for a,b in [('p24','jmlh_pen24'),('p25','jmlh_pen25'),('t24','tamkot_24'),('t25','tamkot_25')]:
        if rec[a]!=pr[b]: issues.append((nm,a,rec[a],pr[b]))
    # polygons
    polys=[];best=(0,None)
    for poly in f['geometry']['coordinates']:
        rings=[ring(r) for r in poly]
        polys.append(rings)
        ar,c=area_cent(rings[0])
        if abs(ar)>abs(best[0]): best=(ar,c)
    rec['lng'],rec['lat']=round(best[1][0],5),round(best[1][1],5)
    feats.append({'type':'Feature','properties':rec,'geometry':{'type':'MultiPolygon','coordinates':polys}})
print('mismatch geojson vs excel:',issues)
fc={'type':'FeatureCollection','name':'kecamatan_semarang','features':feats}
for f in feats: pass
s=json.dumps(fc,separators=(',',':'),ensure_ascii=False)
print('size KB',len(s)/1024)
# geojson download
import copy
dl=copy.deepcopy(fc)
open(OUT+'kecamatan.geojson','w').write(json.dumps(dl,separators=(',',':'),ensure_ascii=False))
open(OUT+'kecamatan.js','w').write('/* Data WebGIS Taman Kota x Penduduk Semarang 2024-2025 (dibuat otomatis oleh build_data.py) */\nwindow.WEBGIS_DATA='+s+';\n')
with open(OUT+'kecamatan.csv','w',newline='',encoding='utf-8-sig') as fh:
    w=csv.writer(fh); w.writerow(['kecamatan','luas_km2','penduduk_2024','penduduk_2025','kepadatan_2024','kepadatan_2025','taman_2024','taman_2025'])
    for f in feats:
        p=f['properties']; w.writerow([p['nama'],p['luas'],p['p24'],p['p25'],p['k24'],p['k25'],p['t24'],p['t25']])
import numpy as np
P=[f['properties'] for f in feats]
for y in ('24','25'):
    p=np.array([x['p'+y] for x in P]);t=np.array([x['t'+y] for x in P]);k=np.array([x['k'+y] for x in P])
    print(y,'pend',p.sum(),'taman',t.sum(),'per100k',t.sum()/p.sum()*1e5,'r(p,t)',np.corrcoef(p,t)[0,1],'r(k,t)',np.corrcoef(k,t)[0,1])
for x in sorted(P,key=lambda x:x['p25']/x['t25']): print(x['nama'],x['t25'],x['p25'],round(x['p25']/x['t25']),round(x['t25']/x['p25']*1e5,2))
