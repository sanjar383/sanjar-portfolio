(() => {
  "use strict";

  const root = document.documentElement;
  const preferences = document.querySelector(".preferences");
  const languageSelect = document.getElementById("site-language");
  const themeSwitch = document.getElementById("theme-switch");
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const translations = window.PORTFOLIO_TEXT || {};
  const langCodes = { uz: "uz-Latn", ru: "ru", en: "en" };
  const bindings = [...document.querySelectorAll("[data-copy], [data-label], [data-meta]")].map((node) => {
    const { copy, label, meta } = node.dataset;
    const attribute = label ? "aria-label" : meta ? "content" : null;
    return { node, key: copy || label || meta, attribute, original: attribute ? node.getAttribute(attribute) : node.textContent };
  });
  const preferenceKey = (key) => `sanjar-portfolio.v1.${key}`;

  function readPreference(key) {
    try { return window.localStorage.getItem(preferenceKey(key)); }
    catch { return null; }
  }

  function savePreference(key, value) {
    try { window.localStorage.setItem(preferenceKey(key), value); }
    catch { /* The settings still work for the current page. */ }
  }

  let locale = "uz";
  function acknowledg(e) {
    return translations[e]?.["contact.thanks"] || "Rahmat!";
  }

  function showLanguage(requested) {
    locale = (requested === "ru" || requested === "en") && translations[requested] ? requested : "uz";
    root.lang = langCodes[locale];
    languageSelect.value = locale;
    const copy = translations[locale] || {};
    for (const { node, key, attribute, original } of bindings) {
      const text = copy[key] ?? original;
      if (attribute) node.setAttribute(attribute, text);
      else node.textContent = text;
    }
    if (status.textContent) status.textContent = acknowledg(locale);
  }

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = readPreference("theme");
  let theme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : null;
  function syncTheme() {
    const active = theme ?? (systemTheme.matches ? "dark" : "light");
    root.dataset.theme = active;
    themeSwitch.setAttribute("aria-pressed", String(active === "dark"));
  }
  themeSwitch.addEventListener("click", () => {
    theme = root.dataset.theme === "dark" ? "light" : "dark";
    savePreference("theme", theme);
    syncTheme();
  });
  systemTheme.addEventListener("change", () => { if (!theme) syncTheme(); });
  languageSelect.addEventListener("change", () => {
    showLanguage(languageSelect.value);
    savePreference("language", locale);
  });
  showLanguage(readPreference("language"));
  syncTheme();
  preferences.hidden = false;

  const nav = document.querySelector(".main-nav");
  const toggle = nav.querySelector(".menu-toggle");
  const menu = document.getElementById("asosiy-menyu");
  const desktop = window.matchMedia("(min-width: 54rem)");
  function showMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !desktop.matches && !open;
  }
  function syncMenu() {
    const focused = document.activeElement;
    toggle.hidden = desktop.matches;
    showMenu(false);
    if (desktop.matches && focused === toggle) menu.querySelector("a").focus({ preventScroll: true });
    if (!desktop.matches && menu.contains(focused)) toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener("click", () => showMenu(menu.hidden));
  menu.addEventListener("click", (event) => {
    if (desktop.matches || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const destination = document.getElementById(anchor.hash.slice(1));
    if (destination && !destination.hasAttribute("tabindex")) destination.tabIndex = -1;
    showMenu(false);
  });
  nav.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || desktop.matches || menu.hidden) return;
    event.preventDefault();
    showMenu(false);
    toggle.focus({ preventScroll: true });
  });
  document.addEventListener("click", (event) => {
    if (!desktop.matches && !menu.hidden && !nav.contains(event.target)) showMenu(false);
  });
  desktop.addEventListener("change", syncMenu);
  root.classList.add("js");
  syncMenu();

  // This form has no destination and does not persist input.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.reportValidity()) status.textContent = acknowledg(locale);
  });
  form.addEventListener("input", () => { status.textContent = ""; });
  form.hidden = false;
})();
