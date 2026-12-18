// alalash beauty 前台預約頁
{
const ICONS = {
  face:'<path d="M12 3c-4 0-7 3.4-7 8s3 10 7 10 7-5.4 7-10-3-8-7-8z"/><path d="M9 11h.01M15 11h.01M9.5 15.5c1.4 1 3.6 1 5 0"/>',
  lash:'<path d="M3 13c3-4 15-4 18 0"/><path d="M6 11.5 5 9M9 10.6 8.5 8M12 10.3V7.6M15 10.6l.5-2.6M18 11.5l1-2.5"/><path d="M5 14c2 3 12 3 14 0"/>',
  lift:'<path d="M3 15c3-3 15-3 18 0"/><path d="M6 13.5c-.5-2 0-4 1-5M10 12.6c0-2 .3-4 1.2-5M14 12.6c.2-2 .8-3.8 2-5M18 13.5c.3-1.5 1-3 2-4"/>',
  ear:'<path d="M8 9a5 5 0 1 1 9 3c-1.2 1.6-2.5 2.2-2.5 4a3.5 3.5 0 0 1-6.5 1.8"/><circle cx="13" cy="9.5" r="1" fill="currentColor"/><circle cx="11.5" cy="13" r=".8" fill="currentColor"/>',
  eye:'<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/><path d="M5 4.5c.5.8.5 1.7 0 2.5M8 3.5c.5.8.5 1.7 0 2.5"/>',
  candle:'<path d="M10 10h4v11h-4z"/><path d="M12 3c1.5 1.8 2 3 1.2 4.3-.6 1-2 1-2.5 0C10 6 10.8 4.5 12 3z"/><path d="M12 7.5V10"/>',
  leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
  flower:'<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 5 14 5 12 9.5M14.5 12c4.5-2 4.5 2 0 0M12 14.5c2 4.5-2 4.5 0 0M9.5 12C5 14 5 10 9.5 12"/>',
  hand:'<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v6M13 10.5V6.5a1.5 1.5 0 0 1 3 0V13M16 11a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.4-1.4L7 14"/>'
};

const DEFAULT = {
  t:{},
  config:{closedWeekdays:[1], monthsAhead:1, lineId:"", igId:""},
  slots:["10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"],
  services:[
    {name:"臉部療癒", en:"Facial Care", desc:"溫和清潔、保濕導入與舒緩按摩，讓肌膚重新呼吸。", dur:"約 60 分鐘", icon:"face"},
    {name:"睫毛管理", en:"Eyelash Extension", desc:"依眼型設計自然或濃密款式，打造柔和有神的雙眼。", dur:"約 90 分鐘", icon:"lash"},
    {name:"蘊睫管理", en:"Lash Lift", desc:"使用自身睫毛捲翹定型，素顏也有好氣色。", dur:"約 60 分鐘", icon:"lift"},
    {name:"日式耳貼", en:"Ear Seeds", desc:"依耳穴位置貼上王不留行籽，日常調理的小習慣。", dur:"約 30 分鐘", icon:"ear"},
    {name:"3D 熨眼", en:"3D Eye Ironing", desc:"溫熱熨貼眼周，舒緩疲勞與緊繃，找回明亮雙眸。", dur:"約 45 分鐘", icon:"eye"},
    {name:"耳燭紓壓", en:"Ear Candling", desc:"溫暖的燭火與香氣，帶走一身壓力，深層放鬆。", dur:"約 45 分鐘", icon:"candle"}
  ],
  pay:{},
  notices:[
    "送出預約後，請於 24 小時內匯款訂金並填寫帳號後五碼，店家確認後即完成預約。",
    "如需更改或取消，請於預約時間 24 小時前告知，訂金可保留一次改期。",
    "遲到超過 15 分鐘，將視當日狀況調整服務內容或改期。",
    "睫毛相關服務請當天勿化眼妝，並避免配戴隱形眼鏡。"
  ],
  closedDates:[],
  booked:{}
};

/* ===== 工具 ===== */
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2,"0");
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const WD = ["日","一","二","三","四","五","六"];
const EN_M = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const getP = (o,p) => p.split(".").reduce((a,k)=>a==null?a:a[k], o);
const setP = (o,p,v) => { const ks=p.split("."); const last=ks.pop(); ks.reduce((a,k)=>a[k]??=({}),o)[last]=v; };
const merge = (d,s) => { for(const k in s){ if(s[k] && typeof s[k]==="object" && !Array.isArray(s[k]) && d[k] && typeof d[k]==="object" && !Array.isArray(d[k])) merge(d[k],s[k]); else d[k]=s[k]; } return d; };
const sortTimes = a => [...new Set(a)].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));
const isPhone = () => matchMedia("(max-width:760px)").matches;
const smooth = () => matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("show"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("show"),2800); }

