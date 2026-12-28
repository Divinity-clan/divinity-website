/* PLAYER PAGES: #player/Name. Stats come from data/players/<name>.json, written by tools/refresh.py. */
const SKILL_GRID = ["Attack","Hitpoints","Mining","Strength","Agility","Smithing","Defence","Herblore","Fishing",
  "Ranged","Thieving","Cooking","Prayer","Crafting","Firemaking","Magic","Fletching","Woodcutting",
  "Runecraft","Slayer","Farming","Construction","Hunter","Sailing"];
const RAIDS = [["Chambers of Xeric","Chambers of Xeric"],["Chambers of Xeric: Challenge Mode","Challenge Mode"],
  ["Theatre of Blood","Theatre of Blood"],["Theatre of Blood: Hard Mode","Hard Mode"],
  ["Tombs of Amascut","Tombs of Amascut"],["Tombs of Amascut: Expert Mode","Expert Mode"],
  ["The Fractured Archive","The Fractured Archive"]];
const OTHER = ["Rifts closed","Colosseum Glory"];
const HIDDEN = /^(Grid Points|League Points|Deadman Points|Bounty Hunter|LMS|PvP Arena|Soul Wars Zeal|Collections Logged)/;
const ICON_NAMES = {"Tombs of Amascut: Expert Mode":"tombs-of-amascut-expert","Runecraft":"runecrafting","Rifts closed":"runecrafting"};
const statIcon = n => `images/metrics/${ICON_NAMES[n] || n.toLowerCase().replace(/'/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}.png`;
const statImg = n => `<img src="${statIcon(n)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
const shortXP = v => v >= 1e9 ? (v/1e9).toFixed(2)+"B" : v >= 1e6 ? (v/1e6).toFixed(1)+"M" : v >= 1e3 ? Math.round(v/1e3)+"K" : String(v);

/* boss list order, kept while moving between players: "kc" or "ehb" */
let bossSort = "kc";
/* a boss's EHB the way Wise Old Man counts it: kills / kills per hour for the account type. null = no rate */
function bossEHB(type, name, kills){
  const rates = EHBRATE[type === "hardcore" ? "ironman" : type] || EHBRATE.main;
  const rate = rates[name.toLowerCase().replace(/'/g,"").replace(/[^a-z0-9]+/g,"_")];
  return rate ? kills / rate : null;
}

function loadPlayer(name){
  const key = name.toLowerCase();
  return fetch("data/players/" + key.replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") + ".json")
    .then(r => r.ok ? r.json() : null).catch(() => null);
}

/* past events a player took part in: [event, result] */
function playerEvents(key){
  const same = x => String(x).toLowerCase() === key, out = [];
  PEVENTS.forEach(e => {
    let what = "";
    const row = (e.players || []).find(p => same(p[0]));
    if (row) what = row[1] + (row[2] ? " · +" + row[2].toFixed(1) + " EHB" : "");
    if (!what && e.roster) for (const t in e.roster) if (e.roster[t].some(same) || same((e.captains || {})[t])) what = t;
    if (!what && e.captains) for (const t in e.captains) if ([].concat(e.captains[t]).some(same)) what = t;
    if (!what && e.rows){ const i = e.rows.findIndex(p => same(p[0])); if (i >= 0) what = "#" + (i+1) + " · " + f0(e.rows[i][1]) + " " + (e.rows[i][1] === 1 ? (e.unit || "").replace(/s$/,"") : e.unit || ""); }
    const captain = Object.values(e.captains || {}).some(c => [].concat(c).some(same));
    if (what) out.push([e, what + (captain ? " · Captain" : "")]);
  });
  return out.sort((a,b) => a[0].start < b[0].start ? 1 : -1);
}

function playerRewards(key){
  const out = [];
  const add = (img, name, sub) => out.push(`<li><img src="${img}" alt=""><span><b>${name}</b><small>${sub}</small></span></li>`);
  if (INFERNAL.has(key)) add(INFIMG, "Infernal cape", "The Inferno");
  if (SOLSET.has(key)) add(QUIVIMG, "Dizana's quiver", "Fortis Colosseum");
  if (COX[key]) add(COXIMG[COX[key][0]], "Xeric's " + COX[key][0], f0(COX[key][1]) + " CoX Challenge Modes");
  if (TOA[key]) add(TOAIMG[TOA[key][0]], "Icthlarin's shroud, tier " + TOA[key][0], f0(TOA[key][1]) + " ToA completions");
  if (TOB[key]) add(TOBIMG[TOB[key][0]], "Sinhaza shroud, tier " + TOB[key][0], f0(TOB[key][1]) + " ToB completions");
  if (TFA[key]) add(`images/achievements/tfa-${TFA[key][0]}.png`, "Living record, tier " + TFA[key][0], f0(TFA[key][1]) + " TFA completions");
  if (MAXED.has(key)) add(MAXIMG, "Max cape", "2376 total level");
  return out;
}

/* RANK CHECKLIST: each track's ranks from lowest to highest, as [rank, amount needed].
   Without an amount the rank is given by staff. */
const RANK_TRACKS = [
  {title:"Total level", unit:"levels", ranks:[["elite",1500],["adventurer",1700],["completionist",1800],["explorer",1900],["raider",2000],["achiever",2100],["quester",2200],["gamer",2300],["maxed",2376]]},
  {title:"EHP + EHB", unit:"hours", ranks:[["lieutenant",3000],["captain",4500],["major",5000]]},
  {title:"Collection log", unit:"logs", ranks:[["misthalinian",1000],["kandarin",1200]]},
  {title:"Combat achievements", ranks:[["beast"],["wrath"]]}
];
const rankName = r => r === "maxed" ? "Maxed" : lab(r).replace("EHP/EHB", "EHP+EHB");

/* values: the member's amount for each track. The rank they hold always counts as earned, with everything below it. */
function rankChecklist(member, values){
  const tracks = RANK_TRACKS.map((t,i) => {
    const held = t.ranks.findIndex(r => r[0] === member[1]);
    return {...t, value: values[i], done: t.ranks.map((r,n) => n <= held || (r[1] ? values[i] >= r[1] : false))};
  });
  const row = (t, n, bar) => {
    const [rank, need] = t.ranks[n], done = t.done[n], left = need - t.value;
    const note = done ? "Earned" : !need ? "Given by staff" : `${f0(left)} ${left === 1 ? t.unit.replace(/s$/,"") : t.unit} to go`;
    return `<li class="${done ? "done" : ""}"><i aria-hidden="true">${done ? "✓" : ""}</i><span>${ico(rank)}${esc(rankName(rank))}</span><em>${note}</em>${bar && !done && need ? `<div class="rkbar"><div style="width:${Math.min(100, t.value / need * 100).toFixed(1)}%"></div></div>` : ""}</li>`;
  };
  const total = tracks.reduce((a,t) => a + t.ranks.length, 0), got = tracks.reduce((a,t) => a + t.done.filter(Boolean).length, 0);
  return `<div class="card rkcard" id="rkcard"><div class="rkhead"><h3>Rank checklist</h3><span>${got} of ${total} earned</span></div><div class="rktracks">${tracks.map(t => {
    const next = t.done.indexOf(false), best = next < 0 ? t.ranks.length - 1 : next - 1;
    const short = [best, next].filter(n => n >= 0).map(n => row(t, n, true)).join("");
    return `<section><h4>${t.title}<b>${t.unit ? f0(t.value) : ""}</b></h4><ul class="rkshort">${short}</ul><ul class="rkfull">${t.ranks.map((r,n) => row(t, n, n === next)).join("")}</ul></section>`;
  }).join("")}</div><button class="pill" type="button" id="rkmore" aria-expanded="false">Show all ${total} ranks</button></div>`;
}

function showPlayer(asked){
  const key = asked.toLowerCase(), member = MEMBER[key], name = member ? member[0] : asked, box = $("player");
  document.title = name + " – Divinity OSRS";
  const back = `<a class="back" href="#memberlist">&larr; All members</a>`;
  if (!member){ box.innerHTML = back + `<h1 class="pt">${esc(name)}</h1><p class="sub">This player isn't in the clan right now.</p><a class="pill" href="${prof(name)}" target="_blank" rel="noopener">Look them up on Wise Old Man</a>`; return; }
  box.innerHTML = back + `<h1 class="pt">${esc(name)}</h1><p class="sub">Loading stats…</p>`;
  loadPlayer(name).then(d => {
    if (decodeURIComponent(location.hash.slice(8)).toLowerCase() !== key) return;
    const joined = (JOINS.find(j => j[0] === name) || member)[2];
    const links = `<div class="plinks"><a class="pill" href="${prof(name)}" target="_blank" rel="noopener">Wise Old Man</a><a class="pill" href="https://templeosrs.com/player/overview.php?player=${encodeURIComponent(name)}" target="_blank" rel="noopener">TempleOSRS</a></div>`;
    const rank = `<span class="badge">${ico(member[1])}${esc(lab(member[1]))}</span>`;
    const since = new Date(joined + "T00:00:00Z").toLocaleDateString([], {year:"numeric",month:"long",day:"numeric",timeZone:"UTC"});
    const head = `<div class="card phead"><div><div class="pname"><h1 class="pt">${esc(name)}</h1></div><div class="pmeta">${rank}<span>${tico(member[4])}${esc(TYPE[member[4]] || member[4])}</span><span>Joined ${since}</span><span>${span(joined)} in clan</span></div></div>${links}</div>`;
    if (!d){ box.innerHTML = back + head + `<div class="card"><p class="sub" style="margin:0">This member's stats aren't available yet. They appear once the player shows up on the OSRS hiscores.</p></div>`; return; }
    const sc = d.scores, has = n => sc[n] || 0, clogs = has("Collections Logged");
    const tile = (label, value, place) => `<div class="card pstat"><span>${label}</span><b>${value}</b><small>${place}</small></div>`;
    const inClan = i => `#${JOIN.filter(m => m[i] > member[i]).length + 1} in the clan`;
    const tiles = `<div class="ptiles">${tile("Total level", f0(d.skills.Overall[0]), "of 2,376")}${tile("Total XP", shortXP(member[5]), inClan(5))}${tile("EHP", f0(member[6]), inClan(6))}${tile("EHB", f0(member[7]), inClan(7))}${tile("Collection log", clogs ? f0(clogs) : "–", clogs ? "items logged" : "not on the hiscores")}</div>`;
    const skills = SKILL_GRID.map(n => { const s = d.skills[n] || [1,0]; return `<div class="psk${s[0] >= 99 ? " max" : ""}" title="${n}: ${f0(Math.max(0,s[1]))} XP">${statImg(n)}<b>${s[0]}</b><small>${shortXP(Math.max(0,s[1]))}</small></div>`; }).join("");
    const kc = (n, label) => `<div class="pkc">${statImg(n)}<span>${esc(label || n)}</span><b>${has(n) ? f0(has(n)) : "–"}</b></div>`;
    const raidNames = RAIDS.map(r => r[0]);
    const bosses = Object.keys(sc).filter(n => !raidNames.includes(n) && !OTHER.includes(n) && !HIDDEN.test(n) && !/^Clue Scrolls/.test(n))
      .map(n => ({n, kc: sc[n], ehb: bossEHB(member[4], n, sc[n])}));
    const bossRows = () => {
      const byEHB = bossSort === "ehb";
      return bosses.sort((a,b) => (byEHB ? (b.ehb ?? -1) - (a.ehb ?? -1) : 0) || b.kc - a.kc).map((x,i) => {
        const hours = x.ehb === null ? "–" : x.ehb.toFixed(1);
        return `<div class="pkc${i > 17 ? " more" : ""}" title="${esc(x.n)}: ${f0(x.kc)} kills, ${x.ehb === null ? "no EHB rate" : hours + " EHB"}">${statImg(x.n)}<span>${esc(x.n)}</span><b>${byEHB ? `<small>${f0(x.kc)} kc</small>${hours}` : f0(x.kc)}</b></div>`;
      }).join("");
    };
    const clues = Object.keys(sc).filter(n => /^Clue Scrolls/.test(n));
    const rewards = playerRewards(key);
    const drops = CLOG.filter(c => c[0].toLowerCase() === key), ach = ACHV.filter(a => a[0].toLowerCase() === key), evs = playerEvents(key);
    const list = (rows, none) => rows.length ? `<ul class="plist">${rows.join("")}</ul>` : `<p class="sub pnone">${none}</p>`;
    const recent = drops.map(c => [c[1], `<li>${CICON[c[2]] ? `<img src="${CICON[c[2]]}" alt="">` : "<i></i>"}<span><b>${esc(c[2])}</b><small>Collection log · ${clDay(c[1])}</small></span></li>`])
      .concat(ach.map(a => [a[6], `<li>${AICON[a[10]] ? `<img src="${AICON[a[10]]}" alt="">` : "<i></i>"}<span><b>${esc(a[3])}</b><small>Achievement · ${ago(a[6])}</small></span></li>`]))
      .sort((a,b) => a[0] < b[0] ? 1 : -1).map(x => x[1]);
    box.innerHTML = back + head + tiles + rankChecklist(member, [d.skills.Overall[0], member[3], clogs]) + `<div class="pcols">
      <div class="pcol">
        <div class="card"><h3>Skills</h3><div class="pskills">${skills}</div></div>
        <div class="card"><h3>Clue scrolls and more</h3><div class="pkcs">${clues.map(n => kc(n, n.replace(/^Clue Scrolls \((.*)\)$/, (m,t) => t === "all" ? "All clues" : t[0].toUpperCase() + t.slice(1)))).join("")}${OTHER.filter(has).map(n => kc(n)).join("")}</div></div>
        <div class="card"><h3>Recent activity</h3>${list(recent.slice(0,8), "Nothing in the clan's latest updates.")}</div>
        <div class="card"><h3>Clan events</h3>${list(evs.map(([e,w]) => `<li><span><b>${esc(e.name)}</b><small>${esc(w)}</small></span><em>${new Date(e.start + "T00:00:00Z").toLocaleDateString([], {year:"numeric",month:"short",timeZone:"UTC"})}</em></li>`), "No recorded events yet.")}</div>
      </div>
      <div class="pcol">
        <div class="card"><h3>Achievements</h3>${rewards.length ? `<ul class="prew">${rewards.join("")}</ul>` : `<p class="sub pnone">No capes or raid rewards yet.</p>`}</div>
        <div class="card"><h3>Raids</h3><div class="pkcs">${RAIDS.map(r => kc(r[0], r[1])).join("")}</div></div>
        <div class="card"><div class="pbhead"><h3>Bosses</h3>${bosses.length ? `<div class="psort" role="group" aria-label="Sort bosses by"><button type="button" data-sort="kc">Kill count</button><button type="button" data-sort="ehb">EHB</button></div>` : ""}</div><div class="pkcs" id="pboss">${bosses.length ? "" : `<p class="sub pnone">No boss kills on the hiscores.</p>`}</div>${bosses.length > 18 ? `<button class="pill" type="button" id="pbmore">Show all ${bosses.length} bosses</button>` : ""}</div>
      </div></div>`;
    const sorts = box.querySelectorAll(".psort button");
    const drawBosses = () => { $("pboss").innerHTML = bossRows(); sorts.forEach(b => b.setAttribute("aria-pressed", b.dataset.sort === bossSort)); };
    if (bosses.length) drawBosses();
    sorts.forEach(b => b.addEventListener("click", () => { bossSort = b.dataset.sort; drawBosses(); }));
    $("rkmore").addEventListener("click", e => {
      const open = $("rkcard").classList.toggle("all");
      e.target.setAttribute("aria-expanded", open);
      e.target.textContent = open ? "Show fewer" : `Show all ${RANK_TRACKS.reduce((n,t) => n + t.ranks.length, 0)} ranks`;
    });
    const more = $("pbmore");
    if (more) more.addEventListener("click", () => { const open = $("pboss").classList.toggle("all"); more.textContent = open ? "Show fewer" : `Show all ${bosses.length} bosses`; });
  });
}
