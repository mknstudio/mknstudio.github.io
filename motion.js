/* MKN Studio — micro-animations (déc. 2026). Voir motion.css.
   Aucune dépendance. Tout ce qui bouge est désactivé si « réduire les animations » est actif,
   et les effets liés à la souris ne s'activent qu'avec une vraie souris (pas sur mobile). */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var lang = (root.lang || "fr").slice(0, 2);
  var T = {
    fr: { top: "Revenir en haut de la page" },
    en: { top: "Back to top" },
    de: { top: "Nach oben" }
  }[lang] || { top: "Revenir en haut de la page" };

  /* ---------- 5 + 10. En-tête compact et bouton « retour en haut » ---------- */
  var header = d.querySelector(".site-header");
  var toTop = d.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", T.top);
  toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    var target = d.querySelector(".site-header .logo");
    if (target) target.focus({ preventScroll: true });
  });
  d.body.appendChild(toTop);

  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    toTop.classList.toggle("is-visible", y > window.innerHeight * 0.9);
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- 7. Menu déroulant ---------- */
  d.querySelectorAll(".nav-drop").forEach(function (drop) {
    var btn = drop.querySelector(".nav-drop-btn");
    if (!btn) return;
    function set(open) { btn.setAttribute("aria-expanded", open ? "true" : "false"); }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      set(btn.getAttribute("aria-expanded") !== "true");
    });
    d.addEventListener("click", function (e) { if (!drop.contains(e.target)) set(false); });
    drop.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); }
    });
    // Ordinateur : on referme quand le focus clavier quitte le menu
    drop.addEventListener("focusout", function (e) {
      if (!drop.contains(e.relatedTarget) && window.innerWidth > 1240) set(false);
    });
  });

  if (reduce) return;

  /* ---------- 4. Apparition au défilement ---------- */
  var REVEAL = [
    ".section-head", ".band-item", ".activity", ".work-text", ".browser", ".price", ".steps > li",
    ".towns-cols", ".apps > li", ".faq details", ".contact-grid > *",
    ".landing section > h2", ".service", ".checks > li", ".work-card", ".price-card",
    ".price-list", ".cta-band", ".landing .prose", ".peaks-rule"
  ].join(",");
  if ("IntersectionObserver" in window) {
    root.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add("is-in");
        var delay = parseInt(el.style.getPropertyValue("--reveal-delay"), 10) || 0;
        // Une fois apparu, on rend la main aux transitions propres de l'élément (survol, inclinaison)
        setTimeout(function () {
          el.removeAttribute("data-reveal");
          el.classList.remove("is-in");
          el.style.removeProperty("--reveal-delay");
        }, 900 + delay);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    var vh = window.innerHeight;
    d.querySelectorAll(REVEAL).forEach(function (el) {
      if (el.closest(".hero, .site-header, .site-footer, [data-reveal]")) return;
      // Ce qui est déjà visible au chargement ne clignote pas
      if (el.getBoundingClientRect().top < vh * 0.92) return;
      var i = 0, s = el.previousElementSibling;
      while (s && i < 5) { if (s.matches(REVEAL)) i++; s = s.previousElementSibling; }
      if (i) el.style.setProperty("--reveal-delay", i * 90 + "ms");
      el.setAttribute("data-reveal", "");
      io.observe(el);
    });
  }

  if (!mouse) return;

  /* ---------- 1. Boutons magnétiques ---------- */
  d.querySelectorAll(".btn-orange, .btn-primary").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      b.style.setProperty("--mx", (x * 6).toFixed(1) + "px");
      b.style.setProperty("--my", (y * 5).toFixed(1) + "px");
    });
    b.addEventListener("pointerleave", function () {
      b.style.removeProperty("--mx");
      b.style.removeProperty("--my");
    });
  });

  /* ---------- 2. Lumière sous le curseur ---------- */
  d.querySelectorAll(".price, .price-card, .service, .apps > li, .work-card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--sx", (e.clientX - r.left) + "px");
      c.style.setProperty("--sy", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- 3. Cartes inclinables (4° maximum, pour rester sobre) ---------- */
  d.querySelectorAll(".browser, .work-card").forEach(function (c) {
    c.setAttribute("data-tilt", "");
    var MAX = 4;
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      c.classList.add("is-tilting");
      c.style.setProperty("--ry", (px * MAX * 2).toFixed(2) + "deg");
      c.style.setProperty("--rx", (-py * MAX * 2).toFixed(2) + "deg");
    });
    c.addEventListener("pointerleave", function () {
      c.classList.remove("is-tilting");
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    });
  });

  /* ---------- 8. Curseur personnalisé ---------- */
  var dot = d.createElement("div"), ring = d.createElement("div");
  dot.className = "cursor-dot"; ring.className = "cursor-ring";
  dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  d.body.appendChild(dot); d.body.appendChild(ring);
  var mx = -100, my = -100, rx = -100, ry = -100, started = false;
  var HOVER = "a, button, summary, label, [role='button'], [data-tilt]";
  var TEXT = "input, textarea, select, [contenteditable]";
  var DARK = ".cta-band, .contact, .site-footer, .to-top";

  function loop() {
    rx += (mx - rx) * 0.2;
    ry += (my - ry) * 0.2;
    ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
    requestAnimationFrame(loop);
  }
  d.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    if (!started) {
      started = true; rx = mx; ry = my;
      root.classList.add("has-cursor");
      requestAnimationFrame(loop);
    }
    var t = e.target;
    root.classList.toggle("cursor-hidden", !!(t.closest && t.closest(TEXT)));
    root.classList.toggle("cursor-hover", !!(t.closest && t.closest(HOVER)));
    root.classList.toggle("cursor-dark", !!(t.closest && t.closest(DARK)));
  }, { passive: true });
  d.addEventListener("pointerdown", function () { root.classList.add("cursor-down"); });
  d.addEventListener("pointerup", function () { root.classList.remove("cursor-down"); });
  d.documentElement.addEventListener("mouseleave", function () { root.classList.add("cursor-hidden"); });
  d.documentElement.addEventListener("mouseenter", function () { root.classList.remove("cursor-hidden"); });
})();