let C = structuredClone(DEFAULT), taken = [];
const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
let view = new Date(today.getFullYear(), today.getMonth(), 1);
const state = {services:new Set(), date:null, time:null};
let admin = false, dirty = false;

/* HTML 裡寫的文字就是預設值 */
const staticEls = [...document.querySelectorAll("[data-k]")];
const seedStatic = () => staticEls.forEach(el => { if(getP(C, el.dataset.k) === undefined) setP(C, el.dataset.k, el.dataset.num ? +el.textContent : el.textContent.trim()); });
const fillStatic = () => staticEls.forEach(el => { const v=getP(C, el.dataset.k); if(v!==undefined) el.textContent = v; });
seedStatic();

/* ===== 服務項目 ===== */
function renderServices(){
  $("#services").innerHTML = C.services.map((s,i) => `
    <div class="svc${state.services.has(i)?' on':''}" role="button" tabindex="0" aria-pressed="${state.services.has(i)}" data-i="${i}">
      ${admin?`<button class="x" data-del="${i}" aria-label="刪除">✕</button>`:""}
      <span class="ic-btn" data-icon="${i}"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.icon]||ICONS.leaf}</svg></span>
      <h3 data-k="services.${i}.name">${esc(s.name)}</h3><div class="en" data-k="services.${i}.en">${esc(s.en)}</div>
      <p class="pl" data-k="services.${i}.desc">${esc(s.desc)}</p><div class="dur" data-k="services.${i}.dur">${esc(s.dur)}</div>
    </div>`).join("") + (admin?`<button class="add" id="addSvc">＋ 新增服務項目</button>`:"");
  edit();
}
$("#services").addEventListener("click", e => {
  if(e.target.closest("#addSvc")){ C.services.push({name:"新項目",en:"New Service",desc:"項目說明",dur:"約 60 分鐘",icon:"leaf"}); markDirty(); renderServices(); return; }
  const del = e.target.closest("[data-del]");
  if(del){ C.services.splice(+del.dataset.del,1); state.services.clear(); markDirty(); renderServices(); renderSummary(); toast("已刪除（還沒儲存前，重新整理頁面就能復原）"); return; }
  if(admin){
    const ic = e.target.closest("[data-icon]");
    if(ic){ const s=C.services[+ic.dataset.icon], keys=Object.keys(ICONS); s.icon = keys[(keys.indexOf(s.icon)+1)%keys.length]; markDirty(); renderServices(); }
    return;
  }
  const b = e.target.closest(".svc"); if(!b) return;
  const i = +b.dataset.i; state.services.has(i) ? state.services.delete(i) : state.services.add(i);
  renderServices(); renderSummary(); clearMiss("services");
  $(`.svc[data-i="${i}"]`)?.focus({preventScroll:true});
});
$("#services").addEventListener("keydown", e => { if(!admin && (e.key==="Enter"||e.key===" ") && e.target.classList.contains("svc")){ e.preventDefault(); e.target.click(); } });

