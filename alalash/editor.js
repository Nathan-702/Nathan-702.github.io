// 管理員右側編輯面板（預約頁與預約紀錄頁共用）
// 登入密碼、點選元素改顏色與字型、Logo、營業設定，全部在右邊展開的面板裡完成
window.Editor = (() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const setP = (obj,p,v) => { const ks=p.split("."); const last=ks.pop(); ks.reduce((a,k)=>a[k]??=({}),obj)[last]=v; };
function toast(m){ const t=$("#toast"); if(!t) return; t.textContent=m; t.classList.add("show"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("show"),3200); }
const isPhone = () => matchMedia("(max-width:760px)").matches;

let o = { isOn:()=>false };
let sel = null, selEl = null, tab = "style", mode = null, dirty = false;
const C = () => o.getC();
const themeKey = () => o.scope==="admin" ? "adminTheme" : "theme";
const themeOf = () => Theme.get(C(), o.scope);
const COLOR_LABEL = Object.fromEntries(Theme.COLORS);
const FONT_LABEL = {title:"標題字型", body:"內文字型", deco:"英文與數字字型"};

/* 點到哪一種元素，就顯示它能改的顏色和字型（同一類元素會一起變，整站才協調） */
const MAP = [
  [".mk", "Logo", null],
  [".submit,.btn.dark,.mbar button,.chip.on,.sp-fab", "按鈕", {c:["btn","btnText"], f:["body"]}],
  [".day", "行事曆日期", {c:["sel","ink","wood"], f:["deco"]}],
  [".slot", "預約時段", {c:["slotSel","paper","line"], f:["deco"]}],
  [".svc", "服務項目卡片", {c:["card","line","accent","title","sub","wood"], f:["title","body"]}],
  [".need,.err,.agree", "提醒與勾選", {c:["accent","ink"], f:["body"]}],
  [".en,.no,.amt,.stat .n,.copy,.when b", "英文與數字", {c:["wood","sub","accent"], f:["deco"]}],
  ["h1,h2,h3,.slot-date,.cal-head .m,.when,.who", "標題", {c:["title"], f:["title"]}],
  [".summary,.pay-detail,.adm-tip", "資訊區塊", {c:["kraft","ink","sub"], f:["body"]}],
  [".panel,.bk,.stat,.empty", "面板", {c:["card","line","ink"], f:["body"]}],
  ["header", "頁首", {c:["header","title","sub","line"], f:["deco","body"]}],
  ["footer", "頁尾", {c:["footer","ink","sub","wood"], f:["deco","body"]}],
  [".btn,.chip,select,input,textarea", "輸入框與一般按鈕", {c:["card","line","ink","sub"], f:["body"]}],
  ["p,label,li,.hint,.lb,dd,dt,.info,.notice,.period,.legend,.note", "內文", {c:["ink","sub"], f:["body"]}],
  ["body", "網頁背景", {c:["paper","line"], f:["body"]}]
];
function pick(target){
  for(const [s, name, r] of MAP){ const el = target.closest(s); if(el) return {name, r, el, logo: r===null}; }
  return null;
}

/* ===== 面板 ===== */
document.body.insertAdjacentHTML("beforeend", `
<aside class="sp" id="sp" aria-label="編輯面板">
  <div class="sp-hd"><b id="spTitle">管理員</b><button class="sp-x" id="spClose" aria-label="收起面板">›</button></div>
  <div class="sp-tabs" id="spTabs"></div>
  <div class="sp-body" id="spBody"></div>
  <div class="sp-ft" id="spFt"></div>
</aside>
<button class="sp-fab" id="spFab" hidden>‹ 編輯面板</button>`);

function open(){ document.body.classList.add("sp-open"); $("#spFab").hidden = true; }
function close(){ document.body.classList.remove("sp-open"); $("#spFab").hidden = !(mode==="edit"); }
$("#spClose").onclick = close;
$("#spFab").onclick = open;

/* 登入（輸入密碼） */
function showLogin(onSubmit, hint){
  mode = "login"; $("#spTitle").textContent = "管理員登入"; $("#spTabs").innerHTML = "";
  $("#spBody").innerHTML = `
    <div class="sp-sec">
      <p class="sp-hint">${esc(hint || "輸入管理員密碼後，就能修改網站內容、配色與字型，並查看預約紀錄。")}</p>
      <label for="spPw">管理員密碼</label>
      <input id="spPw" type="password" autocomplete="current-password">
      <div class="msg" id="spMsg"></div>
      <button class="btn dark sp-wide" id="spLogin">登入</button>
      ${Store.demo ? `<p class="sp-hint">預覽模式：輸入任何密碼都能進入</p>` : ""}
    </div>`;
  $("#spFt").innerHTML = "";
  const go = async () => {
    const p = $("#spPw").value; if(!p){ $("#spMsg").textContent = "請輸入密碼"; return; }
    $("#spMsg").textContent = "登入中…";
    try{ await Store.login(p); $("#spMsg").textContent = ""; await onSubmit(); }
    catch(e){ Store.logout(); $("#spMsg").textContent = e.message || "登入失敗"; }
  };
  $("#spLogin").onclick = go;
  $("#spPw").addEventListener("keydown", e => { if(e.key==="Enter") go(); });
  open(); setTimeout(()=>$("#spPw")?.focus(), 250);
}

/* 編輯模式 */
function enter(){
  mode = "edit"; document.body.classList.add("admin");
  $("#spTitle").textContent = o.title || "編輯";
  renderTabs(); render(); renderFooter(); applyEditable(); open();
}
function exit(){
  mode = null; document.body.classList.remove("admin"); selEl?.classList.remove("sp-sel"); sel = selEl = null;
  close(); $("#spFab").hidden = true; applyEditable();
}
function renderTabs(){
  const tabs = [["style","顏色與字型"], ...(o.settings ? [["settings", o.settingsLabel || "設定"]] : []), ["logo","Logo"]];
  $("#spTabs").innerHTML = tabs.map(([k,l]) => `<button class="${tab===k?"on":""}" data-tab="${k}">${l}</button>`).join("");
}
$("#spTabs").addEventListener("click", e => { const b=e.target.closest("[data-tab]"); if(!b) return; tab=b.dataset.tab; renderTabs(); render(); });
function renderFooter(){
  $("#spFt").innerHTML = `<button class="btn dark sp-save${dirty?" dirty":""}" id="spSave">儲存並發佈</button>
    ${(o.links||[]).map(([href,l])=>`<a class="btn" href="${esc(href)}">${esc(l)}</a>`).join("")}
    <button class="btn" id="spExit">離開編輯</button>`;
  $("#spSave").onclick = save;
  $("#spExit").onclick = () => {
    if(dirty && !exitArmed){ exitArmed = true; setTimeout(()=>exitArmed=false, 4000); toast("還有未儲存的修改，再按一次會放棄修改"); return; }
    if(dirty){ dirty = false; location.href = location.pathname; return; }
    o.onExit?.(); exit();
  };
}
let exitArmed = false;
function markDirty(){ dirty = true; $("#spSave")?.classList.add("dirty"); }
async function save(){
  const btn = $("#spSave"); btn.disabled = true; btn.textContent = "儲存中…";
  try{
    await o.save();
    dirty = false; btn.classList.remove("dirty");
    const miss = missingGlyphs();
    toast(miss ? `已儲存。有 ${miss.n} 個字不在「${miss.name}」字型裡（例如：${miss.sample}），重新上傳字型即可` : (Store.demo ? "已儲存（預覽模式，只存在這台電腦）" : "已儲存！客人重新整理就會看到"));
  }catch(err){ toast(err.message || "儲存失敗"); }
  btn.disabled = false; btn.textContent = "儲存並發佈";
}
addEventListener("beforeunload", e => { if(dirty){ e.preventDefault(); e.returnValue=""; } });

function render(){
  const body = $("#spBody");
  if(tab==="settings"){ body.innerHTML = ""; o.settings(body); return; }
  if(tab==="logo"){ renderLogo(body); return; }
  renderStyle(body);
}

/* ===== 顏色與字型 ===== */
function colorRow(k){ const t=themeOf(); return `<label class="crow"><input type="color" data-c="${k}" value="${esc(t.colors[k])}">${esc(COLOR_LABEL[k])}</label>`; }
function fontRow(r){
  const t = themeOf(), cur = t.fonts[r];
  const opts = Theme.FONTS.map(f=>`<option value="${f.id}"${f.id===cur?" selected":""}>${esc(f.label)}</option>`).join("")
    + (C().fonts||[]).map(f=>`<option value="${esc(f.id)}"${f.id===cur?" selected":""}>★ ${esc(f.name)}（自己上傳）</option>`).join("");
  return `<label class="frow"><span>${FONT_LABEL[r]}</span><select data-f-role="${r}">${opts}</select></label>`;
}
function renderStyle(body){
  const s = sel && sel.r;
  body.innerHTML = `
    <div class="sp-sec sp-pick">
      ${s ? `<div class="sp-now">你點選的是：<b>${esc(sel.name)}</b></div>
        <div class="sp-note">同一類的元素會一起改，整個網站看起來才協調。文字內容直接在網頁上點文字修改。</div>
        ${s.c.map(colorRow).join("")}${s.f.map(fontRow).join("")}`
      : `<div class="sp-now">👆 點網頁上任何地方</div><div class="sp-note">點標題、按鈕、卡片、背景⋯右邊就會出現它能改的顏色和字型。文字內容直接在網頁上點文字修改。</div>`}
    </div>
    <div class="sp-sec"><div class="sp-h">一鍵配色</div>
      <div class="presets">${Object.entries(Theme.PRESETS).map(([n,p]) => `<button type="button" class="preset" data-preset="${esc(n)}"><i>${["paper","accent","btn","wood"].map(k=>`<b style="background:${p[k]}"></b>`).join("")}</i>${esc(n)}</button>`).join("")}</div>
      ${o.scope==="admin" ? `<button class="btn sp-wide" id="spFollow">跟預約網站一樣</button>` : ""}
    </div>
    <details class="sp-sec"><summary>所有顏色</summary>${Theme.COLORS.map(([k])=>colorRow(k)).join("")}</details>
    <details class="sp-sec"><summary>所有字型與上傳字型</summary>
      ${Theme.ROLES.map(([r])=>fontRow(r)).join("")}
      <label class="sp-file">上傳自己的字型（.ttf、.otf）<input type="file" id="fontFile" accept=".ttf,.otf,.ttc,font/ttf,font/otf"></label>
      <div class="msg" id="fontMsg"></div>
      <div class="ups">${(C().fonts||[]).map(f => `<div class="r"><span>★ ${esc(f.name)}</span><button class="x" data-fdel="${esc(f.id)}" aria-label="刪除字型">✕</button></div>`).join("")}</div>
      <div class="sp-note">上傳後會自動只保留網站用到的字，手機也能很快載入。請確認字型授權允許「網頁嵌入使用」。</div>
    </details>
    <button class="btn sp-wide" id="spReset">恢復預設配色與字型</button>`;
}
function setTheme(fn){
  const t = structuredClone(themeOf()); fn(t); C()[themeKey()] = t;
  Theme.preview(t, C().fonts); markDirty();
}
$("#spBody").addEventListener("input", e => { const k=e.target.dataset.c; if(k) setTheme(t => { t.colors[k] = e.target.value; }); });
$("#spBody").addEventListener("change", e => {
  const r = e.target.dataset.fRole; if(r) setTheme(t => { t.fonts[r] = e.target.value; });
  if(e.target.id==="fontFile") uploadFont(e.target);
  if(e.target.id==="logoFile") uploadLogo(e.target);
});
$("#spBody").addEventListener("click", e => {
  const p = e.target.closest("[data-preset]");
  if(p){ setTheme(t => { t.preset = p.dataset.preset; t.colors = {...Theme.PRESETS[p.dataset.preset]}; }); render(); return; }
  const d = e.target.closest("[data-fdel]");
  if(d){
    C().fonts = (C().fonts||[]).filter(f=>f.id!==d.dataset.fdel);
    for(const key of ["theme","adminTheme"]) if(C()[key]?.fonts) for(const [r,,def] of Theme.ROLES) if(C()[key].fonts[r]===d.dataset.fdel) C()[key].fonts[r]=def;
    Theme.preview(themeOf(), C().fonts); markDirty(); render(); return;
  }
  if(e.target.id==="spReset"){ C()[themeKey()] = structuredClone(Theme.DEFAULT_THEME); Theme.preview(themeOf(), C().fonts); markDirty(); render(); }
  if(e.target.id==="spFollow"){ delete C().adminTheme; Theme.preview(themeOf(), C().fonts); markDirty(); render(); toast("已改成跟預約網站一樣"); }
  if(e.target.id==="logoDefault"){ C().logo = null; markDirty(); Theme.showLogo(null); render(); toast("已改回預設 Logo"); }
});

/* 上傳字型：只留網站用到的字，手機載入才快 */
async function siteChars(){
  let src = JSON.stringify(C()) + document.body.innerText;
  for(const f of ["index.html","booking.js","admin.html","admin.js","editor.js"]) { try{ src += await (await fetch(f)).text(); }catch{} }
  for(let i=32;i<127;i++) src += String.fromCharCode(i);
  src += "０１２３４５６７８９，。、：；！？「」『』（）《》〈〉…—～・★✓✕‹›";
  return [...new Set(src)].filter(c => c.codePointAt(0) >= 32).join("");
}
const toB64 = u8 => { let s=""; for(let i=0;i<u8.length;i+=8192) s+=String.fromCharCode(...u8.subarray(i,i+8192)); return btoa(s); };
function loadScript(src){ return new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>no(new Error("載入失敗")); document.head.appendChild(s); }); }
async function uploadFont(input){
  const file = input.files[0]; input.value = ""; if(!file) return;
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
    C().fonts = [...(C().fonts||[]), {id, name, v, chars}];
    markDirty(); render();
    const m = $("#fontMsg"); m.className = "msg ok";
    m.textContent = `上傳成功！已從 ${(file.size/1048576).toFixed(1)}MB 縮小到 ${Math.ceil(out.length/1024)}KB，可以在上方選擇套用`;
    m.closest("details").open = true;
  }catch(err){ msg.textContent = "上傳失敗：" + (err.message || "無法讀取這個字型"); }
}
function missingGlyphs(){
  const t = themeOf(), used = new Set(Object.values(t.fonts));
  const text = new Set(JSON.stringify({t:C().t, a:C().a, services:C().services, notices:C().notices, pay:C().pay}));
  for(const f of C().fonts||[]){
    if(!used.has(f.id)) continue;
    const have = new Set(f.chars||"");
    const miss = [...text].filter(c => c.codePointAt(0) > 127 && !have.has(c));
    if(miss.length) return {n:miss.length, name:f.name, sample:miss.slice(0,5).join("")};
  }
  return null;
}

