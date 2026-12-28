"""Refreshes data/stats.js from public sources. No keys or logins are used.

  Wise Old Man    members, ranks, leaderboard, clan totals, achievements, staff stats
  TempleOSRS      collection logs
  OSRS hiscores   capes, raid tiers, maxed, collection log ranks, total level ranks (--hiscores)

If a source can't be read, its part of the page keeps the last good data.
Usage: python tools/refresh.py [--hiscores]
"""
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "stats.js"
HEADER = "/* Written by tools/refresh.py. Do not edit by hand. */\nconst DATA = "
WOM_GROUP = 16242
TEMPLE_GROUP = 2011
USER_AGENT = "clan-site-refresh/1.0"
MAX_TOTAL = 2376

TOTAL_RANKS = [(2300, "gamer"), (2200, "quester"), (2100, "achiever"), (2000, "raider"),
               (1900, "explorer"), (1800, "completionist"), (1700, "adventurer"), (1500, "elite")]
HOURS_RANKS = [(5000, "major"), (4500, "captain"), (3000, "lieutenant")]
COX_TIERS = [(2000, "champion"), (1500, "general"), (1000, "sentinel"), (500, "warrior"), (100, "guard")]
RAID_TIERS = [(2000, 5), (1500, 4), (1000, 3), (500, 2), (100, 1)]


class Blocked(Exception):
    """The site asked us to stop (403 or 429). Never retried or worked around."""


def warn(text):
    print(f"::warning::{text}", flush=True)


