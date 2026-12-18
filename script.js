/* LUZTEN: datos de contacto y movimiento de la página */

/* ================= CONFIGURACIÓN =================
   whatsapp: número con indicativo de país, sin "+", espacios ni guiones.
             Ejemplo: "573001234567"
   instagram: usuario sin "@". Ejemplo: "luz__ten"
   sitio: la dirección de la página, sin "/" al final.
   Con WhatsApp puesto, los botones de pedido abren WhatsApp con el
   mensaje de la camisa elegida y el enlace a su foto, que WhatsApp
   muestra como vista previa. Sin WhatsApp, abren el Instagram.
================================================== */
const LUZTEN = {
  whatsapp: "573122308430",
  instagram: "luz__ten",
  sitio: "https://luzten.github.io"
};

/* Contacto */
(function () {
  const wa = (LUZTEN.whatsapp || "").replace(/\D/g, "");
  const ig = (LUZTEN.instagram || "").replace(/^@/, "").trim();
  const profile = ig ? "https://www.instagram.com/" + encodeURIComponent(ig) + "/" : "";
  const sitio = (LUZTEN.sitio || "").replace(/\/+$/, "");
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    let text = a.dataset.wa;
    /* En cada camisa, el mensaje lleva el enlace a su foto */
    const item = a.closest(".rack-item");
    if (item && item.dataset.slug && sitio) text += "\n" + sitio + "/camisa/" + item.dataset.slug + "/";
    if (wa) a.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(text);
    else if (profile) a.href = profile;
    else return;
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (wa) {
    document.getElementById("wa-main").hidden = false;
    /* Botón flotante de WhatsApp: se esconde mientras el perchero ocupa la pantalla o se ve el cierre */
    const fab = document.getElementById("wa-fab");
    fab.hidden = false;
    const rackEl = document.querySelector(".rack");
    const ctaEl = document.getElementById("pedido");
    const toggleFab = function () {
      const r = rackEl.getBoundingClientRect();
      const c = ctaEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const intro = document.getElementById("coleccion").getBoundingClientRect();
      const pinned = Math.min(r.top, intro.top) < vh && r.bottom > vh - 100;
      const ctaVisible = c.top < vh * 0.6 && c.bottom > 0;
      fab.classList.toggle("is-away", pinned || ctaVisible || window.scrollY < 120);
    };
    window.addEventListener("scroll", toggleFab, { passive: true });
    window.addEventListener("resize", toggleFab);
    toggleFab();
  }
  if (ig) {
    const igMain = document.getElementById("ig-main");
    igMain.href = profile;
    igMain.hidden = false;
    if (wa) igMain.className = "btn btn-line";
    const foot = document.getElementById("ig-foot");
    foot.textContent = "Instagram @" + ig;
    foot.href = profile;
    foot.hidden = false;
  }
  if (wa || ig) document.getElementById("soon-line").hidden = true;
  document.getElementById("year").textContent = new Date().getFullYear();
})();

/* Movimiento: el perchero avanza al bajar, con inercia suave,
   y cada camisa gira bajo la luz para mostrar su espalda */