/* ===== 行事曆 ===== */
const dayClosed = dt => C.config.closedWeekdays.includes(dt.getDay()) || C.closedDates.includes(fmt(dt));
const isTaken = (d,t) => taken.some(x => x.date===d && x.time===t);
const isBlocked = (d,t) => (C.booked[d]||[]).includes(t);
const slotPast = t => { const [h,m]=t.split(":").map(Number); return h*60+m <= now.getHours()*60+now.getMinutes(); };
const dayFull = dt => { const k=fmt(dt); return C.slots.every(t => isTaken(k,t) || isBlocked(k,t) || (+dt===+today && slotPast(t))); };
function renderCal(){
  const y = view.getFullYear(), m = view.getMonth();
  $("#monthLabel").innerHTML = `${y} 年 ${m+1} 月<small>${EN_M[m]}</small>`;
  const first = new Date(y,m,1).getDay(), days = new Date(y,m+1,0).getDate();
  let h = WD.map((w,i)=>`<div class="w${i===0?' sun':''}">${w}</div>`).join("");
  for(let i=0;i<first;i++) h += `<div></div>`;
  for(let d=1; d<=days; d++){
    const dt = new Date(y,m,d), key = fmt(dt);
    const closed = dayClosed(dt) || (!admin && dayFull(dt));
    const clickable = dt >= today && (admin || !closed);
    const cls = ["day", closed||dt<today?"off":"ok", +dt===+today?"today":"", state.date===key?"on":""].join(" ");
    h += clickable ? `<button type="button" class="${cls}" data-d="${key}" aria-label="${m+1}月${d}日">${d}</button>` : `<div class="${cls}">${d}</div>`;
  }
  $("#calendar").innerHTML = h;
  const minV = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxV = new Date(today.getFullYear(), today.getMonth()+(+C.config.monthsAhead||0), 1);
  $("#prev").disabled = view <= minV; $("#next").disabled = view >= maxV;
}
$("#prev").onclick = () => { view.setMonth(view.getMonth()-1); renderCal(); };
$("#next").onclick = () => { view.setMonth(view.getMonth()+1); renderCal(); };
$("#calendar").addEventListener("click", e => {
  const b = e.target.closest("[data-d]"); if(!b) return;
  state.date = b.dataset.d; state.time = null; renderCal(); renderSlots(); renderSummary(); clearMiss("date");
  if(isPhone()) F("time").scrollIntoView({behavior:smooth(), block:"start"});
});

/* ===== 時段 ===== */
function renderSlots(){
  if(!state.date){
    $("#slots").innerHTML=""; $("#slotDate").textContent="請先選擇日期";
    $("#slotHint").textContent = C.slots.length ? `可預約時段 ${C.slots[0]} – ${C.slots.at(-1)}` : "";
    $("#dayToggle").hidden = true; return;
  }
  const [y,m,d] = state.date.split("-").map(Number); const dt = new Date(y,m-1,d);
  $("#slotDate").textContent = `${m} 月 ${d} 日（${WD[dt.getDay()]}）`;
  $("#dayToggle").hidden = false;
  $("#dayToggle").textContent = C.closedDates.includes(state.date) ? "取消這天的公休" : "把這天設為公休";
  $("#dayToggle").disabled = C.config.closedWeekdays.includes(dt.getDay());
  if(admin && dayClosed(dt)){ $("#slotHint").textContent = "這天是公休日，客人無法預約"; $("#slots").innerHTML=""; return; }
  $("#slotHint").textContent = admin ? "點時段可切換「已約滿」。有客人預約的時段會自動鎖住" : "請選擇開始時間";
  const groups = {"上午 Morning":[], "下午 Afternoon":[], "傍晚 Evening":[]};
  for(const t of C.slots){
    const h = +t.split(":")[0];
    const past = +dt===+today && slotPast(t), tk = isTaken(state.date,t), bl = isBlocked(state.date,t);
    const g = h<12 ? "上午 Morning" : h<17 ? "下午 Afternoon" : "傍晚 Evening";
    const dis = past || tk || (bl && !admin);
    groups[g].push(`<button type="button" class="slot${state.time===t?' on':''}${tk||bl?' bk':''}" data-t="${t}" ${dis?"disabled":""}>${t}</button>`);
  }
  const html = Object.entries(groups).filter(([,v])=>v.length).map(([k,v])=>`<div class="period">${k}</div><div class="slots">${v.join("")}</div>`).join("");
  $("#slots").innerHTML = html || `<div class="hint">目前沒有可預約的時段</div>`;
}
$("#slots").addEventListener("click", e => {
  const b = e.target.closest("[data-t]"); if(!b||b.disabled) return;
  const t = b.dataset.t;
  if(admin){
    const list = C.booked[state.date] ||= [];
    const i = list.indexOf(t); i<0 ? list.push(t) : list.splice(i,1);
    if(!list.length) delete C.booked[state.date];
    markDirty(); renderSlots(); return;
  }
  state.time = t; renderSlots(); renderSummary(); clearMiss("time");
});
$("#dayToggle").onclick = () => {
  const i = C.closedDates.indexOf(state.date);
  i<0 ? C.closedDates.push(state.date) : C.closedDates.splice(i,1);
  markDirty(); renderCal(); renderSlots();
};

