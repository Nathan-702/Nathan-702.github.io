// alalash beauty 管理員預約紀錄頁
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2,"0");
const now = new Date(), TODAY = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`, MONTH = TODAY.slice(0,7);
const WD = ["日","一","二","三","四","五","六"];
const STATUS = ["待確認","已確認","已完成","已取消"];
function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("show"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("show"),2600); }
const dateText = k => { const [y,m,d]=String(k).split("-").map(Number); return y ? `${m}/${d}（${WD[new Date(y,m-1,d).getDay()]}）` : k; };

let all = [], filter = {status:"全部", range:"upcoming", q:""};

$("#demoBar").hidden = $("#demoHint").hidden = !Store.demo;
if(Store.sheetUrl){ $("#sheetBtn").href = Store.sheetUrl; $("#sheetBtn").hidden = false; }

async function login(p){
  $("#loginMsg").textContent = "登入中…";
  try{ await Store.login(p); $("#loginMsg").textContent=""; showDash(); }
  catch(e){ $("#loginMsg").textContent = e.message || "登入失敗"; Store.logout(); }
}
$("#loginBtn").onclick = () => { const p=$("#pw").value; if(!p){ $("#loginMsg").textContent="請輸入密碼"; return; } login(p); };
$("#pw").addEventListener("keydown", e => { if(e.key==="Enter") $("#loginBtn").click(); });
$("#logoutBtn").onclick = () => { Store.logout(); $("#dashView").hidden = true; $("#loginView").hidden = false; $("#pw").value=""; };
$("#refreshBtn").onclick = () => load(true);

async function showDash(){ $("#loginView").hidden = true; $("#dashView").hidden = false; await load(); }
async function load(msg){
  $("#list").innerHTML = `<div class="empty">讀取中…</div>`;
  try{ all = await Store.list(); render(); if(msg) toast("已更新"); }
  catch(e){ $("#list").innerHTML = `<div class="empty">${esc(e.message)}</div>`; if(/密碼/.test(e.message)) $("#logoutBtn").click(); }
}

function inRange(b){
  if(filter.range==="today") return b.date===TODAY;
  if(filter.range==="upcoming") return b.date>=TODAY;
  if(filter.range==="past") return b.date<TODAY;
  return true;
}
function render(){
  const active = all.filter(b=>b.status!=="已取消");
  $("#stats").innerHTML = [
    ["今天的預約", active.filter(b=>b.date===TODAY).length],
    ["待確認", all.filter(b=>b.status==="待確認").length, "hot"],
    ["今天以後", active.filter(b=>b.date>=TODAY).length],
    ["本月預約", active.filter(b=>String(b.date).startsWith(MONTH)).length]
  ].map(([l,n,c])=>`<div class="stat ${c||""}"><div class="n">${n}</div><div class="l">${l}</div></div>`).join("");

  const inR = all.filter(inRange);
  $("#chips").innerHTML = ["全部",...STATUS].map(s=>`<button class="chip${filter.status===s?" on":""}" data-s="${s}">${s}<small>${s==="全部"?inR.length:inR.filter(b=>b.status===s).length}</small></button>`).join("");

  const q = filter.q.toLowerCase();
  const rows = inR
    .filter(b => filter.status==="全部" || b.status===filter.status)
    .filter(b => !q || [b.name,b.phone,b.id,b.last5,b.services,b.note].some(v=>String(v||"").toLowerCase().includes(q)))
    .sort((a,b) => (filter.range==="past"?-1:1) * (`${a.date} ${a.time.padStart(5,"0")}`).localeCompare(`${b.date} ${b.time.padStart(5,"0")}`));

  if(!rows.length){
    $("#list").innerHTML = `<div class="empty">目前沒有符合的預約${Store.demo && !all.length ? `<br><br><button class="btn" id="seed">加入 3 筆範例預約</button><div class="sample">範例資料只用來預覽，可以隨時刪除</div>` : ""}</div>`;
    return;
  }
  $("#list").innerHTML = rows.map(b => `
    <article class="bk" data-s="${esc(b.status)}" data-id="${esc(b.id)}">
      <div class="hd">
        <span class="when">${esc(dateText(b.date))}<b>${esc(b.time)}</b></span>
        <span class="who">${esc(b.name)}</span>
        <span class="sp">
          <select data-act="status" aria-label="狀態">${STATUS.map(s=>`<option${s===b.status?" selected":""}>${s}</option>`).join("")}</select>
          <button class="del" data-act="del">刪除</button>
        </span>
      </div>
      <dl>
        <div><dt>預約編號</dt><dd>${esc(b.id)}</dd></div>
        <div><dt>建立時間</dt><dd>${esc(b.created)}</dd></div>
        <div><dt>電話</dt><dd><a href="tel:${esc(String(b.phone).replace(/[^\d+]/g,""))}">${esc(b.phone)}</a></dd></div>
        <div><dt>服務項目</dt><dd>${esc(b.services)}</dd></div>
        <div><dt>付款方式／訂金</dt><dd>${esc(b.payment)}・NT$${esc(b.deposit)}</dd></div>
        <div><dt>匯款後五碼</dt><dd>${esc(b.last5)}</dd></div>
        <div class="wide"><dt>客人備註</dt><dd>${esc(b.note)}</dd></div>
        <div class="wide"><dt>預約須知</dt><dd>${esc(b.agreed || "（舊資料，沒有紀錄）")}</dd></div>
        <div class="wide"><dt>管理備註（只有管理員看得到）</dt><dd><textarea data-act="note" rows="1" placeholder="例如：已收到訂金、改期到…">${esc(b.adminNote)}</textarea></dd></div>
      </dl>
    </article>`).join("");
}

$("#chips").addEventListener("click", e => { const b=e.target.closest("[data-s]"); if(b){ filter.status=b.dataset.s; render(); } });
$("#range").onchange = e => { filter.range=e.target.value; render(); };
$("#q").addEventListener("input", e => { filter.q=e.target.value.trim(); render(); });

$("#list").addEventListener("change", async e => {
  const card = e.target.closest("[data-id]"); if(!card) return;
  const id = card.dataset.id, b = all.find(x=>x.id===id);
  try{
    if(e.target.dataset.act==="status"){ await Store.update(id,{status:e.target.value}); b.status=e.target.value; render(); toast("狀態已更新"); }
    if(e.target.dataset.act==="note"){ await Store.update(id,{adminNote:e.target.value}); b.adminNote=e.target.value; toast("備註已儲存"); }
  }catch(err){ toast(err.message); }
});
$("#list").addEventListener("click", async e => {
  if(e.target.id==="seed"){ await seed(); return; }
  const btn = e.target.closest('[data-act="del"]'); if(!btn) return;
  if(!btn.classList.contains("armed")){ btn.classList.add("armed"); btn.textContent="再按一次確認刪除"; setTimeout(()=>{ btn.classList.remove("armed"); btn.textContent="刪除"; },4000); return; }
  const id = btn.closest("[data-id]").dataset.id;
  try{ await Store.remove(id); all = all.filter(x=>x.id!==id); render(); toast("已刪除"); }catch(err){ toast(err.message); }
});

async function seed(){
  const d = n => { const x=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n); return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`; };
  const samples = [
    {date:d(1),time:"14:00",services:"睫毛管理、3D 熨眼",name:"林小姐（範例）",phone:"0912-345-678",note:"第一次來店",last5:"12345"},
    {date:d(2),time:"11:00",services:"臉部療癒",name:"陳小姐（範例）",phone:"0922-111-222",note:"無",last5:"67890"},
    {date:d(4),time:"16:00",services:"耳燭紓壓、日式耳貼",name:"張小姐（範例）",phone:"0933-555-666",note:"希望安靜一點",last5:"24680"}
  ];
  for(const s of samples){ try{ await Store.book({...s, payment:"銀行轉帳", deposit:"300", agreed:true}); }catch{} }
  await load();
}

/* 套用網站的配色、字型與 Logo */
Store.publicData().then(d => Theme.apply(d.content)).catch(()=>{});

/* 已登入過（同一個分頁）就直接進入 */
if(Store.password.get()) login(Store.password.get());
}
