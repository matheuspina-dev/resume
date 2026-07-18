(function () {
  "use strict";

  /* ---------- Theme toggle (persisted) ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeIcon = themeToggle && themeToggle.querySelector(".theme-icon");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.textContent = theme === "light" ? "☀️" : "🌙";
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }

  var stored;
  try {
    stored = localStorage.getItem("theme");
  } catch (e) {}
  if (!stored) {
    stored =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
  }
  applyTheme(stored);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(
        root.getAttribute("data-theme") === "light" ? "dark" : "light",
      );
    });
  }

  /* ---------- Language / i18n (persisted) ---------- */
  var I18N = window.I18N || {};
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var langSelect = document.getElementById("lang-select");
  var restartTyping = null; // set up later by the typing block

  function pickLang() {
    var saved;
    try {
      saved = localStorage.getItem("lang");
    } catch (e) {}
    if (saved && I18N[saved]) return saved;
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("pt") === 0) return "pt";
    if (nav.indexOf("es") === 0) return "es";
    return "en";
  }

  var currentLang = pickLang();

  function applyLang(lang) {
    var dict = I18N[lang];
    if (!dict) return;
    currentLang = lang;
    root.setAttribute("lang", dict._htmlLang || lang);
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (dict[key] != null) el.innerHTML = dict[key];
    });
    if (langSelect) langSelect.value = lang;
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    if (restartTyping) restartTyping();
  }

  if (langSelect) {
    langSelect.addEventListener("change", function () {
      applyLang(langSelect.value);
    });
  }

  /* ---------- Print / download resume ---------- */
  var printBtn = document.getElementById("print-btn");
  var prepareForPrint = function () {};
  if (printBtn)
    printBtn.addEventListener("click", function () {
      prepareForPrint();
      window.print();
    });

  /* ---------- Sticky nav shadow ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Typing animation (language-aware) ---------- */
  var typed = document.getElementById("typed");
  var typingTimer = null;
  var typedState = { phrases: [], pi: 0, ci: 0, deleting: false };

  function currentPhrases() {
    var dict = I18N[currentLang] || {};
    return (
      dict.typed || [
        "full-stack web apps.",
        "reliable backends.",
        "clean user interfaces.",
        "batch data systems.",
      ]
    );
  }

  if (typed) {
    if (reduceMotion) {
      typed.style.borderRight = "none";
      restartTyping = function () {
        var dict = I18N[currentLang] || {};
        typed.textContent = dict.typedStatic || "things that work.";
      };
      prepareForPrint = function () {
        var dict = I18N[currentLang] || {};
        typed.textContent = dict.typedStatic || "things that work.";
      };
    } else {
      restartTyping = function () {
        if (typingTimer) clearTimeout(typingTimer);
        typedState.phrases = currentPhrases();
        typedState.pi = 0;
        typedState.ci = 0;
        typedState.deleting = false;
        (function tick() {
          var word = typedState.phrases[typedState.pi];
          typed.textContent = word.substring(0, typedState.ci);
          if (!typedState.deleting && typedState.ci < word.length) {
            typedState.ci++;
          } else if (typedState.deleting && typedState.ci > 0) {
            typedState.ci--;
          } else {
            typedState.deleting = !typedState.deleting;
            if (!typedState.deleting)
              typedState.pi = (typedState.pi + 1) % typedState.phrases.length;
          }
          typingTimer = setTimeout(
            tick,
            typedState.deleting
              ? 45
              : typedState.ci === word.length
                ? 1400
                : 90,
          );
        })();
      };

      prepareForPrint = function () {
        if (typingTimer) clearTimeout(typingTimer);
        typedState.phrases = typedState.phrases.length
          ? typedState.phrases
          : currentPhrases();
        typed.textContent = typedState.phrases[0] || "";
        typed.style.borderRight = "none";
      };

      window.addEventListener("beforeprint", prepareForPrint);
      window.addEventListener("afterprint", restartTyping);
    }
  }

  applyLang(currentLang);

  /* ---------- Animated hero counters ---------- */
  var counters = document.querySelectorAll(".hero__stats strong[data-count]");
  counters.forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var start = null,
      dur = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.floor(p * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* ---------- Project filtering ---------- */
  var chips = document.querySelectorAll(".chip");
  var projects = document.querySelectorAll(".project");
  var emptyMsg = document.getElementById("projects-empty");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.classList.remove("is-active");
      });
      chip.classList.add("is-active");
      var filter = chip.getAttribute("data-filter");
      var visible = 0;
      projects.forEach(function (p) {
        var tags = p.getAttribute("data-tags") || "";
        var show = filter === "all" || tags.indexOf(filter) !== -1;
        p.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });
      if (emptyMsg) emptyMsg.hidden = visible !== 0;
    });
  });

  /* ---------- Copy email + toast ---------- */
  var toast;
  function showToast(msg) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      function done() {
        var dict = I18N[currentLang] || {};
        showToast(dict["toast.copied"] || "Email copied to clipboard ✓");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(done)
          .catch(function () {
            fallback(email, done);
          });
      } else {
        fallback(email, done);
      }
    });
  }
  function fallback(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".section, .project");
  revealEls.forEach(function (el) {
    el.classList.add("reveal");
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