/* ===== 須知 ===== */
function renderNotices(){
  $("#notices").innerHTML = C.notices.map((n,i)=>`<li><span class="pl" data-k="notices.${i}">${esc(n)}</span>${admin?`<button class="x" data-ndel="${i}" aria-label="刪除">✕</button>`:""}</li>`).join("");
  edit();
}
$("#notices").addEventListener("click", e => { const b=e.target.closest("[data-ndel]"); if(b){ C.notices.splice(+b.dataset.ndel,1); markDirty(); renderNotices(); } });
$("#addNotice").onclick = () => { C.notices.push("新的須知內容"); markDirty(); renderNotices(); };

/* ===== 摘要 ===== */
const svcNames = () => [...state.services].sort((a,b)=>a-b).map(i=>C.services[i]?.name).filter(Boolean).join("、");
function dateText(k=state.date){ if(!k) return ""; const [y,m,d]=k.split("-").map(Number); return `${y}/${m}/${d}（${WD[new Date(y,m-1,d).getDay()]}）`; }
function renderSummary(){
  const e='<span class="empty">尚未選擇</span>';
  $("#summary").innerHTML = [["服務項目",svcNames()],["預約日期",dateText()],["預約時段",state.time],["付款方式",C.pay.name],["訂金",`NT$ ${C.pay.deposit}`]]
    .map(([k,v])=>`<div><b>${k}</b>${v?esc(v):e}</div>`).join("");
  const n = state.services.size;
  const when = state.date ? `${dateText().replace(/^\d+\//,"")} ${state.time||"未選時段"}` : "未選日期";
  $("#mbarText").innerHTML = n ? `<b>${esc(svcNames())}</b>${esc(when)}` : `<b>尚未選擇服務項目</b>選好後按右邊送出`;
}

/* ===== 必填檢查：沒填的會提醒並自動跳到那一格 ===== */
const F = s => document.querySelector(`[data-f="${s}"]`);
const clearMiss = f => F(f)?.classList.remove("miss");
["name","phone","note","last5"].forEach(id => $("#"+id).addEventListener("input", () => clearMiss(id)));
$("#agree").addEventListener("change", () => clearMiss("agree"));
$("#last5").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g,"").slice(0,5); });
const LABEL = {services:"服務項目",date:"日期",time:"時段",name:"姓名",phone:"電話",note:"備註",last5:"匯款後五碼",agree:"同意預約須知"};
function validate(){
  const v = id => $("#"+id).value.trim();
  const phoneDigits = v("phone").replace(/[\s\-()]/g,"");
  $("#phoneNeed").textContent = v("phone") ? "電話格式不正確，例如 0912-345-678" : "請填寫聯絡電話";
  $("#last5Need").textContent = v("last5") ? "請填寫 5 位數字" : "請填寫匯款帳號後五碼";
  const checks = {
    services: state.services.size>0, date: !!state.date, time: !!state.time, name: !!v("name"),
    phone: /^0\d{8,9}$/.test(phoneDigits), note: !!v("note"), last5: /^\d{5}$/.test(v("last5")),
    agree: $("#agree").checked
  };
  const miss = [];
  for(const f in checks){ F(f).classList.toggle("miss", !checks[f]); if(!checks[f]) miss.push(f); }
  return miss;
}

$("#submit").onclick = async () => {
  if(admin){ toast("編輯模式下無法預約"); return; }
  const miss = validate();
  if(miss.length){
    $("#err").textContent = "還沒填寫完整：" + miss.map(m=>LABEL[m]).join("、");
    const el = F(miss[0]);
    el.scrollIntoView({behavior:smooth(), block:"center"});
    el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
    const inp = el.querySelector("input,textarea"); if(inp && inp.type!=="checkbox") setTimeout(()=>inp.focus({preventScroll:true}), 400);
    return;
  }
  $("#err").textContent = "";
  const data = {
    date: state.date, time: state.time, services: svcNames(),
    name: $("#name").value.trim(), phone: $("#phone").value.trim(), note: $("#note").value.trim(),
    payment: C.pay.name, deposit: String(C.pay.deposit), last5: $("#last5").value.trim(),
    agreed: true
  };
  const btn = $("#submit"); btn.disabled = true; btn.textContent = "送出中…";
  try{
    const r = await Store.book(data);
    const lines = [`預約編號：${r.id}`,`姓名：${data.name}`,`電話：${data.phone}`,`項目：${data.services}`,`日期：${dateText(data.date)}`,`時段：${data.time}`,`付款：${data.payment}（訂金 NT$${data.deposit}，後五碼 ${data.last5}）`,`備註：${data.note}`,`已同意預約須知`];
    const box=$("#doneDetail"); box.textContent="";
    lines.forEach(l=>{ const d=document.createElement("div"); d.textContent=l; box.appendChild(d); });
    const msg = `【${C.t.brand} 預約】\n` + lines.join("\n");
    const id=(C.config.lineId||"").trim();
    $("#lineBtn").href = id ? `https://line.me/R/oaMessage/${encodeURIComponent(id)}/?${encodeURIComponent(msg)}` : "https://line.me/R/msg/text/?"+encodeURIComponent(msg);
    $("#doneModal").classList.add("show");
    taken.push({date:data.date, time:data.time});
    state.services.clear(); state.date=null; state.time=null;
    ["name","phone","note","last5"].forEach(i=>$("#"+i).value="");
    $("#agree").checked = false;
    renderAll();
  }catch(err){
    $("#err").textContent = err.message || "預約失敗，請稍後再試";
    if(/時段/.test(err.message||"")){ await refreshTaken(); state.time=null; renderCal(); renderSlots(); renderSummary(); F("time").scrollIntoView({behavior:smooth(),block:"center"}); }
  }
  btn.disabled = false; btn.textContent = "確認預約";
};
async function refreshTaken(){ try{ taken = (await Store.publicData()).taken; }catch{} }

