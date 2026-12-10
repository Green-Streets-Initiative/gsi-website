"""Home page redesign mockups, 2026-12-10.

Three structures dealt by impeccable concept-seed (seed:6cfa99c2b1a34907),
all in Direction A (white ground, Overpass headings, date tiles, photo
cards). Real events for Dec 11-18 2026, real host photos (credited to the
host), credited Commons/Unsplash place photos, the live Commercial Break
contest. Copy is mockup copy: it goes through the copy skill and a reader
test before anything is built.

  python3 build.py   -> a-line.html, b-map.html, c-week.html
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SB = 'https://xyqcpgwbqrhykpgpqbdi.supabase.co/storage/v1/object/public/community-event-images/'

EV = [
    dict(id='jingle', wd='Sun', d=13, time='11 AM', title='Jingle Ride, 30th year', host='Ciclismo Classico', where='Kickstand Cafe, Arlington',
         img=SB + 'ce_sync_boston_bike_events_115b7c5ebcf0.jpg', chips=['18.5 mi', 'Holiday lights'], kind='Group ride', people=True),
    dict(id='bluehills', wd='Sat', d=12, time='10 AM', title='A Blue Hills Bypass', host='Walking City Trails', where='Blue Hills Trailside Museum',
         img=SB + 'ce_sync_walking_city_trail_5abbb573ac01.jpg', chips=['7.2 mi walk'], kind='Walk', people=True),
    dict(id='charlesgate', wd='Sat', d=12, time='2 PM', title='Tour of Charlesgate', host='Emerald Necklace Conservancy', where='The Grove, Charlesgate',
         img=SB + 'ce_sync_emerald_necklace_2eece1032323.png', chips=['Walking tour'], kind='Walk', people=True),
    dict(id='cocoa', wd='Sat', d=12, time='10 AM', title='Hot Chocolate Crawl', host='Boston Cafe Bikers', where='Boston Common',
         img=SB + 'ce_sync_ig_bostoncafebikers_a4f75f910bb1.jpg', chips=['Easy', 'No-drop'], kind='Group ride'),
    dict(id='bus55', wd='Sun', d=13, time='4 PM', title='Ride the 55 bus on its first full day', host='55 Bus Coalition', where='Fenway Community Center',
         img=SB + 'flyer_55-bus-celebration_2026-11-18.jpg', chips=['Transit'], kind='Transit'),
    dict(id='topsfield', wd='Tue', d=15, time='11 AM', title='Topsfield Hills Ride', host='North Shore Cyclists', where='Topsfield',
         img=SB + 'ce_sync_north_shore_cyclists_041ca2376d49.png', chips=['19 mi', 'No-drop'], kind='Group ride', people=True),
    dict(id='clinic', wd='Tue', d=15, time='6 PM', title='Winter Cycling Clinic', host='Seaport TMA', where='Filson, Seaport',
         img=SB + 'ce_sync_ig_seaporttma_9cfa7486b5a1.jpg', chips=['Class', 'Free'], kind='Class'),
    dict(id='flex', wd='Wed', d=16, time='6 PM', title='Flex Walk for Women Over 40', host='Boston Women over 40', where='Kendall/MIT',
         img=SB + 'ce_sync_meetup_women_over_40_walk_fd48047235e5.jpg', chips=['2 mi walk'], kind='Walk'),
    dict(id='lights', wd='Thu', d=17, time='6 PM', title='Wonderland Lights Ride', host='Friends of Northampton Trails', where='Pulaski Park, Northampton',
         img=SB + 'ce_sync_ig_fntrails_d844771e9a44.jpg', chips=['Bike party'], kind='Group ride'),
]
E = {e['id']: e for e in EV}

PLACES = [
    ('img/community-path.jpg', 'Somerville Community Path', 'Car-free · 3.2 mi', 'Photo: 4300streetcar, CC BY 4.0'),
    ('img/minuteman-bikeway.jpg', 'Minuteman Bikeway', 'Car-free · 10 mi', 'Photo: Daderot, public domain'),
    ('img/charles-river-path.jpg', 'Charles River paths', 'River views · 17 mi', 'Photo: 4300streetcar, CC BY 4.0'),
    ('img/bike-norwottuck.jpg', 'Norwottuck Rail Trail', 'Northampton to Belchertown', 'Photo: John Phelan, CC BY 3.0'),
]

N = dict(week='50', month='163', hosts='60', trails='78', trips='3,600+')

MA = json.load(open(os.path.join(HERE, 'ma.json')))
DOTS = json.load(open(os.path.join(HERE, 'dots.json')))

ICON = {
    'arrow': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'pin': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    'heart': '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6 12 20l-7.5-7.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 7.5 6.6z"/></svg>',
    'locate': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    'menu': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    'apple': '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1-2.8-4.1zM14 5.2c.7-.8 1.2-2 1-3.2-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.3z"/></svg>',
    'play': '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M4 3.5v17a1 1 0 0 0 1.5.9l14.6-8.5a1 1 0 0 0 0-1.8L5.5 2.6A1 1 0 0 0 4 3.5z"/></svg>',
}

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Overpass:wght@600;700;800;900&family=Archivo:wdth,wght@62..100,700..900&display=swap" rel="stylesheet">')

BASE_CSS = r"""
:root{--ink:#191A2E;--ink2:#3A3D5C;--ink3:#4A4D68;--g:#2D6A4F;--g2:#1B4332;--lime:#BAF14D;--tint:#F1F6EC;--line:rgba(25,26,46,.13);--line2:rgba(25,26,46,.24);--warm:#B4531E;
--h:'Overpass','Trebuchet MS',sans-serif;--b:'Trebuchet MS','Lucida Grande',Verdana,sans-serif}
*{box-sizing:border-box;margin:0}
html{-webkit-font-smoothing:antialiased}
body{font-family:var(--b);color:var(--ink);background:#fff;font-size:16px;line-height:1.5}
::selection{background:var(--lime);color:var(--ink)}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
.wrap{max-width:1240px;margin:0 auto;padding:0 40px}
h1,h2,h3{font-family:var(--h);font-weight:800;letter-spacing:-.015em;line-height:1.05;text-wrap:balance}
.fill{width:100%;height:100%;object-fit:cover}
.cr{font-size:13px;color:var(--ink3);line-height:1.35}
.cr-on{position:absolute;left:10px;bottom:8px;font-size:12px;color:#fff;background:rgba(25,26,46,.62);padding:2px 7px;border-radius:5px}
/* header */
.hd{border-bottom:1px solid var(--line);background:#fff;position:relative;z-index:5}
.hd .wrap{display:flex;align-items:center;gap:30px;height:72px}
.hd .wm{height:22px;width:auto}
.hd nav{display:flex;gap:24px;font-family:var(--h);font-weight:700;font-size:15.5px;margin-left:12px}
.hd nav a:hover{color:var(--g)}
.hd .sp{flex:1}
.btn{display:inline-flex;align-items:center;gap:8px;font-family:var(--h);font-weight:800;font-size:16px;border-radius:12px;padding:12px 20px;line-height:1;white-space:nowrap}
.btn.pri{background:var(--g);color:#fff}
.btn.pri:hover{background:var(--g2)}
.btn.ghost{border:1.5px solid var(--line2);color:var(--ink)}
.btn.sm{font-size:15px;padding:10px 16px;border-radius:999px}
.hd .burger{display:none}
/* date tile */
.dt{width:56px;height:56px;border:1px solid var(--line2);border-radius:12px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;flex-shrink:0}
.dt b{font-size:13px;color:var(--g);font-weight:700}
.dt i{font-style:normal;font-family:var(--h);font-weight:800;font-size:22px;margin-top:4px}
.chip{display:inline-block;font-size:13px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--tint);color:var(--g2)}
/* event photo card */
.ev{display:flex;flex-direction:column;gap:12px}
.ev .ph{position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:#EEF0EA}
.ev .ph .dt{position:absolute;left:12px;top:12px;box-shadow:0 4px 14px rgba(25,26,46,.18)}
.ev h3{font-size:19px;line-height:1.2}
.ev .meta{font-size:15px;color:var(--ink3)}
.ev .meta b{color:var(--ink);font-weight:700}
.ev .chips{display:flex;gap:6px;flex-wrap:wrap}
/* contest slot (Commercial Break's own look) */
.cb{font-family:'Archivo',sans-serif}
.cb-d{font-family:'Archivo',sans-serif;font-weight:900;font-stretch:62%;text-transform:uppercase;letter-spacing:-.01em;line-height:.86}
.bars{display:flex;height:10px}
.bars i{flex:1}
.bars i:nth-child(1){background:#E9E9E9}.bars i:nth-child(2){background:#F4D33D}.bars i:nth-child(3){background:#43C6DB}.bars i:nth-child(4){background:#4DB357}.bars i:nth-child(5){background:#C845B8}.bars i:nth-child(6){background:#E2402E}.bars i:nth-child(7){background:#2F4FB8}
/* store buttons */
.store{display:flex;gap:10px;flex-wrap:wrap}
.store a{display:inline-flex;align-items:center;gap:9px;background:#000;color:#fff;border-radius:10px;padding:9px 15px;font-family:var(--h);font-weight:700;font-size:15px}
/* footer stub */
.ft{background:var(--ink);color:#fff;padding:40px 0;margin-top:0}
.ft .wrap{display:flex;justify-content:space-between;gap:30px;flex-wrap:wrap;font-size:15px;color:rgba(255,255,255,.8)}
.ft b{color:#fff;font-family:var(--h);font-size:17px}
@media (max-width:760px){
  .wrap{padding:0 20px}
  .hd .wrap{height:60px;gap:12px}
  .hd nav,.hd .hide-m{display:none}
  .hd .burger{display:block}
  .hd .wm{height:18px}
}
"""


def header(active=''):
    items = ["What's on", 'Places', 'Plan a route', 'Learn to ride', 'For organizations', 'About']
    nav = ''.join(f'<a href="#">{i}</a>' for i in items)
    return (f'<header class="hd"><div class="wrap"><img class="wm" src="img/gsi-wordmark.png" alt="Green Streets Initiative">'
            f'<nav>{nav}</nav><span class="sp"></span>'
            f'<a class="btn ghost sm hide-m" href="#">{ICON["heart"]}Donate</a><a class="btn pri sm" href="#">Get Shift</a>'
            f'<span class="burger">{ICON["menu"]}</span></div></header>')


def dt(e):
    return f'<span class="dt"><b>{e["wd"]}</b><i>{e["d"]}</i></span>'


def ev_card(e, credit=True):
    chips = ''.join(f'<span class="chip">{c}</span>' for c in e['chips'])
    cr = f'<span class="cr-on">Photo: {e["host"]}</span>' if (credit and e.get('people')) else ''
    return (f'<a class="ev" href="#"><div class="ph"><img class="fill" src="{e["img"]}" alt="">{dt(e)}{cr}</div>'
            f'<div><h3>{e["title"]}</h3><p class="meta"><b>{e["time"]}</b> · {e["host"]}</p><p class="meta">{e["where"]}</p></div>'
            f'<div class="chips">{chips}</div></a>')


def ma_svg(cls='mamap', dots=True, labels=True, r=3.4):
    land = ''.join(f'<path d="{p}"/>' for p in MA['paths'])
    d = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y in DOTS) if dots else ''
    lab = ''
    if labels:
        for name, lat, lng, ax in [('Pittsfield', 42.45, -73.25, 'start'), ('Springfield', 42.10, -72.59, 'middle'), ('Worcester', 42.26, -71.80, 'middle'), ('Lowell', 42.64, -71.32, 'middle'), ('Boston', 42.36, -71.06, 'start'), ('Hyannis', 41.65, -70.28, 'middle')]:
            x, y = proj(lat, lng)
            lab += f'<text x="{x + (8 if ax == "start" else 0):.0f}" y="{y + (4 if ax == "start" else 16):.0f}" text-anchor="{ax}">{name}</text>'
    return (f'<svg class="{cls}" viewBox="-12 -12 624 396.9" role="img" aria-label="Map of Massachusetts with a dot for each ride, walk and class in the next 30 days">'
            f'<g class="land">{land}</g><g class="dots">{d}</g><g class="lab">{lab}</g></svg>')


def contest_band(variant='wide'):
    return f'''<section class="cbband cb"><div class="wrap cbin">
  <div class="cbpic"><img class="fill" src="img/hero-medford-tufts.jpg" alt="A phone held up on the Medford/Tufts platform, showing color bars"><span class="cr-on">Photos: Hutima; Santeri Viinamäki, CC BY-SA 4.0, edited</span></div>
  <div class="cbtx">
    <p class="cbnow">Open now · Enter by Sunday, January 17</p>
    <h2 class="cb-d">Commercial<br>Break</h2>
    <p class="cblede">Make a video or image ad that gets people in Massachusetts to walk, bike, or take a bus or train. The six winning ads run on Facebook and Instagram during Super Bowl week.</p>
    <div class="cbrow"><p class="cbprize"><b>$500</b><span>for the best video</span></p><p class="cbprize"><b>$1,125</b><span>in gift cards, six prizes</span></p></div>
    <a class="btn cbbtn" href="#">Enter your ad {ICON["arrow"]}</a>
  </div></div><div class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></section>'''


CONTEST_CSS = r"""
.cbband{background:#111;color:#fff}
.cbin{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center;padding-top:56px;padding-bottom:56px}
.cbpic{position:relative;aspect-ratio:5/4;border-radius:6px;overflow:hidden}
.cbnow{font-weight:800;font-stretch:87%;color:#F4D33D;font-size:17px}
.cbband h2{font-size:clamp(64px,8vw,112px);margin:10px 0 18px}
.cblede{font-size:18px;line-height:1.5;color:rgba(255,255,255,.88);max-width:520px;font-family:var(--b)}
.cbrow{display:flex;gap:36px;margin:24px 0 26px}
.cbprize b{display:block;font-weight:900;font-stretch:75%;font-size:44px;line-height:1}
.cbprize span{font-size:15px;color:rgba(255,255,255,.82)}
.cbbtn{background:#F4D33D;color:#111;font-family:'Archivo';font-stretch:87%;font-size:18px;padding:15px 22px;border-radius:4px}
@media (max-width:760px){.cbin{grid-template-columns:1fr;gap:24px;padding-top:28px;padding-bottom:32px}.cbpic{aspect-ratio:16/10}.cbrow{gap:24px}.cbprize b{font-size:36px}}
"""


def page(title, css, body):
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>{FONTS}<style>{BASE_CSS}{CONTEST_CSS}{css}</style></head><body>{body}</body></html>'


def footer():
    return ('<footer class="ft"><div class="wrap"><div><b>Green Streets Initiative</b><p>519 Somerville Ave, Somerville · 501(c)(3) nonprofit since 2006</p></div>'
            '<p>English · Español · Português · 中文</p></div></footer>')


# ---------------------------------------------------------------- shared lower pieces

def places_row(cls='plc'):
    cards = ''.join(f'<a class="pl" href="#"><div class="pp"><img class="fill" src="{src}" alt=""><span class="cr-on">{cr}</span></div><h3>{n}</h3><p>{m}</p></a>' for src, n, m, cr in PLACES)
    return f'<div class="{cls}">{cards}</div>'


def plan_form():
    return f'''<form class="plan" onsubmit="return false"><label><span>From</span><input placeholder="Address or T stop"><em>{ICON["locate"]}Use where I am</em></label>
<label><span>To</span><input placeholder="Where to?"></label><button class="btn pri">Show me the ways</button></form>'''


def orgs():
    return '<div class="orgs">' + ''.join(f'<a href="#">{n}<small>{d}</small></a>' for n, d in [
        ('Employers', 'Run a team challenge'), ('Schools', 'Walk and bike to school'), ('Towns and cities', 'See how your town moves'), ('Event hosts', 'List your rides and walks')]) + '</div>'


def shift_block():
    return f'''<div class="shiftb"><div class="shot"><img src="img/shift-around-you-card.jpg" alt="The Shift app's Around you card: the 85 bus at Ruggles in 2 minutes, the E train at Medford/Tufts in 6, and 8 bikes nearby"></div>
<div class="sbt"><h2>Shift, our free app</h2><p>Live departures, bike share and every way to go, in one app. Try a new way and it counts toward Walk/Ride Day and challenges.</p>
<div class="store"><a href="#">{ICON["apple"]}App Store</a><a href="#">{ICON["play"]}Google Play</a></div></div></div>'''


def who_block():
    return f'''<div class="who"><figure class="wp"><img class="fill" src="img/walk-ride-day-2014.jpg" alt="People at a Walk/Ride Day table on City Hall Plaza, Boston"><figcaption class="cr">Walk/Ride Day on City Hall Plaza, 2014. Photo: MassDOT</figcaption></figure>
<div class="wt"><h2>A Somerville nonprofit since 2006</h2><p>Janie Katz-Christy started Walk/Ride Day in Cambridge in 2006. Twenty years on, we help people all over Massachusetts walk, bike and take transit, one trip at a time.</p>
<div class="wrd"><span class="dt"><b>Fri</b><i>18</i></span><div><b>Walk/Ride Day, December 18</b><span>Make one trip on foot, by bike or on transit, wherever you are.</span></div></div>
<p class="wl"><a href="#">Our story {ICON["arrow"]}</a><a href="#">Board and staff {ICON["arrow"]}</a><a href="#">Reports {ICON["arrow"]}</a></p>
<a class="btn don" href="#">{ICON["heart"]}Donate</a></div></div>'''


LOWER_CSS = r"""
.sec{padding:72px 0}
.sec h2.big{font-size:40px;margin-bottom:8px}
.sec .sub{font-size:18px;color:var(--ink3);margin-bottom:28px;max-width:640px}
.plc{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.pl .pp{position:relative;aspect-ratio:4/5;border-radius:16px;overflow:hidden;margin-bottom:12px}
.pl h3{font-size:19px}.pl p{font-size:15px;color:var(--ink3)}
.plan{display:grid;gap:10px}
.plan label{display:block;border:1.5px solid var(--line2);border-radius:12px;padding:9px 14px;background:#fff;position:relative}
.plan label span{display:block;font-size:13px;font-weight:700;color:var(--ink3)}
.plan input{border:0;font:inherit;font-size:17px;width:100%;outline:0;padding:2px 0;color:var(--ink)}
.plan input::placeholder{color:#666984}
.plan em{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;font-size:14px;font-weight:700;color:var(--g);display:flex;gap:5px;align-items:center}
.plan .btn{justify-content:center;padding:15px}
.orgs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.orgs a{border:1.5px solid var(--line2);border-radius:12px;padding:12px 14px;font-family:var(--h);font-weight:800;font-size:17px}
.orgs a:hover{border-color:var(--g)}
.orgs small{display:block;font-family:var(--b);font-weight:400;font-size:14px;color:var(--ink3);margin-top:2px}
.shiftb{display:grid;grid-template-columns:340px 1fr;gap:48px;align-items:center;background:var(--ink);color:#fff;border-radius:24px;padding:0 48px 0 0;overflow:hidden}
.shiftb .shot{padding:36px 0 36px 40px}
.shiftb .shot img{border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.shiftb h2{font-size:34px;margin-bottom:10px}
.shiftb p{font-size:17px;color:rgba(255,255,255,.85);max-width:520px;margin-bottom:22px}
.shiftb .store a{background:#fff;color:var(--ink)}
.who{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
.who .wp{aspect-ratio:3/2;border-radius:18px;overflow:hidden;position:relative}
.who .wp figcaption{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,rgba(25,26,46,.7));color:#fff;padding:26px 14px 10px;font-size:13px}
.who h2{font-size:36px;margin-bottom:12px}
.who .wt>p{font-size:17px;color:var(--ink2);max-width:520px}
.wrd{display:flex;gap:14px;align-items:center;margin:22px 0;padding:14px;border-radius:14px;background:var(--tint)}
.wrd b{display:block;font-family:var(--h);font-size:18px}
.wrd span{font-size:15px;color:var(--ink2)}
.wrd .dt{border-color:var(--g)}
.wl{display:flex;gap:22px;flex-wrap:wrap;margin-bottom:22px}
.wl a{display:inline-flex;gap:6px;align-items:center;font-family:var(--h);font-weight:800;color:var(--g);font-size:16px}
.btn.don{background:var(--warm);color:#fff}
@media (max-width:760px){
  .sec{padding:44px 0}
  .sec h2.big{font-size:30px}
  .sec .sub{font-size:16px}
  .plc{grid-template-columns:repeat(4,72%);overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:0 20px;gap:14px}
  .pl{scroll-snap-align:start}
  .shiftb{grid-template-columns:1fr;padding:28px 22px 0;gap:22px}
  .shiftb .sbt{order:-1}
  .shiftb .shot{padding:0 0 22px}
  .shiftb h2{font-size:28px}
  .who{grid-template-columns:1fr;gap:22px}
  .who h2{font-size:28px}
}
"""


# ================================================================ A. The line
A_CSS = r"""
.a-top{padding:44px 0 26px}
.a-top .wrap{display:flex;justify-content:space-between;align-items:flex-end;gap:40px}
.a-top h1{font-size:64px;max-width:760px}
.a-top .lede{font-size:19px;color:var(--ink2);margin-top:14px;max-width:640px}
.now{display:flex;gap:14px;align-items:center;background:#111;color:#fff;border-radius:6px;overflow:hidden;width:360px;flex-shrink:0;position:relative}
.now .bars{position:absolute;left:0;right:0;bottom:0;height:5px}
.now img{width:96px;height:104px;object-fit:cover}
.now div{padding:10px 14px 14px 0}
.now small{display:block;color:#F4D33D;font-weight:800;font-stretch:87%;font-size:14px}
.now b{font-family:'Archivo';font-weight:900;font-stretch:62%;text-transform:uppercase;font-size:30px;line-height:.95;display:block;margin:2px 0 4px}
.now span{font-size:14px;color:rgba(255,255,255,.85)}
/* strip map */
.strip{position:sticky;top:0;z-index:4;background:#fff;border-bottom:1px solid var(--line)}
.strip .wrap{position:relative;padding-top:16px;padding-bottom:14px}
.strip ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(7,1fr);position:relative}
.strip ol:before{content:"";position:absolute;left:calc(100%/14);right:calc(100%/14);top:10px;height:8px;border-radius:4px;background:var(--g)}
.strip li{position:relative;text-align:center;padding-top:34px}
.strip li:before{content:"";position:absolute;left:50%;top:3px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#fff;border:5px solid var(--g);box-sizing:border-box}
.strip li.on:before{background:var(--lime);border-color:var(--ink);width:28px;height:28px;margin-left:-14px;top:0}
.strip li b{display:block;font-family:var(--h);font-weight:800;font-size:16px;line-height:1.15}
.strip li span{font-size:14px;color:var(--ink3)}
.strip li.end b{color:var(--g)}
/* stops */
.stop{padding:48px 0 64px}
.stop-h{display:flex;align-items:baseline;gap:16px;margin-bottom:22px;flex-wrap:wrap}
.stop-h h2{font-size:36px}
.stop-h .ct{font-size:17px;color:var(--ink3)}
.stop-h .sp{flex:1}
.stop-h a.more{font-family:var(--h);font-weight:800;color:var(--g);display:inline-flex;gap:6px;align-items:center}
.dayf{display:flex;gap:8px;margin-bottom:22px;flex-wrap:wrap}
.dayf a{border:1.5px solid var(--line2);border-radius:999px;padding:7px 14px;font-family:var(--h);font-weight:700;font-size:15px}
.dayf a.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.evrow{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:22px}
.evrow .ev:first-child .ph{aspect-ratio:auto;height:100%;min-height:300px}
.evrow .ev:first-child{display:grid;grid-template-rows:1fr auto auto}
.evrow .ev:first-child h3{font-size:24px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.panel{border:1.5px solid var(--line);border-radius:20px;padding:28px}
.panel h2{font-size:30px;margin-bottom:6px}
.panel>p{font-size:16px;color:var(--ink3);margin-bottom:18px}
.lesson{position:relative;border-radius:20px;overflow:hidden;min-height:360px;color:#fff;display:flex;align-items:flex-end}
.lesson img{position:absolute;inset:0}
.lesson:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,26,46,.05) 20%,rgba(25,26,46,.92) 78%)}
.lesson div{position:relative;z-index:1;padding:28px}
.lesson h2{font-size:32px;margin-bottom:6px}
.lesson p{font-size:17px;color:rgba(255,255,255,.9);margin-bottom:16px}
.lesson .btn{background:#fff;color:var(--ink)}
.lesson .cr-on{z-index:2;left:auto;right:10px;bottom:auto;top:10px}
@media (max-width:760px){
  .a-top{padding:18px 0 12px}
  .a-top .wrap{flex-direction:column;align-items:stretch;gap:14px}
  .a-top h1{font-size:34px}
  .a-top .lede{font-size:16px;margin-top:8px}
  .now{width:auto}
  .now img{width:70px;height:74px}
  .now b{font-size:24px}
  .now span{font-size:13.5px}
  .strip .wrap{padding-top:10px;padding-bottom:8px}
  .strip li{padding-top:30px}
  .strip li span{display:none}
  .strip .wrap{overflow-x:auto;padding-left:0;padding-right:0}
  .strip ol{grid-template-columns:repeat(7,112px);width:784px;padding:0 6px}
  .strip li b{font-size:15px}
  .stop{padding:20px 0 40px}
  .stop-h{margin-bottom:12px;gap:4px 12px}
  .stop-h h2{font-size:28px}
  .stop-h .ct{font-size:15px;order:3;width:100%}
  .dayf{flex-wrap:nowrap;overflow-x:auto;margin:0 -20px 16px;padding:0 20px}
  .dayf a{flex-shrink:0}
  .evrow{grid-template-columns:repeat(4,78%);overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:0 20px;gap:14px}
  .evrow .ev{scroll-snap-align:start}
  .evrow .ev:first-child .ph{min-height:0;aspect-ratio:4/3}
  .evrow .ev:first-child h3{font-size:19px}
  .two{grid-template-columns:1fr}
  .panel{padding:20px}
}
"""


def build_a():
    stations = [('This week', f'{N["week"]} things to do', 'on'), ('Commercial Break', 'Enter by Jan 17', ''), ('Places', f'{N["trails"]} trails and paths', ''),
                ('Plan a route', 'Walk, bike or transit', ''), ('Learn to ride', 'Free lessons', ''), ('For organizations', 'Work, school, town', ''), ('Since 2006', 'Who we are', 'end')]
    strip = ''.join(f'<li class="{c}"><b>{n}</b><span>{s}</span></li>' for n, s, c in stations)
    evs = ''.join(ev_card(E[i]) for i in ['jingle', 'bluehills', 'charlesgate', 'topsfield'])
    body = f'''{header()}
<section class="a-top"><div class="wrap"><div><h1>Try a new way around Massachusetts</h1>
<p class="lede">Group rides and walks, trail maps, free bike lessons and the Shift app, from a Somerville nonprofit since 2006.</p></div>
<a class="now cb" href="#"><img src="img/hero-medford-tufts.jpg" alt=""><div><small>Open now</small><b>Commercial Break</b><span>Make an ad. $500 for the best video.</span></div><span class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></a></div></section>
<nav class="strip" aria-label="On this page"><div class="wrap"><ol>{strip}</ol></div></nav>
<section class="stop"><div class="wrap">
<div class="stop-h"><h2>This week</h2><span class="ct">{N["week"]} rides, walks and classes from {N["hosts"]} local groups</span><span class="sp"></span><a class="more" href="#">See all {N["month"]} {ICON["arrow"]}</a></div>
<div class="dayf"><a class="on" href="#">All</a><a href="#">Sat 12</a><a href="#">Sun 13</a><a href="#">Weeknights</a><a href="#">Group rides</a><a href="#">Walks</a><a href="#">Near me</a></div>
<div class="evrow">{evs}</div></div></section>
{contest_band()}
<section class="stop"><div class="wrap"><div class="stop-h"><h2>Places</h2><span class="ct">{N["trails"]} trails and paths, with how to get there</span><span class="sp"></span><a class="more" href="#">All places {ICON["arrow"]}</a></div>
{places_row()}</div></section>
<section class="stop" style="padding-top:0"><div class="wrap two">
<div class="panel"><h2>Plan a route</h2><p>Compare walking, biking and transit, door to door.</p>{plan_form()}</div>
<a class="lesson" href="#"><img class="fill" src="img/hero-washington-st.jpg" alt="The bike lane on Washington Street"><span class="cr-on">Photo: 4300streetcar, CC BY 4.0</span><div><h2>Learn to ride in traffic</h2><p>A free one-on-one lesson with a local instructor, on your own streets.</p><span class="btn">Ask for a lesson {ICON["arrow"]}</span></div></a>
</div></section>
<section class="stop" style="padding-top:0"><div class="wrap two"><div class="panel"><h2>For organizations</h2><p>Programs that get more of your people walking, biking and taking transit.</p>{orgs()}</div>
{shift_block().replace('class="shiftb"', 'class="shiftb tall"')}</div></section>
<section class="stop" style="background:var(--tint)"><div class="wrap">{who_block()}</div></section>
{footer()}'''
    css = A_CSS + LOWER_CSS + '.shiftb.tall{grid-template-columns:1fr;padding:30px 30px 0;gap:20px}.shiftb.tall .sbt{order:-1}.shiftb.tall .shot{padding:0 30px 30px}.shiftb.tall .shot img{width:100%}'
    return page('Home, option A: the line', css, body)


# ================================================================ B. The map
def proj(lat, lng):
    import math
    k = math.cos(math.radians(42.2)); minx = -73.508 * k; s = 600 / ((-69.928 + 73.508) * k)
    return (lng * k - minx) * s, (42.887 - lat) * s


PINS = [  # id, lat, lng, card side, card nudge in px
    ('lights', 42.317323, -72.633044, 'up', 60),
    ('worc', 42.260432, -71.800335, 'down', -30),
    ('jingle', 42.414696, -71.152819, 'up', -40),
    ('bluehills', 42.218485, -71.118689, 'down', 70),
]
WORC = dict(id='worc', wd='Sat', d=19, time='10 AM', title='Winter Riding Workshop', host='Connected By Cycling', where='Worcester Public Library',
            img=SB + 'ce_sync_massbike_bfecda501b99.png', chips=['Class'], kind='Class')

B_CSS = r"""
.b-top{padding:34px 0 0}
.b-row{display:flex;align-items:center;justify-content:space-between;gap:30px;margin-top:12px}
.b-top h1{font-size:56px;max-width:none}
.b-top .lede{font-size:19px;color:var(--ink2);max-width:640px}
.near{display:flex;gap:8px;align-items:center;border:1.5px solid var(--line2);border-radius:14px;padding:6px 6px 6px 14px;width:400px;background:#fff;flex-shrink:0}
.near span{color:var(--g);display:flex}
.near input{border:0;font:inherit;font-size:17px;flex:1;outline:0;min-width:0}
.near input::placeholder{color:#666984}
.mapstage{position:relative;width:1000px;margin:14px auto 0}
.mamap{width:100%;height:auto;display:block}
.mamap .land path{fill:#E4EEDC;stroke:#B9CDB0;stroke-width:1.2}
.mamap .dots circle{fill:var(--g);opacity:.85;stroke:#fff;stroke-width:1}
.mamap .lab text{font-family:var(--h);font-weight:800;font-size:12px;fill:#3A3D5C;paint-order:stroke;stroke:#E4EEDC;stroke-width:4}
.pin{position:absolute;width:0;height:0}
.pin .card{position:absolute;left:calc(-110px + var(--dx));width:220px}
.pin .card{display:flex;gap:10px;background:#fff;border-radius:14px;padding:8px;box-shadow:0 10px 28px rgba(25,26,46,.18);align-items:center}
.pin .card img{width:62px;height:62px;border-radius:10px;object-fit:cover;flex-shrink:0}
.pin .card b{display:block;font-family:var(--h);font-weight:800;font-size:14.5px;line-height:1.15}
.pin .card span{font-size:13px;color:var(--ink3);display:block;margin-top:2px}
.pin .card em{font-style:normal;font-weight:700;color:var(--g)}
.pin:after{content:"";position:absolute;left:-1px;width:2px;background:var(--ink);height:30px}
.pin.up .card{bottom:30px}.pin.up:after{bottom:0}
.pin.down .card{top:30px}.pin.down:after{top:0}
.pin i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:var(--lime);border:3px solid var(--ink);z-index:1}
.pin:hover .card{box-shadow:0 14px 34px rgba(25,26,46,.28)}
.mapcap{position:absolute;left:0;bottom:24px;width:440px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}
.mapcap b{font-family:var(--h);font-weight:900;font-size:46px;color:var(--g2);line-height:1}
.mapcap span{font-size:16px;color:var(--ink2);max-width:240px;line-height:1.35}
.mapcap .btn{margin-top:8px}
.wrdmap{position:absolute;right:0;top:-6px;display:flex;gap:12px;align-items:center;background:var(--ink);color:#fff;border-radius:14px;padding:10px 16px 10px 10px}
.wrdmap .dt{border-color:var(--lime);background:var(--g2)}.wrdmap .dt b{color:var(--lime)}.wrdmap .dt i{color:#fff}
.wrdmap .tx b{font-family:var(--h);font-size:16px;display:block}
.wrdmap .tx span{font-size:14px;color:rgba(255,255,255,.85)}
.doors{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:24px}
.door{border:1.5px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-direction:column}
.door h2{font-size:28px;margin-bottom:6px}
.door>p{font-size:16px;color:var(--ink3);margin-bottom:16px}
.door.photo{padding:0;overflow:hidden;position:relative;min-height:340px;color:#fff;justify-content:flex-end;border:0}
.door.photo img{position:absolute;inset:0}
.door.photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(25,26,46,.85))}
.door.photo div{position:relative;z-index:1;padding:24px}
.door.photo p{color:rgba(255,255,255,.9);font-size:16px}
.door.photo .cr-on{z-index:2;top:10px;bottom:auto;left:auto;right:10px}
.mlist{display:none}
@media (max-width:760px){
  .b-top{padding:22px 0 0}
  .b-row{flex-direction:column;align-items:stretch;gap:14px}
  .b-top h1{font-size:38px}
  .b-top .lede{font-size:17px}
  .near{width:auto}
  .mapstage{width:auto;padding:0 8px;margin-top:6px}
  .mapcap{width:auto}
  .pin{display:none}
  .mapcap{position:static;padding:0 12px;margin-top:4px}
  .mapcap b{font-size:36px}
  .mapcap .btn{display:none}
  .wrdmap{position:static;margin:14px 12px 0}
  .mlist{display:block;padding:20px 0 8px}
  .mlist h2{font-size:24px;margin-bottom:12px}
  .mrow{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
  .mrow img{width:64px;height:64px;border-radius:12px;object-fit:cover}
  .mrow b{display:block;font-family:var(--h);font-size:16px;line-height:1.2}
  .mrow span{font-size:14px;color:var(--ink3)}
  .doors{grid-template-columns:1fr}
  .door.photo{min-height:260px}
}
"""


def build_b():
    import math
    W = 1000  # .mapstage is exactly this wide on desktop
    scale = W / 624.0
    pins = ''
    for pid, lat, lng, side, dx in PINS:
        e = WORC if pid == 'worc' else E[pid]
        x, y = proj(lat, lng)
        left = (x + 12) * scale
        top = (y + 12) * scale
        pins += (f'<a class="pin {side}" href="#" style="left:{left:.0f}px;top:{top:.0f}px;--dx:{dx}px"><span class="card"><img src="{e["img"]}" alt="">'
                 f'<span><b>{e["title"]}</b><span><em>{e["wd"]} {e["d"]}</em> · {e["time"]}</span><span>{e["where"]}</span></span></span><i></i></a>')
    rows = ''.join(f'<a class="mrow" href="#"><img src="{e["img"]}" alt=""><span><b>{e["title"]}</b><span>{e["wd"]} {e["d"]} · {e["time"]} · {e["where"]}</span></span></a>'
                   for e in [E['bluehills'], E['jingle'], E['charlesgate'], E['topsfield']])
    body = f'''{header()}
<section class="b-top"><div class="wrap"><h1>Try a new way around Massachusetts</h1><div class="b-row">
<p class="lede">Group rides and walks, trail maps, free bike lessons and the Shift app, from a Somerville nonprofit since 2006.</p>
<form class="near" onsubmit="return false"><span>{ICON["pin"]}</span><input placeholder="Your town or zip code"><button class="btn pri sm">Show what's near</button></form></div></div></section>
<section class="mapstage">{ma_svg()}{pins}
<div class="mapcap"><b>{N["month"]}</b><span>rides, walks and classes in the next 30 days, from {N["hosts"]} local groups</span><a class="btn pri" href="#">See what's on {ICON["arrow"]}</a></div>
<a class="wrdmap" href="#"><span class="dt"><b>Fri</b><i>18</i></span><span class="tx"><b>Walk/Ride Day</b><span>Everywhere in Massachusetts</span></span></a>
</section>
<section class="mlist"><div class="wrap"><h2>This weekend</h2>{rows}<p style="padding-top:12px"><a class="btn pri" href="#">See all {N["month"]} {ICON["arrow"]}</a></p></div></section>
<div style="height:48px"></div>
{contest_band()}
<section class="sec"><div class="wrap doors">
<a class="door photo" href="#"><img class="fill" src="img/community-path.jpg" alt=""><span class="cr-on">Photo: 4300streetcar, CC BY 4.0</span><div><h2>Places</h2><p>{N["trails"]} trails and paths, with how to get there by T, bus or bike.</p></div></a>
<a class="door photo" href="#"><img class="fill" src="img/hero-washington-st.jpg" alt=""><span class="cr-on">Photo: 4300streetcar, CC BY 4.0</span><div><h2>Learn to ride</h2><p>Free one-on-one lessons on your own streets.</p></div></a>
<div class="door"><h2>Plan a route</h2><p>Walking, biking and transit, door to door.</p>{plan_form()}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap two-b">{shift_block()}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="door" style="flex-direction:row;gap:40px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2>For organizations</h2><p style="font-size:16px;color:var(--ink3)">Programs that get more of your people walking, biking and taking transit.</p></div><div style="flex:1.4;min-width:280px">{orgs()}</div></div></div></section>
<section class="sec" style="background:var(--tint)"><div class="wrap">{who_block()}</div></section>
{footer()}'''
    return page('Home, option B: the map', B_CSS + LOWER_CSS, body)


# ================================================================ C. The week
DAYS = [('Fri', 11, 2), ('Sat', 12, 15), ('Sun', 13, 4), ('Mon', 14, 7), ('Tue', 15, 9), ('Wed', 16, 8), ('Thu', 17, 5), ('Fri', 18, 3)]
DISC = dict(title='Disc Brakes Workshop', time='7:30 PM', host='Somerville Bike Kitchen', where='Somernova', img=SB + 'ce_sync_ig_somervillebikekitchen_26f4461eaffb.jpg')
CHEER = dict(title='Cheer & Transit', time='6 PM', host='TransitMatters', where='Bow Market', img=SB + 'ce_sync_transitmatters_events_8f4c60439438.webp')
BYDAY = {
    11: [dict(title='Praline Croissant Ride', time='7 AM', host='Charles River Wheelers', where='Minuteman Bikeway', img=None)],
    12: [E['bluehills'], E['charlesgate'], E['cocoa']],
    13: [E['jingle'], E['bus55']],
    14: [DISC],
    15: [E['topsfield'], E['clinic'], CHEER],
    16: [E['flex']],
    17: [E['lights']],
}

C_CSS = r"""
.c-top{padding:40px 0 22px}
.c-top .wrap{display:grid;grid-template-columns:1fr auto;gap:30px;align-items:end}
.c-top h1{font-size:62px}
.c-top .lede{font-size:19px;color:var(--ink2);margin-top:12px;max-width:680px}
.c-top .acts{display:flex;gap:10px}
.week{max-width:1440px;margin:0 auto;padding:0 24px}
.wk{display:grid;grid-template-columns:repeat(7,1fr) 1.15fr;border:1.5px solid var(--line2);border-radius:20px;overflow:hidden}
.col{border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:560px}
.col:last-child{border-right:0}
.col .ch{display:flex;align-items:center;gap:10px;padding:12px;border-bottom:1px solid var(--line);background:#FAFBF8}
.col .ch .dt{width:48px;height:48px}
.col .ch .dt i{font-size:19px}
.col .ch small{font-size:14px;color:var(--ink3);line-height:1.2}
.col .ch small b{display:block;color:var(--ink);font-family:var(--h);font-size:16px}
.col .bd{padding:12px;display:flex;flex-direction:column;gap:14px;flex:1}
.it img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin-bottom:7px}
.it b{display:block;font-family:var(--h);font-weight:800;font-size:15px;line-height:1.2}
.it span{display:block;font-size:13.5px;color:var(--ink3);line-height:1.3;margin-top:2px}
.it.txt{border-top:1px solid var(--line);padding-top:10px}
.col .more{margin-top:auto;font-family:var(--h);font-weight:800;color:var(--g);font-size:15px;display:flex;gap:5px;align-items:center}
.col.wrdcol{background:var(--g);color:#fff}
.col.wrdcol .ch{background:var(--g2);border-color:rgba(255,255,255,.2)}
.col.wrdcol .ch small{color:rgba(255,255,255,.85)}.col.wrdcol .ch small b{color:#fff}
.col.wrdcol .dt{border-color:var(--lime);background:var(--g2)}.col.wrdcol .dt b{color:var(--lime)}.col.wrdcol .dt i{color:#fff}
.col.wrdcol h3{font-size:30px;line-height:1;margin:4px 0 10px}
.col.wrdcol p{font-size:15.5px;color:rgba(255,255,255,.9)}
.col.wrdcol .wimg{border-radius:10px;overflow:hidden;aspect-ratio:4/3;position:relative;margin-top:6px}
.col.wrdcol .btn{background:#fff;color:var(--g2);justify-content:center;margin-top:auto}
.col.wrdcol .cr{color:rgba(255,255,255,.8);font-size:12px}
.col.today{background:#FFFDF2}
.wkfoot{display:flex;justify-content:space-between;align-items:center;padding:16px 4px 0;font-size:16px;color:var(--ink3)}
.wkfoot a{font-family:var(--h);font-weight:800;color:var(--g);display:inline-flex;gap:6px;align-items:center}
.mosaic{display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:260px 260px;gap:18px}
.tile{position:relative;border-radius:20px;overflow:hidden;color:#fff;display:flex;align-items:flex-end}
.tile img{position:absolute;inset:0}
.tile:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,26,46,.05) 30%,rgba(25,26,46,.9) 85%)}
.tile div{position:relative;z-index:1;padding:20px}
.tile h2{font-size:28px}.tile p{font-size:15.5px;color:rgba(255,255,255,.9)}
.tile .cr-on{z-index:2;top:10px;bottom:auto;left:auto;right:10px}
.tile.big{grid-row:span 2}
.tile.big h2{font-size:40px}
.tile.form{background:var(--tint);color:var(--ink);grid-column:span 2;padding:22px;display:grid;grid-template-columns:1fr 1.3fr;gap:24px;align-items:center}
.tile.form:after{display:none}
.tile.form h2{font-size:28px}.tile.form p{color:var(--ink3)}
.tile.form .plan{grid-template-columns:1fr 1fr}.tile.form .plan .btn{grid-column:span 2}.tile.form .plan em{display:none}
.daypick{display:none}
@media (max-width:760px){
  .c-top{padding:22px 0 14px}
  .c-top .wrap{grid-template-columns:1fr;gap:14px}
  .c-top h1{font-size:38px}
  .c-top .lede{font-size:17px}
  .c-top .acts{display:none}
  .week{padding:0 20px}
  .daypick{display:flex;gap:8px;overflow-x:auto;margin:0 -20px 12px;padding:0 20px}
  .daypick a{flex-shrink:0;display:flex;flex-direction:column;align-items:center;border:1.5px solid var(--line2);border-radius:12px;width:56px;padding:6px 0;line-height:1.1}
  .daypick a b{font-size:13px;color:var(--g)}.daypick a i{font-style:normal;font-family:var(--h);font-weight:800;font-size:20px}
  .daypick a.on{background:var(--ink);color:#fff;border-color:var(--ink)}.daypick a.on b{color:var(--lime)}
  .daypick a.w{background:var(--g);color:#fff;border-color:var(--g)}.daypick a.w b{color:var(--lime)}
  .wk{display:block;border:0;border-radius:0}
  .col{display:none;border:0;min-height:0}
  .col.sel{display:block}
  .col.sel .ch{display:none}
  .col.sel .bd{padding:0;display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .wkfoot{flex-direction:column;align-items:flex-start;gap:8px}
  .mosaic{grid-template-columns:1fr;grid-template-rows:none}
  .tile{min-height:240px}.tile.big{grid-row:auto}.tile.big h2{font-size:30px}
  .tile.form{grid-column:auto;grid-template-columns:1fr}
  .tile.form .plan{grid-template-columns:1fr}
}
"""


def build_c():
    cols = ''
    for wd, d, n in DAYS:
        if d == 18:
            cols += f'''<div class="col wrdcol"><div class="ch"><span class="dt"><b>{wd}</b><i>{d}</i></span><small><b>Walk/Ride Day</b>Ours, since 2006</small></div>
<div class="bd"><h3>Walk/Ride Day</h3><p>Make one trip on foot, by bike or on transit, wherever you are in Massachusetts.</p>
<div class="wimg"><img class="fill" src="img/walk-ride-day-2014.jpg" alt="A Walk/Ride Day table on City Hall Plaza"></div><span class="cr">City Hall Plaza, 2014. Photo: MassDOT</span>
<a class="btn" href="#">How it works</a></div></div>'''
            continue
        items = ''
        for i, e in enumerate(BYDAY[d]):
            if e.get('img') and i < 2:
                items += f'<a class="it" href="#"><img src="{e["img"]}" alt=""><b>{e["title"]}</b><span>{e["time"]} · {e["where"]}</span></a>'
            else:
                items += f'<a class="it txt" href="#"><b>{e["title"]}</b><span>{e["time"]} · {e["where"]}</span></a>'
        rest = n - len(BYDAY[d])
        more = f'<a class="more" href="#">{rest} more {ICON["arrow"]}</a>' if rest > 0 else ''
        today = ' today' if d == 11 else ''
        sel = ' sel' if d == 12 else ''
        hdr = f'<b>Today</b>{n} listed' if d == 11 else f'<b>{n}</b>listed'
        cols +=f'<div class="col{today}{sel}"><div class="ch"><span class="dt"><b>{wd}</b><i>{d}</i></span><small>{hdr}</small></div><div class="bd">{items}{more}</div></div>'
    pick = ''.join(f'<a class="{"on" if d == 12 else ("w" if d == 18 else "")}" href="#"><b>{wd}</b><i>{d}</i></a>' for wd, d, _ in DAYS)
    body = f'''{header()}
<section class="c-top"><div class="wrap"><div><h1>Try a new way around Massachusetts</h1>
<p class="lede">Group rides and walks, trail maps, free bike lessons and the Shift app, from a Somerville nonprofit since 2006.</p></div>
<div class="acts"><a class="btn pri" href="#">See what's on</a><a class="btn ghost" href="#">Plan a route</a></div></div></section>
<section class="week"><div class="daypick">{pick}</div><div class="wk">{cols}</div>
<div class="wkfoot"><span>{N["week"]} rides, walks and classes this week, from {N["hosts"]} local groups</span><a href="#">See the whole calendar {ICON["arrow"]}</a></div></section>
<div style="height:56px"></div>
{contest_band()}
<section class="sec"><div class="wrap"><div class="mosaic">
<a class="tile big" href="#"><img class="fill" src="img/minuteman-bikeway.jpg" alt=""><span class="cr-on">Photo: Daderot, public domain</span><div><h2>Places</h2><p>{N["trails"]} trails and paths, with how to get there by T, bus or bike.</p></div></a>
<a class="tile" href="#"><img class="fill" src="img/hero-washington-st.jpg" alt=""><span class="cr-on">Photo: 4300streetcar, CC BY 4.0</span><div><h2>Learn to ride</h2><p>Free lessons on your own streets.</p></div></a>
<a class="tile" href="#"><img class="fill" src="img/bus-pvta-springfield.jpg" alt="" style="object-position:72% 50%"><span class="cr-on">Photo: 4300streetcar, CC BY 4.0</span><div><h2>For organizations</h2><p>Employers, schools, towns.</p></div></a>
<div class="tile form"><div><h2>Plan a route</h2><p>Walking, biking and transit, door to door.</p></div>{plan_form()}</div>
</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">{shift_block()}</div></section>
<section class="sec" style="background:var(--tint)"><div class="wrap">{who_block()}</div></section>
{footer()}'''
    return page('Home, option C: the week', C_CSS + LOWER_CSS, body)


if __name__ == '__main__':
    for name, fn in [('a-line.html', build_a), ('b-map.html', build_b), ('c-week.html', build_c)]:
        open(os.path.join(HERE, name), 'w').write(fn())
    print('built')
