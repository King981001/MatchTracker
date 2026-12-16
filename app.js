(() => {
const KEY="matchtracker.v1", $=(s,r=document)=>r.querySelector(s);let matches=read();
function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[]}catch{return[]}}
function settled(m){return Number.isInteger(m.homeScore)&&Number.isInteger(m.awayScore)}
function actual(m){return m.homeScore===m.awayScore?"D":m.homeScore>m.awayScore?"H":"A"}
function save(){localStorage.setItem(KEY,JSON.stringify(matches));render()}
function dateText(v){if(!v)return"未设置时间";const d=new Date(v);return isNaN(d)?v:d.toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})}
function stats(){const done=matches.filter(settled),r=done.filter(m=>m.outcome),g=done.filter(m=>m.goals),rh=r.filter(m=>actual(m)===m.outcome).length,gh=g.filter(m=>((m.homeScore+m.awayScore>2.5)?"over":"under")===m.goals).length;
$("#totalStat").textContent=matches.length;$("#settledStat").textContent=done.length;
$("#resultRate").textContent=r.length?Math.round(rh/r.length*100)+"%":"—";$("#resultDetail").textContent=r.length?rh+" / "+r.length+" 次命中":"暂无已结算预测";
$("#goalsRate").textContent=g.length?Math.round(gh/g.length*100)+"%":"—";$("#goalsDetail").textContent=g.length?gh+" / "+g.length+" 次命中":"暂无已结算预测"}
function render(){stats();const list=$("#matchList");list.replaceChildren();const f=$("#filterSelect").value,visible=matches.filter(m=>f==="all"||(f==="settled"?settled(m):!settled(m)));$("#emptyState").classList.toggle("hidden",visible.length>0);
visible.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).forEach(m=>{const n=$("#matchTemplate").content.firstElementChild.cloneNode(true);$(".competition",n).textContent=m.competition||"未分类";$(".date",n).textContent=dateText(m.date);$(".home",n).textContent=m.home;$(".away",n).textContent=m.away;$(".score",n).textContent=settled(m)?m.homeScore+" : "+m.awayScore:"VS";$(".status",n).textContent=settled(m)?"已完赛 · 赛果已记录":"等待录入赛果";$(".notes",n).textContent=m.notes||"";
const tags=[];if(m.outcome){const hit=settled(m)?actual(m)===m.outcome:null;tags.push(["胜平负："+({H:"主胜",D:"平局",A:"客胜"})[m.outcome],hit])}if(m.goals){const hit=settled(m)?((m.homeScore+m.awayScore>2.5?"over":"under")===m.goals):null;tags.push(["大小球："+(m.goals==="over"?"大 2.5":"小 2.5"),hit])}
if(!tags.length)tags.push(["未设置预测",null]);tags.forEach(([t,h])=>{const s=document.createElement("span");s.className="tag"+(h===true?" hit":h===false?" miss":"");s.textContent=t+(h===true?" ✓":h===false?" ✕":"");$(".tags",n).append(s)});
const form=$(".scoreform",n),hi=$(".hs",n),ai=$(".as",n);if(settled(m)){hi.value=m.homeScore;ai.value=m.awayScore}$(".edit",n).textContent=settled(m)?"修改比分":"录入比分";$(".edit",n).onclick=()=>form.classList.toggle("hidden");$(".cancel",n).onclick=()=>form.classList.add("hidden");
form.onsubmit=e=>{e.preventDefault();m.homeScore=Number(hi.value);m.awayScore=Number(ai.value);save()};$(".delete",n).onclick=()=>{if(confirm("确定删除这场比赛记录吗？")){matches=matches.filter(x=>x.id!==m.id);save()}};list.append(n)})}
$("#matchForm").onsubmit=e=>{e.preventDefault();const d=new FormData(e.currentTarget),home=String(d.get("home")||"").trim(),away=String(d.get("away")||"").trim();if(!home||!away)return;matches.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),competition:String(d.get("competition")||"").trim(),home,away,date:String(d.get("date")||""),outcome:String(d.get("outcome")||""),goals:String(d.get("goals")||""),notes:String(d.get("notes")||"").trim(),createdAt:Date.now()});e.currentTarget.reset();save()};
$("#filterSelect").onchange=render;
$("#exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(matches,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="matchtracker-backup.json";a.click();URL.revokeObjectURL(url)};
$("#importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data)||!data.every(m=>m&&typeof m.home==="string"&&typeof m.away==="string"))throw Error("文件格式不正确");if(confirm("导入会替换当前浏览器中的全部记录，继续吗？")){matches=data;save()}}catch(err){alert("导入失败："+err.message)}finally{e.target.value=""}};
render();
})();