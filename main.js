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

// Suivi des contacts (GA4) : appels, e-mails, clics vers le devis.
// gtag n'existe que si le visiteur a accepté la mesure d'audience : sinon, rien n'est envoyé.
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href]");
  if (!a || typeof window.gtag !== "function") return;
  var href = a.getAttribute("href");
  if (href.indexOf("tel:") === 0) window.gtag("event", "clic_telephone", { page: location.pathname });
  else if (href.indexOf("mailto:") === 0) window.gtag("event", "clic_email", { page: location.pathname });
  else if (/(devis|quote|angebot)\.html$/.test(href)) window.gtag("event", "clic_devis", { page: location.pathname });
});
