// alalash beauty 管理員預約紀錄頁
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2,"0");
const getP = (o,p) => p.split(".").reduce((a,k)=>a==null?a:a[k], o);
const setP = (o,p,v) => { const ks=p.split("."); const last=ks.pop(); ks.reduce((a,k)=>a[k]??=({}),o)[last]=v; };
const now = new Date(), TODAY = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`, MONTH = TODAY.slice(0,7);
const WD = ["日","一","二","三","四","五","六"];
const STATUS = ["待確認","已確認","已完成","已取消"];
function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("show"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("show"),2600); }
const dateText = k => { const [y,m,d]=String(k).split("-").map(Number); return y ? `${m}/${d}（${WD[new Date(y,m-1,d).getDay()]}）` : k; };

/* 這頁所有可修改的文字（預設值）。管理員改過的會存在網站內容的 a 裡 */
const LABELS = {
  st1:"今天的預約", st2:"待確認", st3:"今天以後", st4:"本月預約",
  all:"全部", s0:"待確認", s1:"已確認", s2:"已完成", s3:"已取消",
  r_upcoming:"今天以後", r_today:"只看今天", r_past:"已過的預約", r_all:"全部",
  search:"搜尋姓名、電話、編號",
  f_id:"預約編號", f_created:"建立時間", f_phone:"電話", f_services:"服務項目", f_pay:"付款方式／訂金",
  f_last5:"匯款後五碼", f_note:"客人備註", f_agreed:"預約須知", f_adminNote:"管理備註（只有管理員看得到）",
  notePh:"例如：已收到訂金、改期到…", del:"刪除", delConfirm:"再按一次確認刪除",
  empty:"目前沒有符合的預約", loading:"讀取中…"
};
let C = {}, editing = false, dirty = false;
const L = k => { const v = getP(C, "a.L." + k); return v == null || v === "" ? LABELS[k] : v; };
const E = (k, tag="span", cls="") => `<${tag}${cls?` class="${cls}"`:""} data-k="a.L.${k}">${esc(L(k))}</${tag}>`;
const statusLabel = s => L("s" + STATUS.indexOf(s));
const RANGES = ["upcoming","today","past","all"];

let all = [], filter = {status:"全部", range:"upcoming", q:""};

$("#demoBar").hidden = $("#demoHint").hidden = !Store.demo;
if(Store.sheetUrl){ $("#sheetBtn").href = Store.sheetUrl; $("#sheetBtn").hidden = false; }

/* 靜態文字 */
const staticEls = [...document.querySelectorAll("[data-k]")];
const seedStatic = () => staticEls.forEach(el => { if(getP(C, el.dataset.k) === undefined) setP(C, el.dataset.k, el.textContent.trim()); });
const fillStatic = () => staticEls.forEach(el => { const v=getP(C, el.dataset.k); if(v!==undefined) el.textContent = v; });

async function login(p){
  $("#loginMsg").textContent = "登入中…";
  try{ await Store.login(p); $("#loginMsg").textContent=""; showDash(); }
  catch(e){ $("#loginMsg").textContent = e.message || "登入失敗"; Store.logout(); }
}
$("#loginBtn").onclick = () => { const p=$("#pw").value; if(!p){ $("#loginMsg").textContent="請輸入密碼"; return; } login(p); };
$("#pw").addEventListener("keydown", e => { if(e.key==="Enter") $("#loginBtn").click(); });
$("#logoutBtn").onclick = () => { setEditing(false); Store.logout(); $("#dashView").hidden = true; $("#loginView").hidden = false; $("#pw").value=""; };
$("#refreshBtn").onclick = () => load(true);

async function showDash(){ $("#loginView").hidden = true; $("#dashView").hidden = false; await load(); }
async function load(msg){
  $("#list").innerHTML = `<div class="empty">${esc(L("loading"))}</div>`;
  try{ all = await Store.list(); render(); if(msg) toast("已更新"); }
  catch(e){ $("#list").innerHTML = `<div class="empty">${esc(e.message)}</div>`; if(/密碼/.test(e.message)) $("#logoutBtn").click(); }
}

function inRange(b){
  if(filter.range==="today") return b.date===TODAY;
  if(filter.range==="upcoming") return b.date>=TODAY;
  if(filter.range==="past") return b.date<TODAY;
  return true;
}
function renderControls(){
  $("#range").innerHTML = RANGES.map(r=>`<option value="${r}"${filter.range===r?" selected":""}>${esc(L("r_"+r))}</option>`).join("");
  $("#q").placeholder = L("search");
  $("#optEdit").innerHTML = ["all","s0","s1","s2","s3","r_upcoming","r_today","r_past","r_all","search","notePh"].map(k=>E(k)).join("");
  Editor.applyEditable();
}
function render(){
  renderControls();
  const active = all.filter(b=>b.status!=="已取消");
  $("#stats").innerHTML = [
    ["st1", active.filter(b=>b.date===TODAY).length],
    ["st2", all.filter(b=>b.status==="待確認").length, "hot"],
    ["st3", active.filter(b=>b.date>=TODAY).length],
    ["st4", active.filter(b=>String(b.date).startsWith(MONTH)).length]
  ].map(([k,n,c])=>`<div class="stat ${c||""}"><div class="n">${n}</div>${E(k,"div","l")}</div>`).join("");

  const inR = all.filter(inRange);
  $("#chips").innerHTML = ["全部",...STATUS].map(s=>`<button class="chip${filter.status===s?" on":""}" data-s="${s}">${esc(s==="全部"?L("all"):statusLabel(s))}<small>${s==="全部"?inR.length:inR.filter(b=>b.status===s).length}</small></button>`).join("");

  const q = filter.q.toLowerCase();
  const rows = inR
    .filter(b => filter.status==="全部" || b.status===filter.status)
    .filter(b => !q || [b.name,b.phone,b.id,b.last5,b.services,b.note].some(v=>String(v||"").toLowerCase().includes(q)))
    .sort((a,b) => (filter.range==="past"?-1:1) * (`${a.date} ${String(a.time).padStart(5,"0")}`).localeCompare(`${b.date} ${String(b.time).padStart(5,"0")}`));

  if(!rows.length){
    $("#list").innerHTML = `<div class="empty">${E("empty")}${Store.demo && !all.length ? `<br><br><button class="btn" id="seed">加入 3 筆範例預約</button><div class="sample">範例資料只用來預覽，可以隨時刪除</div>` : ""}</div>`;
    Editor.applyEditable(); return;
  }
  const F = (k, v, wide) => `<div${wide?' class="wide"':""}>${E(k,"dt")}<dd>${v}</dd></div>`;
  $("#list").innerHTML = rows.map(b => `
    <article class="bk" data-s="${esc(b.status)}" data-id="${esc(b.id)}">
      <div class="hd">
        <span class="when">${esc(dateText(b.date))}<b>${esc(b.time)}</b></span>
        <span class="who">${esc(b.name)}</span>
        <span class="sp">
          <select data-act="status" aria-label="狀態">${STATUS.map(s=>`<option value="${s}"${s===b.status?" selected":""}>${esc(statusLabel(s))}</option>`).join("")}</select>
          <button class="del" data-act="del">${E("del")}</button>
        </span>
      </div>
      <dl>
        ${F("f_id", esc(b.id))}
        ${F("f_created", esc(b.created))}
        ${F("f_phone", `<a href="tel:${esc(String(b.phone).replace(/[^\d+]/g,""))}">${esc(b.phone)}</a>`)}
        ${F("f_services", esc(b.services))}
        ${F("f_pay", `${esc(b.payment)}・NT$${esc(b.deposit)}`)}
        ${F("f_last5", esc(b.last5))}
        ${F("f_note", esc(b.note), 1)}
        ${F("f_agreed", esc(b.agreed || "（舊資料，沒有紀錄）"), 1)}
        ${F("f_adminNote", `<textarea data-act="note" rows="1" placeholder="${esc(L("notePh"))}">${esc(b.adminNote)}</textarea>`, 1)}
      </dl>
    </article>`).join("");
  Editor.applyEditable();
}

$("#chips").addEventListener("click", e => { if(editing) return; const b=e.target.closest("[data-s]"); if(b){ filter.status=b.dataset.s; render(); } });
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
  if(editing) return;
  const btn = e.target.closest('[data-act="del"]'); if(!btn) return;
  if(!btn.classList.contains("armed")){ btn.classList.add("armed"); btn.textContent=L("delConfirm"); setTimeout(()=>{ btn.classList.remove("armed"); btn.textContent=L("del"); },4000); return; }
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

/* ===== 編輯這一頁（文字、配色、字型、Logo） ===== */
function markDirty(){ dirty = true; $("#saveBtn").classList.add("dirty"); }
function setEditing(on){
  editing = on; document.body.classList.toggle("admin", on);
  Editor.applyEditable(); if(!$("#dashView").hidden) render();
}
Editor.init({
  scope:"admin", getC:()=>C, isOn:()=>editing, markDirty,
  onText:(el,k)=>{ if(/^a\.L\.(r_|search)/.test(k)){ $("#q").placeholder = L("search"); } }
});
$("#editPageBtn").onclick = () => setEditing(true);
let leaveArmed = false;
$("#doneBtn").onclick = () => {
  if(dirty && !leaveArmed){ leaveArmed = true; setTimeout(()=>leaveArmed=false, 4000); toast("還有未儲存的修改，再按一次會放棄修改"); return; }
  if(dirty){ location.reload(); return; }
  setEditing(false);
};
$("#saveBtn").onclick = async () => {
  const btn=$("#saveBtn"); btn.disabled=true; btn.textContent="儲存中…";
  try{
    // 先拿最新的網站內容，只更新這頁負責的部分，避免蓋掉預約頁的修改
    let latest = {}; try{ latest = (await Store.publicData()).content || {}; }catch{}
    Object.assign(latest, {a:C.a, logo:C.logo, fonts:C.fonts});
    if(C.adminTheme) latest.adminTheme = C.adminTheme; else delete latest.adminTheme;
    await Store.saveContent(latest); C = latest; dirty=false; btn.classList.remove("dirty");
    render();
    const miss = Editor.missingGlyphs();
    toast(miss ? `已儲存。有 ${miss.n} 個字不在「${miss.name}」字型裡，重新上傳字型即可` : "已儲存！");
  }catch(err){ toast(err.message); }
  btn.disabled=false; btn.textContent="儲存並發佈";
};
addEventListener("beforeunload", e => { if(dirty){ e.preventDefault(); e.returnValue=""; } });

/* ===== 啟動：套用網站的文字、配色、字型與 Logo ===== */
(async () => {
  try{ C = (await Store.publicData()).content || {}; }catch{ C = {}; }
  seedStatic(); fillStatic(); Theme.apply(C, "admin"); renderControls();
  if(Store.password.get()) login(Store.password.get());
})();
}
