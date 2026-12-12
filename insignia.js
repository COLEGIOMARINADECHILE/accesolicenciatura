/* Insignia de la portada: usa la guardada en este equipo al instante y la actualiza desde el servidor. */
(function () {
  const K = "ceremonias.portada";
  const imgs = () => { const l = [...document.querySelectorAll("img[data-ins], img[src='logo.png']")].filter(i => !i.closest("#preview")); l.forEach(i => i.setAttribute("data-ins", "1")); return l; };
  const apply = d => imgs().forEach(i => { const n = d || "logo.png"; if (i.getAttribute("src") !== n) i.src = n; });
  window.__insApply = d => { if (d) localStorage.setItem(K, d); else localStorage.removeItem(K); apply(d); };
  apply(localStorage.getItem(K));
  const url = localStorage.getItem("ceremonias.url") || (window.CONFIG && CONFIG.APPS_SCRIPT_URL);
  if (url) fetch(url + (url.includes("?") ? "&" : "?") + "action=insignia_portada").then(r => r.json()).then(j => { if (j && j.ok) window.__insApply(j.img || ""); }).catch(() => {});
})();