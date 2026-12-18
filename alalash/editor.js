// 管理員編輯功能（預約頁與預約紀錄頁共用）：文字直接修改、配色與字型、Logo
window.Editor = (() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const setP = (obj,p,v) => { const ks=p.split("."); const last=ks.pop(); ks.reduce((a,k)=>a[k]??=({}),obj)[last]=v; };
function toast(m){ const t=$("#toast"); if(!t) return; t.textContent=m; t.classList.add("show"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("show"),3200); }
let o = null;
const C = () => o.getC();
const themeKey = () => o.scope==="admin" ? "adminTheme" : "theme";

document.body.insertAdjacentHTML("beforeend", `<!-- 配色與字型 -->
<div class="modal" id="themeModal" role="dialog" aria-modal="true">
  <div class="box wide">
    <div class="en">colors &amp; fonts</div>
    <h3>配色與字型</h3>
    <div class="fld"><span class="lb">配色組合（點一下套用，可再微調）</span><div class="presets" id="presets"></div></div>
    <div class="fld"><span class="lb">每個元素的顏色</span><div class="colors" id="colors"></div></div>
    <div class="fld"><span class="lb">字型</span><div id="fontRoles"></div></div>
    <div class="fld"><span class="lb">上傳自己的字型（.ttf、.otf）</span>
      <input type="file" id="fontFile" accept=".ttf,.otf,.ttc,font/ttf,font/otf" style="border:1px dashed var(--line);padding:10px;font-size:14px">
      <div class="msg" id="fontMsg" style="text-align:left"></div>
      <div class="ups" id="ups"></div>
      <div class="note-s">上傳後會自動只保留網站用到的字，手機也能很快載入。之後若新增了字型裡沒有的字，重新上傳一次即可。<br>請確認字型授權允許「網頁嵌入使用」，一般只限電腦使用的授權不包含網站。</div>
    </div>
    <div class="row" style="margin-top:20px">
      <button class="btn dark" id="themeOk">套用</button>
      <button class="btn" id="themeReset">恢復預設</button>
      <button class="btn" id="themeFollow" hidden>跟預約網站一樣</button>
      <button class="btn" id="themeCancel">取消</button>
    </div>
  </div>
</div>

<!-- Logo -->
<div class="modal" id="logoModal" role="dialog" aria-modal="true">
  <div class="box">
    <div class="en">logo</div>
    <h3>更換 Logo</h3>
    <div class="logo-prev" id="logoPrev"></div>
    <input type="file" id="logoFile" accept="image/png,image/webp,image/svg+xml,image/gif" style="border:1px dashed var(--line);padding:10px;font-size:14px">
    <div class="msg" id="logoMsg" style="margin-top:10px"></div>
    <div class="note-s" style="text-align:left">只接受「已去背」（背景透明）的 PNG、WebP、SVG 圖片。JPG 沒辦法透明，請先去背再上傳。<br>去背方法：Canva 的「背景移除工具」、remove.bg 網站，或 iPhone 相簿長按主體「拷貝」後存成圖片。</div>
    <div class="row" style="margin-top:18px">
      <button class="btn" id="logoDefault">改回預設 Logo</button>
      <button class="btn" data-close>關閉</button>
    </div>
  </div>
</div>

`);

/* ===== 文字直接修改 ===== */
function applyEditable(){
  document.querySelectorAll("[data-k]").forEach(el => { if(o.isOn()){ el.contentEditable="true"; el.spellcheck=false; } else el.removeAttribute("contenteditable"); });
}
document.addEventListener("input", e => {
  const el = e.target.closest?.("[data-k]"); if(!o?.isOn() || !el) return;
  let v = el.innerText.replace(/\n$/,"");
  if(el.dataset.num) v = parseInt(v.replace(/\D/g,""),10) || 0;
  setP(C(), el.dataset.k, v); o.markDirty(); o.onText?.(el, el.dataset.k, v);
});
document.addEventListener("keydown", e => {
  const el = e.target.closest?.("[data-k]"); if(!o?.isOn() || !el) return;
  if(e.key==="Enter" && !el.classList.contains("pl")){ e.preventDefault(); el.blur(); }
  if(e.key===" " && el.closest("button")){ e.preventDefault(); document.execCommand("insertText", false, " "); }
  if(el.dataset.num && e.key.length===1 && !/\d/.test(e.key)) e.preventDefault();
});
document.addEventListener("paste", e => {
  const el = e.target.closest?.("[data-k]"); if(!o?.isOn() || !el) return;
  e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});
/* 編輯模式下點文字只會進入修改，不會觸發連結或按鈕 */
document.addEventListener("click", e => {
  if(o?.isOn() && e.target.closest("[data-k]") && e.target.closest("a,button,label")){ e.preventDefault(); e.stopPropagation(); }
}, true);

/* ===== 配色與字型 ===== */
let themeDraft = null, themeBackup = null;
const themeOf = () => Theme.get(C(), o.scope);
function renderThemeEditor(){
  const t = themeDraft;
  $("#presets").innerHTML = Object.entries(Theme.PRESETS).map(([n,p]) => `<button type="button" class="preset" data-preset="${esc(n)}"><i>${["paper","accent","btn","wood"].map(k=>`<b style="background:${p[k]}"></b>`).join("")}</i>${esc(n)}</button>`).join("");
  $("#colors").innerHTML = Theme.COLORS.map(([k,l]) => `<label class="crow"><input type="color" data-c="${k}" value="${esc(t.colors[k])}">${esc(l)}</label>`).join("");
  const opts = sel => Theme.FONTS.map(f=>`<option value="${f.id}"${f.id===sel?" selected":""}>${esc(f.label)}</option>`).join("")
    + (C().fonts||[]).map(f=>`<option value="${esc(f.id)}"${f.id===sel?" selected":""}>★ ${esc(f.name)}（自己上傳）</option>`).join("");
  $("#fontRoles").innerHTML = Theme.ROLES.map(([r,l]) => `<div class="frow"><span>${l}</span><select data-f-role="${r}">${opts(t.fonts[r])}</select></div>`).join("");
  $("#ups").innerHTML = (C().fonts||[]).map(f => `<div class="r"><span>★ ${esc(f.name)}</span><button class="x" data-fdel="${esc(f.id)}" aria-label="刪除字型">✕</button></div>`).join("");
}
function openTheme(){
  themeBackup = structuredClone(themeOf()); themeDraft = structuredClone(themeBackup);
  $("#fontMsg").textContent = ""; renderThemeEditor(); $("#themeModal").classList.add("show");
}
$("#themeBtn").onclick = openTheme;
$("#presets").addEventListener("click", e => { const b=e.target.closest("[data-preset]"); if(!b) return; delete themeDraft.__follow; themeDraft.preset=b.dataset.preset; themeDraft.colors={...Theme.PRESETS[b.dataset.preset]}; Theme.preview(themeDraft, C().fonts); renderThemeEditor(); });
$("#colors").addEventListener("input", e => { const k=e.target.dataset.c; if(!k) return; delete themeDraft.__follow; themeDraft.colors[k]=e.target.value; Theme.preview(themeDraft, C().fonts); });
$("#fontRoles").addEventListener("change", e => { const r=e.target.dataset.fRole; if(!r) return; delete themeDraft.__follow; themeDraft.fonts[r]=e.target.value; Theme.preview(themeDraft, C().fonts); });
$("#ups").addEventListener("click", e => {
  const b=e.target.closest("[data-fdel]"); if(!b) return;
  C().fonts = (C().fonts||[]).filter(f=>f.id!==b.dataset.fdel);
  for(const [r,,d] of Theme.ROLES) if(themeDraft.fonts[r]===b.dataset.fdel) themeDraft.fonts[r]=d;
  o.markDirty(); Theme.preview(themeDraft, C().fonts); renderThemeEditor();
});
$("#themeOk").onclick = () => { if(themeDraft.__follow){ delete C().adminTheme; } else C()[themeKey()] = themeDraft; $("#themeModal").classList.remove("show"); o.markDirty(); Theme.apply(C(), o.scope); toast("已套用，記得按「儲存並發佈」"); };
$("#themeReset").onclick = () => { themeDraft = structuredClone(Theme.DEFAULT_THEME); Theme.preview(themeDraft, C().fonts); renderThemeEditor(); };
$("#themeCancel").onclick = () => { Theme.preview(themeBackup, C().fonts); $("#themeModal").classList.remove("show"); };

/* 上傳字型：只留網站用到的字，手機載入才快 */
async function siteChars(){
  let src = JSON.stringify(C()) + document.body.innerText;
  for(const f of ["index.html","booking.js","admin.html","admin.js"]) { try{ src += await (await fetch(f)).text(); }catch{} }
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
    C().fonts = [...(C().fonts||[]), {id, name, v, chars}];
    o.markDirty(); renderThemeEditor();
    msg.className = "msg ok"; msg.textContent = `上傳成功！已從 ${(file.size/1048576).toFixed(1)}MB 縮小到 ${Math.ceil(out.length/1024)}KB。請在上方選擇要套用在哪裡`;
  }catch(err){ msg.textContent = "上傳失敗：" + (err.message || "無法讀取這個字型"); }
});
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
function openLogo(){
  const cur = document.querySelector(".mk").innerHTML;
  $("#logoPrev").innerHTML = cur; $("#logoMsg").textContent = ""; $("#logoMsg").className = "msg";
  $("#logoModal").classList.add("show");
}
$("#logoBtn").onclick = openLogo;
document.addEventListener("click", e => { if(o?.isOn() && e.target.closest(".mk")){ e.preventDefault(); openLogo(); } }, true);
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
    C().logo = {v}; o.markDirty(); Theme.showLogo(r.url);
    $("#logoPrev").innerHTML = `<img src="${r.url}" alt="新的 logo">`;
    msg.className = "msg ok"; msg.textContent = "已更換！記得按「儲存並發佈」";
  }catch(err){ msg.textContent = "這張圖片無法讀取，請換一張試試"; }
  finally{ URL.revokeObjectURL(url); }
});
$("#logoDefault").onclick = () => { C().logo = null; o.markDirty(); Theme.showLogo(null); $("#logoPrev").innerHTML = document.querySelector(".mk").innerHTML; $("#logoMsg").className="msg ok"; $("#logoMsg").textContent = "已改回預設 Logo"; };


/* 關閉視窗 */
document.querySelectorAll("#themeModal,#logoModal").forEach(m => m.addEventListener("click", e => {
  if(e.target.closest("[data-close]") || (e.target===m && m.id==="logoModal")) m.classList.remove("show");
}));
document.addEventListener("keydown", e => { if(e.key==="Escape"){ if($("#themeModal").classList.contains("show")) $("#themeCancel").click(); $("#logoModal").classList.remove("show"); } });
$("#themeFollow").onclick = () => { themeDraft = structuredClone(Theme.get(C(), "site")); themeDraft.__follow = true; Theme.preview(themeDraft, C().fonts); renderThemeEditor(); };

function init(opts){ o = opts; $("#themeFollow").hidden = o.scope !== "admin"; }
return { init, applyEditable, missingGlyphs, openTheme, openLogo };
})();
