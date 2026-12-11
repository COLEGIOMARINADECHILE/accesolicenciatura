"use strict";
(() => {
  const panel = document.querySelector("[data-conexion]");
  const current = localStorage.getItem("ceremonias.url") || window.CONFIG?.APPS_SCRIPT_URL || "";
  panel.innerHTML = '<summary>Configurar conexión</summary><p>En el proyecto de Apps Script de Eventos, abre <b>Implementar → Administrar implementaciones</b> y copia la URL de <b>Aplicación web</b>.</p><label>Dirección de la aplicación web<input type="url" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" spellcheck="false"></label><button type="button">Guardar conexión</button><p role="status"></p>';
  panel.open = !current;
  const field = panel.querySelector("input");
  field.value = current;
  function save() {
    const value = field.value.trim();
    if (!/^https:\/\/script\.google\.com\/(?:a\/macros\/[a-z0-9.-]+\/s|macros\/s)\/[A-Za-z0-9_-]+\/exec\/?$/i.test(value)) {
      panel.querySelector('[role="status"]').textContent = "Pega la URL completa de la aplicación web de Eventos que termina en /exec.";
      field.focus();
      return;
    }
    try {
      localStorage.setItem("ceremonias.url", value.replace(/\/$/,""));
      if (current !== value) localStorage.removeItem("ceremonias.pin");
      location.reload();
    } catch {
      panel.querySelector('[role="status"]').textContent = "Este navegador impide guardar la conexión. Configura APPS_SCRIPT_URL en docs/config.js.";
    }
  }
  panel.querySelector("button").onclick = save;
  field.onkeydown = e => { if (e.key==="Enter") { e.preventDefault(); save(); } };
})();