(function () {
  const root = document.documentElement;
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector(".hero");
  const rack = document.querySelector(".rack");
  const sticky = rack.querySelector(".rack-sticky");
  const track = rack.querySelector(".rack-track");
  const counter = rack.querySelector(".rack-count");
  const bar = rack.querySelector(".rack-bar span");
  const steps = document.querySelector(".steps");
  const items = Array.prototype.slice.call(track.querySelectorAll(".rack-item")).map(function (el) {
    return { el: el, flip: el.querySelector(".flip"), btn: el.querySelector(".flip-btn"), m: 0, mt: 0, back: null };
  });

  let motion = root.classList.contains("js-motion");
  let dist = 0, hold = 0, queued = false, last = 0;
  /* Valores suavizados: siguen al scroll real con un pequeño retraso */
  const s = { sc: null, y: null, sp: null };

  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  function ease(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }

  /* Calcula cuánto alto ocupan los textos del perchero para que la camisa use todo el resto */
  function fitCard() {
    if (!motion) { root.style.removeProperty("--chrome"); return; }
    const cs = getComputedStyle(sticky);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const head = rack.querySelector(".rack-head");
    const headBox = head ? head.offsetHeight + parseFloat(getComputedStyle(head).marginBottom) : 0;
    const foot = rack.querySelector(".rack-foot");
    const headH = headBox;
    const footH = foot.offsetHeight + parseFloat(getComputedStyle(foot).marginTop);
    let infoH = 0;
    items.forEach(function (it) {
      const card = it.el.querySelector(".card");
      infoH = Math.max(infoH, it.el.offsetHeight - card.offsetHeight);
    });
    root.style.setProperty("--chrome", Math.ceil(pad + headH + footH + infoH + 6) + "px");
  }

  function measure() {
    fitCard();
    if (!motion) { rack.style.height = ""; return; }
    const a = items[0].el, b = items[items.length - 1].el;
    dist = (b.offsetLeft + b.offsetWidth / 2) - (a.offsetLeft + a.offsetWidth / 2);
    hold = Math.round(window.innerHeight * 0.3);
    rack.style.height = (sticky.offsetHeight + hold + dist) + "px";
  }

  function reset() {
    rack.style.height = "";
    track.style.transform = "";
    bar.style.transform = "";
    hero.style.removeProperty("--py");
    hero.style.removeProperty("--bx");
    steps.style.removeProperty("--p");
    items.forEach(function (it) { it.el.style.removeProperty("--d"); });
    s.sc = s.y = s.sp = null;
  }

  function frame(now) {
    queued = false;
    const dt = last ? Math.min(50, now - last) : 16;
    last = now;
    const k = 1 - Math.exp(-dt / 130);
    const km = 1 - Math.exp(-dt / 150);
    let active = false;
    const vh = window.innerHeight;
    const vw = sticky.clientWidth;
    let x = 0, sc = 0;

    if (motion) {
      const tY = window.scrollY;
      const tSc = Math.max(0, -rack.getBoundingClientRect().top);
      const sr = steps.getBoundingClientRect();
      const tSp = clamp((vh * 0.85 - sr.top) / (sr.height * 0.9));
      if (s.sc === null) { s.sc = tSc; s.y = tY; s.sp = tSp; }
      s.sc += (tSc - s.sc) * k;
      s.y += (tY - s.y) * k;
      s.sp += (tSp - s.sp) * k;
      if (Math.abs(tSc - s.sc) > 0.15 || Math.abs(tY - s.y) > 0.15 || Math.abs(tSp - s.sp) > 0.0005) active = true;
      else { s.sc = tSc; s.y = tY; s.sp = tSp; }

      if (s.y < hero.offsetHeight + 200) {
        hero.style.setProperty("--py", (s.y * 0.1).toFixed(2) + "px");
        hero.style.setProperty("--bx", (-s.y * 0.06).toFixed(2) + "px");
      }
      sc = s.sc;
      const moved = Math.min(dist, Math.max(0, sc - hold));
      x = -moved;
      const p = dist ? moved / dist : 0;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      bar.style.transform = "scaleX(" + (Math.min(sc, hold + dist) / (hold + dist)).toFixed(4) + ")";
      const label = (Math.round(p * (items.length - 1)) + 1) + " de " + items.length;
      if (counter.textContent !== label) counter.textContent = label;
      steps.style.setProperty("--p", s.sp.toFixed(4));
    }

    const flipRange = Math.max(220, vw * 0.26);
    items.forEach(function (it, i) {
      let auto = 0;
      if (motion) {
        const c = it.el.offsetLeft + x + it.el.offsetWidth / 2;
        const off = c - vw / 2;
        it.el.style.setProperty("--d", clamp(Math.abs(off) / (vw * 0.55)).toFixed(4));
        auto = 180 * (i === 0 ? ease(sc / hold) : ease((flipRange - off) / flipRange));
        if (Math.abs(it.mt - it.m) > 0.3) { it.m += (it.mt - it.m) * km; active = true; }
        else it.m = it.mt;
      } else {
        it.m = it.mt;
      }
      const deg = auto + it.m;
      const lift = 1 - 0.045 * Math.abs(Math.sin(deg * Math.PI / 180));
      it.flip.style.transform = "rotateY(" + deg.toFixed(2) + "deg) scale(" + lift.toFixed(4) + ")";
      const norm = ((deg % 360) + 360) % 360;
      const back = norm > 90 && norm < 270;
      if (back !== it.back) {
        it.back = back;
        it.btn.textContent = back ? "Ver frente" : "Ver espalda";
        it.btn.setAttribute("aria-pressed", back ? "true" : "false");
      }
    });

    if (active) request();
    else last = 0;
  }

  function request() {
    if (!queued) { queued = true; window.requestAnimationFrame(frame); }
  }
  function refresh() { measure(); request(); }

  items.forEach(function (it) {
    it.btn.addEventListener("click", function () {
      it.mt = it.mt ? 0 : 180;
      request();
    });
  });

  /* Llevar a una camisa: desde la portada o desde un enlace como luzten.github.io/#jaguar */
  const slugs = items.map(function (it) { return it.el.dataset.slug; });
  function shirtFromHash() {
    let h = "";
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    return h ? slugs.indexOf(h) : -1;
  }
  function goToShirt(i, smooth) {
    const how = smooth ? "smooth" : "instant";
    if (motion) {
      const step = items.length > 1 ? dist / (items.length - 1) : 0;
      const target = rack.getBoundingClientRect().top + window.scrollY + hold + i * step;
      window.scrollTo({ top: target, behavior: how });
      if (!smooth) s.sc = s.y = s.sp = null;
    } else {
      const el = items[i].el;
      track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2, behavior: how });
      items[i].mt = 180;
      document.getElementById("coleccion").scrollIntoView({ behavior: how });
    }
    request();
  }
  /* Al entrar con un enlace a una camisa, se espera a que la página termine de acomodarse */
  let landing = shirtFromHash();
  function land() { if (landing >= 0) goToShirt(landing, false); }
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (type) {
    window.addEventListener(type, function () { landing = -1; }, { passive: true, once: true });
  });
  setTimeout(function () { landing = -1; }, 4000);
  document.addEventListener("click", function (e) {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const i = slugs.indexOf(a.getAttribute("href").slice(1));
    if (i < 0) return;
    e.preventDefault();
    landing = -1;
    if (history.replaceState) history.replaceState(null, "", "#" + slugs[i]);
    goToShirt(i, true);
  });
  window.addEventListener("hashchange", function () {
    const i = shirtFromHash();
    if (i >= 0) goToShirt(i, true);
  });

  /* Al llegar con el teclado a una camisa, el perchero la trae al centro */
  track.addEventListener("focusin", function (e) {
    if (!motion) return;
    const el = e.target.closest(".rack-item");
    if (!el) return;
    sticky.scrollLeft = 0;
    track.scrollLeft = 0;
    const i = items.findIndex(function (it) { return it.el === el; });
    const step = items.length > 1 ? dist / (items.length - 1) : 0;
    const target = rack.getBoundingClientRect().top + window.scrollY + hold + i * step;
    window.scrollTo({ top: target, behavior: "instant" });
  });

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", refresh);
  window.addEventListener("load", function () { refresh(); land(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { refresh(); land(); });
  const onChange = function () {
    motion = !mq.matches;
    root.classList.toggle("js-motion", motion);
    if (!motion) reset();
    refresh();
  };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
  else if (mq.addListener) mq.addListener(onChange);
  refresh();
  land();
})();

