# Gera js/territorios.js para Dono do Morro v2 a partir de dados reais:
# Data.Rio/IPP Limites de Favelas 2022, IBGE Aglomerados Subnormais 2019, OSM/Nominatim.
import json, re, math, collections
from shapely.geometry import shape, mapping, Point
from shapely.ops import unary_union, transform
from pyproj import Transformer
D='/workspace/dono-do-morro-src/v2data/'
tr=Transformer.from_crs(4326,31983,always_xy=True).transform
def clean(n):
    n=re.sub(r'\s*\(RA\s*-\s*[^)]*\)','',n).strip()
    n=re.sub(r'\s*\(AMAPOLO\)','',n)
    return n
ZONA={}
for ra in ['Botafogo','Copacabana','Lagoa','Rocinha']: ZONA[ra]='Zona Sul'
for ra in ['Portuária','Centro','Rio Comprido','Santa Teresa','São Cristóvão','Ilha de Paquetá']: ZONA[ra]='Centro'
for ra in ['Tijuca','Vila Isabel']: ZONA[ra]='Grande Tijuca'
for ra in ['Ramos','Penha','Inhaúma','Méier','Irajá','Madureira','Anchieta','Pavuna','Ilha do Governador','Jacarezinho','Complexo do Alemão','Maré','Vigário Geral']: ZONA[ra]='Zona Norte'
for ra in ['Jacarepaguá','Barra da Tijuca','Cidade de Deus']: ZONA[ra]='Jacarepaguá e Barra'
for ra in ['Bangu','Realengo','Campo Grande','Santa Cruz','Guaratiba']: ZONA[ra]='Zona Oeste'
RIQ={'Zona Sul':5,'Jacarepaguá e Barra':4,'Centro':4,'Grande Tijuca':4,'Zona Norte':3,'Zona Oeste':2,'Baixada':2,'Niterói':3,'São Gonçalo':2}
NOME_OVR={'Chico Mendes (Morro do Chapadão)':'Chapadão','Bairro da Pedreira':'Pedreira','Mangueira':'Mangueira',
 'Cantagalo':'Cantagalo e Pavão-Pavãozinho','Vigário Lucas':'Vigário Geral e Parada de Lucas','Babilônia':'Babilônia e Chapéu Mangueira',
 'Lins':'Complexo do Lins','Morro dos Cabritos':'Cabritos e Tabajaras','Morro do Dendê':'Morro do Dendê','Jacarezinho':'Jacarezinho',
 'Turano':'Turano','Manguinhos':'Manguinhos','Morro dos Prazeres':'Prazeres e Escondidinho','A.M. e Amigos de Rio das Pedras':'Rio das Pedras','Penha':'Complexo da Penha (Vila Cruzeiro)','Grota':'Serrinha','Gleba I, da Antiga Fazenda Botafogo':'Fazenda Botafogo','Batam':'Batan','Comunidade Vila do Pinheiro':'Vila do Pinheiro'}
SPLIT={'Maré','Alemão'}
fav=json.load(open(D+'fav.geojson'))['features']
groups=collections.defaultdict(list)
for f in fav:
    p=f['properties']; cx=(p['complexo'] or '').strip()
    if not f.get('geometry'): continue
    key = ('I',p['cod_favela']) if cx in ('','Isolada') else ('C',cx)
    groups[key].append(f)
units=[]
def mk(name,subs,geoms,pop,ra,mun,src,upp=False):
    g=unary_union([(shape(x) if isinstance(x,dict) else x).buffer(0) for x in geoms]).buffer(0)
    return dict(n=name,subs=subs,g=g,pop=int(pop),ra=ra,mun=mun,src=src,upp=upp)
