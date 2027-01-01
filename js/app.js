const {STATS,P,LEAD,ACH,CLOG,JOIN,RANKX,CLGS,COX,TOA,TOB,TFA,CICON,AICON,EHBRATE}=DATA;
const RANKS=["owner","deputy owner","soul","maxed","gamer","quester","achiever","raider","explorer","completionist","adventurer","elite","wrath","beast","kandarin","misthalinian","major","captain","lieutenant"];
const $=id=>document.getElementById(id);
const ICONS={"owner":"images/ranks/owner.png","deputy owner":"images/ranks/deputy-owner.png","maxed":"images/ranks/maxed.png","gamer":"images/ranks/gamer.png","quester":"images/ranks/quester.png","raider":"images/ranks/raider.png","explorer":"images/ranks/explorer.png","completionist":"images/ranks/completionist.png","adventurer":"images/ranks/adventurer.png","elite":"images/ranks/elite.png","kandarin":"images/ranks/kandarin.png","misthalinian":"images/ranks/misthalinian.png","lieutenant":"images/ranks/lieutenant.png","achiever":"images/ranks/achiever.png","beast":"images/ranks/beast.png","major":"images/ranks/major.png","captain":"images/ranks/captain.png","wrath":"images/ranks/wrath.png","soul":"images/ranks/soul.png"};
const lab=r=>({owner:"Admin","deputy owner":"Admin",soul:"Moderator",captain:"4.5k EHP/EHB",major:"5k EHP/EHB",beast:"Masters",wrath:"Grandmaster",achiever:"2100 Total+",gamer:"2300 Total+",lieutenant:"3k EHP/EHB",quester:"2200 Total+",raider:"2000 Total+",explorer:"1900 Total+",completionist:"1800 Total+",adventurer:"1700 Total+",elite:"1500 Total+",misthalinian:"1000 Collection Logs",kandarin:"1200 Collection Logs"})[r]||r;
/* staff ranks that stand out, in their Discord role color (set in css/style.css under "staff colors") */
const STAFF_LOOK={"owner":" staffc adm","deputy owner":" staffc adm","soul":" staffc mod"};
const staffLook=r=>STAFF_LOOK[r]||"";
const ico=r=>ICONS[r]?`<img class="ic" src="${ICONS[r]}" alt="">`:"";
const TICONS={"hardcore":"images/account-types/hardcore.png","ultimate":"images/account-types/ultimate.png","regular":"images/account-types/regular.png","ironman":"images/account-types/ironman.png"};
const tico=t=>TICONS[t]?`<img class="ic" src="${TICONS[t]}" alt="">`:"";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const f0=n=>Math.round(n).toLocaleString("en-US");
const prof=n=>"https://wiseoldman.net/players/"+encodeURIComponent(n);
/* members without a clan rank on Wise Old Man show the highest one they qualify for, until they are given one */
/* ranks staff confirmed that Wise Old Man doesn't have yet; a rank set there wins */
const STAFF_CONFIRMED={"orci":"wrath"};
const ACH_RANKS=["major","captain","lieutenant","kandarin","misthalinian"];
JOIN.concat(P).forEach(m=>{
  if(RANKS.includes(m[1]))return;
  const k=m[0].toLowerCase(),logs=CLGS[k]||0,got=[...(RANKX[k]||[])];
  if(logs>=1200)got.push("kandarin");else if(logs>=1000)got.push("misthalinian");
  if(DATA.MAXED.includes(k))got.push("maxed");
  m[1]=STAFF_CONFIRMED[k]||ACH_RANKS.find(r=>got.includes(r))||got[0]||m[1];
});
/* members open their page on this site; anyone else opens on Wise Old Man */
const MEMBER={};JOIN.forEach(m=>MEMBER[m[0].toLowerCase()]=m);
const hasPage=n=>!!MEMBER[n.toLowerCase()];
const plink=n=>hasPage(n)?`href="#player/${encodeURIComponent(MEMBER[n.toLowerCase()][0])}"`:`href="${prof(n)}" target="_blank" rel="noopener"`;
/* leaderboard rows for every member, highest EHB first: [name, rank, type, XP, EHP, EHB] */
const PEXACT={};P.forEach(p=>PEXACT[p[0]]=p);
const BOARD=JOIN.map(m=>PEXACT[m[0]]||[m[0],m[1],m[4],m[5],m[6],m[7]]).sort((a,b)=>b[5]-a[5]);
let shown=15,sk=7,sd=-1;
function draw(f){
  f=(f||"").toLowerCase();
  const val=r=>sk===1?r.p[0].toLowerCase():sk===2?rankPlace(r.p[1]):sk===0?r.i:sk===6?achN(r.p[0]):sk===7?r.p[4]+r.p[5]:r.p[sk];
  let rows=BOARD.map((p,i)=>({p,i:i+1})).sort((a,b)=>{const x=val(a),y=val(b);return (x<y?-1:x>y?1:a.i-b.i)*sd});
  rows.forEach((r,n)=>r.pos=sk>=3?n+1:r.i);
  rows=rows.filter((r,n)=>f?r.p[0].toLowerCase().includes(f):n<shown);
  document.querySelectorAll("#bh .sk").forEach(t=>{const on=+t.dataset.k===sk;t.classList.toggle("on",on);t.classList.toggle("asc",on&&sd===1);t.classList.toggle("desc",on&&sd===-1)});
  $("more").style.display=f?"none":"";
  $("more").textContent=shown<50?"Show more (top 50)":"Show less (top 15)";
  $("board").innerHTML=rows.length?rows.map(({p,pos})=>`<tr><td class="n">${pos}</td><td><span class="tyi" title="${esc(({regular:"Group",ironman:"Ironman",ultimate:"Ultimate Ironman",hardcore:"Hardcore Ironman"})[p[2]]||p[2])}">${tico(p[2])}</span><a ${plink(p[0])}>${esc(p[0])}</a></td><td><span class="badge${staffLook(p[1])}">${ico(p[1])}${esc(lab(p[1]))}</span></td><td class="r">${f0(p[3])}</td><td class="r">${f0(p[4])}</td><td class="r">${f0(p[5])}</td><td class="r">${f0(p[4]+p[5])}</td><td class="ach-c"><span class="achw">${achHTML(p[0])}</span></td></tr>`).join(""):`<tr><td colspan="8">No member by that name. Press Enter to look them up on Wise Old Man.</td></tr>`;
}
function sortBy(t){const k=+t.dataset.k;if(sk===k)sd=-sd;else{sk=k;sd=(k>=3)?-1:1}shown=20;draw($("q").value)}
$("bh").addEventListener("click",e=>{const t=e.target.closest(".sk");if(t)sortBy(t)});
$("bh").addEventListener("keydown",e=>{const t=e.target.closest(".sk");if(t&&(e.key==="Enter"||e.key===" ")){e.preventDefault();sortBy(t)}});
$("more").addEventListener("click",()=>{shown=shown<50?50:15;draw("")});
$("q").addEventListener("input",e=>draw(e.target.value));
/* search boxes: suggest any member while typing. Enter opens the picked name, the exact name or the first suggestion;
   if nobody matches it opens Wise Old Man. */
