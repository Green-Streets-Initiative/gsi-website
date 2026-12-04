"""
MassDOT's newly opened bike lanes and paths, kept in Supabase for the "new
this season" layer (Shift migration 01577; Keith 2026-11-01).

Once a day, after the ledger (.github/workflows/osm-ledger.yml): ask MassDOT's
bike inventory for every bike lane, separated lane and shared-use path it lists
as opened in the last two years, statewide (~300 records), and replace
massdot_new_bike_facilities with them. The ride page, the town page, both
assistants and the app read it through get_new_bike_infra_*; the same records
also back an OpenStreetMap ledger event before it may show: after the
refresh, refresh_osm_event_corroboration (01578) records what backs each one.

A failed or empty answer leaves yesterday's table alone: MassDOT answering
nothing looks exactly like "no new lanes" (reference_route_data_sources).

Usage:  python massdot_new.py [--dry-run]
        python massdot_new.py --ends-only [--redo] [--dry-run]   (name the stretches' ends only)
Env:    SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (not needed with --dry-run).
Standard library only.
"""

import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

LAYER = "https://gis.massdot.state.ma.us/arcgis/rest/services/Multimodal/BikeInventory/MapServer/0/query"
FACILITY = {1: "painted", 2: "protected", 5: "path"}
KEEP_CAPS = {"MBTA", "DCR", "MWRA", "UMASS"}
UA = "GreenStreetsInitiative-Shift/1.0 (info@gogreenstreets.org)"


def get_json(url, timeout=60):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            return json.loads(urllib.request.urlopen(req, timeout=timeout).read().decode())
        except (urllib.error.URLError, json.JSONDecodeError):
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))


def fetch():
    since = (datetime.now(timezone.utc) - timedelta(days=731)).strftime("%Y-%m-%d")
    out, offset = [], 0
    while True:
        params = urllib.parse.urlencode({
            "where": f"Open_Date >= DATE '{since}' AND Fac_Type IN (1,2,5)",
            "outFields": "GlobalID,Fac_Type,Local_Name,St_Name,Reg_Name,Alt_Name,Open_Date,City,ProjectLink",
            "returnGeometry": "true", "outSR": "4326", "orderByFields": "OBJECTID",
            "resultOffset": str(offset), "resultRecordCount": "500", "f": "json",
        })
        page = get_json(f"{LAYER}?{params}")
        if page.get("error"):
            raise RuntimeError(f"massdot error: {page['error']}")
        feats = page.get("features") or []
        out += feats
        if not page.get("exceededTransferLimit") or not feats:
            return out
        offset += len(feats)


def readable(name):
    # MassDOT writes some names in capitals ("CUMMINS HWY"); keep "MBTA"-style
    # short words as they are.
    return re.sub(r"\b[A-Z]{3,}\b", lambda m: m.group(0) if m.group(0) in KEEP_CAPS else m.group(0)[0] + m.group(0)[1:].lower(), name)


def miles(path):
    total = 0.0
    for (x1, y1), (x2, y2) in zip(path, path[1:]):
        total += math.hypot((y2 - y1) * 69.0, (x2 - x1) * 69.0 * math.cos(math.radians(y1)))
    return total


def rows_from(features, now):
    rows = []
    for f in features:
        a, g = f.get("attributes") or {}, f.get("geometry") or {}
        paths = [[[round(x, 6), round(y, 6)] for x, y in p] for p in g.get("paths") or [] if len(p) >= 2]
        if not paths or not a.get("GlobalID") or not a.get("Open_Date") or a.get("Fac_Type") not in FACILITY:
            continue
        opened = datetime.fromtimestamp(a["Open_Date"] / 1000, timezone.utc).date()
        if opened > now.date():
            continue  # planned, not open yet
        raw = next((a.get(k).strip() for k in ("Local_Name", "St_Name", "Reg_Name", "Alt_Name") if (a.get(k) or "").strip()), None)
        pts = [p for path in paths for p in path]
        link = a.get("ProjectLink") or None
        rows.append({
            "global_id": a["GlobalID"].strip("{}").lower(),
            "name": readable(raw) if raw else None,
            "fac_type": a["Fac_Type"],
            "facility": FACILITY[a["Fac_Type"]],
            "opened": opened.isoformat(),
            "town_id": a.get("City"),
            "geom": paths,
            "min_lat": min(p[1] for p in pts), "max_lat": max(p[1] for p in pts),
            "min_lng": min(p[0] for p in pts), "max_lng": max(p[0] for p in pts),
            "length_mi": round(sum(miles(p) for p in paths), 3),
            "project_link": link if link and re.match(r"^https?://", link) else None,
            "fetched_at": now.isoformat(),
        })
    return rows