/* Entrada: la luz se enciende sobre el logo y después se muestra la página.
   Se salta al tocar, hacer clic, oprimir una tecla o mover la rueda del mouse. */
(function () {
  const root = document.documentElement;
  const el = document.getElementById("entrada");
  if (!el) return;
  if (!root.classList.contains("intro")) { el.remove(); return; }
  let done = false, started = false, tOut = 0;
  function end() { root.classList.remove("intro"); el.remove(); }
  function out() {
    if (done) return;
    done = true;
    clearTimeout(tOut);
    root.classList.remove("intro-hold");
    if (!started) { end(); return; }
    el.classList.add("out");
    setTimeout(end, 720);
  }
  function go() {
    if (done || started) return;
    started = true;
    el.classList.add("go");
    tOut = setTimeout(out, 1350);
  }
  /* Espera la letra del logo (máximo 0,7 s) para que no cambie a mitad del encendido */
  let font = Promise.resolve();
  try { if (document.fonts && document.fonts.load) font = document.fonts.load('italic 900 1em "Exo 2"'); } catch (e) {}
  Promise.race([font.catch(function () {}), new Promise(function (r) { setTimeout(r, 700); })]).then(go);
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (type) {
    window.addEventListener(type, out, { passive: true, once: true });
  });
})();

