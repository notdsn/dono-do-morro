import json, glob, math, sys
sys.path.insert(0,'tools')
from comunidades import C, EXTRA, REGIOES
from shapely.geometry import shape, Point, Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
import numpy as np
from scipy.spatial import Voronoi
W,N,E,S=-43.80,-22.66,-42.96,-23.07
LAT0=math.radians(-22.88); K=2400/((E-W)*math.cos(LAT0))
def P(lon,lat): return ((lon-W)*math.cos(LAT0)*K,(N-lat)*K)
H=P(W,S)[1]
from shapely import affinity
from shapely.ops import transform
proj=lambda g: transform(lambda x,y,z=None:(np.array((np.array(x)-W)*math.cos(LAT0)*K),np.array((N-np.array(y))*K)),g)
geoms=[]
for f in glob.glob('mun_*.json'):
    for ft in json.load(open(f))['features']: geoms.append(shape(ft['geometry']))
land=unary_union(geoms).buffer(0)
land=proj(land).intersection(box(-50,-50,2450,H+50))
land=land.simplify(0.6)
def ell(lon,lat,rx,ry,n=28): return Polygon([P(lon+rx*math.cos(2*math.pi*i/n),lat+ry*math.sin(2*math.pi*i/n)) for i in range(n)])
def poly(pts): return Polygon([P(*p) for p in pts]).buffer(6).buffer(-3)
massif=[poly([(-43.330,-22.957),(-43.302,-22.928),(-43.262,-22.926),(-43.226,-22.936),(-43.196,-22.951),(-43.205,-22.966),(-43.233,-22.973),(-43.262,-22.990),(-43.290,-23.000),(-43.318,-22.990)]),
 poly([(-43.585,-22.955),(-43.53,-22.912),(-43.455,-22.903),(-43.402,-22.928),(-43.418,-22.978),(-43.48,-23.012),(-43.555,-23.012)]),
 poly([(-43.575,-22.822),(-43.505,-22.800),(-43.44,-22.800),(-43.418,-22.818),(-43.475,-22.842),(-43.55,-22.842)])]
massif=[m.intersection(land) for m in massif]
lagoas=[ell(-43.212,-22.973,.011,.008),ell(-43.38,-22.988,.03,.007),ell(-43.33,-23.0,.018,.005),ell(-43.40,-23.008,.035,.0035)]
landc=land.difference(unary_union(lagoas))
pts=np.array([P(c[5],c[4]) for c in C])
# pontos falsos distantes para fechar o voronoi
far=[(-3000,-3000),(6000,-3000),(-3000,5000),(6000,5000)]
vor=Voronoi(np.vstack([pts,far]))
R=90
cells=[]
def rings(g):
    out=[]
    gs=[g] if g.geom_type=='Polygon' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='Polygon']
    for p in gs:
        if p.area<20: continue
        out.append([[round(x,1),round(y,1)] for x,y in p.exterior.coords])
    return out
cellg=[]
for i,c in enumerate(C):
    reg=vor.regions[vor.point_region[i]]
    cp=Polygon([vor.vertices[v] for v in reg])
    g=cp.intersection(landc).intersection(Point(pts[i]).buffer(R,24))
    # mantém só o pedaço que contém o ponto (ou o maior)
    if g.geom_type!='Polygon':
        parts=[p for p in g.geoms if p.geom_type=='Polygon']
        inn=[p for p in parts if p.buffer(2).contains(Point(pts[i]))]
        g=inn[0] if inn else max(parts,key=lambda p:p.area)
    g=g.simplify(0.8)
    cellg.append(g); cells.append(rings(g))
# adjacência: células que se tocam
idx={c[0]:i for i,c in enumerate(C)}
adj=set()
for i in range(len(C)):
    for j in range(i+1,len(C)):
        if cellg[i].buffer(5).intersects(cellg[j]):
            seg=LineString([pts[i],pts[j]])
            if seg.length<200 and seg.difference(land.buffer(4)).length<12: adj.add((i,j))
# distância maior, se não houver ninguém no meio (para não deixar ilhas)
for i in range(len(C)):
    for j in range(i+1,len(C)):
        if (i,j) in adj: continue
        d=np.linalg.norm(pts[i]-pts[j])
        if d<190:
            seg=LineString([pts[i],pts[j]])
            if seg.difference(land.buffer(4)).length>12: continue
            mid=(pts[i]+pts[j])/2
            if all(np.linalg.norm(pts[k]-mid)>d/2*0.97 for k in range(len(C)) if k not in (i,j)):
                adj.add((i,j))
nomes={}
for a,b,n in EXTRA:
    i,j=sorted((idx[a],idx[b])); adj.add((i,j))
    if n: nomes[f"{C[i][0]}|{C[j][0]}"]=n
# conectividade
def comps():
    par=list(range(len(C)))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for i,j in adj: par[f(i)]=f(j)
    g={}
    for i in range(len(C)): g.setdefault(f(i),[]).append(i)
    return list(g.values())
cs=comps()
while len(cs)>1:
    best=None
    a=cs[0]
    for b in cs[1:]:
        for i in a:
            for j in b:
                d=np.linalg.norm(pts[i]-pts[j])
                if best is None or d<best[0]: best=(d,i,j)
    print('ligando',C[best[1]][1],'<->',C[best[2]][1]); adj.add(tuple(sorted(best[1:]))); cs=comps()
def lr(g):
    return rings(g)
out={"w":2400,"h":round(H,1),"terra":lr(land),"macicos":[r for m in massif for r in lr(m)],"lagoas":[r for l in lagoas for r in lr(l.intersection(land))],
 "regioes":{k:{"nome":v[0],"bonus":v[1]} for k,v in REGIOES.items()},
 "com":[{"id":c[0],"nome":c[1],"bairro":c[2],"reg":c[3],"x":round(pts[i][0],1),"y":round(pts[i][1],1),"pop":c[6],"riq":c[7],"morro":c[8],"dono":c[9],"cel":cells[i]} for i,c in enumerate(C)],
 "lig":[[C[i][0],C[j][0]] for i,j in sorted(adj)],"ligNomes":nomes}
js="window.MAPA="+json.dumps(out,ensure_ascii=False,separators=(',',':'))+";\n"
open('../dono-do-morro/js/mapa-dados.js','w').write(js)
deg={}
for i,j in adj: deg[i]=deg.get(i,0)+1; deg[j]=deg.get(j,0)+1
print(len(C),'comunidades',len(adj),'ligações', 'grau min',min(deg.values()),'max',max(deg.values()), len(js),'bytes')
for i in range(len(C)):
    if deg.get(i,0)<=1: print('grau1',C[i][1])