/* 手機底部預約列：看到「確認預約」區塊時自動收起 */
$("#mbarGo").onclick = () => $("#submit").click();
const mbarIO = new IntersectionObserver(es => es.forEach(en => $("#mbar").classList.toggle("hide", en.isIntersecting)));
mbarIO.observe($("#confirm"));
mbarIO.observe($("footer"));

/* ===== 連結 ===== */
function renderLinks(){
  const id=(C.config.lineId||"").trim(), ig=(C.config.igId||"").trim().replace(/^@/,"");
  $("#lineLink").href = id ? `https://line.me/R/ti/p/${encodeURIComponent(id)}` : "#contact";
  $("#igLink").href = ig ? `https://www.instagram.com/${encodeURIComponent(ig)}/` : "#contact";
}

/* ===== 編輯模式（只有登入的管理員） ===== */
function edit(){
  document.querySelectorAll("[data-k]").forEach(el => { if(admin){ el.contentEditable="true"; el.spellcheck=false; } else el.removeAttribute("contenteditable"); });
}
document.addEventListener("input", e => {
  const el = e.target.closest?.("[data-k]"); if(!admin || !el) return;
  let v = el.innerText.replace(/\n$/,"");
  if(el.dataset.num) v = parseInt(v.replace(/\D/g,""),10) || 0;
  setP(C, el.dataset.k, v); markDirty();
  if(el.dataset.num || el.dataset.k==="pay.name") renderSummary();
});
document.addEventListener("keydown", e => {
  const el = e.target.closest?.("[data-k]"); if(!admin || !el) return;
  if(e.key==="Enter" && !el.classList.contains("pl")){ e.preventDefault(); el.blur(); }
  if(el.dataset.num && e.key.length===1 && !/\d/.test(e.key)) e.preventDefault();
});
document.addEventListener("paste", e => {
  const el = e.target.closest?.("[data-k]"); if(!admin || !el) return;
  e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});
document.addEventListener("click", e => { if(admin && e.target.closest("[data-k]") && e.target.closest("a")) e.preventDefault(); }, true);

function markDirty(){ dirty = true; $("#saveBtn").classList.add("dirty"); }
function renderAll(){ Theme.apply(C); fillStatic(); renderServices(); renderCal(); renderSlots(); renderNotices(); renderSummary(); renderLinks(); edit(); }

$("#saveBtn").onclick = async () => {
  const btn=$("#saveBtn"); btn.disabled=true; btn.textContent="儲存中…";
  try{
    await Store.saveContent(C); dirty=false; btn.classList.remove("dirty");
    const miss = missingGlyphs();
    toast(miss ? `已儲存。有 ${miss.n} 個新字不在「${miss.name}」字型裡（例如：${miss.sample}），會用預設字型顯示，重新上傳字型即可` : (Store.demo?"已儲存（預覽模式，只存在這台電腦）":"已儲存！客人重新整理就會看到新內容"));
  }
  catch(err){ toast(err.message); }
  btn.disabled=false; btn.textContent="儲存並發佈";
};
let leaveArmed = false;
$("#backBtn").onclick = () => {
  if(dirty && !leaveArmed){ leaveArmed = true; setTimeout(()=>leaveArmed=false, 4000); toast("還有未儲存的修改，再按一次會放棄修改"); return; }
  dirty = false; location.href = "admin.html";
};

