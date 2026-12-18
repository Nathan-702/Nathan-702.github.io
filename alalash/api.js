// 前台與管理頁共用的資料存取。正式模式連 Google Apps Script，預覽模式存在瀏覽器。
(() => {
  const CFG = window.ALALASH || {};
  const API = (CFG.api || "").trim();
  const DEMO = !API;
  const KEY = "alalash_demo_v1";
  let mem = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return mem || {}; } };
  const keep = d => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  const pw = {
    get(){ try { return sessionStorage.getItem("alalash_pw"); } catch { return pw.m || null; } },
    set(v){ pw.m = v; try { v == null ? sessionStorage.removeItem("alalash_pw") : sessionStorage.setItem("alalash_pw", v); } catch {} }
  };

  async function post(body){
    const r = await fetch(API, { method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "發生錯誤");
    return j;
  }
  const taken = list => list.filter(b => b.status !== "已取消").map(b => ({date:b.date, time:b.time}));
  const newId = () => { const d = new Date(), p = n => String(n).padStart(2,"0");
    return `A${String(d.getFullYear()).slice(2)}${p(d.getMonth()+1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${Math.floor(Math.random()*90+10)}`; };

  window.Store = {
    demo: DEMO,
    sheetUrl: CFG.sheetUrl || "",
    password: pw,
    async publicData(){
      if (DEMO) { const d = load(); return { content: d.content || null, taken: taken(d.bookings || []) }; }
      const r = await fetch(API + "?t=" + Date.now()); const j = await r.json();
      if (!j.ok) throw new Error(j.error || "讀取失敗");
      return { content: j.content || null, taken: j.taken || [] };
    },
    async book(data){
      if (DEMO) {
        const d = load(); d.bookings ||= [];
        if (taken(d.bookings).some(t => t.date === data.date && t.time === data.time)) throw new Error("這個時段剛剛被預約了，請選其他時段");
        const created = new Date().toLocaleString("zh-TW",{hour12:false});
        const b = { id:newId(), created, status:"待確認", adminNote:"", ...data, agreed: data.agreed ? `已同意（${created}）` : "" };
        d.bookings.push(b); keep(d); return { id:b.id };
      }
      return post({ action:"book", data });
    },
    async login(p){ if (!DEMO) await post({ action:"login", password:p }); pw.set(p); },
    logout(){ pw.set(null); },
    async list(){ if (DEMO) return load().bookings || []; return (await post({ action:"list", password:pw.get() })).bookings; },
    async update(id, patch){
      if (DEMO) { const d = load(); const b = (d.bookings||[]).find(x => x.id === id); if (b) Object.assign(b, patch); keep(d); return; }
      await post({ action:"update", password:pw.get(), id, patch });
    },
    async remove(id){
      if (DEMO) { const d = load(); d.bookings = (d.bookings||[]).filter(x => x.id !== id); keep(d); return; }
      await post({ action:"delete", password:pw.get(), id });
    },
    async getAsset(name){
      if (DEMO) { try { return localStorage.getItem("alalash_demo_asset_" + name); } catch { return (mem||{})["a_"+name] || null; } }
      const r = await fetch(API + "?asset=" + encodeURIComponent(name)); const j = await r.json();
      if (!j.ok) throw new Error(j.error || "讀取失敗");
      return j.data || null;
    },
    async saveAsset(name, data){
      if (DEMO) {
        try { localStorage.setItem("alalash_demo_asset_" + name, data); }
        catch { mem = mem || {}; mem["a_"+name] = data; }
        return;
      }
      await post({ action:"saveAsset", password:pw.get(), name, data });
    },
    async saveContent(content){
      if (DEMO) { const d = load(); d.content = content; keep(d); return; }
      await post({ action:"saveContent", password:pw.get(), content });
    }
  };
})();
