(() => {
const root = document.createElement("section");
root.className = "panel live-panel";
root.innerHTML = `
  <div class="heading"><div><p class="eyebrow">LIVE DATA · TOP FIVE LEAGUES</p><h2>五大联赛赛程</h2><p class="muted" id="dataUpdated">正在读取自动更新的数据…</p></div><button id="refreshData" class="quiet">刷新数据</button></div>
  <div class="data-toolbar"><select id="leagueFilter"><option value="all">全部联赛</option><option>英超</option><option>西甲</option><option>德甲</option><option>意甲</option><option>法甲</option></select><select id="matchFilter"><option value="upcoming">未来比赛</option><option value="finished">已结束</option><option value="all">全部</option></select></div>
  <div id="apiNotice" class="api-notice">赛程数据由自动任务更新。若暂无数据，请先配置数据接口密钥。</div>
  <div id="fixtureList" class="fixture-list"></div>
  <div id="fixtureEmpty" class="empty hidden">当前筛选条件下没有比赛。</div>`;
const hero = document.querySelector(".hero");
hero.insertAdjacentElement("afterend", root);
const $ = s => root.querySelector(s);
let dataset = null;
const finished = m => m.status === "FINISHED" && Number.isInteger(m.homeScore) && Number.isInteger(m.awayScore);
const dateLabel = s => { const d = new Date(s); return isNaN(d) ? "时间待定" : d.toLocaleString("zh-CN",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}); };
function poisson(k,lambda){let p=Math.exp(-lambda);for(let i=1;i<=k;i++)p*=lambda/i;return p}
function analyse(match){
 const history=(dataset?.matches||[]).filter(f=>finished(f)&&f.id!==match.id);
 const teamStats=name=>{const games=history.filter(f=>f.home===name||f.away===name).sort((a,b)=>new Date(b.utcDate)-new Date(a.utcDate)).slice(0,5);if(!games.length)return null;let gf=0,ga=0;games.forEach(g=>{const home=g.home===name;gf+=home?g.homeScore:g.awayScore;ga+=home?g.awayScore:g.homeScore});return{gf:gf/games.length,ga:ga/games.length,n:games.length}};
 const h=teamStats(match.home),a=teamStats(match.away);
 const leagueAvg=1.35;
 const lh=Math.max(.25,Math.min(3.5,(((h?.gf??leagueAvg)+(a?.ga??leagueAvg))/2)*1.07));
 const la=Math.max(.2,Math.min(3.2,(((a?.gf??leagueAvg)+(h?.ga??leagueAvg))/2)*.94));
 let best={p:-1,h:0,a:0};
 for(let x=0;x<=6;x++)for(let y=0;y<=6;y++){const p=poisson(x,lh)*poisson(y,la);if(p>best.p)best={p,h:x,a:y}}
 return {score:best.h+":"+best.a,result:best.h>best.a?"主胜":best.h<best.a?"客胜":"平局",total:best.h+best.a,confidence:Math.round(best.p*100),sample:Math.min(h?.n??0,a?.n??0)};
}
function render(){
 const league=$("#leagueFilter").value,filter=$("#matchFilter").value;
 const rows=(dataset?.matches||[]).filter(m=>(league==="all"||m.league===league)&&(filter==="all"||(filter==="finished"?finished(m):!finished(m)&&m.status!=="CANCELLED"&&m.status!=="POSTPONED"))).sort((a,b)=>new Date(a.utcDate)-new Date(b.utcDate));
 const list=$("#fixtureList");list.replaceChildren();$("#fixtureEmpty").classList.toggle("hidden",rows.length>0);
 rows.forEach(m=>{
  const card=document.createElement("article");card.className="fixture-card";
  const top=document.createElement("div");top.className="fixture-top";top.textContent=m.league+" · "+dateLabel(m.utcDate);
  const teams=document.createElement("div");teams.className="fixture-teams";
  const home=document.createElement("b");home.textContent=m.home;const vs=document.createElement("span");vs.textContent=finished(m)?m.homeScore+" : "+m.awayScore:"VS";const away=document.createElement("b");away.textContent=m.away;teams.append(home,vs,away);
  const actions=document.createElement("div");actions.className="fixture-actions";
  if(finished(m)){const done=document.createElement("span");done.className="muted";done.textContent="完场";actions.append(done)}
  else {const btn=document.createElement("button");btn.className="primary analyze-btn";btn.textContent="自动分析";btn.onclick=()=>{const r=analyse(m);const result=document.createElement("div");result.className="analysis-result";result.innerHTML='<span>预测比分</span><b></b><span>胜负</span><b></b><span>总进球</span><b></b>';const vals=result.querySelectorAll("b");vals[0].textContent=r.score;vals[1].textContent=r.result;vals[2].textContent=r.total+" 球";const old=card.querySelector(".analysis-result");if(old)old.remove();card.append(result);};actions.append(btn)}
  card.append(top,teams,actions);list.append(card);
 });
}
async function load(){
 $("#dataUpdated").textContent="正在加载…";
 try{const response=await fetch("data/fixtures.json?ts="+Date.now(),{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);dataset=await response.json();$("#dataUpdated").textContent=dataset.updatedAt?"数据更新时间："+new Date(dataset.updatedAt).toLocaleString("zh-CN"):"等待首次同步";$("#apiNotice").textContent="数据来源："+dataset.source+"。每周更新一次：展示未来7天赛程，并用双方最近5场完赛记录估算；不含实时球员伤停或个人表现数据。样本不足时会使用联赛平均值。";render()}
 catch(e){$("#dataUpdated").textContent="暂时无法读取赛程数据";$("#apiNotice").textContent="数据文件尚未生成或网站尚未更新。请检查 GitHub Actions 是否成功运行。";$("#fixtureEmpty").classList.remove("hidden")}
}
$("#refreshData").onclick=load;$("#leagueFilter").onchange=render;$("#matchFilter").onchange=render;load();
})();