def fetch(url, retries=1):
    """Returns the body, or None for a 404."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            if error.code in (403, 429):
                raise Blocked(f"HTTP {error.code} from {urllib.parse.urlsplit(url).netloc}") from error
            if attempt == retries:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == retries:
                raise
        time.sleep(3)


def fetch_json(url):
    body = fetch(url)
    if body is None:
        raise ValueError(f"not found: {url}")
    return json.loads(body)


def tier(value, table):
    return next((name for minimum, name in table if value >= minimum), None)


def load():
    text = DATA_FILE.read_text(encoding="utf-8")
    return json.loads(text[text.index("const DATA = ") + len("const DATA = "):].rstrip().rstrip(";"))


def save(data):
    lines = ",\n".join(f"{json.dumps(key)}: {json.dumps(value, ensure_ascii=False, separators=(',', ':'))}"
                       for key, value in data.items())
    DATA_FILE.write_text(f"{HEADER}{{\n{lines}\n}};\n", encoding="utf-8")


# ---------- Wise Old Man ----------

def refresh_members(data):
    group = fetch_json(f"https://api.wiseoldman.net/v2/groups/{WOM_GROUP}")
    members = [{"role": m["role"].replace("_", " "), "joined": (m.get("clientSyncJoinedAt") or m["createdAt"])[:10],
                **m["player"]} for m in group["memberships"]]
    if len(members) < len(data["JOIN"]) * 0.6:
        raise ValueError(f"only {len(members)} members returned, so the list looks incomplete")

    def row(m):
        return [m["displayName"], m["role"], m["type"], m["exp"], round(m["ehp"], 2), round(m["ehb"], 2)]

    data["P"] = [row(m) for m in sorted(members, key=lambda m: -m["ehb"])[:50]]
    by_name = {m["displayName"].lower(): m for m in members}
    for index, old in enumerate(data["LEAD"]):
        member = by_name.get(old[0].lower())
        if member:
            data["LEAD"][index] = row(member)
        else:
            warn(f"Staff member {old[0]} is not in the Wise Old Man group. Was the name changed?")
    top = max(members, key=lambda m: m["ehp"])
    data["STATS"] = {"members": len(members), "ehb": round(sum(m["ehb"] for m in members)),
                     "ehp": round(sum(m["ehp"] for m in members)), "topEhp": round(top["ehp"]),
                     "topEhpName": top["displayName"]}
    data["JOIN"] = [[m["displayName"], m["role"], m["joined"], round(m["ehp"] + m["ehb"])]
                    for m in sorted(members, key=lambda m: (m["joined"], m["displayName"].lower()))]
    data["COUNTS"] = {role: sum(m["role"] == role for m in members) for role in data["COUNTS"]}
    return members


def refresh_achievements(data):
    rows = fetch_json(f"https://api.wiseoldman.net/v2/groups/{WOM_GROUP}/achievements?limit=50")
    if not rows:
        raise ValueError("no achievements returned")
    data["ACH"] = [[a["player"]["displayName"], a["player"]["username"], a["player"]["type"], a["name"], a["measure"],
                    a["threshold"], a["createdAt"], round(a["player"]["exp"]), round(a["player"]["ehp"]),
                    round(a["player"]["ehb"]), a["metric"]] for a in rows]


# ---------- TempleOSRS ----------

def refresh_collection_logs(data):
    reply = fetch_json("https://templeosrs.com/api/collection-log/group_recent_items.php"
                       f"?group={TEMPLE_GROUP}&count=20")
    items = reply["data"]
    items = list(items.values()) if isinstance(items, dict) else items
    if not items:
        raise ValueError("no collection logs returned")
    items.sort(key=lambda item: -int(item["date_unix"]))
    data["CLOG"] = [[item.get("player_name_with_capitalization") or item["player"], item["date"][:10], item["name"]]
                    for item in items[:20]]


# ---------- OSRS hiscores ----------

def hiscore(name):
    for table in ("hiscore_oldschool", "hiscore_oldschool_ironman"):
        body = fetch(f"https://secure.runescape.com/m={table}/index_lite.json?player={urllib.parse.quote(name)}")
        if body:
            reply = json.loads(body)
            return reply["skills"][0]["level"], {a["name"]: max(a["score"], 0) for a in reply["activities"]}
    return None


def put(data, key, name, value):
    """Sets or clears one member's entry, keeping everyone else's order."""
    if isinstance(data[key], list):
        if value and name not in data[key]:
            data[key].append(name)
        elif not value and name in data[key]:
            data[key].remove(name)
    elif value:
        data[key][name] = value
    else:
        data[key].pop(name, None)


def refresh_hiscores(data, members):
    checked = missing = failed = 0
    for member in members:
        name = member["displayName"].lower()
        try:
            result = hiscore(member["displayName"])
        except Blocked as error:
            warn(f"Hiscores stopped after {checked} members: {error}. The rest keep their last data.")
            break
        except (OSError, ValueError, KeyError) as error:
            failed += 1
            print(f"  {member['displayName']}: {error}")
            if failed >= 10 and not checked:
                warn("Hiscores can't be reached. Everyone keeps their last data.")
                break
            continue
        time.sleep(0.5)
        checked += 1
        ranks = []
        if result is None:
            missing += 1
            if member["role"] in [rank for _, rank in TOTAL_RANKS]:
                ranks.append(member["role"])
        else:
            total, score = result
            logs = score.get("Collections Logged", 0)
            put(data, "INFERNAL", name, score.get("TzKal-Zuk", 0) >= 1)
            put(data, "SOLSET", name, score.get("Sol Heredit", 0) >= 1)
            put(data, "CLGS", name, logs if logs >= 1000 else None)
            put(data, "MAXED", name, total >= MAX_TOTAL)
            for key, tiers, names in (
                    ("COX", COX_TIERS, ["Chambers of Xeric: Challenge Mode"]),
                    ("TOA", RAID_TIERS, ["Tombs of Amascut", "Tombs of Amascut: Expert Mode"]),
                    ("TOB", RAID_TIERS, ["Theatre of Blood", "Theatre of Blood: Hard Mode"]),
                    ("TFA", RAID_TIERS, ["The Fractured Archive"])):
                count = sum(score.get(n, 0) for n in names)
                reached = tier(count, tiers)
                put(data, key, name, [reached, count] if reached else None)
            if total < MAX_TOTAL and tier(total, TOTAL_RANKS):
                ranks.append(tier(total, TOTAL_RANKS))
        hours = [rank for _, rank in HOURS_RANKS]
        earned = [r for r in (tier(round(member["ehp"]) + round(member["ehb"]), HOURS_RANKS), member["role"])
                  if r in hours]
        if earned:
            ranks.append(min(earned, key=hours.index))
        put(data, "RANKX", name, ranks)
    print(f"Hiscores: {checked} of {len(members)} checked, {missing} not listed, {failed} failed")


def forget_leavers(data, members):
    current = {m["displayName"].lower() for m in members}
    for key in ("MAXED", "INFERNAL", "SOLSET", "CLGS", "RANKX", "COX", "TOA", "TOB", "TFA"):
        for name in [n for n in data[key] if n not in current]:
            put(data, key, name, None)


# ---------- icons ----------

def save_icon(urls, folder, name):
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower().replace("'", "")).strip("-")
    for url in urls:
        body = fetch(url)
        if body and body.startswith(b"\x89PNG\r\n\x1a\n") and len(body) < 200_000:
            path = ROOT / "images" / folder / f"{slug}.png"
            path.write_bytes(body)
            return path.relative_to(ROOT).as_posix()
        time.sleep(0.5)
    return None


def wiki_image(name):
    name = (name[0].upper() + name[1:]).replace(" ", "_")
    return "https://oldschool.runescape.wiki/images/" + urllib.parse.quote(name) + ".png"


def fetch_raid_icons():
    for number in range(1, 6):
        path = ROOT / "images" / "achievements" / f"tfa-{number}.png"
        body = None if path.exists() else fetch(wiki_image(f"Living record (tier {number})"))
        if body and body.startswith(b"\x89PNG"):
            path.write_bytes(body)


def refresh_icons(data):
    wanted = [("CICON", "items", item, [wiki_image(item), wiki_image(re.sub(r" \([^)]*\)$", "", item))])
              for item in dict.fromkeys(row[2] for row in data["CLOG"])]
    wanted += [("AICON", "metrics", metric, [f"https://wiseoldman.net/img/metrics/{metric}.png",
                                             wiki_image(metric.replace("_", " "))])
               for metric in dict.fromkeys(row[10] for row in data["ACH"])]
    for key, folder, name, urls in wanted:
        if name in data[key]:
            continue
        try:
            path = save_icon(urls, folder, name)
        except (Blocked, OSError) as error:
            path = None
            print(f"  {name}: {error}")
        if path:
            data[key][name] = path
            print(f"New icon: {name}")
        else:
            warn(f"No icon found for {name}")


def attempt(label, action, *args):
    try:
        result = action(*args)
        print(f"{label}: done", flush=True)
        return result
    except (Blocked, OSError, ValueError, KeyError, TypeError) as error:
        warn(f"{label} could not be refreshed, so the last data stays: {error!r}")
        return None


def main():
    data = load()
    members = attempt("Members and leaderboard", refresh_members, data)
    attempt("Achievements", refresh_achievements, data)
    attempt("Collection logs", refresh_collection_logs, data)
    if members:
        forget_leavers(data, members)
        if "--hiscores" in sys.argv:
            refresh_hiscores(data, members)
    attempt("Raid icons", fetch_raid_icons)
    refresh_icons(data)
    save(data)


if __name__ == "__main__":
    main()