function suggest(input){
  const list=document.createElement("ul");let names=[],at=-1;
  list.id=input.id+"list";list.className="sugg";list.hidden=true;
  list.setAttribute("role","listbox");list.setAttribute("aria-label","Members");
  input.after(list);
  for(const [k,v] of [["role","combobox"],["aria-autocomplete","list"],["aria-controls",list.id],["aria-expanded","false"]])input.setAttribute(k,v);
  const pick=n=>{at=n;[...list.children].forEach((li,i)=>li.setAttribute("aria-selected",i===at));
    if(at<0)input.removeAttribute("aria-activedescendant");else input.setAttribute("aria-activedescendant",list.id+at)};
  const close=()=>{list.hidden=true;input.setAttribute("aria-expanded","false");pick(-1)};
  const open=n=>{close();input.blur();location.hash="player/"+encodeURIComponent(n)};
  const fill=()=>{
    const f=input.value.trim().toLowerCase(),place=n=>{const i=n.toLowerCase().indexOf(f);return i<0?9:i===0?0:/[^a-z0-9]/i.test(n[i-1])?1:2};
    names=f?JOIN.map(m=>m[0]).filter(n=>place(n)<9).sort((a,b)=>place(a)-place(b)||a.localeCompare(b)).slice(0,8):[];
    list.innerHTML=names.map((n,i)=>{const k=n.toLowerCase().indexOf(f),r=MEMBER[n.toLowerCase()][1];
      return `<li role="option" id="${list.id+i}"><span>${ico(r)}</span><b>${esc(n.slice(0,k))}<mark>${esc(n.slice(k,k+f.length))}</mark>${esc(n.slice(k+f.length))}</b><small class="${staffLook(r)}">${esc(lab(r))}</small></li>`}).join("");
    const opening=list.hidden&&names.length;
    pick(-1);list.hidden=!names.length;input.setAttribute("aria-expanded",!!names.length);
    /* bring the box up if the list would open below the screen (or behind a phone keyboard) */
    if(opening&&list.getBoundingClientRect().bottom>(window.visualViewport?visualViewport.height:innerHeight))input.parentElement.scrollIntoView({block:"start"});
  };
  input.addEventListener("input",fill);
  input.addEventListener("focus",fill);
  input.addEventListener("blur",close);
  document.addEventListener("pointerdown",e=>{if(!input.parentElement.contains(e.target))close()});
  list.addEventListener("pointerdown",e=>e.preventDefault());
  list.addEventListener("mousedown",e=>e.preventDefault());
  list.addEventListener("click",e=>{e.preventDefault();const li=e.target.closest("li");if(li)open(names[[...list.children].indexOf(li)])});
  input.addEventListener("keydown",e=>{
    const n=input.value.trim();
    if((e.key==="ArrowDown"||e.key==="ArrowUp")&&names.length){
      e.preventDefault();
      if(list.hidden)fill();
      const step=e.key==="ArrowDown"?1:-1;
      pick(at<0?(step>0?0:names.length-1):(at+step+names.length)%names.length);
    }else if(e.key==="Escape"&&!list.hidden){e.preventDefault();close()}
    else if(e.key==="Enter"&&n){
      const to=names[at]||(hasPage(n)?MEMBER[n.toLowerCase()][0]:names[0]);
      if(to)open(to);else window.open(prof(n),"_blank","noopener");
    }
  });
}
suggest($("q"));suggest($("mq"));
document.addEventListener("keydown",e=>{
  if(e.key!=="/"||e.target.closest("input"))return;
  const box=[$("q"),$("mq")].find(x=>x.offsetParent);
  if(box){e.preventDefault();box.focus()}
});
const MAXED=new Set(DATA.MAXED),INFERNAL=new Set(DATA.INFERNAL),SOLSET=new Set(DATA.SOLSET);
const MAXIMG="images/achievements/maxed.png";
const clTier=k=>{const c=CLGS[k]||0;return c>=1200?"kandarin":c>=1000?"misthalinian":""};
const clCount=r=>Object.keys(CLGS).filter(k=>clTier(k)===r).length;
const COUNTS={...DATA.COUNTS,maxed:MAXED.size,kandarin:clCount("kandarin"),misthalinian:clCount("misthalinian")};
const RXR=["gamer","quester","achiever","raider","explorer","completionist","adventurer","elite","major","captain","lieutenant"];
["wrath","beast"].forEach(r=>{COUNTS[r]=JOIN.filter(m=>m[1]===r).length});
RXR.forEach(r=>{COUNTS[r]=0});
Object.values(RANKX).forEach(a=>a.forEach(r=>{COUNTS[r]=(COUNTS[r]||0)+1}));
const MAXC=Math.max(...Object.values(COUNTS));
const TOT=["gamer","quester","achiever","raider","explorer","completionist","adventurer","elite"];
const rkRow=r=>`<div class="rw" data-r="${esc(r)}"><div class="crow" role="button" tabindex="0" aria-expanded="false" title="${esc(lab(r))}: ${COUNTS[r]}. Click to see members"><span class="l">${ico(r)}${esc(lab(r))}</span><div class="t"><div class="b" style="width:0" data-w="${COUNTS[r]/MAXC*100}"></div></div><span class="v">${COUNTS[r]}</span></div><div class="mem" hidden></div></div>`;
const CLR=["wrath","major","captain","lieutenant","beast","kandarin","misthalinian"];
$("chartbox").innerHTML='<h3 class="rkh">Ranks</h3>'+["maxed",...TOT].map(rkRow).join("");
$("chartbox2").innerHTML='<h3 class="rkh">Achievement Ranks</h3>'+CLR.map(rkRow).join("");
function toggleRank(row){
  const rw=row.parentElement,box=rw.querySelector(".mem"),open=box.hidden;
  if(open&&!box.dataset.f){
    const r=rw.dataset.r,list=JOINS.filter(m=>r==="maxed"?MAXED.has(m[0].toLowerCase()):(r==="kandarin"||r==="misthalinian")?clTier(m[0].toLowerCase())===r:(RXR.includes(r)?(RANKX[m[0].toLowerCase()]||[]).includes(r):m[1]===r));
    box.innerHTML=list.length?list.map(m=>`<a ${plink(m[0])}>${esc(m[0])}</a>`).join(""):`<em>No members found</em>`;
    box.dataset.f="1";
  }
  box.hidden=!open;row.setAttribute("aria-expanded",open);rw.classList.toggle("open",open);
}
["chartbox","chartbox2"].forEach(id=>{$(id).addEventListener("click",e=>{if(e.target.closest(".mem"))return;const row=e.target.closest(".crow");if(row)toggleRank(row)});
$(id).addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("crow")){e.preventDefault();toggleRank(e.target)}})});

