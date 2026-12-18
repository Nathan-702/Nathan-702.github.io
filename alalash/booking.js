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
  svcV2:1,
  config:{closedWeekdays:[1], monthsAhead:1, lineId:"", igId:""},
  slots:["10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"],
  services:[
    {name:"日式耳貼", en:"Japanese Ear Styling", desc:"結合日系美感與耳部貼飾設計，為耳朵增添精緻細節，讓日常也能擁有獨特的小小儀式感。", dur:"約 30 分鐘", icon:"ear", img:"img/svc-ear.jpg"},
    {name:"睫毛管理", en:"Eyelash Extension", desc:"溫柔細緻地呵護每一根睫毛，打造自然、輕盈又有神的迷人眼眸，展現專屬於您的柔美氣質。", dur:"約 90 分鐘", icon:"lash", img:"img/svc-lash.jpg"},
    {name:"蘊睫管理", en:"Lash Care", desc:"專注於睫毛的細緻養護，透過專屬管理呵護睫毛，讓日常眼部美感多一份精緻與細膩。", dur:"約 60 分鐘", icon:"lift", img:"img/svc-lift.jpg"},
    {name:"臉部療癒 SPA", en:"Facial Spa", desc:"為忙碌的生活留一段寵愛自己的時光，在溫柔舒適的護理過程中，享受放鬆與療癒，找回肌膚的自在感。", dur:"約 60 分鐘", icon:"face", img:"img/svc-face.jpg"},
    {name:"耳燭紓壓 SPA", en:"Ear Candling Spa", desc:"在柔和舒適的氛圍中，享受專屬的耳部放鬆體驗，讓身心慢下腳步，感受片刻寧靜與舒心。", dur:"約 45 分鐘", icon:"candle", img:"img/svc-candle.jpg"},
    {name:"3D 熨眼系統", en:"3D Eye Ironing", desc:"讓雙眼暫時放下忙碌與疲憊，享受溫暖舒適的眼部放鬆時光，為自己留一段靜謐的療癒片刻。", dur:"約 45 分鐘", icon:"eye", img:"img/svc-eye.jpg"}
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
      ${s.img ? `<span class="ph" data-photo="${i}"><img alt="${esc(s.name)}" loading="lazy" ${s.img.startsWith("asset:")?`data-asset="${esc(s.img.slice(6))}"`:`src="${esc(s.img)}"`}>${admin?'<i>更換照片</i>':''}</span>`
        : `<span class="ph ic-btn" data-photo="${i}"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.icon]||ICONS.leaf}</svg>${admin?'<i>上傳照片</i>':''}</span>`}
      <h3 data-k="services.${i}.name">${esc(s.name)}</h3><div class="en" data-k="services.${i}.en">${esc(s.en)}</div>
      <p class="pl" data-k="services.${i}.desc">${esc(s.desc)}</p><div class="dur" data-k="services.${i}.dur">${esc(s.dur)}</div>
    </div>`).join("") + (admin?`<button class="add" id="addSvc">＋ 新增服務項目</button>`:"");
  document.querySelectorAll("#services img[data-asset]").forEach(async im => {
    const n = im.dataset.asset;
    if(!photoCache.has(n)) photoCache.set(n, Store.getAsset(n).catch(()=>""));
    im.src = await photoCache.get(n) || "";
  });
  edit();
}
const photoCache = new Map();
/* 管理員更換服務照片：裁成正方形、縮到 480px，存成檔案 */
function pickPhoto(i){
  const f = document.createElement("input"); f.type="file"; f.accept="image/*";
  f.onchange = async () => {
    const file = f.files[0]; if(!file) return;
    if(file.size > 15e6){ toast("照片太大了（超過 15MB）"); return; }
    try{
      toast("照片處理中…");
      const url = URL.createObjectURL(file), im = new Image();
      await new Promise((ok,no)=>{ im.onload=ok; im.onerror=no; im.src=url; });
      const side = Math.min(im.naturalWidth, im.naturalHeight), out = Math.min(480, side);
      const cv = document.createElement("canvas"); cv.width = cv.height = out;
      const g = cv.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,out,out);
      g.drawImage(im, (im.naturalWidth-side)/2, (im.naturalHeight-side)/2, side, side, 0, 0, out, out);
      URL.revokeObjectURL(url);
      const data = cv.toDataURL("image/jpeg", .85), name = "svc_" + Date.now().toString(36);
      await Store.saveAsset(name, data);
      photoCache.set(name, Promise.resolve(data));
      C.services[i].img = "asset:" + name; markDirty(); renderServices();
      toast("照片已換上，記得按「儲存並發佈」");
    }catch(e){ toast("這張照片無法讀取，請換一張試試"); }
  };
  f.click();
}
$("#services").addEventListener("click", e => {
  if(e.target.closest("#addSvc")){ C.services.push({name:"新項目",en:"New Service",desc:"項目說明",dur:"約 60 分鐘",icon:"leaf",img:""}); markDirty(); renderServices(); return; }
  const del = e.target.closest("[data-del]");
  if(del){ C.services.splice(+del.dataset.del,1); state.services.clear(); markDirty(); renderServices(); renderSummary(); toast("已刪除（還沒儲存前，重新整理頁面就能復原）"); return; }
  if(admin){
    const ph = e.target.closest("[data-photo]");
    if(ph) pickPhoto(+ph.dataset.photo);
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

/* ===== 編輯模式（只有登入的管理員，所有設定都在右側面板） ===== */
function edit(){ Editor.applyEditable(); }
function markDirty(){ Editor.markDirty(); }
function renderAll(){ Theme.apply(C, "site"); fillStatic(); renderServices(); renderCal(); renderSlots(); renderNotices(); renderSummary(); renderLinks(); edit(); }

/* 營業設定（右側面板的「營業設定」分頁），改了馬上套用 */
function settingsPanel(box){
  const c = C.config;
  box.innerHTML = `
    <div class="sp-sec">
      <div class="sp-h">預約時段（可新增、修改、刪除）</div>
      <div class="slot-edit" id="sSlots"></div>
      <button class="btn sp-wide" id="sAddSlot">＋ 新增時段</button>
    </div>
    <div class="sp-sec"><div class="sp-h">每週公休</div>
      <div class="wk">${WD.map((w,i)=>`<label><input type="checkbox" data-wk="${i}" ${c.closedWeekdays.includes(i)?"checked":""}>週${w}</label>`).join("")}</div>
      <div class="sp-note">單獨某一天公休：在網頁的行事曆點那一天，再按「把這天設為公休」。</div>
    </div>
    <div class="sp-sec">
      <div class="fld"><label for="sAhead">開放預約到幾個月後</label><input id="sAhead" type="number" min="0" max="12" value="${esc(c.monthsAhead)}"></div>
      <div class="fld"><label for="sLine">LINE 官方帳號 ID（例：@abc1234）</label><input id="sLine" placeholder="@abc1234" value="${esc(c.lineId||"")}"></div>
      <div class="fld"><label for="sIg">Instagram 帳號（不含 @）</label><input id="sIg" placeholder="alalash.beauty" value="${esc(c.igId||"")}"></div>
    </div>`;
  const drawSlots = () => {
    box.querySelector("#sSlots").innerHTML = C.slots.map((t,i)=>`<div class="r"><input type="time" value="${esc(t)}" data-si="${i}" aria-label="時段 ${i+1}"><button class="x" data-sdel="${i}" aria-label="刪除時段">✕</button></div>`).join("") || `<div class="sp-note">還沒有時段，請新增</div>`;
  };
  const changed = () => { if(state.time && !C.slots.includes(state.time)) state.time = null; markDirty(); renderCal(); renderSlots(); renderLinks(); };
  drawSlots();
  box.addEventListener("change", e => {
    const t = e.target;
    if(t.dataset.si != null && t.value){ C.slots[+t.dataset.si] = t.value; C.slots = sortTimes(C.slots); drawSlots(); changed(); }
    if(t.dataset.wk != null){ C.config.closedWeekdays = [...box.querySelectorAll("[data-wk]:checked")].map(x=>+x.dataset.wk); changed(); }
    if(t.id==="sAhead"){ C.config.monthsAhead = Math.max(0, Math.min(12, +t.value||0)); changed(); }
  });
  box.addEventListener("input", e => {
    if(e.target.id==="sLine"){ C.config.lineId = e.target.value.trim(); changed(); }
    if(e.target.id==="sIg"){ C.config.igId = e.target.value.trim(); changed(); }
  });
  box.addEventListener("click", e => {
    const d = e.target.closest("[data-sdel]");
    if(d){ C.slots.splice(+d.dataset.sdel,1); drawSlots(); changed(); }
    if(e.target.id==="sAddSlot"){
      const last = C.slots.at(-1) || "09:00"; const [h,m] = last.split(":").map(Number);
      C.slots = sortTimes([...C.slots, `${pad(Math.min(23,h+1))}:${pad(m)}`]); drawSlots(); changed();
    }
  });
}

Editor.init({
  scope:"site", title:"編輯預約網站", getC:()=>C,
  settings: settingsPanel, settingsLabel:"營業設定",
  links:[["admin.html","預約紀錄"]],
  onText:(el,k)=>{ if(el.dataset.num || k==="pay.name") renderSummary(); },
  save: async () => { await Store.saveContent(C); },
  onExit: () => { admin = false; state.services.clear(); renderAll(); }
});
function startEdit(){ admin = true; state.services.clear(); state.time = null; Editor.enter(); renderAll(); }
$("#staffBtn").onclick = () => {
  if(Store.password.get()){ Store.login(Store.password.get()).then(startEdit).catch(() => Editor.showLogin(startEdit)); return; }
  Editor.showLogin(startEdit);
};
$("#slotMgr").onclick = () => { document.querySelector('#spTabs [data-tab="settings"]')?.click(); Editor.open(); };

document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => {
  if(e.target.closest("[data-close]") || e.target===m) m.classList.remove("show");
}));
document.addEventListener("keydown", e => { if(e.key==="Escape") document.querySelectorAll(".modal.show").forEach(m=>m.classList.remove("show")); });

/* ===== 啟動 ===== */
$("#yr").textContent = now.getFullYear();
$("#demoBar").hidden = !Store.demo;
(async () => {
  try{
    const d = await Store.publicData();
    taken = d.taken || [];
    if(d.content){
      C = merge(structuredClone(DEFAULT), d.content);
      if(!d.content.svcV2){ C.services = structuredClone(DEFAULT.services); C.svcV2 = 1; } // 換成新版服務介紹與照片
      seedStatic();
    }
  }catch{ /* 讀不到就用預設內容 */ }
  renderAll();
  if(/[?&]edit\b/.test(location.search)){
    const pw = Store.password.get();
    if(!pw){ Editor.showLogin(startEdit); return; }
    try{ await Store.login(pw); startEdit(); }
    catch{ Store.logout(); Editor.showLogin(startEdit); }
  }
})();
}
