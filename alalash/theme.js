// 配色、字型、Logo：前台與管理頁共用。放在 <head>，先套用上次的配色避免閃爍。
(() => {
  const COLORS = [
    ["paper","網頁背景"],["header","頁首背景"],["card","卡片／面板背景"],["kraft","資訊區塊底色"],["footer","頁尾背景"],
    ["line","線條與框線"],["title","標題文字"],["ink","內文文字"],["sub","次要文字"],["accent","強調色（必填提醒、訂金、選取框）"],
    ["wood","裝飾色（編號、圖示）"],["btn","按鈕底色"],["btnText","按鈕文字"],["sel","已選日期"],["slotSel","已選時段"]
  ];
  const PRESETS = {
    "無印米白": {paper:"#f5f2eb",header:"#f5f2eb",card:"#fbfaf6",kraft:"#e7dfd1",footer:"#e7dfd1",line:"#d9d1c3",title:"#3d3a35",ink:"#3d3a35",sub:"#8a8479",accent:"#7d1a1d",wood:"#b49a7a",btn:"#3d3a35",btnText:"#f5f2eb",sel:"#3d3a35",slotSel:"#7d1a1d"},
    "墨色沉穩": {paper:"#1f1e1c",header:"#1f1e1c",card:"#2a2926",kraft:"#34322e",footer:"#161514",line:"#45423c",title:"#f1ece2",ink:"#e6e0d4",sub:"#a39b8c",accent:"#d0ab70",wood:"#b08d57",btn:"#c9a46a",btnText:"#1f1e1c",sel:"#c9a46a",slotSel:"#c9a46a"},
    "櫻花粉": {paper:"#fbf4f3",header:"#fbf4f3",card:"#fffafa",kraft:"#f4e1df",footer:"#f1dcda",line:"#ebd3d0",title:"#5a3d3f",ink:"#5a4a4b",sub:"#9e8a8b",accent:"#b85c6e",wood:"#d4a0a6",btn:"#b85c6e",btnText:"#ffffff",sel:"#b85c6e",slotSel:"#c0697a"},
    "抹茶綠": {paper:"#f3f4ee",header:"#f3f4ee",card:"#fafbf7",kraft:"#e2e6d8",footer:"#dfe4d3",line:"#d2d8c4",title:"#36412f",ink:"#3e463a",sub:"#7f8b76",accent:"#5f7136",wood:"#a3ad86",btn:"#4f5d3a",btnText:"#f3f4ee",sel:"#4f5d3a",slotSel:"#6b7d3e"},
    "海霧藍": {paper:"#f1f3f4",header:"#f1f3f4",card:"#fafbfb",kraft:"#dfe5e8",footer:"#dce3e6",line:"#cfd7db",title:"#2f3e48",ink:"#3b4850",sub:"#7e8c94",accent:"#3f6e8c",wood:"#9fb2bd",btn:"#34505f",btnText:"#f1f3f4",sel:"#34505f",slotSel:"#3f6e8c"}
  };
  const SANS = 'system-ui,"PingFang TC","Microsoft JhengHei",sans-serif', SERIF = '"Songti TC","PMingLiU",serif';
  const FONTS = [
    {id:"noto-serif", label:"思源宋體", css:`"Noto Serif TC",${SERIF}`, g:"Noto+Serif+TC:wght@300;400;500"},
    {id:"noto-sans", label:"思源黑體", css:`"Noto Sans TC",${SANS}`, g:"Noto+Sans+TC:wght@300;400;500"},
    {id:"wenkai", label:"霞鶩文楷", css:`"LXGW WenKai TC",${SERIF}`, g:"LXGW+WenKai+TC:wght@300;400"},
    {id:"huninn", label:"粉圓體", css:`"Huninn",${SANS}`, g:"Huninn"},
    {id:"iansui", label:"芫荽", css:`"Iansui",${SANS}`, g:"Iansui"},
    {id:"chocolate", label:"朱古力黑體", css:`"Chocolate Classical Sans",${SANS}`, g:"Chocolate+Classical+Sans"},
    {id:"system", label:"手機／電腦內建字型", css:SANS},
    {id:"cormorant", label:"Cormorant（英文襯線）", css:`"Cormorant Garamond",${SERIF}`, g:"Cormorant+Garamond:ital,wght@0,300;0,400;1,300"},
    {id:"playfair", label:"Playfair（英文襯線）", css:`"Playfair Display",${SERIF}`, g:"Playfair+Display:ital,wght@0,400;1,400"},
    {id:"ebg", label:"EB Garamond（英文襯線）", css:`"EB Garamond",${SERIF}`, g:"EB+Garamond:ital,wght@0,400;1,400"},
    {id:"josefin", label:"Josefin（英文無襯線）", css:`"Josefin Sans",${SANS}`, g:"Josefin+Sans:ital,wght@0,300;1,300"},
    {id:"lora", label:"Lora（英文襯線）", css:`"Lora",${SERIF}`, g:"Lora:ital,wght@0,400;1,400"}
  ];
  const ROLES = [["title","標題字型","noto-serif"],["body","內文字型","noto-sans"],["deco","英文與數字裝飾字型","cormorant"]];
  const DEFAULT_THEME = {preset:"無印米白", colors:{...PRESETS["無印米白"]}, fonts:{title:"noto-serif", body:"noto-sans", deco:"cormorant"}};
  const CACHE = "alalash_theme_cache";
  const ls = {get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{localStorage.setItem(k,v)}catch{}}};

  const fontCss = (id, uploads) => {
    const b = FONTS.find(f => f.id === id); if (b) return b.css;
    const u = (uploads||[]).find(f => f.id === id); if (u) return `"AlaFont-${u.id}",${SANS}`;
    return SANS;
  };
  function setVars(theme, uploads){
    const r = document.documentElement.style;
    const c = {...PRESETS["無印米白"], ...(theme.colors||{})};
    for (const [k] of COLORS) if (/^#[0-9a-f]{6}$/i.test(c[k])) r.setProperty("--"+k, c[k]);
    const f = {...DEFAULT_THEME.fonts, ...(theme.fonts||{})};
    for (const [role] of ROLES) r.setProperty("--f-"+role, fontCss(f[role], uploads));
    // 只載入有用到的 Google 字型
    const g = [...new Set(Object.values(f).map(id => FONTS.find(x=>x.id===id)?.g).filter(Boolean))];
    let link = document.getElementById("gfonts");
    if (!link){ link = document.createElement("link"); link.id = "gfonts"; link.rel = "stylesheet"; document.head.appendChild(link); }
    const href = g.length ? "https://fonts.googleapis.com/css2?" + g.map(x=>"family="+x).join("&") + "&display=swap" : "";
    if (link.getAttribute("href") !== href) { if (href) link.href = href; else link.removeAttribute("href"); }
  }

  const loaded = {};
  async function asset(name, v){
    const key = `alalash_asset_${name}_${v}`;
    const hit = ls.get(key); if (hit) return hit;
    const data = await Store.getAsset(name);
    if (data) ls.set(key, data);
    return data;
  }
  const b64buf = b64 => { const s = atob(b64.replace(/^data:[^,]*,/,"")); const u = new Uint8Array(s.length); for (let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; };

  async function loadUploads(theme, uploads){
    const used = new Set(Object.values(theme.fonts||{}));
    for (const u of uploads||[]) {
      if (!used.has(u.id) || loaded[u.id+u.v]) continue;
      try {
        const data = await asset("font_"+u.id, u.v); if (!data) continue;
        const face = new FontFace(`AlaFont-${u.id}`, b64buf(data), {display:"swap"});
        await face.load(); document.fonts.add(face); loaded[u.id+u.v] = 1;
      } catch (e) { console.warn("字型載入失敗", u.name, e); }
    }
  }

  function showLogo(url){
    document.querySelectorAll(".mk").forEach(el => {
      if (url) { el.innerHTML = ""; const img = new Image(); img.className = "mark mark-img"; img.alt = "logo"; img.src = url; el.appendChild(img); }
      else el.innerHTML = '<svg class="mark" aria-hidden="true"><use href="#logo"/></svg>';
    });
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) { icon.dataset.def ||= icon.href; icon.href = url || icon.dataset.def; }
  }
  async function loadLogo(content){
    if (!content?.logo?.v) { showLogo(null); return; }
    try { showLogo(await asset("logo", content.logo.v)); } catch { showLogo(null); }
  }

  window.Theme = {
    COLORS, PRESETS, FONTS, ROLES, DEFAULT_THEME,
    // scope：site＝預約網站，admin＝預約紀錄頁（沒有另外設定時跟預約網站一樣）
    get(content, scope){
      const src = (scope==="admin" && content?.adminTheme) ? content.adminTheme : (content?.theme||{});
      return {...DEFAULT_THEME, ...src, colors:{...DEFAULT_THEME.colors, ...(src.colors||{})}, fonts:{...DEFAULT_THEME.fonts, ...(src.fonts||{})}};
    },
    apply(content, scope){
      const t = this.get(content, scope);
      setVars(t, content?.fonts);
      ls.set(CACHE + (scope==="admin"?"_admin":""), JSON.stringify({theme:t, fonts:(content?.fonts||[]).map(({id})=>({id}))}));
      loadUploads(t, content?.fonts);
      loadLogo(content);
    },
    preview(theme, uploads){ setVars(theme, uploads); loadUploads(theme, uploads); },
    showLogo, b64buf
  };

  // 先用上次看到的配色，等資料載入後再更新
  const SCOPE = /admin\.html/.test(location.pathname) ? "_admin" : "";
  try { const c = JSON.parse(ls.get(CACHE + SCOPE)); if (c) setVars(c.theme, c.fonts); else setVars(DEFAULT_THEME, []); } catch { setVars(DEFAULT_THEME, []); }
})();
