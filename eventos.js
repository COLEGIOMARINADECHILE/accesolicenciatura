"use strict";
const el = id => document.getElementById(id);
const fresh = () => crypto.randomUUID().replace(/-/g, "");
const defaultType = "Ceremonia de transición de 8° básico";
let pin = localStorage.getItem("ceremonias.pin") || "";
let events = [], admin = false, selected = "", tickets = [], batch = fresh(), stream, busy = false;
const url = localStorage.getItem("ceremonias.url") || window.CONFIG.APPS_SCRIPT_URL;
async function api(action, body = {}) {
  if (!url) throw Error("Abre Configurar conexión y pega la URL de Eventos.");
  let response;
  for (let k = 0; ; k++) {     // el servidor de Google a veces tarda en despertar: se reintenta antes de rendirse (solo lecturas)
    try { response = await fetch(url, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({action, pin, ...body})}); break; }
    catch (e) { if (action !== "event_list" || k >= 2) throw Error("No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo."); await new Promise(r => setTimeout(r, 1500 * (k + 1))); }
  }
  const data = await response.json();
  if (!data.ok) throw Error(data.error || "No se pudo completar la operación.");
  return data;
}
async function run(task) {
  if (busy) return;
  busy = true;
  el("status").textContent = "Procesando…";
  el("desk").inert = el("login").inert = true;
  try { el("status").textContent = await task() || ""; }
  catch (error) {
    el("status").textContent = error.message;
    if (/PIN incorrecta|desactivada/i.test(error.message)) { localStorage.removeItem("ceremonias.pin"); setTimeout(() => location.replace("index.html"), 1200); }
  }
  finally { busy = false; el("desk").inert = el("login").inert = false; }
}
let model="", previewVersion=0;
function preview() {
  el("pType").textContent = el("type").value || defaultType;
  const d = el("day").value;
  const date = d ? fechaLarga(d) : "";
  el("pDate").textContent = [date,el("time").value].filter(Boolean).join(" · ");
  el("pPlace").textContent = el("place").value;
  const version=++previewVersion;
  ceremonyCard({...Object.fromEntries(["type","day","time","place"].map(k=>[k,el(k).value])),...qrOpts(),font:el("fontSel").value,...txtOpts()},model,null,"").then(c=>{
    if(version===previewVersion) el("artPreview").replaceChildren(c);
  }).catch(()=>{if(version===previewVersion) el("artPreview").textContent="No se pudo mostrar la vista previa.";});
}
const txtOpts = () => ({pre:el("pre").value.trim(), post:el("post").value.trim(), vel:el("vel").value, tinta:el("tinta").value});
for (const k of ["pre","post","vel","tinta"]) el(k).addEventListener("input", () => preview());
const qrOpts = () => ({qr:el("qr").checked, max:Math.max(1,Math.min(20,parseInt(el("max").value,10)||2))});
function syncQr() { el("generalBox").hidden = el("qr").checked; }
function report() {
  const groups = new Map();
  let used = 0;
  for (const t of tickets) {
    const g = groups.get(t.student) || {name:t.name, total:0, used:0};
    g.total++; if (t.used) { g.used++; used++; }
    groups.set(t.student,g);
  }
  const avg = groups.size ? (used/groups.size).toLocaleString("es-CL",{maximumFractionDigits:2}) : "0";
  el("metric").textContent = avg+" invitados por estudiante · "+used+" ingresos · "+groups.size+" estudiantes";
  el("rows").replaceChildren();
  for (const [code,g] of groups) {
    const row = el("rows").insertRow();
    for (const value of [g.name+" ("+code+")",g.total,g.used]) row.insertCell().textContent = value;
  }
  el("print").disabled = !tickets.length;
}
function stopCamera() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null; el("video").hidden = true; el("video").srcObject = null; el("camera").textContent = "Leer QR";
}
async function openEvent(id) {
  el("artPreview").hidden=false; stopCamera(); tickets = []; selected = id || fresh();
  const meta = events.find(e=>e.id===id);
  model="";el("modelFile").value="";el("saveModel").disabled=true;
  el("fullPanel").hidden=!meta;el("fullPanel").href=meta ? "index.html?evento="+id : "";
  el("fullPanel").textContent="Abrir panel completo · "+(meta?.type || "");
  el("modelTools").hidden=!meta || !admin;
  for (const k of ["type","day","time","place"]) el(k).value = meta?.[k] || (k==="type" ? defaultType : "");
  el("fontSel").value = meta?.font || ""; el("pre").value = meta?.pre || ""; el("post").value = meta?.post || ""; el("vel").value = String(meta?.vel ?? 2); el("tinta").value = meta?.tinta || ""; pintaSugerencias(); pintaFuentes(); el("delEvent").hidden = !meta || !admin;
  el("qr").checked = meta ? meta.qr !== false : true; el("max").value = meta?.max || 2; syncQr();
  el("events").value = id || "";
  el("editor").hidden = !admin; el("issue").hidden = el("report").hidden = true;
  el("check").hidden = !meta || !meta.oldTickets; el("preview").hidden = !admin && !meta;
  el("code").value = el("people").value = el("result").textContent = "";
  batch = fresh(); preview();
  if (meta && admin) {
    const data = await api("event_detail",{id}); tickets = data.tickets;
    model=data.model || ""; libSel=""; el("cardStyle").value=model.startsWith("data:") ? "" : (model || "coleccion:costa"); preview(); el("report").hidden=!tickets.length; report();
  }
}
const ART = {"coleccion:costa":"costa-8.png","coleccion:hortensias":"hortensias-8.png"};
const coverOf = e => e.cover || ART[e.model] || (/licenciatura/i.test(e.type) ? "portada-licenciatura.jpg" : /transici|8[º°]|octavo/i.test(e.type) ? "portada-transicion.jpg" : "portada-general.jpg");
/* Portada de cada ceremonia = la imagen que se guardó para su invitación (miniatura liviana guardada en el servidor). */
async function coverThumb(data) {
  const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(Error("imagen")); i.src = data; });
  const W = 480, H = 360, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s; g.drawImage(img, (W - w) / 2, 0, w, h);   // alineada arriba (título y arte)
  let q = .72, u = c.toDataURL("image/jpeg", q); while (u.length > 45000 && q > .3) { q -= .08; u = c.toDataURL("image/jpeg", q); } return u;
}
async function backfillCovers(list) {      // ceremonias guardadas antes de esta mejora: se genera su portada una sola vez
  for (const {e, im} of list.slice(0, 8)) {
    try { const d = await api("event_detail", {id: e.id}); if (!/^data:image\//.test(d.model || "")) continue; const t = await coverThumb(d.model); await api("event_cover", {id: e.id, thumb: t}); e.cover = t; im.src = t; }
    catch (err) { break; }
  }
}function showManage(on) {   // «manage» (editar / crear ceremonias) solo existe para el administrador
  el("libModels").hidden = on || !admin; on = on && admin; if (on && !(history.state && history.state.manage)) history.pushState({manage:1},""); el("manage").hidden = !on; el("gallery").hidden = on; el("hero").hidden = on;
  if (!on) stopCamera();
}
function buildGallery() {
  const box = el("gallery"), today = new Date().toISOString().slice(0, 10); box.replaceChildren();
  const sorted = [...events].sort((a, b) => { const fa = a.day >= today, fb = b.day >= today; return fa !== fb ? (fa ? -1 : 1) : (fa ? a.day.localeCompare(b.day) : b.day.localeCompare(a.day)); });
  function card(href, image, title, info, place, chip, chipClass, past, editId, note) {
    const wrap = document.createElement("div"); wrap.className = "evWrap";
    const a = document.createElement("a"); a.className = "evCard" + (past ? " pasada" : ""); a.href = href;
    const img = document.createElement("img"); img.src = image; img.alt = ""; img.loading = "lazy";
    const shade = document.createElement("div"); shade.className = "shade";
    const txt = document.createElement("div"); txt.className = "txt";
    if (chip) { const s = document.createElement("span"); s.className = "chip " + (chipClass || ""); s.textContent = chip; txt.append(s); }
    const h = document.createElement("h2"); h.textContent = title; const p = document.createElement("p"); p.textContent = [info, place].filter(Boolean).join(" · ");
    const nt = document.createElement("span"); nt.className = "note"; nt.textContent = note || "";
    const go = document.createElement("span"); go.className = "go"; go.textContent = "Entrar →";
    txt.append(h, p); if (note) txt.append(nt); txt.append(go); a.append(img, shade, txt); wrap.append(a);
    if (admin && editId !== undefined) { const b = document.createElement("button"); b.type = "button"; b.className = "evEdit"; b.textContent = "⚙ Editar"; b.onclick = () => run(async () => { await openEvent(editId); showManage(true); }); wrap.append(b); }
    box.append(wrap); return img;
  }
  const faltan = [];
  for (const e of sorted) {
    const past = e.day < today, when = fechaLarga(e.day);
    const im = card("index.html?evento=" + encodeURIComponent(e.id), coverOf(e), e.type, when + (e.time ? " · " + e.time + " h" : ""), e.place,
      e.day === today ? "Hoy" : past ? "Realizada" : "Próxima", e.day === today ? "hoy" : past ? "" : "prox", past, e.id, e.qr === false ? "Invitación general · para " + (e.max || 2) + " personas" : "");
    if (admin && e.img && !e.cover) faltan.push({e, im});
  }
  backfillCovers(faltan);
  card("index.html?evento=original", "portada-licenciatura.jpg", "Licenciatura 2026", "Ceremonia original", "Control de ingreso de la licenciatura", "Original", "", false, undefined);
  if (admin) {
    const nw = document.createElement("button"); nw.type = "button"; nw.className = "evNew"; nw.innerHTML = "<span><b>+</b>Nueva ceremonia</span>";
    nw.onclick = () => run(async () => { await openEvent(""); showManage(true); });
    const wrap = document.createElement("div"); wrap.className = "evWrap"; wrap.append(nw); box.append(wrap);
  }
}
async function load(preferred) {
  const data = await api("event_list"); events = data.events; admin = data.admin;
  el("events").replaceChildren(new Option(admin ? "Nueva ceremonia" : "Selecciona una ceremonia",""));
  for (const e of events) el("events").add(new Option(e.type+" · "+e.day+" · "+e.place,e.id));
  el("login").hidden = true; el("desk").hidden = false; el("create").hidden = !admin;
  el("register").textContent = data.role !== "orden" ? "Registrar ingreso" : "Validar invitación";
  localStorage.setItem("ceremonias.pin",pin);
  buildGallery(); libLoad().catch(()=>{});
  if (preferred && admin) { await openEvent(preferred); showManage(true); } else showManage(false);
}
el("backGallery").onclick = () => { if (history.state && history.state.manage) history.back(); else run(async () => { showManage(false); await load(); }); };
window.addEventListener("popstate", () => { if (!(history.state && history.state.manage) && !el("manage").hidden) run(async () => { showManage(false); await load(); }); });
el("logout").onclick = () => { localStorage.removeItem("ceremonias.pin"); };el("login").onsubmit = e => { e.preventDefault(); pin = el("pin").value; run(()=>load()); };
el("create").onclick = ()=>run(()=>openEvent(""));
el("events").onchange = ()=>run(()=>openEvent(el("events").value));
el("editor").oninput = () => { syncQr(); preview(); };
el("editor").onsubmit = e => { e.preventDefault(); run(async()=>{
  await api("event_save",{id:selected,create:!events.some(e=>e.id===selected),...Object.fromEntries(["type","day","time","place"].map(k=>[k,el(k).value])),...qrOpts(),font:el("fontSel").value,...txtOpts()});
  await load(selected); return "Ceremonia guardada.";
}); };
el("issue").oninput = ()=>{ batch = fresh(); };
el("issue").onsubmit = e => { e.preventDefault(); run(async()=>{
  const people = el("people").value.trim().split(/\r?\n/).filter(s=>s.trim()).map((s,i)=>{
    const a = s.split(";"); if(a.length !== 2) throw Error("Revisa la línea "+(i+1)+". Usa código; nombre.");
    return {code:a[0].trim(),name:a[1].trim()};
  });
  await api("event_issue",{id:selected,batch,people,count:+el("count").value});
  await openEvent(selected); return "Invitaciones guardadas y listas para imprimir.";
}); };
async function check(code) {
  el("result").textContent = "";
  const r = await api("event_check",{id:selected,code});
  el("result").textContent = r.message+" "+r.student;
  el("code").value = "";
  if (admin) { tickets = (await api("event_detail",{id:selected})).tickets; report(); }
}
el("check").onsubmit = e => { e.preventDefault(); stopCamera(); run(()=>check(el("code").value)); };
el("refresh").onclick = ()=>run(async()=>{ tickets = (await api("event_detail",{id:selected})).tickets; report(); return "Asistencia actualizada."; });
el("camera").onclick = ()=>run(async()=>{
  if (stream) { stopCamera(); return; }
  if (!window.jsQR || !navigator.mediaDevices) throw Error("Cámara no disponible. Ingresa el código impreso.");
  const video = el("video"), canvas = document.createElement("canvas"), ctx = canvas.getContext("2d",{willReadFrequently:true});
  stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
  const current = stream;
  video.srcObject = stream; video.hidden = false;
  try { await video.play(); } catch(e) { stopCamera(); throw e; }
  el("camera").textContent = "Detener cámara";
  function frame() {
    if (stream !== current) return;
    if (video.readyState >= 2 && !busy) {
      canvas.width = Math.min(video.videoWidth,640); canvas.height = Math.round(canvas.width*video.videoHeight/video.videoWidth);
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      const pixels = ctx.getImageData(0,0,canvas.width,canvas.height), qr = jsQR(pixels.data,pixels.width,pixels.height);
      if (qr) { stopCamera(); run(()=>check(qr.data)); return; }
    }
    setTimeout(frame,140);
  }
  frame();
});
window.addEventListener("pagehide",stopCamera);
el("print").onclick = ()=>run(async()=>{
  if (!window.qrcode) throw Error("No se pudo cargar el generador QR. Revisa la conexión.");
  const meta = events.find(e=>e.id===selected);
  const pages = document.createDocumentFragment();
  for (const t of tickets) {
    const article = document.createElement("article"); article.className="ticket";
    const logo = el("preview").querySelector("img").cloneNode();
    article.append(logo);
    function line(tag,value){ const node = document.createElement(tag); node.textContent=value; article.append(node); }
    line("small","Colegio Marina de Chile"); line("h2",meta.type);
    line("p",meta.day.split("-").reverse().join("/")+" · "+meta.time); line("strong",meta.place);
    line("p",t.name+" · Invitación "+t.number);
    const qr = qrcode(0,"M"); qr.addData(t.code); qr.make();
    const box = document.createElement("div"); box.innerHTML=qr.createSvgTag(4,16); article.append(box); line("small",t.code);
    pages.append(article);
  }
  el("paper").replaceChildren(pages); window.print();
});
// El acceso (PIN) es siempre la primera pantalla: sin sesión se vuelve a index.html.
if (pin) run(()=>load()); else location.replace("index.html");

el("modelFile").onchange=()=>run(async()=>{
  const file=el("modelFile").files[0]; if(!file) return;
  if(!["image/jpeg","image/png"].includes(file.type)) throw Error("Selecciona una imagen PNG o JPG.");
  const image=await createImageBitmap(file);
  const scale=Math.min(1,1200/image.width,1500/image.height);
  const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
  const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);image.close();
  const data=c.toDataURL("image/jpeg",.78);
  if(data.length>1000000) throw Error("La imagen es demasiado pesada. Prueba una versión de menor resolución.");
  model=data;el("cardStyle").value="";el("saveModel").disabled=false;preview();return "Revisa el diseño y pulsa Guardar modelo.";
});
async function saveModel(value){
  const thumb = /^data:image\//.test(value) ? await coverThumb(value).catch(()=>"") : "";
  await api("event_model",{id:selected,image:value,thumb});model=value;el("cardStyle").value=value.startsWith("data:") ? (libSel||"") : (value || "coleccion:costa");el("modelFile").value="";el("saveModel").disabled=true;preview();return "Modelo guardado para este evento.";
}
el("saveModel").onclick=()=>run(()=>saveModel(model));
el("defaultModel").onclick=()=>run(()=>saveModel(""));
el("cardStyle").onchange=()=>{const v=el("cardStyle").value;el("modelFile").value="";if(v.startsWith("lib:")){libSel=v;run(async()=>{model=(await api("modelo_get",{id:v.slice(4)})).img;el("saveModel").disabled=false;preview();return "Revisa el diseño y pulsa Guardar modelo.";});return;}libSel="";model=v;el("saveModel").disabled=false;preview();};
/* ───────── Biblioteca general de modelos de invitación ───────── */
let libItems = [], libSel = "";
async function libLoad() {
  if (!admin) return;
  libItems = (await api("modelo_list")).items;
  el("libGrid").replaceChildren(...libItems.map(m => { const d = document.createElement("div"); d.className = "libItem"; const i = document.createElement("img"); i.src = m.thumb; i.alt = m.nombre; const b = document.createElement("b"); b.textContent = m.nombre; const x = document.createElement("button"); x.type = "button"; x.className = "secondary"; x.textContent = "Eliminar"; x.onclick = () => { if (confirm("¿Eliminar el modelo «" + m.nombre + "»? Las ceremonias que ya lo usan no cambian.")) run(async () => { await api("modelo_del", { id: m.id }); await libLoad(); return "Modelo eliminado."; }); }; d.append(i, b, x); return d; }));
  const keep = el("cardStyle").value;
  el("libOpts").replaceChildren(...libItems.map(m => new Option(m.nombre, "lib:" + m.id))); el("libOpts").hidden = !libItems.length;
  if ([...el("cardStyle").options].some(o => o.value === keep)) el("cardStyle").value = keep;
}
async function procImagen(file, maxW, maxH, q) {
  const image = await createImageBitmap(file), s = Math.min(1, maxW / image.width, maxH / image.height);
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(image.width * s)); c.height = Math.max(1, Math.round(image.height * s));
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(image, 0, 0, c.width, c.height); image.close();
  return c.toDataURL("image/jpeg", q);
}
const nombreDe = f => f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "Modelo";
async function subirModelos(files) {
  const list = [...files].filter(f => ["image/jpeg", "image/png"].includes(f.type));
  if (!list.length) { el("status").textContent = "Elige imágenes PNG o JPG."; return; }
  run(async () => {
    let ok = 0; const fallos = [];
    for (const [i, f] of list.entries()) {
      el("libProg").textContent = `Subiendo ${i + 1} de ${list.length}: ${f.name}…`;
      try {
        const image = await procImagen(f, 1200, 1500, .78); if (image.length > 1000000) throw Error("demasiado pesada");
        await api("modelo_add", { nombre: nombreDe(f), image, thumb: await procImagen(f, 240, 320, .7) }); ok++;
      } catch (e) { fallos.push(f.name + " (" + e.message + ")"); if (/12 modelos/.test(e.message)) break; }
    }
    el("libFile").value = ""; el("libProg").textContent = ""; await libLoad();
    return `✔ ${ok} modelo${ok === 1 ? "" : "s"} subido${ok === 1 ? "" : "s"}.` + (fallos.length ? " No se pudieron subir: " + fallos.join("; ") : "");
  });
}
el("libFile").onchange = () => subirModelos(el("libFile").files);
for (const ev of ["dragenter", "dragover"]) el("libDrop").addEventListener(ev, e => { e.preventDefault(); el("libDrop").classList.add("over"); });
for (const ev of ["dragleave", "drop"]) el("libDrop").addEventListener(ev, e => { e.preventDefault(); el("libDrop").classList.remove("over"); });
el("libDrop").addEventListener("drop", e => subirModelos(e.dataTransfer.files));
/* ───────── Estilo de letra y eliminar ceremonia ───────── */
function pintaFuentes() {
  const sel = el("fontSel").value;
  el("fontGrid").replaceChildren(...Object.entries(window.ESTILOS_LETRA).map(([k, e]) => {
    const d = document.createElement("div"); d.className = "fontOpt" + ((sel || "clasico") === k ? " on" : ""); d.tabIndex = 0; d.setAttribute("role", "button");
    const b = document.createElement("b"); b.textContent = "Ceremonia 2026"; b.style.fontFamily = e.head || e.body; const s = document.createElement("b"); s.textContent = "Transición"; s.style.fontFamily = e.script; s.style.fontSize = "1.5rem";
    const i = document.createElement("i"); i.textContent = e.nombre; d.append(s, b, i);
    d.onclick = d.onkeydown = ev => { if (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return; ev.preventDefault(); el("fontSel").value = k === "clasico" ? "" : k; pintaFuentes(); preview(); };
    return d;
  }));
}
el("delEvent").onclick = () => {
  const m = events.find(e => e.id === selected); if (!m) return;
  const t = prompt("Vas a ELIMINAR la ceremonia «" + m.type + "» con todas sus invitaciones y registros de ingreso. Esto no se puede deshacer.\n\nEscribe ELIMINAR para confirmar:");
  if (t !== "ELIMINAR") { el("status").textContent = "No se eliminó nada."; return; }
  run(async () => { await api("event_delete", { id: selected, confirm: "ELIMINAR" }); await load(); return "Ceremonia eliminada."; });
};
pintaFuentes();

/* ───────── Sugerencias de textos formales según el tipo de ceremonia ───────── */
const SUGERENCIAS = [
  { re: /licenciatura|graduaci[oó]n|titulaci[oó]n|egreso/i, pre: ["La Dirección y la comunidad educativa del Colegio Marina de Chile tienen el honor de invitar a usted y su familia {a}", "Con profunda alegría invitamos a usted y a su familia {a}", "Tenemos el agrado de invitar a usted y a su familia {a}"], post: ["Será un honor contar con su presencia para celebrar este importante logro", "Esperamos acompañarlos en este momento tan significativo", "Su presencia hará más especial esta celebración"] },
  { re: /transici[oó]n|8[º°]|octavo|enseñanza media|ense[ñn]anza media/i, pre: ["Con gran alegría invitamos a usted y a su familia {a}", "El Colegio Marina de Chile invita cordialmente a la familia {a}", "Tenemos el agrado de invitar a usted y a su familia {a}"], post: ["Celebremos juntos el paso a la enseñanza media", "Los esperamos para compartir este importante paso", "Será un honor contar con su presencia"] },
  { re: /premiaci[oó]n|reconocimiento|distinci[oó]n|excelencia/i, pre: ["Tenemos el honor de invitar a usted y a su familia {a}", "El Colegio Marina de Chile invita cordialmente a la comunidad {a}", "Con orgullo invitamos a usted y su familia {a}"], post: ["Reconoceremos el esfuerzo y la dedicación de nuestros estudiantes", "Su presencia enaltecerá esta jornada", "Será un honor contar con su compañía"] },
  { re: /aniversario|cumplea[ñn]os|a[ñn]os del colegio/i, pre: ["El Colegio Marina de Chile se complace en invitar a la comunidad {a}", "Con especial cariño invitamos a la familia marinista {a}"], post: ["Celebremos juntos nuestra historia y nuestro futuro", "Será un honor compartir este día con ustedes"] },
  { re: /navidad|fin de a[ñn]o|clausura|cierre/i, pre: ["Con alegría invitamos a usted y a su familia {a}", "El Colegio Marina de Chile invita cordialmente a la comunidad {a}"], post: ["Compartamos juntos el cierre de este año escolar", "Los esperamos para celebrar un año de aprendizajes"] },
  { re: /acto|c[ií]vico|conmemoraci[oó]n|d[ií]a de|semana/i, pre: ["El Colegio Marina de Chile invita cordialmente a la comunidad educativa {a}", "Tenemos el agrado de invitar a usted y su familia {a}"], post: ["Su presencia es muy importante para nosotros", "Los esperamos con mucho gusto"] },
  { re: /.*/, pre: ["Invitamos cordialmente a la familia {a}", "Tenemos el agrado de invitar a usted y a su familia {a}", "El Colegio Marina de Chile invita a la comunidad {a}"], post: ["Esperamos contar con su presencia", "Será un honor contar con ustedes", "Celebremos juntos este momento"] }
];
const MASCULINOS = /^\s*(acto|aniversario|encuentro|festival|evento|campeonato|desfile|concierto|taller|d[ií]a|paseo|torneo)\b/i;
function pintaSugerencias() {
  const tipo = el("type").value || "", conj = SUGERENCIAS.find(s => s.re.test(tipo)), art = MASCULINOS.test(tipo) ? "al" : "a la";
  for (const [campo, lista] of [["pre", conj.pre], ["post", conj.post]]) {
    const box = el(campo + "Chips"), nodos = lista.map(t => {
      const txt = t.replace("{a}", art), b = document.createElement("button"); b.type = "button"; b.textContent = txt;
      b.onclick = () => { el(campo).value = txt; el(campo).dispatchEvent(new Event("input")); el(campo).focus(); }; return b;
    });
    const c = document.createElement("button"); c.type = "button"; c.className = "clr"; c.textContent = "Quitar texto";
    c.onclick = () => { el(campo).value = ""; el(campo).dispatchEvent(new Event("input")); }; box.replaceChildren(...nodos, c);
  }
}
el("type").addEventListener("input", pintaSugerencias); pintaSugerencias();