/* Visor "Ver de cerca": fotos grandes de cada camisa con lupa */
(function () {
  const dlg = document.getElementById("zoom");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const root = document.documentElement;
  root.classList.add("has-zoom");
  const track = document.querySelector(".rack-track");
  const stage = document.getElementById("zoom-stage");
  const img = document.getElementById("zoom-img");
  const nameEl = document.getElementById("zoom-name");
  const editionEl = document.getElementById("zoom-edition");
  const descEl = document.getElementById("zoom-desc");
  const waEl = document.getElementById("zoom-wa");
  const views = Array.prototype.slice.call(dlg.querySelectorAll(".zoom-view"));
  const labels = { espalda: "espalda", estampado: "estampado de cerca", frente: "frente", etiqueta: "etiqueta", tela: "tela de cerca" };
  let slug = "", name = "", current = 0, pushed = false, opener = null;
  let zoomed = false, scale = 2, down = null;

  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  function src(view) { return "img/cerca/" + slug + "-" + view + ".webp"; }

  function show(i) {
    current = (i + views.length) % views.length;
    const view = views[current].dataset.view;
    views.forEach(function (b, k) { b.setAttribute("aria-pressed", k === current ? "true" : "false"); });
    zoomOut();
    /* Las fotos de detalle se agrandan un poco en pantallas grandes para llenar el visor */
    stage.classList.toggle("is-detail", view === "estampado" || view === "etiqueta" || view === "tela");
    const next = src(view);
    img.alt = "Camisa " + name + ", " + labels[view];
    if (img.getAttribute("src") !== next) {
      img.classList.add("is-loading");
      img.src = next;
    }
  }
  img.addEventListener("load", function () { img.classList.remove("is-loading"); });
  img.addEventListener("error", function () { img.classList.remove("is-loading"); });

  function open(item) {
    slug = item.dataset.slug;
    name = item.querySelector("h3").textContent;
    nameEl.textContent = name;
    editionEl.textContent = item.querySelector(".edition").textContent;
    descEl.textContent = item.querySelector(".rack-info p").textContent;
    const buy = item.querySelector(".rack-btns .btn-cream");
    waEl.href = buy.href;
    waEl.target = buy.target || "";
    waEl.rel = buy.rel || "";
    views.forEach(function (b) { b.querySelector("img").src = src(b.dataset.view); });
    stage.classList.remove("used");
    opener = document.activeElement;
    show(0);
    dlg.showModal();
    root.classList.add("zoom-open");
    /* El botón "atrás" del celular cierra el visor en vez de salir de la página */
    try { history.pushState({ luztenZoom: true }, ""); pushed = true; } catch (e) { pushed = false; }
  }
  function close() { if (dlg.open) dlg.close(); }

  dlg.addEventListener("close", function () {
    root.classList.remove("zoom-open");
    zoomOut();
    if (pushed) { pushed = false; history.back(); }
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  });
  window.addEventListener("popstate", function () {
    if (dlg.open) { pushed = false; dlg.close(); }
  });

  track.addEventListener("click", function (e) {
    const card = e.target.closest(".card");
    if (!card) return;
    open(card.closest(".rack-item"));
  });
  dlg.querySelector(".zoom-close").addEventListener("click", close);
  /* Clic fuera del visor (en computador) lo cierra */
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  views.forEach(function (b, k) { b.addEventListener("click", function () { show(k); }); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { show(current + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { show(current - 1); e.preventDefault(); }
  });

  /* Lupa: un toque o clic acerca donde se tocó. Acercada, la foto sigue al mouse o al dedo.
     Sin acercar, deslizar el dedo a los lados cambia de foto. */
  let originX = .5, originY = .5;
  function setOrigin(e) {
    const r = stage.getBoundingClientRect();
    const w = img.offsetWidth, h = img.offsetHeight;
    if (!w || !h) return;
    originX = clamp((e.clientX - r.left - img.offsetLeft) / w);
    originY = clamp((e.clientY - r.top - img.offsetTop) / h);
    img.style.transformOrigin = (originX * 100).toFixed(2) + "% " + (originY * 100).toFixed(2) + "%";
  }
  function zoomIn(e) {
    const shown = img.offsetWidth;
    if (!shown || !img.naturalWidth) return;
    scale = Math.max(1.6, Math.min(2.6, 2 * img.naturalWidth / shown));
    setOrigin(e);
    zoomed = true;
    stage.classList.add("is-zoomed", "used");
    img.style.transform = "scale(" + scale.toFixed(3) + ")";
  }
  function zoomOut() {
    zoomed = false;
    stage.classList.remove("is-zoomed");
    img.style.transform = "";
  }
  stage.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") zoomOut(); });
  stage.addEventListener("pointermove", function (e) {
    if (zoomed && (e.pointerType === "mouse" || down)) setOrigin(e);
  });
  stage.addEventListener("pointerdown", function (e) {
    down = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== "mouse") { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
  });
  stage.addEventListener("pointerup", function (e) {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) + Math.abs(dy) <= 10) {
      if (zoomed) zoomOut(); else zoomIn(e);
    } else if (!zoomed && e.pointerType !== "mouse" && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      stage.classList.add("used");
      show(current + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener("pointercancel", function () { down = null; });
})();