for key,fs in groups.items():
    if key[0]=='C' and key[1] in SPLIT:
        big=[f for f in fs if f['properties']['pop_sabren']>=4000]
        bucket={id(b):[b] for b in big}
        for f in fs:
            if f in big: continue
            c=shape(f['geometry']).centroid
            b=min(big,key=lambda b:shape(b['geometry']).distance(c)); bucket[id(b)].append(f)
        for b in big:
            m=bucket[id(b)]
            units.append(mk(clean(b['properties']['nome']),[clean(x['properties']['nome']) for x in m if x is not b],
              [x['geometry'] for x in m],sum(x['properties']['pop_sabren'] for x in m),b['properties']['ra'],'Rio de Janeiro','datario',
              any(x['properties']['upp'] for x in m)))
        continue
    pops=sorted(fs,key=lambda f:-f['properties']['pop_sabren'])
    if key[0]=='C':
        cx=key[1]; nm=NOME_OVR.get(clean(cx),NOME_OVR.get(cx,clean(cx)))
    else:
        nm=clean(pops[0]['properties']['nome'])
    nm=NOME_OVR.get(nm,nm)
    subs=[clean(f['properties']['nome']) for f in pops if clean(f['properties']['nome'])!=nm]
    units.append(mk(nm,subs,[f['geometry'] for f in fs],sum(f['properties']['pop_sabren'] for f in fs),
        collections.Counter(f['properties']['ra'] for f in fs).most_common(1)[0][0],'Rio de Janeiro','datario',
        any(f['properties']['upp'] for f in fs)))
print('grupos rio',len(units))
# Nominatim: Cidade de Deus e Vila Kennedy absorvem favelas internas
nomi=json.load(open(D+'nomi.geojson'))['features']
for f in nomi:
    q=f['properties']['q'].split(',')[0]
    if f['geometry']['type']=='Point':
        g=Point(f['geometry']['coordinates'])
        gu=transform(Transformer.from_crs(31983,4326,always_xy=True).transform, transform(tr,g).buffer(350))
        ra={'Cidade Alta':'Vigário Geral','Morro do Batan':'Realengo'}[q]
        units.append(dict(n=q.replace('Morro do Batan','Batan'),subs=[],g=gu,pop=12000 if q=='Cidade Alta' else 6000,ra=ra,mun='Rio de Janeiro',src='osm-ponto',upp=False))
        continue
    poly=shape(f['geometry'])
    inside=[u for u in units if poly.contains(u['g'].representative_point())]
    for u in inside: units.remove(u)
    subs=[]; [subs.extend([u['n']]+u['subs']) for u in sorted(inside,key=lambda u:-u['pop'])]
    ra={'Cidade de Deus':'Cidade de Deus','Vila Kennedy':'Bangu'}[q]
    pop={'Cidade de Deus':38000,'Vila Kennedy':45000}[q]
    units.append(dict(n=q,subs=[s for s in subs if s!=q],g=poly.buffer(0),pop=max(pop,sum(u['pop'] for u in inside)),ra=ra,mun='Rio de Janeiro',src='osm',upp=False))
# IBGE extras no Rio (comunidades fora da base do IPP)
ex=json.load(open(D+'agsn_rio_extra.geojson'))['features']
for f in ex:
    nm=clean(f['properties']['nome']); g=shape(f['geometry']).buffer(0); pop=f['properties']['dom']*3.1
    same=[u for u in units if u['n']==nm or (u['g'].intersection(g).area>0.2*g.area)]
    if same:
        u=same[0]; u['g']=unary_union([u['g'].buffer(0),g]).buffer(0); u['pop']=max(u['pop'],int(pop)); continue
    if pop<900 and nm not in ('Serrinha',): continue
    near=min(units,key=lambda u:u['g'].distance(g.centroid))
    units.append(dict(n=nm,subs=[],g=g,pop=int(pop),ra=near['ra'],mun='Rio de Janeiro',src='ibge',upp=False))
