// devis.js — envoi de la demande de devis via Forminit (https://forminit.com), données hébergées dans l'UE (Irlande).
// L'identifiant du formulaire est public par conception (mode « Public » de Forminit).
// Tant que l'identifiant n'est pas renseigné, repli sur un e-mail pré-rempli (mailto).
(function () {
  "use strict";
  var FORM_ID = "uinemq8rc69"; // identifiant du formulaire Forminit → notification sur contact@mknstudio.fr
  var SDK_URL = "https://forminit.com/sdk/v1/forminit.js";
  var form = document.getElementById("devis-form");
  if (!form) return;
  var need = form.elements.besoin;
  var other = document.getElementById("field-other");
  var otherInput = form.elements.autre;
  var done = document.getElementById("form-done");
  var sent = document.getElementById("form-sent");
  var error = document.getElementById("form-error");
  var submitBtn = form.querySelector("button[type=submit]");

  function syncOther() {
    var isOther = need.value === "other";
    other.hidden = !isOther;
    otherInput.required = isOther;
  }
  need.addEventListener("change", syncOther);
  syncOther();

  function labelOf(el) {
    var l = form.querySelector('label[for="' + el.id + '"]');
    return l ? l.firstChild.textContent.trim().replace(/\s*\*$/, "") : el.name;
  }
  function valueOf(el) {
    if (el.tagName === "SELECT") return el.value ? el.options[el.selectedIndex].text : "";
    return el.value.trim();
  }
  function collect() {
    var fields = [];
    Array.prototype.forEach.call(form.querySelectorAll("input, select, textarea"), function (el) {
      if (!el.name || el.name === "botcheck" || el.closest("[hidden]")) return;
      var v = valueOf(el);
      if (v) fields.push({ name: el.name, label: labelOf(el), value: v, long: el.tagName === "TEXTAREA" });
    });
    var what = need.value === "other" ? otherInput.value.trim() : valueOf(need);
    var subject = form.dataset.subject + " – " + what + " – " + form.elements.nom.value.trim();
    return { fields: fields, subject: subject };
  }
  function asText(d) {
    return d.fields.map(function (f) { return f.long ? "\n" + f.label + " :\n" + f.value : f.label + " : " + f.value; }).join("\n");
  }

  function viaMailto(d) {
    var body = asText(d);
    done.hidden = false;
    done.querySelector("[data-copy]").onclick = function () {
      var txt = d.subject + "\n\n" + body, btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
        .then(function () { btn.textContent = btn.dataset.ok; })
        .catch(function () { window.prompt("", txt); });
    };
    window.location.href = "mailto:contact@mknstudio.fr?subject=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(body);
  }

  var sdkPromise = null;
  function loadSdk() {
    if (window.Forminit) return Promise.resolve();
    if (!sdkPromise) sdkPromise = new Promise(function (resolve, reject) {
      var sc = document.createElement("script");
      sc.src = SDK_URL; sc.async = true;
      sc.onload = resolve; sc.onerror = reject;
      document.head.appendChild(sc);
    });
    return sdkPromise;
  }

  function toFormData() {
    var fd = new FormData();
    function add(name, value) { value = (value || "").trim(); if (value) fd.append(name, value); }
    var el = form.elements;
    // Forminit n'accepte dans les noms que lettres, chiffres, espaces, - . _ et l'apostrophe droite
    add("fi-sender-fullName", el.nom.value.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[^\p{L}\p{N} \-._']/gu, " ").replace(/\s+/g, " "));
    add("fi-sender-email", el.email.value);
    add("fi-text-entreprise", el.societe.value);
    add("fi-text-telephone", el.tel.value);
    add("fi-select-besoin", need.value === "other" ? "Autre : " + otherInput.value : valueOf(need));
    add("fi-select-langues", valueOf(el.langues));
    add("fi-select-delai", valueOf(el.delai));
    add("fi-select-budget", valueOf(el.budget));
    add("fi-text-projet", el.message.value);
    add("fi-text-page", location.pathname);
    return fd;
  }

  function showSent() {
    form.hidden = true;
    sent.hidden = false;
    sent.focus();
  }

  var sending = false;
  function viaApi(d) {
    if (form.elements.botcheck.checked) { showSent(); return; } // robot : on fait semblant
    if (sending) return;
    sending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = submitBtn.dataset.sending;
    error.hidden = true;
    loadSdk()
      .then(function () { return new window.Forminit().submit(FORM_ID, toFormData()); })
      .then(function (res) {
        if (!res || res.error || !res.data || typeof res.data.hashId !== "string") throw new Error("Envoi impossible");
        showSent();
        // Défini dans main.js ; une version en cache peut ne pas encore l'avoir
        if (typeof mesurer === "function") mesurer("Demande de devis", { besoin: need.value === "other" ? "autre" : need.value });
      })
      .catch(function () {
        sending = false;
        error.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = submitBtn.dataset.label;
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var d = collect();
    if (/^FORMINIT_/.test(FORM_ID)) viaMailto(d);
    else viaApi(d);
  });
})();
