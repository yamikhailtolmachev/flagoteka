"""Convert GeoJSON polygons into compact, illustrative SVG paths (no dependencies)."""
import math

def polygons(geometry):
    if not geometry:
        return []
    t = geometry.get('type')
    if t == 'Polygon':
        return [geometry['coordinates']]
    if t == 'MultiPolygon':
        return geometry['coordinates']
    if t == 'GeometryCollection':
        return [p for g in geometry['geometries'] for p in polygons(g)]
    return []

def outline(polys, code=''):
    rings = [r for p in polys for r in p if len(r) >= 4]
    pts = [xy for r in rings for xy in r]
    if not pts:
        return None
    # Choose a longitude seam in the largest gap; preserve territories on both sides of 180°.
    lons = sorted({xy[0] % 360 for xy in pts})
    gaps = [(lons[(i+1) % len(lons)] + (360 if i == len(lons)-1 else 0) - x, lons[(i+1) % len(lons)]) for i,x in enumerate(lons)]
    seam = max(gaps)[1]
    lat = (min(p[1] for p in pts) + max(p[1] for p in pts))/2
    coslat = max(.15, math.cos(math.radians(lat)))
    def project(xy):
        lon, lat = xy[:2]
        if code == 'AQ':
            rad = 90 + lat
            ang = math.radians(lon)
            return rad*math.sin(ang), rad*math.cos(ang)
        return ((lon-seam)%360)*coslat, -lat
    projected = [[project(xy) for xy in r] for r in rings]
    allpts = [p for r in projected for p in r]
    xmin,ymin = map(min, zip(*allpts)); xmax,ymax = map(max, zip(*allpts))
    scale = min(216/max(xmax-xmin, 1e-12), 136/max(ymax-ymin, 1e-12))
    dx = 120 - (xmax+xmin)*scale/2; dy = 80 - (ymax+ymin)*scale/2
    paths=[]
    for ring in projected:
        q=[]
        for x,y in ring:
            p=(round(x*scale+dx,1),round(y*scale+dy,1))
            if not q or math.dist(p,q[-1])>=.35:
                q.append(p)
        if len(q)<3: continue
        paths.append('M'+'L'.join(f'{x:g},{y:g}' for x,y in q)+'Z')
    return ''.join(paths) or None

def extract_maps(geojson, allowed):
    """Group Natural Earth map units by ISO code. Do not infer a sovereign outline for a dependency."""
    grouped={}
    special={'KOS':'XK','CYN':'CY','SOL':'SO','SAH':'EH','PSX':'PS','SDS':'SS','SJM':'SJ','US1':'US'}
    for feature in geojson['features']:
        p=feature.get('properties') or {}
        p={k.upper():v for k,v in p.items()}
        code=next((p.get(k) for k in ('ISO_A2_EH','ISO_A2') if p.get(k) in allowed),None)
        if not code:
            code=next((special.get(p.get(k)) for k in ('GU_A3','ADM0_A3','SU_A3') if special.get(p.get(k)) in allowed),None)
        if not code: continue
        grouped.setdefault(code,[]).extend(polygons(feature.get('geometry')))
    return {k:path for k,poly in grouped.items() if (path:=outline(poly,k))}

# Lambert azimuthal equal-area projection, centered on the country rather
# than stretching the outline in longitude. All layers use the same transform.
def layered_outline(base, claims, code):
    center = (95, 65) if code == 'RU' else (31, 49)
    lon0, lat0 = map(math.radians, center)
    def project(xy):
        lon, lat = map(math.radians, xy[:2]); dl = lon-lon0
        k = math.sqrt(2/max(1e-12, 1+math.sin(lat0)*math.sin(lat)+math.cos(lat0)*math.cos(lat)*math.cos(dl)))
        return k*math.cos(lat)*math.sin(dl), -k*(math.cos(lat0)*math.sin(lat)-math.sin(lat0)*math.cos(lat)*math.cos(dl))
    def rings(polys):
        return [[project(xy) for xy in r] for p in polys for r in p if len(r)>=4]
    b = rings(base)
    c = [rings(group) for group in claims]
    pts = [pt for r in b for pt in r]+[pt for group in c for r in group for pt in r]
    if not b or not pts: raise ValueError('Missing base geometry '+code)
    xmin,ymin=map(min,zip(*pts)); xmax,ymax=map(max,zip(*pts))
    scale=min(216/max(xmax-xmin,1e-12),136/max(ymax-ymin,1e-12))
    dx=120-(xmax+xmin)*scale/2; dy=80-(ymax+ymin)*scale/2
    def path(group):
        paths=[]
        for r in group:
            q=[]
            for x,y in r:
                p=(round(x*scale+dx,2),round(y*scale+dy,2))
                if not q or math.dist(p,q[-1])>=.08: q.append(p)
            if len(set(q))>=3: paths.append('M'+'L'.join(f'{x:g},{y:g}' for x,y in q)+'Z')
        return ''.join(paths)
    return {'base':path(b),'claims':[v for group in c if (v:=path(group))]}

def recognized_polygons(geojson):
    result={'RU':[],'UA':[]}
    for f in geojson['features']:
        p={k.upper():v for k,v in (f.get('properties') or {}).items()}
        for code, iso in [('RU','RUS'),('UA','UKR')]:
            if p.get('ADM0_A3')==iso or p.get('ISO_A3')==iso or p.get('ISO_A2')==code:
                result[code].extend(polygons(f.get('geometry')))
    if not all(result.values()): raise ValueError('Missing RU/UA base polygons')
    return result

def claimed_regions(geojson):
    # Match administrative region identifiers, not the data provider's
    # sovereign assignment (Crimea is coded as Russian in some NE layers).
    import unicodedata, re
    def norm(s):
        return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',str(s)).lower())
    names={
        'crimea':('crimea','krym','republicofcrimea','avtonomnarespublikakrym','respublikakrym','autonomousrepublicofcrimea'),
        'sevastopol':('sevastopol','sevastopolcity','sevastopolmunicipality','cityofsevastopol'),
        'donetsk':('donetsk','donetska','donetskoblast','donetskaoblast'),
        'luhansk':('luhansk','lugansk','luhanska','luhanskoblast','luhanskaoblast'),
        'kherson':('kherson','khersonska','khersonoblast','khersonskaoblast'),
        'zaporizhzhia':('zaporizhzhia','zaporizhzhya','zaporizhia','zaporizhzhyaoblast','zaporizhzhiaoblast','zaporizka','zaporizkaoblast','zaporozhye'),
    }
    codes=dict(zip(('ua43','ua40','ua14','ua09','ua65','ua23'),names))
    groups={k:[] for k in names}
    for f in geojson['features']:
        p={k.upper():v for k,v in (f.get('properties') or {}).items()}
        if p.get('ADM0_A3') not in ('RUS','UKR') and p.get('SOV_A3') not in ('RUS','UKR') and norm(p.get('ISO_3166_2')) not in codes: continue
        key=codes.get(norm(p.get('ISO_3166_2')))
        vals={norm(p.get(k,'')) for k in ('NAME','NAME_EN','NAME_ALT','GN_NAME','WOE_NAME')}
        if not key: key=next((k for k,aliases in names.items() if vals.intersection(aliases)),None)
        if key: groups[key].extend(polygons(f.get('geometry')))
    missing=[k for k,v in groups.items() if not v]
    if missing: raise ValueError('Missing administrative regions: '+', '.join(missing))
    return list(groups.values())
