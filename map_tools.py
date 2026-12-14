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