def req(method, path, body=None, prefer="return=minimal"):
    url, key = os.environ["SUPABASE_URL"].rstrip("/"), os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    h = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json", "Prefer": prefer}
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.urlopen(urllib.request.Request(f"{url}{path}", data=data, method=method, headers=h), timeout=120)
    txt = r.read().decode()
    return json.loads(txt) if txt else None


def heartbeat(started, status, sent, message):
    req("POST", "/rest/v1/rpc/record_cron_heartbeat", {
        "p_function_name": "massdot-new-lanes", "p_started_at": started.isoformat(),
        "p_finished_at": datetime.now(timezone.utc).isoformat(), "p_status": status,
        "p_sent": sent, "p_errors": 0 if status == "ok" else 1, "p_message": message[:500]})


# ---- Where each stretch starts and ends (Shift 01933; Keith 2026-12-04: "How
# can we show where these new stretches are?"). For each record that opened in
# the window the pages show, ask MassDOT's road inventory which street meets
# each of its two ends, and store it in massdot_new_bike_facilities.ends. The
# pages then say "From Davis Square to Somerville Ave". Asked once per record:
# a record keeps its ends until MassDOT drops it. A failed lookup leaves ends
# empty, so tomorrow's run asks again.

ROADS = "https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/RoadInventory/MapServer/0/query"
ENDS_DAYS = 200  # the pages show six months (_nbi_new_since, Shift 01593); a little more so a record has its ends before it shows
MEETS_M = 20     # a street meets an end when it passes within this many meters
NEAR_M = 30      # with none that close, the nearest within this (a path often stops at a street's edge, 20-30 m from its line)
LINE_M = 40      # an end with no street is at a town line when two towns' borders both pass within this
SUFFIX = {"STREET": "St", "AVENUE": "Ave", "ROAD": "Rd", "BOULEVARD": "Blvd", "HIGHWAY": "Hwy", "PARKWAY": "Pkwy",
          "DRIVE": "Dr", "PLACE": "Pl", "TERRACE": "Ter", "LANE": "Ln", "COURT": "Ct"}
KEY_SUFFIX = {"STREET": "ST", "ST": "ST", "AVENUE": "AVE", "AVE": "AVE", "AV": "AVE", "ROAD": "RD", "RD": "RD",
              "BOULEVARD": "BLVD", "BLVD": "BLVD", "HIGHWAY": "HWY", "HWY": "HWY", "PARKWAY": "PKWY", "PKWY": "PKWY",
              "DRIVE": "DR", "DR": "DR", "SQUARE": "SQ", "SQ": "SQ", "PLACE": "PL", "PL": "PL", "TERRACE": "TER",
              "TER": "TER", "LANE": "LN", "LN": "LN"}


# What people call a street when MassDOT's full name isn't it.
SAID_AS = {"MASSACHUSETTS AVENUE": "Mass Ave"}


def street_key(name):
    """'Elm Street', 'ELM ST.' and 'Elm St' are one street (as _nbi_name_key in Shift 01933)."""
    words = re.sub(r"[.]", "", name or "").upper().split()
    if words and words[-1] in KEY_SUFFIX:
        words[-1] = KEY_SUFFIX[words[-1]]
    return " ".join(words)


def street_label(name):
    """'SOMERVILLE AVENUE' -> 'Somerville Ave', 'DAVIS SQUARE' -> 'Davis Square', 'MCGRATH HIGHWAY' -> 'McGrath Hwy'."""
    if name in SAID_AS:
        return SAID_AS[name]
    words = []
    for i, w in enumerate(name.split()):
        if i == len(name.split()) - 1 and w in SUFFIX:
            words.append(SUFFIX[w])
        elif w in KEEP_CAPS:
            words.append(w)
        elif w.startswith("MC") and len(w) > 2:
            words.append("Mc" + w[2:].capitalize())
        else:
            words.append(w.capitalize())
    return " ".join(words)