/* ===== Logo：只接受去背圖片 ===== */
function renderLogo(body){
  body.innerHTML = `
    <div class="sp-sec">
      <div class="logo-prev">${document.querySelector(".mk")?.innerHTML || ""}</div>
      <label class="sp-file">選擇新的 Logo 圖片<input type="file" id="logoFile" accept="image/png,image/webp,image/svg+xml,image/gif"></label>
      <div class="msg" id="logoMsg"></div>
      <div class="sp-note">只接受「已去背」（背景透明）的 PNG、WebP、SVG 圖片。JPG 沒辦法透明，請先去背再上傳。<br>去背方法：Canva 的「背景移除工具」、remove.bg 網站，或 iPhone 相簿長按主體「拷貝」後存成圖片。</div>
      <button class="btn sp-wide" id="logoDefault">改回預設 Logo</button>
    </div>`;
}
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
async function uploadLogo(input){
  const file = input.files[0]; input.value = ""; if(!file) return;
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
    await Store.saveAsset("logo", r.url);
    C().logo = {v: Date.now()}; markDirty(); Theme.showLogo(r.url); render();
    const m = $("#logoMsg"); m.className = "msg ok"; m.textContent = "已更換！記得按「儲存並發佈」";
  }catch{ msg.textContent = "這張圖片無法讀取，請換一張試試"; }
  finally{ URL.revokeObjectURL(url); }
}