/* ===== 配色與字型 ===== */
let themeDraft = null, themeBackup = null;
const themeOf = () => Theme.get(C);
function renderThemeEditor(){
  const t = themeDraft;
  $("#presets").innerHTML = Object.entries(Theme.PRESETS).map(([n,p]) => `<button type="button" class="preset" data-preset="${esc(n)}"><i>${["paper","accent","btn","wood"].map(k=>`<b style="background:${p[k]}"></b>`).join("")}</i>${esc(n)}</button>`).join("");
  $("#colors").innerHTML = Theme.COLORS.map(([k,l]) => `<label class="crow"><input type="color" data-c="${k}" value="${esc(t.colors[k])}">${esc(l)}</label>`).join("");
  const opts = sel => Theme.FONTS.map(f=>`<option value="${f.id}"${f.id===sel?" selected":""}>${esc(f.label)}</option>`).join("")
    + (C.fonts||[]).map(f=>`<option value="${esc(f.id)}"${f.id===sel?" selected":""}>★ ${esc(f.name)}（自己上傳）</option>`).join("");
  $("#fontRoles").innerHTML = Theme.ROLES.map(([r,l]) => `<div class="frow"><span>${l}</span><select data-f-role="${r}">${opts(t.fonts[r])}</select></div>`).join("");
  $("#ups").innerHTML = (C.fonts||[]).map(f => `<div class="r"><span>★ ${esc(f.name)}</span><button class="x" data-fdel="${esc(f.id)}" aria-label="刪除字型">✕</button></div>`).join("");
}
function openTheme(){
  themeBackup = structuredClone(themeOf()); themeDraft = structuredClone(themeBackup);
  $("#fontMsg").textContent = ""; renderThemeEditor(); $("#themeModal").classList.add("show");
}
$("#themeBtn").onclick = openTheme;
$("#presets").addEventListener("click", e => { const b=e.target.closest("[data-preset]"); if(!b) return; themeDraft.preset=b.dataset.preset; themeDraft.colors={...Theme.PRESETS[b.dataset.preset]}; Theme.preview(themeDraft, C.fonts); renderThemeEditor(); });
$("#colors").addEventListener("input", e => { const k=e.target.dataset.c; if(!k) return; themeDraft.colors[k]=e.target.value; Theme.preview(themeDraft, C.fonts); });
$("#fontRoles").addEventListener("change", e => { const r=e.target.dataset.fRole; if(!r) return; themeDraft.fonts[r]=e.target.value; Theme.preview(themeDraft, C.fonts); });
$("#ups").addEventListener("click", e => {
  const b=e.target.closest("[data-fdel]"); if(!b) return;
  C.fonts = (C.fonts||[]).filter(f=>f.id!==b.dataset.fdel);
  for(const [r,,d] of Theme.ROLES) if(themeDraft.fonts[r]===b.dataset.fdel) themeDraft.fonts[r]=d;
  markDirty(); Theme.preview(themeDraft, C.fonts); renderThemeEditor();
});
$("#themeOk").onclick = () => { C.theme = themeDraft; $("#themeModal").classList.remove("show"); markDirty(); Theme.apply(C); toast("已套用，記得按「儲存並發佈」"); };
$("#themeReset").onclick = () => { themeDraft = structuredClone(Theme.DEFAULT_THEME); Theme.preview(themeDraft, C.fonts); renderThemeEditor(); };
$("#themeCancel").onclick = () => { Theme.preview(themeBackup, C.fonts); $("#themeModal").classList.remove("show"); };