FAMOSAS={'Morro Santa Marta','Babilônia e Chapéu Mangueira','Serrinha','Morro dos Macacos','Salgueiro','Morro da Formiga','Borel','Morro do Andaraí','Tuiuti','Mangueira','Cajueiro','Batan','Quinta do Caju','Morro da Coroa'}
rio=[u for u in units if (u['pop']>=2000 or u['n'] in FAMOSAS) and not (u['n']=='Mangueira' and u['pop']<1000) and not (u['src']=='osm-ponto' and u['n']=='Batan')]
print('rio mantidas',len(rio))
# Região metropolitana (IBGE AGSN 2019)
REG={'Duque de Caxias':'Baixada','Nova Iguaçu':'Baixada','Belford Roxo':'Baixada','São João de Meriti':'Baixada','Mesquita':'Baixada','Nilópolis':'Baixada','Niterói':'Niterói','São Gonçalo':'São Gonçalo'}
met=json.load(open(D+'agsn_metro.geojson'))['features']
metu=[]
for f in met:
    p=f['properties']
    lim={'Niterói':450,'São Gonçalo':250,'Nova Iguaçu':300,'Mesquita':250,'Nilópolis':250}.get(p['mun'],600)
    if p['dom']<lim: continue
    nm=clean(p['nome'])
    if ' ou ' in nm: nm=nm.split(' ou ')[-1]
    if '/' in nm: nm=nm.split('/')[-1]
    if nm.isupper(): nm=nm.title()
    nm=re.sub(r'^Mic-','',nm).replace('Ciclovia ou ','')
    if nm in ('Centro','Santa Teresa','Mina','Grama','Garganta','Sossego','Linha do Trem','Santo Cristo'): nm=nm+' ('+p['mun']+')'
    metu.append(dict(n=nm,subs=[],g=shape(f['geometry']).buffer(0),pop=int(p['dom']*3.1),ra=None,mun=p['mun'],src='ibge',upp=False,z=REG[p['mun']]))
print('metro',len(metu), collections.Counter(u['mun'] for u in metu))
allu=rio+metu
for u in allu:
    if 'z' not in u: u['z']=ZONA.get(u['ra'],'Zona Norte')
# nomes duplicados
cnt=collections.Counter(u['n'] for u in allu)
for u in allu:
    if cnt[u['n']]>1: u['n']=u['n']+' ('+(u['ra'] if u['mun']=='Rio de Janeiro' else u['mun'])+')'
# Batalhões PMERJ (sedes aproximadas)
BAT=[('2º BPM','Botafogo',-22.951,-43.186),('19º BPM','Copacabana',-22.968,-43.186),('23º BPM','Leblon',-22.984,-43.224),
('5º BPM','Centro',-22.898,-43.192),('4º BPM','São Cristóvão',-22.898,-43.222),('6º BPM','Tijuca',-22.923,-43.236),
('3º BPM','Méier',-22.902,-43.279),('22º BPM','Maré',-22.856,-43.243),('16º BPM','Olaria',-22.845,-43.267),
('17º BPM','Ilha do Governador',-22.806,-43.205),('9º BPM','Rocha Miranda',-22.853,-43.346),('41º BPM','Irajá',-22.829,-43.326),
('18º BPM','Jacarepaguá',-22.940,-43.344),('31º BPM','Recreio',-23.010,-43.440),('14º BPM','Bangu',-22.875,-43.462),
('40º BPM','Campo Grande',-22.903,-43.556),('27º BPM','Santa Cruz',-22.917,-43.684),('15º BPM','Duque de Caxias',-22.785,-43.311),
('39º BPM','Belford Roxo',-22.764,-43.399),('21º BPM','São João de Meriti',-22.804,-43.372),('20º BPM','Mesquita e Nova Iguaçu',-22.783,-43.430),
('12º BPM','Niterói',-22.897,-43.116),('7º BPM','São Gonçalo',-22.827,-43.054)]
MUNBAT={'Duque de Caxias':15,'Belford Roxo':18,'São João de Meriti':19,'Mesquita':20,'Nova Iguaçu':20,'Nilópolis':20,'Niterói':21,'São Gonçalo':22}
MUNBAT={'Duque de Caxias':17,'Belford Roxo':18,'São João de Meriti':19,'Mesquita':20,'Nova Iguaçu':20,'Nilópolis':20,'Niterói':21,'São Gonçalo':22}
for u in allu:
    c=u['g'].representative_point(); u['c']=(c.y,c.x)
    if u['mun']=='Rio de Janeiro':
        u['b']=min(range(17),key=lambda i:(BAT[i][2]-c.y)**2+((BAT[i][3]-c.x)*0.92)**2)
    else: u['b']=MUNBAT[u['mun']]
    u['gm']=transform(tr,u['g'])