/* ===== 文字直接修改 ===== */
function applyEditable(){
  const on = mode==="edit";
  document.querySelectorAll("[data-k]").forEach(el => { if(el.closest("#sp")) return; if(on){ el.contentEditable="true"; el.spellcheck=false; } else el.removeAttribute("contenteditable"); });
}
document.addEventListener("input", e => {
  const el = e.target.closest?.("[data-k]"); if(mode!=="edit" || !el || el.closest("#sp")) return;
  let v = el.innerText.replace(/\n$/,"");
  if(el.dataset.num) v = parseInt(v.replace(/\D/g,""),10) || 0;
  setP(C(), el.dataset.k, v); markDirty(); o.onText?.(el, el.dataset.k, v);
});
document.addEventListener("keydown", e => {
  const el = e.target.closest?.("[data-k]"); if(mode!=="edit" || !el) return;
  if(e.key==="Enter" && !el.classList.contains("pl")){ e.preventDefault(); el.blur(); }
  if(e.key===" " && el.closest("button")){ e.preventDefault(); document.execCommand("insertText", false, " "); }
  if(el.dataset.num && e.key.length===1 && !/\d/.test(e.key)) e.preventDefault();
});
document.addEventListener("paste", e => {
  const el = e.target.closest?.("[data-k]"); if(mode!=="edit" || !el) return;
  e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});
