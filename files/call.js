/*
 * Renders every call button from files/call-config.js and fires
 * the Meta Contact event (and a GA4 call_click event) on tel: clicks.
 * Loads the Ringba tag only after the placeholder has been replaced.
 */
(function (w, d) {
  var cfg = w.SAVINGCARQUOTES_CALL || {};
  var number = String(cfg.trackingNumber || "TRACKING_NUMBER_PLACEHOLDER");
  var tag = String(cfg.ringbaTag || "");

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[ch];
    });
  }

  function displayNumber(value) {
    return esc(value).replace(/_/g, "_<wbr>");
  }

  function telHref(value) {
    var digits = String(value).replace(/\D/g, "");
    if (!digits) return "tel:" + value;
    if (digits.length === 10) return "tel:+1" + digits;
    if (digits.length === 11 && digits.charAt(0) === "1") return "tel:+" + digits;
    return "tel:+" + digits;
  }

  var phoneIcon =
    '<svg class="call-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.4 0 .8-.3 1L6.6 10.8z"/>' +
    "</svg>";

  w.scqCallButton = function (variant) {
    var cls = "call-btn" + (variant ? " call-btn--" + variant : "");
    var href = telHref(number);
    d.write(
      '<a class="' + cls + '" data-call href="' + esc(href) + '" aria-label="Call ' + esc(number) + '">' +
      phoneIcon +
      '<span class="call-btn-text">' +
      '<span class="call-btn-kicker">Call now</span>' +
      '<span class="call-btn-number">' + displayNumber(number) + "</span>" +
      "</span></a>"
    );
  };

  function onReady(fn) {
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  onReady(function () {
    d.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[data-call]") : null;
      if (!link) return;
      if (typeof w.fbq === "function") {
        w.fbq("track", "Contact");
      }
      if (typeof w.gtag === "function") {
        w.gtag("event", "call_click", { method: "tel" });
      }
    }, true);

    var placeholder = tag === "RINGBA_TAG_PLACEHOLDER" || tag === "";
    var safeId = /^[A-Za-z0-9_-]{8,80}$/.test(tag);
    if (!placeholder && safeId && !navigator.globalPrivacyControl) {
      var script = d.createElement("script");
      script.src = "https://b-js.ringba.com/" + tag;
      script.async = true;
      d.head.appendChild(script);
    }
  });
})(window, document);