def meters_to_line(lat, lng, path):
    k = math.cos(math.radians(lat))
    best = float("inf")
    for (ax, ay), (bx, by) in zip(path, path[1:]):
        ax, bx, px = ax * k, bx * k, lng * k
        dx, dy = bx - ax, by - ay
        ln = dx * dx + dy * dy
        t = 0 if ln == 0 else max(0.0, min(1.0, ((px - ax) * dx + (lat - ay) * dy) / ln))
        best = min(best, math.hypot(px - (ax + t * dx), lat - (ay + t * dy)) * 111320)
    return best


def cross_street(lat, lng, own, own_town):
    """What this end meets: (street, None), or (None, town) at a town line.

    The street other than the record's own: a named square first (it's what
    people call the place), then the bigger road (MassDOT's functional class,
    1 = interstate ... 7 = local), then the longer one nearby (Cedar St over
    Mossland St where both meet Elm St). With none, the next town's MassDOT
    number when the record's own street carries on into it here (Somerville
    Ave's lane in Somerville stops at the Cambridge line). (None, None) when
    the lane just stops mid-block."""
    params = urllib.parse.urlencode({
        "geometry": f"{lng},{lat}", "geometryType": "esriGeometryPoint", "inSR": "4326", "outSR": "4326",
        "distance": "250", "units": "esriSRUnit_Meter", "spatialRel": "esriSpatialRelIntersects",
        "outFields": "St_Name,F_F_Class,City", "returnGeometry": "true", "f": "json",
    })
    page = get_json(f"{ROADS}?{params}", timeout=45)
    if page.get("error"):
        raise RuntimeError(f"road inventory error: {page['error']}")
    seen, other_town = {}, None
    for f in page.get("features") or []:
        name = ((f.get("attributes") or {}).get("St_Name") or "").strip()
        if not name or "RAMP" in name:
            continue
        paths = (f.get("geometry") or {}).get("paths") or []
        near = min((meters_to_line(lat, lng, p) for p in paths if len(p) >= 2), default=float("inf"))
        if street_key(name) == own:
            city = (f.get("attributes") or {}).get("City")
            if city and own_town and city != own_town and near <= MEETS_M:
                other_town = city
            continue
        length = sum(miles(p) for p in paths)
        cls = (f.get("attributes") or {}).get("F_F_Class") or 7
        s = seen.setdefault(name, {"near": near, "cls": cls, "length": 0.0})
        s["near"], s["cls"], s["length"] = min(s["near"], near), min(s["cls"], cls), s["length"] + length
    meets = [(n, s) for n, s in seen.items() if s["near"] <= MEETS_M] \
        or [(n, s) for n, s in seen.items() if s["near"] <= NEAR_M]
    if not meets:
        return None, other_town
    meets.sort(key=lambda m: (0 if m[0].endswith(" SQUARE") else 1, m[1]["cls"], -m[1]["length"]))
    return street_label(meets[0][0]), None


def town_line_at(lat, lng, own_town):
    """The other town when this end sits on the record's own town's border
    (a rail trail built up to the next town: the Mass Central in Barre stops
    at the New Braintree line), from our town outlines (town_boundaries).
    Its MassDOT number, as cross_street gives; None when it isn't."""
    d = 0.002
    rows = req("GET", "/rest/v1/town_boundaries?select=id,rings&state=eq.MA"
               f"&min_lat=lte.{lat + d}&max_lat=gte.{lat - d}&min_lng=lte.{lng + d}&max_lng=gte.{lng - d}", prefer="") or []
    near = []
    for t in rows:
        num = (t.get("id") or "").removeprefix("MA:")
        dist = min((meters_to_line(lat, lng, r) for r in t.get("rings") or [] if len(r) >= 2), default=float("inf"))
        if dist <= LINE_M:
            near.append((dist, num))
    if not any(num == str(own_town) for _, num in near):
        return None
    others = sorted(x for x in near if x[1] != str(own_town))
    return others[0][1] if others else None


def record_ends(geom):
    """The record's two ends: of its lines' end points, the pair farthest apart."""
    pts = [p for path in geom for p in (path[0], path[-1])]
    best, pair = -1.0, None
    for i, a in enumerate(pts):
        for b in pts[i + 1:]:
            d = miles([a, b])
            if d > best:
                best, pair = d, (a, b)
    return pair


