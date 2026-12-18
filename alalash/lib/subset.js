// 把字型裁切成只包含網站用到的字，讓手機載入更快（使用 HarfBuzz，MIT 授權）
window.subsetFont = async function (fontBuf, text, wasmUrl = "lib/harfbuzz-subset.wasm") {
  const wasm = await (await fetch(wasmUrl)).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(wasm);
  const e = instance.exports;
  const heap = () => new Uint8Array(e.memory.buffer);
  const src = new Uint8Array(fontBuf);
  const ptr = e.malloc(src.byteLength);
  heap().set(src, ptr);
  const blob = e.hb_blob_create(ptr, src.byteLength, 1, 0, 0);
  const face = e.hb_face_create(blob, 0);
  e.hb_blob_destroy(blob);
  const input = e.hb_subset_input_create_or_fail();
  const uset = e.hb_subset_input_unicode_set(input);
  for (const ch of new Set(text)) e.hb_set_add(uset, ch.codePointAt(0));
  const sub = e.hb_subset_or_fail(face, input);
  e.hb_subset_input_destroy(input);
  if (!sub) { e.hb_face_destroy(face); e.free(ptr); throw new Error("無法讀取這個字型檔"); }
  const rb = e.hb_face_reference_blob(sub);
  const off = e.hb_blob_get_data(rb, 0), len = e.hb_blob_get_length(rb);
  const out = heap().slice(off, off + len);
  e.hb_blob_destroy(rb); e.hb_face_destroy(sub); e.hb_face_destroy(face); e.free(ptr);
  if (len < 100) throw new Error("這個字型裡找不到網站用到的字");
  return out;
};