/* 上傳字型：只留網站用到的字，手機載入才快 */
async function siteChars(){
  let src = JSON.stringify(C) + document.body.innerText;
  for(const f of ["index.html","booking.js"]) { try{ src += await (await fetch(f)).text(); }catch{} }
  for(let i=32;i<127;i++) src += String.fromCharCode(i);
  src += "０１２３４５６７８９，。、：；！？「」『』（）《》〈〉…—～・★✓✕‹›";
  return [...new Set(src)].filter(c => c.codePointAt(0) >= 32).join("");
}
const toB64 = u8 => { let s=""; for(let i=0;i<u8.length;i+=8192) s+=String.fromCharCode(...u8.subarray(i,i+8192)); return btoa(s); };
function loadScript(src){ return new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>no(new Error("載入失敗")); document.head.appendChild(s); }); }
$("#fontFile").addEventListener("change", async e => {
  const file = e.target.files[0]; e.target.value = ""; if(!file) return;
  const msg = $("#fontMsg"); msg.className = "msg";
  if(/\.(woff2?|eot)$/i.test(file.name)){ msg.textContent = "請上傳 .ttf 或 .otf 字型檔（買字型時通常會附這兩種）"; return; }
  if(!/\.(ttf|otf|ttc)$/i.test(file.name)){ msg.textContent = "這不是字型檔，請選擇 .ttf 或 .otf"; return; }
  if(file.size > 60*1024*1024){ msg.textContent = "檔案太大了（超過 60MB）"; return; }
  msg.textContent = "處理中…正在只保留網站用到的字";
  try{
    if(!window.subsetFont) await loadScript("lib/subset.js");
    const chars = await siteChars();
    const out = await window.subsetFont(await file.arrayBuffer(), chars);
    const id = "u" + Date.now().toString(36), v = Date.now();
    await Store.saveAsset("font_"+id, toB64(out));
    const name = file.name.replace(/\.(ttf|otf|ttc)$/i,"").slice(0,40);
    C.fonts = [...(C.fonts||[]), {id, name, v, chars}];
    markDirty(); renderThemeEditor();
    msg.className = "msg ok"; msg.textContent = `上傳成功！已從 ${(file.size/1048576).toFixed(1)}MB 縮小到 ${Math.ceil(out.length/1024)}KB。請在上方選擇要套用在哪裡`;
  }catch(err){ msg.textContent = "上傳失敗：" + (err.message || "無法讀取這個字型"); }
});
function missingGlyphs(){
  const t = themeOf(), used = new Set(Object.values(t.fonts));
  const text = new Set(JSON.stringify({t:C.t, services:C.services, notices:C.notices, pay:C.pay}));
  for(const f of C.fonts||[]){
    if(!used.has(f.id)) continue;
    const have = new Set(f.chars||"");
    const miss = [...text].filter(c => c.codePointAt(0) > 127 && !have.has(c));
    if(miss.length) return {n:miss.length, name:f.name, sample:miss.slice(0,5).join("")};
  }
  return null;
}

/* ===== Logo：只接受去背圖片 ===== */
function openLogo(){
  const cur = document.querySelector("header .mk").innerHTML;
  $("#logoPrev").innerHTML = cur; $("#logoMsg").textContent = ""; $("#logoMsg").className = "msg";
  $("#logoModal").classList.add("show");
}
$("#logoBtn").onclick = openLogo;
document.addEventListener("click", e => { if(admin && e.target.closest(".mk")){ e.preventDefault(); openLogo(); } }, true);
function checkTransparent(img){
  const max = 480, r = Math.min(1, max / Math.max(img.naturalWidth||300, img.naturalHeight||300));
  const w = Math.max(1, Math.round((img.naturalWidth||300)*r)), h = Math.max(1, Math.round((img.naturalHeight||300)*r));
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let clear = 0; for(let i=3;i<d.length;i+=4) if(d[i] < 20) clear++;
  const a = (x,y) => d[(y*w+x)*4+3] < 20;
  const corners = [a(0,0),a(w-1,0),a(0,h-1),a(w-1,h-1)].filter(Boolean).length;
  return { ok: clear/(w*h) >= 0.03 && corners >= 2, url: cv.toDataURL("image/png") };
}
$("#logoFile").addEventListener("change", async e => {
  const file = e.target.files[0]; e.target.value = ""; if(!file) return;
  const msg = $("#logoMsg"); msg.className = "msg";
  if(/jpe?g$/i.test(file.type) || /\.jpe?g$/i.test(file.name)){ msg.textContent = "JPG 圖片沒辦法有透明背景，請先去背並存成 PNG 再上傳"; return; }
  if(!/^image\/(png|webp|svg\+xml|gif)$/.test(file.type)){ msg.textContent = "請上傳 PNG、WebP 或 SVG 圖片"; return; }
  if(file.size > 10*1024*1024){ msg.textContent = "圖片太大了（超過 10MB）"; return; }
  const url = URL.createObjectURL(file);
  try{
    const img = new Image(); img.src = url; await img.decode();
    const r = checkTransparent(img);
    if(!r.ok){ msg.textContent = "這張圖片沒有去背（背景不是透明的），請先去背再上傳"; return; }
    msg.textContent = "上傳中…";
    const v = Date.now();
    await Store.saveAsset("logo", r.url);
    C.logo = {v}; markDirty(); Theme.showLogo(r.url);
    $("#logoPrev").innerHTML = `<img src="${r.url}" alt="新的 logo">`;
    msg.className = "msg ok"; msg.textContent = "已更換！記得按「儲存並發佈」";
  }catch(err){ msg.textContent = "這張圖片無法讀取，請換一張試試"; }
  finally{ URL.revokeObjectURL(url); }
});
$("#logoDefault").onclick = () => { C.logo = null; markDirty(); Theme.showLogo(null); $("#logoPrev").innerHTML = document.querySelector("header .mk").innerHTML; $("#logoMsg").className="msg ok"; $("#logoMsg").textContent = "已改回預設 Logo"; };

