"""Preview only: saves full stats for a few members and downloads the icons their pages need."""
import json, re, time, urllib.parse
import refresh as r

NAMES = ["iRomanz", "Kody", "Brazeheart", "Bringvasline", "36graahk2682", "Nekomimi"]
group = r.fetch_json(f"https://api.wiseoldman.net/v2/groups/{r.WOM_GROUP}")
members = {m["player"]["displayName"]: m["player"] for m in group["memberships"]}
order = {k: sorted(members, key=lambda n: -members[n][k]) for k in ("ehp", "ehb", "exp")}
total = sorted(members, key=lambda n: -(members[n]["ehp"] + members[n]["ehb"]))
folder = r.ROOT / "data" / "players"
folder.mkdir(exist_ok=True)
names = set()
for name in NAMES:
    p = members[name]
    for attempt in range(4):
        try:
            body = r.fetch("https://secure.runescape.com/m=hiscore_oldschool/index_lite.json?player=" + urllib.parse.quote(name))
            break
        except OSError as e:
            print(name, e); time.sleep(5)
    h = json.loads(body)
    names |= {a["name"] for a in h["activities"]}
    out = {"name": name, "type": p["type"], "exp": p["exp"], "ehp": round(p["ehp"], 1), "ehb": round(p["ehb"], 1),
           "place": {**{k: v.index(name) + 1 for k, v in order.items()}, "total": total.index(name) + 1},
           "updated": p.get("updatedAt"),
           "skills": {s["name"]: [s["level"], s["xp"], s["rank"]] for s in h["skills"]},
           "scores": {a["name"]: [a["score"], a["rank"]] for a in h["activities"] if a["score"] > 0}}
    (folder / (re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") + ".json")).write_text(json.dumps(out, separators=(",", ":")))
    print("saved", name); time.sleep(1)
print("ACTIVITIES", json.dumps(sorted(names)))
special = {"Tombs of Amascut: Expert Mode": "tombs_of_amascut_expert"}
src = {}
for n in sorted(names) + ["Overall", "Sailing", "Hitpoints"]:
    metric = special.get(n) or re.sub(r"[^a-z0-9]+", "_", n.lower().replace("'", "")).strip("_")
    slug = metric.replace("_", "-")
    path = r.ROOT / "images" / "metrics" / f"{slug}.png"
    if path.exists():
        continue
    for url in (f"https://wiseoldman.net/img/metrics/{metric}.png", r.wiki_image(n)):
        try:
            body = r.fetch(url)
        except Exception as e:
            print("  ", url, e); continue
        if body and body.startswith(b"\x89PNG"):
            path.write_bytes(body); src[n] = [url.split("/")[2], len(body)]; break
        time.sleep(.3)
    else:
        print("NO ICON", n)
print("ICONS", json.dumps(src))
