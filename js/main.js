/* ==========================================================================
   Zarin Anjum Saimee — Portfolio interactions
   Theme toggle · nav state · mobile drawer · reveals · subtle pointer motion
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine)");

  /* ---------- Theme ---------- */
  var themeToggle = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    var isLight = theme === "light";
    root.setAttribute("data-theme", isLight ? "light" : "dark");

    if (themeToggle) {
      var label = isLight ? "Switch to dark theme" : "Switch to light theme";
      themeToggle.setAttribute("aria-checked", String(isLight));
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }

    if (themeMeta) {
      themeMeta.setAttribute("content", isLight ? "#fbf3ee" : "#0a0407");
    }

    if (persist) {
      try {
        localStorage.setItem("za-theme", isLight ? "light" : "dark");
      } catch (e) {
        /* storage unavailable — theme still applies for this visit */
      }
    }
  }

  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next, true);
    });
  }

  /* ---------- Custom cursor ---------- */
  var cursor = document.querySelector(".cursor");

  if (cursor && finePointer.matches && !reduceMotion.matches) {
    var cursorRing = cursor.querySelector(".cursor__ring");
    var cursorDot = cursor.querySelector(".cursor__dot");
    var pointerX = window.innerWidth / 2;
    var pointerY = window.innerHeight / 2;
    var ringX = pointerX;
    var ringY = pointerY;
    var cursorFrame = null;
    var cursorVisible = false;

    root.classList.add("has-custom-cursor");

    function renderCursor() {
      ringX += (pointerX - ringX) * 0.18;
      ringY += (pointerY - ringY) * 0.18;

      cursorRing.style.transform =
        "translate3d(" + ringX.toFixed(2) + "px, " + ringY.toFixed(2) +
        "px, 0) translate(-50%, -50%)";
      cursorDot.style.transform =
        "translate3d(" + pointerX + "px, " + pointerY +
        "px, 0) translate(-50%, -50%)";

      if (Math.abs(pointerX - ringX) > 0.1 || Math.abs(pointerY - ringY) > 0.1) {
        cursorFrame = window.requestAnimationFrame(renderCursor);
      } else {
        cursorFrame = null;
      }
    }

    function queueCursor() {
      if (!cursorFrame) {
        cursorFrame = window.requestAnimationFrame(renderCursor);
      }
    }

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType === "touch") return;

        pointerX = event.clientX;
        pointerY = event.clientY;

        if (!cursorVisible) {
          cursorVisible = true;
          ringX = pointerX;
          ringY = pointerY;
          cursor.classList.add("is-visible");
        }

        queueCursor();
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerover",
      function (event) {
        var target = event.target;
        var interactive = target && target.closest
          ? target.closest("a, button, [data-cursor]")
          : null;

        cursor.classList.toggle("is-hover", Boolean(interactive));
      },
      { passive: true }
    );

    document.addEventListener("pointerdown", function () {
      cursor.classList.add("is-down");
    });

    document.addEventListener("pointerup", function () {
      cursor.classList.remove("is-down");
    });

    document.addEventListener("mouseleave", function () {
      cursorVisible = false;
      cursor.classList.remove("is-visible", "is-hover", "is-down");
    });

    window.addEventListener("blur", function () {
      cursor.classList.remove("is-visible", "is-down");
    });
  }

  /* ---------- Header, scroll progress & active nav ---------- */
  var header = document.querySelector(".site-header");
  var progressBar = document.querySelector(".scroll-progress__bar");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = navLinks
    .map(function (link) {
      var href = link.getAttribute("href");
      return href && href.charAt(0) === "#" ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  var ticking = false;

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", y > 16);
    }

    if (progressBar) {
      progressBar.style.transform =
        "scaleX(" + (docHeight > 0 ? Math.min(y / docHeight, 1) : 0) + ")";
    }

    if (sections.length) {
      var marker = window.innerHeight * 0.32;
      var current = sections[0].id;
      for (var i = 0; i < sections.length; i += 1) {
        if (sections[i].getBoundingClientRect().top <= marker) {
          current = sections[i].id;
        }
      }
      setActiveLink(current);
    }

    ticking = false;
  }

  function requestScrollUI() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI);
  updateScrollUI();

  /* ---------- Mobile navigation ---------- */
  var burger = document.querySelector(".nav-burger");
  var scrim = document.querySelector(".nav-scrim");
  var menu = document.getElementById("nav-menu");
  var desktopQuery = window.matchMedia("(min-width: 861px)");
  var lastFocus = null;

  function menuIsOpen() {
    return body.classList.contains("menu-open");
  }

  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    body.classList.add("menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Close menu");
    }
    var firstLink = menu.querySelector("a");
    if (firstLink) {
      firstLink.focus({ preventScroll: true });
    }
  }

  function closeMenu(restoreFocus) {
    if (!menuIsOpen()) return;
    body.classList.remove("menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
    }
    if (restoreFocus) {
      var target = lastFocus;
      if (!target || target === document.body || target === document.documentElement) {
        target = burger;
      }
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }
  }

  if (burger) {
    burger.addEventListener("click", function () {
      if (menuIsOpen()) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  if (scrim) {
    scrim.addEventListener("click", function () {
      closeMenu(true);
    });
  }

  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(true);
      });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menuIsOpen()) {
      closeMenu(true);
    }
  });

  function handleDesktopChange(event) {
    if (event.matches) closeMenu(false);
  }

  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", handleDesktopChange);
  } else if (desktopQuery.addListener) {
    desktopQuery.addListener(handleDesktopChange);
  }

  /* ---------- Scroll reveals ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ---------- Hero: pointer light + soft parallax ---------- */
  var hero = document.querySelector(".hero");
  var portraitWrap = document.querySelector(".portrait-wrap");

  if (hero && portraitWrap && finePointer.matches && !reduceMotion.matches) {
    var frame = null;
    var targetX = 0;
    var targetY = 0;

    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      var relX = (event.clientX - rect.left) / rect.width;
      var relY = (event.clientY - rect.top) / rect.height;

      hero.style.setProperty("--mx", (relX * 100).toFixed(2) + "%");
      hero.style.setProperty("--my", (relY * 100).toFixed(2) + "%");

      targetX = (relX - 0.5) * 16;
      targetY = (relY - 0.5) * 16;

      if (!frame) {
        frame = window.requestAnimationFrame(function () {
          portraitWrap.style.transform =
            "translate3d(" + targetX.toFixed(2) + "px, " + targetY.toFixed(2) + "px, 0)";
          frame = null;
        });
      }
    });

    hero.addEventListener("pointerleave", function () {
      portraitWrap.style.transform = "";
    });
  }

  /* ---------- Project card spotlight ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    document.querySelectorAll("[data-spotlight]").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", (event.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--spot-y", (event.clientY - rect.top).toFixed(1) + "px");
      });
    });
  }

  /* ---------- CV download ---------- */
  var cvLinks = document.querySelectorAll('a[download][href$="Zarin_Anjum_Saimee_CV__.pdf"]');

  cvLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (
        typeof window.fetch !== "function" ||
        typeof window.Blob !== "function" ||
        typeof window.URL === "undefined" ||
        typeof window.URL.createObjectURL !== "function"
      ) {
        return; // Native download attribute handles it.
      }

      event.preventDefault();

      var filename = link.getAttribute("download") || "Zarin_Anjum_Saimee_CV__.pdf";

      window
        .fetch(link.href)
        .then(function (response) {
          if (!response.ok) throw new Error("CV download failed");
          return response.arrayBuffer();
        })
        .then(function (buffer) {
          // Force a generic binary download so browsers never open a PDF viewer.
          var blob = new window.Blob([buffer], { type: "application/octet-stream" });
          var objectUrl = window.URL.createObjectURL(blob);
          var tempLink = document.createElement("a");
          tempLink.href = objectUrl;
          tempLink.download = filename;
          tempLink.rel = "noopener";
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();
          window.setTimeout(function () {
            window.URL.revokeObjectURL(objectUrl);
          }, 2000);
        })
        .catch(function () {
          // Fall back to GitHub's raw file, which is served as a binary download.
          var fallback = document.createElement("a");
          fallback.href =
            "https://raw.githubusercontent.com/ZarinAnjum/AmiSaimee/main/assets/Zarin_Anjum_Saimee_CV__.pdf";
          fallback.download = filename;
          fallback.rel = "noopener";
          document.body.appendChild(fallback);
          fallback.click();
          fallback.remove();
        });
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