/* 營業設定 + 時段管理 */
let draftSlots = [];
function renderSlotEditor(){
  $("#sSlots").innerHTML = draftSlots.map((t,i)=>`<div class="r"><input type="time" value="${esc(t)}" data-si="${i}" aria-label="時段 ${i+1}"><button class="x" data-sdel="${i}" aria-label="刪除時段">✕</button></div>`).join("") || `<div class="hint">還沒有時段，請新增</div>`;
}
$("#sSlots").addEventListener("change", e => { const i=e.target.dataset.si; if(i!=null && e.target.value) draftSlots[+i]=e.target.value; });
$("#sSlots").addEventListener("click", e => { const b=e.target.closest("[data-sdel]"); if(b){ draftSlots.splice(+b.dataset.sdel,1); renderSlotEditor(); } });
$("#sAddSlot").onclick = () => {
  const last = draftSlots.at(-1) || "09:00"; const [h,m] = last.split(":").map(Number);
  draftSlots.push(`${pad(Math.min(23,h+1))}:${pad(m)}`); renderSlotEditor();
  $("#sSlots").lastElementChild?.querySelector("input")?.focus();
};
function openSettings(){
  const c=C.config; draftSlots=[...C.slots]; renderSlotEditor();
  $("#sAhead").value=c.monthsAhead; $("#sLine").value=c.lineId||""; $("#sIg").value=c.igId||"";
  $("#sWeek").innerHTML = WD.map((w,i)=>`<label><input type="checkbox" value="${i}" ${c.closedWeekdays.includes(i)?"checked":""}>週${w}</label>`).join("");
  $("#setModal").classList.add("show");
}
$("#setBtn").onclick = openSettings;
$("#slotMgr").onclick = openSettings;
$("#setOk").onclick = () => {
  C.slots = sortTimes(draftSlots.filter(t=>/^\d{1,2}:\d{2}$/.test(t)));
  Object.assign(C.config,{monthsAhead:Math.max(0,Math.min(12,+$("#sAhead").value||0)),
    closedWeekdays:[...document.querySelectorAll("#sWeek input:checked")].map(x=>+x.value),
    lineId:$("#sLine").value.trim(), igId:$("#sIg").value.trim()});
  if(state.time && !C.slots.includes(state.time)) state.time = null;
  $("#setModal").classList.remove("show"); markDirty(); renderAll(); toast("已套用，記得按「儲存並發佈」");
};
document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => {
  if(e.target.closest("[data-close]") || (e.target===m && m.id!=="themeModal")) m.classList.remove("show");
}));
document.addEventListener("keydown", e => {
  if(e.key!=="Escape") return;
  if($("#themeModal").classList.contains("show")) $("#themeCancel").click();
  document.querySelectorAll(".modal.show").forEach(m=>m.classList.remove("show"));
});
addEventListener("beforeunload", e => { if(dirty){ e.preventDefault(); e.returnValue=""; } });

/* ===== 啟動 ===== */
$("#yr").textContent = now.getFullYear();
$("#demoBar").hidden = !Store.demo;
(async () => {
  try{
    const d = await Store.publicData();
    taken = d.taken || [];
    if(d.content){ C = merge(structuredClone(DEFAULT), d.content); seedStatic(); }
  }catch{ /* 讀不到就用預設內容 */ }
  renderAll();
  if(/[?&]edit\b/.test(location.search)){
    const pw = Store.password.get();
    if(!pw){ location.href = "admin.html"; return; }
    try{
      await Store.login(pw);
      admin = true; document.body.classList.add("admin"); renderAll();
      if(Store.demo) $("#admNote").textContent = "預覽模式：修改只存在這台電腦";
    }catch{ Store.logout(); location.href = "admin.html"; }
  }
})();
}