def fill_ends(dry=False, redo=False):
    """Name the ends of each recent record, MassDOT's and OpenStreetMap's, that has none yet (redo: every recent record)."""
    since = (datetime.now(timezone.utc) - timedelta(days=ENDS_DAYS)).strftime("%Y-%m-%d")
    empty = "" if redo else "&ends=is.null"
    todo = [dict(r, table="massdot_new_bike_facilities", key=f"global_id=eq.{urllib.parse.quote(r['global_id'])}")
            for r in req("GET", f"/rest/v1/massdot_new_bike_facilities?select=global_id,name,town_id,geom{empty}&opened=gte.{since}", prefer="") or []]
    # OpenStreetMap's new and upgraded stretches show on the same pages (Shift 01935); they carry no town.
    todo += [dict(r, town_id=None, table="osm_bike_events", key=f"id=eq.{r['id']}")
             for r in req("GET", f"/rest/v1/osm_bike_events?select=id,name,geom{empty}&status=eq.confirmed"
                          f"&kind=in.(new,opened,upgrade)&first_seen_at=gte.{since}", prefer="") or []]
    named = 0
    for r in todo:
        pair = record_ends(r.get("geom") or [])
        if not pair:
            continue
        own = street_key(r.get("name"))
        try:
            ends = []
            for x, y in pair:
                street, town = cross_street(y, x, own, r.get("town_id"))
                if not street and not town:
                    town = town_line_at(y, x, r.get("town_id"))
                ends.append({"lat": round(y, 6), "lng": round(x, 6), "street": street, **({"town_line": town} if town else {})})
        except Exception as e:  # noqa: BLE001 - leave it empty; tomorrow asks again
            print(f"  ends failed for {r['global_id']}: {e}")
            continue
        if dry:
            print(f"  {r.get('name')}: {ends[0]['street'] or ends[0].get('town_line')} to {ends[1]['street'] or ends[1].get('town_line')}")
        else:
            req("PATCH", f"/rest/v1/{r['table']}?{r['key']}", {"ends": ends})
        named += 1
        time.sleep(0.3)
    return named


def main():
    if "--ends-only" in sys.argv:
        # Name the ends without refreshing the list (a backfill, or a check with --dry-run).
        print(f"{fill_ends(dry='--dry-run' in sys.argv, redo='--redo' in sys.argv)} records' ends named")
        return
    dry = "--dry-run" in sys.argv
    started = datetime.now(timezone.utc)
    try:
        rows = rows_from(fetch(), started)
    except Exception as e:  # noqa: BLE001 - one line in the heartbeat is the point
        print(f"MassDOT fetch failed: {e}")
        if not dry:
            heartbeat(started, "error", 0, f"fetch failed, kept yesterday's: {e}")
        sys.exit(1)
    print(f"{len(rows)} MassDOT facilities opened in the last two years; {sum(r['length_mi'] for r in rows):.1f} mi")
    if dry:
        for r in sorted(rows, key=lambda r: r["opened"], reverse=True)[:15]:
            print(f"  {r['opened']} {r['facility']:9} {r['length_mi']:5.2f} mi  {r['name']} (town {r['town_id']})")
        return
    if len(rows) < 50:
        # About 300 statewide; a handful means a broken answer, not a quiet year.
        heartbeat(started, "error", len(rows), f"only {len(rows)} records, kept yesterday's")
        sys.exit(1)
    for i in range(0, len(rows), 200):
        req("POST", "/rest/v1/massdot_new_bike_facilities?on_conflict=global_id", rows[i:i + 200],
            "return=minimal,resolution=merge-duplicates")
    # Records MassDOT no longer lists (aged out of two years, or corrected).
    stamp = urllib.parse.quote(started.isoformat())
    req("DELETE", f"/rest/v1/massdot_new_bike_facilities?fetched_at=lt.{stamp}")
    # The automated second pass on the OSM ledger's events (Shift 01578): what
    # backs each one, so only those backed by more than one mapper show as opened.
    checked = req("POST", "/rest/v1/rpc/refresh_osm_event_corroboration", {}, "return=representation")
    # Each stretch's trail, roam, closest way in, photo and Street View spot (Shift 01580).
    placed = req("POST", "/rest/v1/rpc/refresh_new_bike_infra_context", {}, "return=representation")
    ended = fill_ends()
    heartbeat(started, "ok", len(rows), f"{len(rows)} facilities; {checked} OSM events checked; {placed} placed; {ended} ends named")


if __name__ == "__main__":
    main()
