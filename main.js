document.getElementById("year").textContent = new Date().getFullYear();

const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Offre de lancement : l'encart disparaît tout seul après sa date de fin
document.querySelectorAll('.promo[data-until]').forEach(function (el) {
  if (new Date() > new Date(el.dataset.until + 'T23:59:59')) el.remove();
});

// Après la fin de l'offre « maquette offerte », les boutons reprennent un libellé neutre
document.querySelectorAll('[data-offer-end]').forEach(function (el) {
  if (new Date() > new Date(el.dataset.offerEnd + 'T23:59:59') && el.dataset.afterText) el.textContent = el.dataset.afterText;
});

// Suivi des contacts (Plausible et PostHog, sans cookie) : appels, e-mails, clics vers le devis.
function mesurer(nom, precisions) {
  var props = Object.assign({ page: location.pathname }, precisions);
  if (typeof window.plausible === "function") window.plausible(nom, { props: props });
  if (window.posthog && typeof window.posthog.capture === "function") window.posthog.capture(nom, precisions);
}
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  var href = a.getAttribute("href");
  if (href.indexOf("tel:") === 0) mesurer("Clic téléphone");
  else if (href.indexOf("mailto:") === 0) mesurer("Clic e-mail");
  else if (/(devis|quote|angebot)\.html$/.test(href)) mesurer("Clic devis");
});

// Nettoyage : efface les anciens cookies Google Analytics et le choix du bandeau, devenus inutiles (déc. 2026)
(function () {
  try { localStorage.removeItem("mkn-consent"); } catch (e) {}
  document.cookie.split(";").forEach(function (c) {
    var name = c.split("=")[0].trim();
    if (name.indexOf("_ga") === 0) {
      document.cookie = name + "=; Max-Age=0; path=/; domain=.mknstudio.fr";
      document.cookie = name + "=; Max-Age=0; path=/";
    }
  });
})();