/* 編輯模式下：點文字只會修改，不會觸發連結或按鈕；同時在右邊顯示它的顏色與字型 */
document.addEventListener("click", e => {
  if(mode!=="edit" || e.target.closest("#sp,#spFab,.toast")) return;
  if(e.target.closest("[data-k]") && e.target.closest("a,button,label")){ e.preventDefault(); e.stopPropagation(); }
  const p = pick(e.target); if(!p) return;
  if(p.logo){ e.preventDefault(); e.stopPropagation(); tab = "logo"; }
  else tab = "style";
  selEl?.classList.remove("sp-sel"); selEl = p.el; sel = p;
  if(p.el !== document.body) p.el.classList.add("sp-sel");
  renderTabs(); render();
  const editingText = !!e.target.closest("[data-k]");
  if(!isPhone() || !editingText) open();
  else { $("#spFab").hidden = false; $("#spFab").textContent = `‹ 調整「${p.name}」`; }
}, true);
document.addEventListener("keydown", e => { if(e.key==="Escape" && document.body.classList.contains("sp-open") && mode==="edit") close(); });

function init(opts){ o = opts; }
return { init, showLogin, enter, exit, open, close, applyEditable, markDirty, missingGlyphs, isEditing: () => mode==="edit", rerender: () => mode==="edit" && render() };
})();