# vizinhança
N=len(allu); nb=[set() for _ in range(N)]
dist={}
for i in range(N):
    for j in range(i+1,N):
        ci,cj=allu[i]['c'],allu[j]['c']
        if abs(ci[0]-cj[0])>0.08 or abs(ci[1]-cj[1])>0.09: continue
        d=allu[i]['gm'].distance(allu[j]['gm']); dist[(i,j)]=dist[(j,i)]=d
for i in range(N):
    cand=sorted([(d,j) for (a,j),d in dist.items() if a==i])
    close=[j for d,j in cand if d<=1300][:7]
    if len(close)<2: close=[j for d,j in cand[:3] if d<6000] or [cand[0][1]] if cand else []
    for j in close: nb[i].add(j); nb[j].add(i)
# conectividade
def comps():
    seen=[-1]*N; k=0
    for s in range(N):
        if seen[s]>=0: continue
        st=[s]; seen[s]=k
        while st:
            x=st.pop()
            for y in nb[x]:
                if seen[y]<0: seen[y]=k; st.append(y)
        k+=1
    return seen,k
while True:
    seen,k=comps()
    if k==1: break
    a=[i for i in range(N) if seen[i]==0]; b=[i for i in range(N) if seen[i]!=0]
    best=min(((allu[i]['gm'].distance(allu[j]['gm']),i,j) for i in a for j in b))
    nb[best[1]].add(best[2]); nb[best[2]].add(best[1])
    print('ponte',allu[best[1]]['n'],'<->',allu[best[2]]['n'],int(best[0]))
def enc(geom):
    geom=geom.simplify(0.00008,preserve_topology=True)
    polys=[geom] if geom.geom_type=='Polygon' else list(geom.geoms)
    out=[]
    for p in polys:
        if p.area<2e-8 and len(polys)>1: continue
        ring=list(p.exterior.coords)[:-1]
        px=0;py=0;flat=[]
        for x,y in ring:
            ix=round(y*1e5); iy=round(x*1e5)
            flat+= [ix-px, iy-py]; px,py=ix,iy
        out.append(flat)
    return out
T=[]
for i,u in enumerate(allu):
    T.append(dict(n=u['n'],s=u['subs'][:8],m=u['mun'],z=u['z'],p=u['pop'],r=RIQ[u['z']],b=u['b'],
      c=[round(u['c'][0],5),round(u['c'][1],5)],g=enc(u['g']),v=sorted(nb[i]),f=u['src'],upp=bool(u['upp'])))
out={'t':T,'bat':[dict(n=b[0],a=b[1],c=[b[2],b[3]]) for b in BAT]}
s='/* Gerado por tools/build_v2.py. Fontes: Data.Rio/IPP Limites de Favelas 2022; IBGE Aglomerados Subnormais 2019; OpenStreetMap/Nominatim. */\nwindow.TERR='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/workspace/dono-do-morro/js/territorios.js','w').write(s)
print('total',N,'bytes',len(s), collections.Counter(u['z'] for u in allu))
print('vizinhos medio',sum(len(x) for x in nb)/N, 'max',max(len(x) for x in nb))