requestAnimationFrame(()=>setTimeout(()=>document.querySelectorAll(".crow .b").forEach(b=>b.style.width=b.dataset.w+"%"),50));
(function(){
  const cv=$("fx"),ctx=cv.getContext("2d");
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  let W,H,dpr,pts=[];
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(Math.min(90,W*H/16000));
    while(pts.length<n)pts.push(mk(true));pts.length=n}
  function mk(init){return{x:Math.random()*W,y:init?Math.random()*H:H+10,r:Math.random()*1.8+.6,vy:Math.random()*.35+.12,vx:(Math.random()-.5)*.2,a:Math.random()*.5+.25,p:Math.random()*6.28}}
  addEventListener("resize",size);size();
  /* each glowing dot is drawn once and then reused, which is much faster than a live shadow */
  const HALF=12,dots={};
  function dot(r){
    const k=Math.round(r*5);if(dots[k])return dots[k];
    const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=HALF*4;x.scale(2,2);
    x.beginPath();x.arc(HALF,HALF,k/5,0,6.28);x.fillStyle="rgb(196,170,255)";x.shadowColor="#a77bff";x.shadowBlur=8;x.fill();
    return dots[k]=c;
  }
  let mx=-999,my=-999;
  addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY});
  function tick(){
    ctx.clearRect(0,0,W,H);
    for(const p of pts){
      p.y-=p.vy;p.p+=.02;p.x+=p.vx+Math.sin(p.p)*.15;
      const dx=p.x-mx,dy=p.y-my,d=dx*dx+dy*dy;
      if(d<14000){const f=(14000-d)/14000*1.2;p.x+=dx/Math.sqrt(d+1)*f;p.y+=dy/Math.sqrt(d+1)*f}
      if(p.y<-10||p.x<-10||p.x>W+10)Object.assign(p,mk(false),{x:Math.random()*W});
      const tw=.6+.4*Math.sin(p.p*2);
      ctx.globalAlpha=p.a*tw;ctx.drawImage(dot(p.r),p.x-HALF,p.y-HALF,HALF*2,HALF*2);
    }
    for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
      const a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;
      if(d<9000){ctx.globalAlpha=1;ctx.strokeStyle=`rgba(139,92,246,${(1-d/9000)*.18})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
    }
    requestAnimationFrame(tick)
  }
  tick();
})();
const ago=iso=>{const m=Math.max(0,Math.round((Date.now()-new Date(iso))/6e4));if(m<2)return"just now";if(m<60)return m+"m ago";const h=Math.round(m/60);if(h<24)return h+"h ago";return Math.round(h/24)+"d ago"};
const TYPE={regular:"Group",ironman:"Ironman",ultimate:"Ultimate Ironman",hardcore:"Hardcore Ironman"};
const ACHV=ACH.filter(a=>{const b=/^Base (\d+) Stats$/.exec(a[3]);return !b||+b[1]>=90});
const MEAS={experience:"XP",kills:"Kills",levels:"Total XP (base stats)",score:"Score"};
let achShown=10;
function drawAch(){
  $("ach").innerHTML=ACHV.slice(0,achShown).map(a=>{
    const [dn,un,ty,name,meas,thr,at,xp,ehp,ehb]=a;
    return `<details><summary><span class="t">${AICON[a[10]]?`<img class="ai" src="${AICON[a[10]]}" alt="">`:""} ${esc(name)}</span><span class="m">${tico(ty)}<a ${plink(un)}>${esc(dn)}</a> \u00b7 ${ago(at)}</span></summary>
    <dl><dt>Player</dt><dd>${esc(dn)}</dd><dt>Account</dt><dd>${esc(TYPE[ty]||ty)}</dd><dt>${esc(MEAS[meas]||meas)} threshold</dt><dd>${f0(thr)}</dd><dt>Total XP</dt><dd>${f0(xp)}</dd><dt>EHP</dt><dd>${f0(ehp)}</dd><dt>EHB</dt><dd>${f0(ehb)}</dd><dt>Achieved</dt><dd>${new Date(at).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</dd></dl></details>`}).join("");
  $("achmore").style.display=ACHV.length>10?"":"none";
  $("achmore").textContent=achShown<ACHV.length?"Show more":"Show less";
}
drawAch();
$("achmore").addEventListener("click",()=>{achShown=achShown<ACHV.length?ACHV.length:10;drawAch()});
/* #event/<name>-<year>-<month> opens that past event */
const eventLink=e=>"event/"+e.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+e.start.slice(0,7);
let openEvent=()=>{},closeEvent=()=>{};
function route(){
  closeEvent();
  const h=location.hash.slice(1),VIEWS={events:"eventsview",staff:"staffview",ranksystem:"ranksview",memberlist:"membersview",join:"joinview"},pl=h.startsWith("player/"),ev=h.startsWith("event/"),v=pl?"playerview":ev?"eventsview":VIEWS[h];
  $("playerview").hidden=!pl;$("staffview").hidden=v!=="staffview";$("eventsview").hidden=v!=="eventsview";$("joinview").hidden=v!=="joinview";$("membersview").hidden=v!=="membersview";$("ranksview").hidden=v!=="ranksview";
  $("homeview").hidden=!!v;$("herosec").hidden=!!v;
  if(pl){showPlayer(decodeURIComponent(h.slice(7)));window.scrollTo(0,0);return}
  document.title=ev||h==="events"?"Events \u2013 Divinity OSRS":h==="staff"?"Staff Team \u2013 Divinity OSRS":h==="ranksystem"?"Rank System \u2013 Divinity OSRS":h==="join"?"Join Divinity | Divinity OSRS":h==="memberlist"?"Members \u2013 Divinity OSRS":"Divinity OSRS \u2013 Leaderboard, Ranks & Events";
  if(v)window.scrollTo(0,0);
  else if(h){const el=document.getElementById(h);if(el)el.scrollIntoView()}
  else window.scrollTo(0,0);
  if(ev)openEvent(h);
}
addEventListener("hashchange",route);
/* Home links use "#": show the plain address without it */
const plainURL=()=>location.pathname+location.search;
document.addEventListener("click",e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!e.target.closest('a[href="#"]'))return;
  e.preventDefault();
  if(location.hash)history.pushState(null,"",plainURL());
  route();
});
if(location.href.endsWith("#"))history.replaceState(null,"",plainURL());
$("joinbadges").innerHTML=document.querySelector("#herosec .badges").innerHTML+'<img src="images/ui/hardcore-group-ironman.png" alt="Hardcore Group Ironman" title="Hardcore Group Ironman">';
/* keep helmet pixels whole on any screen scaling: each game pixel = a whole number of screen pixels */
function fitHelms(){const d=window.devicePixelRatio||1,p=Math.max(1,Math.round(3*d));document.querySelectorAll("#joinbadges img").forEach(i=>{i.style.height=(p*13/d)+"px"})}
fitHelms();addEventListener("resize",fitHelms);
function span(iso){
  const a=new Date(iso+"T00:00:00Z"),b=new Date();
  let m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();
  if(b.getUTCDate()<a.getUTCDate())m--;
  m=Math.max(0,m);
  if(m<1){const dd=Math.max(0,Math.floor((b-a)/864e5));return dd+(dd===1?" day":" days")}
  const y=Math.floor(m/12),r=m%12;
  const ys=y?y+(y===1?" year":" years"):"",ms=(r||!y)?r+(r===1?" month":" months"):"";return (ys+" "+ms).trim();
}
const PRI={"owner":0,"deputy owner":1};
const JOIN_FIX={"Bringvasline":"2023-05-20"};
const JOINS=JOIN.map(r=>JOIN_FIX[r[0]]?[r[0],r[1],JOIN_FIX[r[0]],...r.slice(3)]:r).sort((x,y)=>x[2]<y[2]?-1:x[2]>y[2]?1:((PRI[x[1]]??2)-(PRI[y[1]]??2))||x[0].localeCompare(y[0]));
let ticShown=15,tk="r",td=-1;
const INFIMG="images/achievements/infernal-cape.png";
const COXIMG={"guard":"images/achievements/cox-guard.png","warrior":"images/achievements/cox-warrior.png","sentinel":"images/achievements/cox-sentinel.png","general":"images/achievements/cox-general.png","champion":"images/achievements/cox-champion.png"};
const TOAIMG={"1":"images/achievements/toa-1.png","2":"images/achievements/toa-2.png","3":"images/achievements/toa-3.png","4":"images/achievements/toa-4.png","5":"images/achievements/toa-5.png"};
const TOBIMG={"1":"images/achievements/tob-1.png","2":"images/achievements/tob-2.png","3":"images/achievements/tob-3.png","4":"images/achievements/tob-4.png","5":"images/achievements/tob-5.png"};
const QUIVIMG="images/achievements/dizanas-quiver.png";
function achList(n){const k=n.toLowerCase(),a=[];
  if(INFERNAL.has(k))a.push(`<img class="aic" src="${INFIMG}" alt="Infernal cape" title="Infernal cape">`);
  if(SOLSET.has(k))a.push(`<img class="aic" src="${QUIVIMG}" alt="Sol Heredit completion" title="Sol Heredit completion">`);
  if(COX[k])a.push(`<img class="aic" src="${COXIMG[COX[k][0]]}" alt="Xeric's ${COX[k][0]}" title="Xeric's ${COX[k][0]} - ${COX[k][1]} CM completions">`);
  if(TOA[k])a.push(`<img class="aic" src="${TOAIMG[TOA[k][0]]}" alt="Icthlarin's shroud tier ${TOA[k][0]}" title="Icthlarin's shroud (tier ${TOA[k][0]}) - ${TOA[k][1]} ToA completions">`);
  if(TOB[k])a.push(`<img class="aic" src="${TOBIMG[TOB[k][0]]}" alt="Sinhaza shroud tier ${TOB[k][0]}" title="Sinhaza shroud (tier ${TOB[k][0]}) - ${TOB[k][1]} ToB completions">`);
  if(TFA[k])a.push(`<img class="aic" src="images/achievements/tfa-${TFA[k][0]}.png" alt="Living record tier ${TFA[k][0]}" title="Living record (tier ${TFA[k][0]}) - ${TFA[k][1]} Fractured Archive completions">`);
  if(MAXED.has(k))a.push(`<img class="aic" src="${MAXIMG}" alt="Maxed" title="Maxed - 2376 total level">`);
  return a}
const achHTML=n=>achList(n).join("");
const achN=n=>achList(n).length;
/* members: by rank (admins, moderators, achievement ranks, then total level), then achievements, then EHP+EHB;
   every heading can be clicked to sort */
const RANK_ORDER=["owner","deputy owner","soul",...CLR,"maxed",...TOT];
const rankPlace=r=>{const i=RANK_ORDER.indexOf(r);return i<0?RANK_ORDER.length:i};
function drawTic(){
  const val={r:r=>-rankPlace(r[1]),m:r=>r[0].toLowerCase(),a:r=>achN(r[0]),h:r=>r[3]||0,j:r=>r[2],t:r=>r[2]}[tk],dir=tk==="t"?-td:td;
  const arr=JOINS.map((r,i)=>({r,i,v:val(r)}));
  arr.sort((a,b)=>(tk==="m"?a.v.localeCompare(b.v):a.v<b.v?-1:a.v>b.v?1:0)*dir||(tk==="r"?achN(b.r[0])-achN(a.r[0]):0)||(tk==="a"||tk==="r"?(b.r[3]||0)-(a.r[3]||0):0)||a.i-b.i);
  const head=(k,c,t)=>`<span class="${c} sk${tk===k?" on "+(td===1?"asc":"desc"):""}" data-k="${k}" tabindex="0">${t}</span>`;
  const date=d=>new Date(d+"T00:00:00Z").toLocaleDateString([],{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"});
  const f=$("mq").value.trim().toLowerCase();
  arr.forEach((x,i)=>x.pos=i+1);
  const rows=f?arr.filter(x=>x.r[0].toLowerCase().includes(f)):arr.slice(0,ticShown);
  $("tic").innerHTML=`<div class="trow thd" id="th"><span class="n"></span><span class="who">${head("m","","Member")}${head("r","","Rank")}</span>${head("a","tach","Achievements")}${head("h","d thr","EHP+EHB")}${head("j","d tjo","Joined")}${head("t","d tti","Time in clan")}</div>`+(rows.map(({r,pos})=>`<div class="trow${staffLook(r[1])&&" staffrow"+staffLook(r[1])}"><span class="n">${pos}</span><span class="who">${ico(r[1])}<a ${plink(r[0])}>${esc(r[0])}</a><span class="rk${staffLook(r[1])}">${esc(lab(r[1]))}</span></span><span class="tach">${achHTML(r[0])}</span><span class="d thr">${r[3]==null?"\u2013":f0(r[3])}</span><span class="d tjo">${date(r[2])}</span><span class="d tti">${span(r[2])}</span></div>`).join("")||`<p class="sub tnone">No member by that name. Press Enter to look them up on Wise Old Man.</p>`);
  $("ticmore").hidden=!!f||ticShown>=JOINS.length;$("ticless").hidden=!!f||ticShown<=15;
}
drawTic();
draw("");
/* Discord usernames on the staff cards */
const STAFF_DISCORD={"iRomanz":"2roman","Pripyat":"larken","Juun Solo":"imal0ne","Brazeheart":"novafallen","Bringvasline":"bringvasoline","Borrenz":"sodi_1","Teamkill":"akc404","nallez":"nallez"};
const discordHTML=n=>STAFF_DISCORD[n]?`<button type="button" class="sdisc" data-copy="${esc(STAFF_DISCORD[n])}" title="Copy Discord username"><img src="images/ui/discord.png" alt="Discord"><span>@${esc(STAFF_DISCORD[n])}</span><small aria-live="polite">Copy</small></button>`:"";
$("lead").addEventListener("click",e=>{
  const b=e.target.closest(".sdisc");if(!b)return;
  const note=b.querySelector("small"),say=(t,ok)=>{note.textContent=t;b.classList.toggle("ok",ok);clearTimeout(b.timer);b.timer=setTimeout(()=>{note.textContent="Copy";b.classList.remove("ok")},1800)};
  const failed=()=>{getSelection().selectAllChildren(b.querySelector("span"));say("Couldn't copy",false)};
  if(navigator.clipboard)navigator.clipboard.writeText(b.dataset.copy).then(()=>say("Copied!",true),failed);else failed();
});
$("lead").innerHTML=LEAD.map(p=>`<div class="card lead${staffLook(p[1])&&" staffcard"+staffLook(p[1])}"><h3>${ico(p[1])}<a ${plink(p[0])}>${esc(p[0])}</a><span class="lac">${achHTML(p[0])}</span></h3><p><span class="${staffLook(p[1])}">${esc(lab(p[1]))}</span> · ${tico(p[2])}${esc(({regular:"Group",ironman:"Ironman",ultimate:"Ultimate Ironman",hardcore:"Hardcore Ironman"})[p[2]]||p[2])}</p><dl><div>XP<dd>${f0(p[3])}</dd></div><div>EHP<dd>${f0(p[4])}</dd></div><div>EHB<dd>${f0(p[5])}</dd></div></dl>${discordHTML(p[0])}</div>`).join("");
(function(){const names=new Set(JOINS.map(r=>r[0].toLowerCase()));const t=JOINS.length;
const cnt=s=>{let c=0;s.forEach(k=>{if(names.has(k))c++});return c};
const mx=cnt(MAXED);
const card=(img,alt,c,label)=>{const p=t?c/t*100:0;return `<div class="card inft"><img src="${img}" alt="${alt}"><div class="ib"><b>${p.toFixed(1)}%</b> <span style="display:inline">${label}</span><span>${c} of ${t} members</span><div class="bar"><i style="width:${p.toFixed(1)}%"></i></div></div></div>`};
$("inft").innerHTML=card(INFIMG,"Infernal cape",cnt(INFERNAL),"of members with Infernal")+card(QUIVIMG,"Sol Heredit quiver",cnt(SOLSET),"of members with Quiver")+card(MAXIMG,"Maxed",mx,"of members hold the Maxed rank")})();
function tsort(t){const k=t.dataset.k;if(tk===k)td=-td;else{tk=k;td="rah".includes(k)?-1:1}drawTic()}
$("tic").addEventListener("click",e=>{const t=e.target.closest("#th .sk");if(t)tsort(t)});
$("tic").addEventListener("keydown",e=>{const t=e.target.closest("#th .sk");if(t&&(e.key==="Enter"||e.key===" ")){e.preventDefault();tsort(t)}});
$("mq").addEventListener("input",drawTic);
$("ticmore").addEventListener("click",()=>{ticShown=Math.min(JOINS.length,ticShown+25);drawTic()});
$("ticless").addEventListener("click",()=>{ticShown=15;drawTic();window.scrollTo(0,0)});
(function(){const n=v=>Math.round(v).toLocaleString("en-US");
$("stM").textContent=n(STATS.members);$("stB").textContent=n(STATS.ehb);$("stP").textContent=n(STATS.ehp);
$("avB").textContent=n(STATS.ehb/STATS.members);$("avP").textContent=n(STATS.ehp/STATS.members);})();
let clShown=10;
function wikiIcon(n){return "https://oldschool.runescape.wiki/images/"+encodeURIComponent(n.charAt(0).toUpperCase()+n.slice(1)).replace(/%20/g,"_").replace(/%28/g,"(").replace(/%29/g,")").replace(/%27/g,"'")+".png"}
const RK=Object.fromEntries(JOIN.map(r=>[r[0].toLowerCase(),r[1]]));
function clDay(d){const n=new Date(),p=x=>String(x).padStart(2,"0"),k=o=>{const t=new Date(n.getFullYear(),n.getMonth(),n.getDate()-o);return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())};return d===k(0)?"Today":d===k(1)?"Yesterday":new Date(d+"T00:00:00Z").toLocaleDateString([],{month:"short",day:"numeric",timeZone:"UTC"})}
function drawClog(){
  $("clog").innerHTML=CLOG.slice(0,clShown).map(r=>`<div class="cl"><span class="ci">${CICON[r[2]]?`<img src="${CICON[r[2]]}" alt="">`:""}</span><div class="cb"><div class="t">${esc(r[2])}</div><div class="m"><span class="pn">${ico(RK[r[0].toLowerCase()])}<a ${plink(r[0])}>${esc(r[0])}</a></span><span>${clDay(r[1])}</span></div></div></div>`).join("");
  $("clogmore").style.display=CLOG.length>10?"":"none";
  $("clogmore").textContent=clShown<CLOG.length?"Show more":"Show less";
}
drawClog();
$("clogmore").addEventListener("click",()=>{clShown=clShown<CLOG.length?CLOG.length:10;drawClog()});
$("yr").textContent=new Date().getFullYear();
(function(){
  const ML=["January","February","March","April","May","June","July","August","September","October","November","December"],M=ML.map(x=>x.slice(0,3));
  const MLBL={"2024-06":"CoX&Cg - Boss of the Week","2024-05":"Hunter&WC - Skill of the Week","2024-04z":"Zalcano&Zulrah - Boss of the Week"},MLBS={"2024-06":"Jun 12 – 19, 2024","2024-05":"May 31 – Jun 7, 2024","2024-04z":"May 22 – 29, 2024"};
  const EVFIRST=3;let mon="all",typ="all",sort="new",evShown=EVFIRST;
  const fd=d=>{const[y,m,x]=d.split("-");return M[m-1]+" "+(+x)+", "+y},mk=e=>e.mkey||(e.end||e.start).slice(0,7),dt=e=>e.end||e.start;
  const rs=e=>{if(e.dateText)return e.dateText;const[y1,m1,d1]=e.start.split("-"),[y2,m2,d2]=(e.end||e.start).split("-");if(!e.end||e.end===e.start)return M[m1-1]+" "+(+d1)+", "+y1;return y1===y2&&m1===m2?M[m1-1]+" "+(+d1)+" \u2013 "+(+d2)+", "+y1:y1===y2?M[m1-1]+" "+(+d1)+" \u2013 "+M[m2-1]+" "+(+d2)+", "+y1:fd(e.start)+" \u2013 "+fd(e.end)};
  const rng=e=>e.dateText?e.dateText:e.end&&e.end!==e.start?fd(e.start)+" \u2013 "+fd(e.end):fd(e.start);
  const today=(()=>{const n=new Date(),p=x=>String(x).padStart(2,"0");return n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())})();
  const status=e=>e.status||(dt(e)<today?"Finished":e.start>today?"Upcoming":"Running");
  const stc=s=>s==="Finished"?"fin":s==="Running"?"run":"";
  const med=i=>`<span class="medal m${i+1}">${i+1}</span>`;
  function draw(){
    const types=[...new Set(PEVENTS.map(e=>e.type))].sort();
    $("pevtypes").innerHTML=PEVENTS.length?['all',...types].map(t=>`<button type="button" class="pevchip${t===typ?" on":""}" data-t="${esc(t)}">${t==="all"?"All types":esc(t)}</button>`).join(""):"";
    const pool=PEVENTS.filter(e=>typ==="all"||e.type===typ),cm={};
    pool.forEach(e=>{cm[mk(e)]=(cm[mk(e)]||0)+1});Object.keys(MCHAMPS).forEach(k=>{if(!cm[k])cm[k]=0});
    const ms=Object.keys(cm).sort().reverse();if(mon!=="all"&&!ms.includes(mon))mon="all";
    $("pevmons").innerHTML=(PEVENTS.length||ms.length)?`<button type="button" class="pevm${mon==="all"?" on":""}" data-m="all">All time<i>${pool.length}</i></button>`+ms.map((m,k)=>`${k&&ms[k-1].slice(0,4)===m.slice(0,4)?"":`<div class="pevy">${m.slice(0,4)}</div>`}<button type="button" class="pevm${m===mon?" on":""}" data-m="${m}">${((x)=>x.length===1?`<span class="pevmt"><b>${esc(x[0].label||x[0].name)}</b><small>${rs(x[0])}</small></span>`:`<span class="pevmt"><b>${esc(MLBL[m]||ML[+m.slice(5)-1]+" "+m.slice(0,4))}</b>${MLBS[m]?`<small>${MLBS[m]}</small>`:""}</span>`)(PEVENTS.filter(e=>mk(e)===m&&(typ==="all"||e.type===typ)))}${cm[m]>1?`<i>${cm[m]}</i>`:""}</button>`).join(""):"";
    $("pevmons").hidden=!(PEVENTS.length||ms.length);
    const ch=mon!=="all"&&MCHAMPS[mon];
    $("pevchamp").innerHTML=ch&&ch.length?`<div class="pevchampbox"><h3>Champions &middot; ${ML[+mon.slice(5)-1]} ${mon.slice(0,4)}</h3><div class="pod">${ch.slice(0,3).map((w,i)=>`<div class="podc p${i+1}">${med(i)}<b>${esc(w[0])}</b><span>${esc(w[1]||"")}</span></div>`).join("")}</div>${ch.length>3?`<ul class="rest">${ch.slice(3,5).map((w,i)=>`<li><span>${med(i+3)} ${esc(w[0])}</span><b>${esc(w[1]||"")}</b></li>`).join("")}</ul>`:""}</div>`:"";
    let l=pool.filter(e=>mon==="all"||mk(e)===mon);
    l.sort(sort==="old"?(a,b)=>dt(a).localeCompare(dt(b)):sort==="name"?(a,b)=>a.name.localeCompare(b.name):sort==="type"?(a,b)=>a.type.localeCompare(b.type)||dt(b).localeCompare(dt(a)):(a,b)=>dt(b).localeCompare(dt(a)));
    const evTotal=l.length;l=l.slice(0,evShown);
    $("evmore").hidden=evTotal<=EVFIRST;$("evmore").textContent=evShown<evTotal?`Show more (${evTotal-evShown} left)`:"Show less";
    $("pevlist").innerHTML=l.length?l.map(e=>{const st=status(e),i=PEVENTS.indexOf(e),d=derive(e);return `<div class="pevcard${d.players||d.solo||d.roster?" clk":""}${d.solo&&!e.img?" noimg":""}"${d.players||d.solo||d.roster?` data-i="${i}" role="button" tabindex="0" aria-label="Open ${esc(e.name)} details"`:""}>${d.solo&&!e.img?"":`<div class="pevimg${d.pod&&d.pod.length?" haspod":""}">${d.pod&&d.pod.length?podHtml(d.pod,d.mets?d.mets[0]:"",e.wonBy):e.img&&/^(data:image|images)\//.test(e.img)?`<img src="${esc(e.img)}" alt="">`:esc(e.type.slice(0,1))}</div>`}<div class="pevbody"><div class="pevtop"><span class="pevtag">${esc(e.type)}</span><span class="pevst ${stc(st)}">${esc(st)}</span></div><div class="pevhd"><div class="pevhl"><div class="pevtt">${e.icon&&/^(data:image|images)\//.test(e.icon)?`<img class="pevicon" src="${esc(e.icon)}" alt="">`:""}<h3>${esc(e.name)}</h3></div><div class="pevdate">${rng(e)}</div></div>${e.board&&/^(data:image|images)\//.test(e.board)?`<div class="pevbd"><span class="pevbl">Board</span><button type="button" class="pevthumb" data-board="${i}" aria-label="View bingo board"><img src="${esc(e.board)}" alt="Bingo board preview"></button></div>`:""}</div>${d.winners.length?`${e.winnersLabel?`<div class="pevwl">${esc(e.winnersLabel)}</div>`:""}<ul class="pevw">${d.winners.slice(0,3).map((w,i)=>`<li>${med(i)}<span>${esc(w[0])}</span><b>${esc(w[1]||"")}</b></li>`).join("")}</ul>`:""}${d.stats.length?`<div class="pevstats"${e.prize&&d.stats.length+1<=5?` style="grid-template-columns:repeat(${d.stats.length+1},minmax(0,1fr))"`:""}>${d.stats.map(x=>`<div><b>${esc(x[1])}</b><span>${esc(x[0])}</span></div>`).join("")}${prz(e)}</div>`:""}${e.note?`<div class="pevnote">${esc(e.note)}</div>`:""}${d.players||d.solo||d.roster?`<div class="pevhint">Click for event details &rarr;</div>`:""}${!d.players&&!d.solo&&!d.roster&&e.link&&/^https:\/\//.test(e.link)?`<a class="evlink" href="${esc(e.link)}" target="_blank" rel="noopener">View details</a>`:""}</div></div>`}).join(""):`<div class="pevempty">${PEVENTS.length?"No events match these filters.":"No past events yet. Finished events will appear here."}</div>`;
  }
  const f1=n=>(Math.round(n*10)/10).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1}),fx=n=>Math.round(n).toLocaleString();
  const fmt={ehb:v=>"+"+f1(v)+" EHB",ehp:v=>"+"+f1(v)+" EHP",xp:v=>"+"+fx(v)+" xp"};
  const col={ehb:2,ehp:3,xp:4};
  const prz=e=>e.prize&&/^(data:image|images)\//.test(e.prize)?`<div class="pevprize"${e.prizeTop?' style="justify-content:flex-start"':""}>${e.prizeTop?"<span>Winnings</span>":""}<img src="${esc(e.prize)}" alt="Winnings">${e.prizeTop?"":"<span>Winnings</span>"}</div>`:"";
  const capTxt=c=>{const l=c?(Array.isArray(c)?c:[c]).filter(Boolean):[];return l.length?(l.length>1?"Captains: ":"Captain: ")+l.map(x=>`<span class="capn">${esc(x)}</span>`).join(", "):"Captain: TBA"};
  const ORD=["1st","2nd","3rd"],UN={ehb:"EHB",ehp:"EHP",xp:"XP"};
  const cmp=(v,m)=>m==="xp"?(v/1e6).toFixed(1)+"m":f1(v);
  function podHtml(p,m,wonBy){
    const cup='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';
    const hp=p[0].pt!=null,u=UN[m]||"",fo=p[0].fx;
    return p.map((t,i)=>{
      let sub;
      if(hp){const d=p[0].pt-t.pt;sub=i===0?(p[1]?(p[0].pt-p[1].pt?(p[0].pt-p[1].pt)+" pt lead over "+p[1].n:"Won on tiebreaker over "+p[1].n):""):(d?d+" pts behind "+p[0].n:"Tied with "+p[0].n)}
      else if(fo)sub="";
      else sub=i===0?(p[1]?"+"+cmp(t.v-p[1].v,m)+" "+u+" lead over "+p[1].n:""):"-"+cmp(p[0].v-t.v,m)+" "+u+" behind "+p[0].n;
      const big=t.ro?`${t.c}<small>players</small>`:hp?`${t.pt}<small>points</small>`:`${cmp(t.v,m)}<small>${u}</small>`;
      return `<div class="pod pod${i+1}"><div class="podl">${cup}${hp||fo?ORD[i]+" Place":ORD[i]+" &middot; most "+u}</div><div class="podn">${esc(t.n)}</div><div class="podv">${big}</div>${sub&&i===0?`<div class="pods">${esc(sub)}</div>`:""}${wonBy&&i===0?`<div class="pods pevwon">${esc(wonBy)}</div>`:""}${t.ro?"":`<div class="pods">${t.c} players</div>`}<div class="pods pcap">${capTxt(t.cap)}</div></div>`;
    }).join("");
  }
  function derive(e){
    if(e.rows){const R=e.rows,u=e.unit||"",tot=R.reduce((a,r)=>a+r[1],0);
      return{solo:true,pod:[],winners:e.winners&&e.winners.length?e.winners:R.slice(0,3).map(r=>[r[0],"+"+fx(r[1])+" "+u]),players:null,rows:R,mets:null,stats:e.stats||[["Participants",String(e.participants||R.length)],["With "+u,String(R.length)],[u.charAt(0).toUpperCase()+u.slice(1)+" gained",fx(tot)]]}}
    if(e.roster){const T=Object.keys(e.roster),mem=t=>{const c=e.captains&&e.captains[t],l=[...e.roster[t]];if(c&&!(e.capNotMember||[]).includes(t)&&!l.some(x=>x.toLowerCase()===String(c).toLowerCase()))l.unshift(c);return l};
      const ord=e.teamOrder||T,pod=ord.map(t=>({n:t,v:0,c:mem(t).length,pt:null,fx:true,ro:true,cap:e.captains&&e.captains[t]}));
      return{roster:true,pod,mets:null,winners:[],players:null,members:Object.fromEntries(T.map(t=>[t,mem(t)])),stats:e.stats||[["Teams",String(T.length)],["Players",String(pod.reduce((a,p)=>a+p.c,0))]]}}
    if(!e.players)return{winners:e.winners||[],stats:e.stats||[],players:null};
    const P=e.players,mets=e.metrics||["ehb","ehp","xp"],pm=mets[0],teams=[...new Set(P.map(p=>p[1]))],sum=i=>P.reduce((a,p)=>a+p[i],0);
    const top=[...P].sort((a,b)=>b[col[pm]]-a[col[pm]]).slice(0,3).map(p=>[p[0],fmt[pm](p[col[pm]])]);
    const tt=teams.map(t=>{const m=P.filter(p=>p[1]===t);const pt=e.teamPoints&&e.teamPoints[t];return{n:t,v:m.reduce((a,p)=>a+p[col[pm]],0),c:m.length,pt:pt==null?null:pt,fx:!!e.teamOrder,cap:e.captains&&e.captains[t]}}).sort((a,b)=>e.teamOrder?e.teamOrder.indexOf(a.n)-e.teamOrder.indexOf(b.n):e.teamPoints?(b.pt-a.pt)||(b.v-a.v):b.v-a.v);
    const pod=teams.length>1?tt.slice(0,3):[];
    const dstats=e.metrics?[["Teams",String(teams.length)],["Players",String(P.length)],[UN[pm]+" gained",cmp(sum(col[pm]),pm)+(pm==="xp"?"":"")],["Top player",cmp(Math.max(...P.map(p=>p[col[pm]])),pm)]]:[["Teams",String(teams.length)],["Players",String(P.length)],["EHB gained",fx(sum(2))],["XP gained",(sum(4)/1e6).toFixed(1)+"m"]];
    return{pod,mets,winners:e.winners&&e.winners.length?e.winners:top,players:P,teams,stats:e.stats||dstats};
  }
  let dlg=null,popup=null,closing=false;
  function openEv(i){
    const e=PEVENTS[i],d=derive(e);if(!d.players&&!d.solo&&!d.roster)return;
    dlg={e,d,tab:d.mets?d.mets[0]:"ehb",team:"all",all:false};renderDlg();$("pevmodal").hidden=false;document.body.style.overflow="hidden";$("pevmodal").scrollTop=0;$("pevdlg").focus();
  }
  function closeEv(){
    if(popup){if(!closing){closing=true;history.back()}return} /* ends in popstate below */
    $("pevmodal").hidden=true;document.body.style.overflow="";dlg=null;
    if(location.hash.startsWith("#event/")){history.replaceState(null,"","#events");document.title="Events \u2013 Divinity OSRS"}}
  openEvent=h=>{const i=PEVENTS.findIndex(e=>eventLink(e)===h);if(i>=0){openEv(i);document.title=PEVENTS[i].name+" \u2013 Divinity OSRS"}};
  /* event titles on player pages open over the page. The extra history step lets the back button close the pop-up. */
  $("player").addEventListener("click",ev=>{
    const a=ev.target.closest('a[href^="#event/"]');
    if(!a||ev.button||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
    const i=PEVENTS.findIndex(e=>"#"+eventLink(e)===a.getAttribute("href"));if(i<0)return;
    ev.preventDefault();history.pushState(null,"",location.href);popup=a;openEv(i);
  });
  addEventListener("popstate",()=>{if(popup){const a=popup;closeEvent();a.focus({preventScroll:true})}});
  /* leaving the page with an event open: close it without touching the address */
  closeEvent=()=>{popup=null;closing=false;if(dlg){$("pevmodal").hidden=true;document.body.style.overflow="";dlg=null}closeBoard()};
  function renderDlg(){
    const{e,d}=dlg,st=status(e),P=d.players;
    const boardBlock=e.board&&/^(data:image|images)\//.test(e.board)?`<div class="pevbd"><span class="pevbl">Board</span><button type="button" class="pevthumb" data-board="${PEVENTS.indexOf(e)}" aria-label="View bingo board"><img src="${esc(e.board)}" alt="Bingo board preview"></button></div>`:"";
    const lk=(u,t)=>u&&/^https:\/\//.test(u)?`<a class="evlink" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:"";const foot=(e.wom||e.temple)?`<div class="pevfoot">${lk(e.wom,"View on Wise Old Man")}${lk(e.temple,"View on TempleOSRS")}</div>`:"";
    const head=`<button type="button" class="pevx" id="pevx" aria-label="Close">&times;</button><div class="pevtop"><span class="pevtag">${esc(e.type)}</span><span class="pevst ${stc(st)}">${esc(st)}</span></div><h2>${esc(e.name)}</h2><div class="pevdate">${rng(e)}</div>${e.prize&&/^(data:image|images)\//.test(e.prize)?`<div class="pevprizeline"><img src="${esc(e.prize)}" alt="Winnings"><span>Winnings</span></div>`:""}`;
    if(d.solo){const R=d.rows,tot=R.length,rr=dlg.all?R:R.slice(0,10);
      $("pevdlg").innerHTML=head+`<h4>${esc(e.winnersLabel||"Leaderboard")}</h4><div class="pevrows">${rr.map((p,i)=>`<div class="pevrow"><span class="rk">${i<3?med(i):i+1}</span><span class="nm">${esc(p[0])}</span><b>+${fx(p[1])} ${esc(e.unit||"")}</b></div>`).join("")}</div>${tot>10?`<button type="button" class="pevchip pevmore" data-more="1">${dlg.all?"Show top 10":"Show all "+tot}</button>`:""}`+foot;return}
    if(d.roster){const ord=d.pod;
      $("pevdlg").innerHTML=head+`<h4>Team rosters</h4><div class="pevteams pevros">${ord.map(t=>{const c=e.captains&&e.captains[t.n];return `<div class="pevteam"><b>${esc(t.n)}</b><small>${t.c} players</small><dl><dt>Captain</dt><dd class="pevcap">${c?`<span class="capn">${esc(c)}</span>`:"TBA"}</dd></dl><div class="pevmembers">${d.members[t.n].map(m=>`<span class="pevmem${c&&m.toLowerCase()===String(c).toLowerCase()?" cap":""}">${esc(m)}</span>`).join("")}</div></div>`}).join("")}</div>`+boardBlock+foot;return}
    const mets=d.mets;
    const tm=d.teams.map(t=>{const q=P.filter(p=>p[1]===t),s=i=>q.reduce((a,p)=>a+p[i],0);return{t,n:q.length,ehb:s(2),ehp:s(3),xp:s(4),pt:e.teamPoints&&e.teamPoints[t]!=null?e.teamPoints[t]:null}}).sort((a,b)=>e.teamOrder?e.teamOrder.indexOf(a.t)-e.teamOrder.indexOf(b.t):(b.pt||0)-(a.pt||0)||b[mets[0]]-a[mets[0]]);
    let rows=P.filter(p=>dlg.team==="all"||p[1]===dlg.team).sort((a,b)=>b[col[dlg.tab]]-a[col[dlg.tab]]);
    const total=rows.length;if(!dlg.all)rows=rows.slice(0,10);
    const tabs=[["ehb","Top EHB"],["ehp","Top EHP"],["xp","Top XP gained"]].filter(t=>mets.includes(t[0]));
    $("pevdlg").innerHTML=`<button type="button" class="pevx" id="pevx" aria-label="Close">&times;</button><div class="pevtop"><span class="pevtag">${esc(e.type)}</span><span class="pevst ${stc(st)}">${esc(st)}</span></div><h2>${esc(e.name)}</h2><div class="pevdate">${rng(e)}</div>
${e.wonBy?`<div class="pevnote pevwon">${esc(e.wonBy)}</div>`:""}<h4>Team totals gained</h4><div class="pevteams">${tm.map(t=>`<div class="pevteam"><b>${esc(t.t)}</b><small>${t.n} players</small><dl><dt>${((c)=>(Array.isArray(c)&&c.length>1)?"Captains":"Captain")(e.captains&&e.captains[t.t])}</dt><dd class="pevcap">${((c)=>{const l=c?(Array.isArray(c)?c:[c]).filter(Boolean):[];return l.length?l.map(x=>`<span class="capn">${esc(x)}</span>`).join(", "):"TBA"})(e.captains&&e.captains[t.t])}</dd>${t.pt!=null?`<dt class="pevpt">Points</dt><dd class="pevpt">${t.pt}</dd>`:""}${mets.includes("ehb")?`<dt>EHB</dt><dd>+${f1(t.ehb)}</dd>`:""}${mets.includes("ehp")?`<dt>EHP</dt><dd>+${f1(t.ehp)}</dd>`:""}${mets.includes("xp")?`<dt>XP</dt><dd>+${fx(t.xp)}</dd>`:""}</dl></div>`).join("")}</div>
<h4>Player leaderboard</h4><div class="pevtabs">${["all",...tm.map(x=>x.t)].map(t=>`<button type="button" class="pevchip${dlg.team===t?" on":""}" data-team="${esc(t)}">${t==="all"?"All teams":esc(t)}</button>`).join("")}</div>${tabs.length>1?`<div class="pevtabs">${tabs.map(t=>`<button type="button" class="pevchip${dlg.tab===t[0]?" on":""}" data-tab="${t[0]}">${t[1]}</button>`).join("")}</div>`:""}
<div class="pevrows">${rows.map((p,i)=>`<div class="pevrow"><span class="rk">${i<3?med(i):i+1}</span><span class="nm">${esc(p[0])}<small>${esc(p[1])}</small></span><b>${fmt[dlg.tab](p[col[dlg.tab]])}</b></div>`).join("")}</div>${total>10?`<button type="button" class="pevchip pevmore" data-more="1">${dlg.all?"Show top 10":"Show all "+total}</button>`:""}
${boardBlock}${foot}`;
  }
  function openBoard(i){const e=PEVENTS[i];if(!e||!/^(data:image|images)\//.test(e.board||""))return;$("pevlbimg").src=e.board;$("pevlb").hidden=false}
  function closeBoard(){$("pevlb").hidden=true;$("pevlbimg").removeAttribute("src")}
  $("pevlb").addEventListener("click",closeBoard);
  $("pevlist").addEventListener("click",ev=>{const bb=ev.target.closest("[data-board]");if(bb){ev.stopPropagation();return openBoard(+bb.dataset.board)}const c=ev.target.closest("[data-i]");if(c)openEv(+c.dataset.i)});
  $("pevlist").addEventListener("keydown",ev=>{if((ev.key==="Enter"||ev.key===" ")&&ev.target.dataset.i){ev.preventDefault();openEv(+ev.target.dataset.i)}});
  $("pevmodal").addEventListener("click",ev=>{const bb=ev.target.closest("[data-board]");if(bb)return openBoard(+bb.dataset.board);if(ev.target===$("pevmodal")||ev.target.closest("#pevx"))return closeEv();if(!dlg)return;const t=ev.target.closest("[data-tab]"),m=ev.target.closest("[data-team]"),more=ev.target.closest("[data-more]");if(t){dlg.tab=t.dataset.tab;dlg.all=false}else if(m){dlg.team=m.dataset.team;dlg.all=false}else if(more)dlg.all=!dlg.all;else return;renderDlg()});
  addEventListener("keydown",ev=>{if(ev.key==="Escape"){if(!$("pevlb").hidden)closeBoard();else if(dlg)closeEv()}});
  $("pevtypes").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(b){typ=b.dataset.t;evShown=EVFIRST;draw()}});
  $("pevmons").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(b){mon=b.dataset.m;evShown=EVFIRST;draw()}});
  $("evmore").addEventListener("click",()=>{const less=$("evmore").textContent==="Show less";evShown=less?EVFIRST:evShown+10;draw();if(less)$("pev").scrollIntoView()});
  /* Upcoming event box: hides itself once UPEND passes */
  const UPSTART=Date.parse(UPCOMING.start),UPEND=Date.parse(UPCOMING.end);
  function upTick(){
    const n=Date.now(),over=n>=UPEND,run=n>=UPSTART&&!over;
    $("upev").hidden=over;$("upnone").hidden=!over;
    if(over){clearInterval(upTimer);return}
    $("upst").textContent=run?"Now running":"Upcoming";$("upst").classList.toggle("run",run);
    $("upcl").textContent=run?"Ends in":"Starts in";
    const t=Math.ceil(((run?UPEND:UPSTART)-n)/1000);
    $("upd").textContent=Math.floor(t/86400);$("uph").textContent=Math.floor(t/3600)%24;$("upm").textContent=Math.floor(t/60)%60;$("ups").textContent=t%60;
  }
  const upTimer=setInterval(upTick,1000);upTick();
  $("upimg").addEventListener("click",()=>{$("pevlbimg").src="images/events/upcoming.jpg";$("pevlb").hidden=false});
  draw();
})();
route();
