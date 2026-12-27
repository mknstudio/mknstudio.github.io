// Mesure d'audience PostHog (région UE), en complément de Plausible. Sans cookie ni stockage dans le navigateur.
// Capture automatique coupée : ne partent que les pages vues et les contacts envoyés par main.js et devis.js.
// Se tait si le navigateur demande à ne pas être suivi. Le jeton est public par conception.
(function () {
  "use strict";
  if (!/(^|\.)mknstudio\.fr$/.test(location.hostname)) return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;

  // Seuls ces champs partent ; les adresses perdent leurs paramètres
  var CHAMPS = ["token", "distinct_id", "$cookieless_mode", "$raw_user_agent", "$host", "$pathname", "$current_url",
    "$referring_domain", "$browser", "$browser_version", "$os", "$device_type", "$browser_language",
    "$viewport_width", "$viewport_height", "$lib", "$lib_version", "$insert_id", "$time", "$process_person_profile",
    "utm_source", "utm_medium", "utm_campaign", "besoin"];
  function filtrer(evt) {
    if (!evt) return null;
    var p = evt.properties || {}, garde = {};
    CHAMPS.forEach(function (c) { if (p[c] !== undefined) garde[c] = p[c]; });
    if (garde.$current_url) garde.$current_url = String(garde.$current_url).split(/[?#]/)[0];
    evt.properties = garde;
    delete evt.$set;
    delete evt.$set_once;
    return evt;
  }

  var s = document.createElement("script");
  s.src = "https://eu-assets.i.posthog.com/static/array.js";
  s.async = true;
  s.crossOrigin = "anonymous";
  // File d'attente : posthog.init et capture sont rejoués quand la bibliothèque arrive
  var ph = (window.posthog = window.posthog || []);
  ph._i = ph._i || [];
  ph.__SV = 1;
  ph.people = ph.people || [];
  ph.capture = function () { ph.push(["capture"].concat([].slice.call(arguments))); };
  ph._i.push(["phc_wMcV65FPmnTyWNzFK26uNhveC8LSx52jYo5RpU8aYLKp", {
    api_host: "https://eu.i.posthog.com",
    defaults: "2026-08-30",
    cookieless_mode: "always",
    person_profiles: "never",
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    before_send: filtrer
  }, undefined]);
  document.head.appendChild(s);
})();
