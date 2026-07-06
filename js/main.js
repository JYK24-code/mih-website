/* ==========================================================================
   Materials Innovation Hub — main.js
   Mobile nav, scroll-in reveals, stat counters, contact form validation.
   No external libraries.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */

  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    // Close the menu after tapping a link (mobile)
    navMenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Scroll-in reveal animations ---------- */

  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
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

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Animated stat counters ---------- */

  const statNumbers = document.querySelectorAll(".stat-number[data-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";

    if (reduceMotion || !Number.isFinite(target)) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + (progress === 1 ? suffix : "");
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    statNumbers.forEach(function (el) {
      statObserver.observe(el);
    });
  } else {
    statNumbers.forEach(function (el) {
      el.textContent = el.dataset.count + (el.dataset.suffix || "");
    });
  }

  /* ---------- Active nav link highlighting ---------- */

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]:not(.btn)');

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Pre-select interest when arriving from an involve card ---------- */

  const interestSelect = document.getElementById("cf-interest");

  document.querySelectorAll("[data-interest]").forEach(function (link) {
    link.addEventListener("click", function () {
      if (interestSelect) interestSelect.value = link.dataset.interest;
    });
  });

  /* ---------- Contact form: validation + success state ---------- */

  const form = document.querySelector(".contact-form");

  if (form) {
    const fields = {
      name: form.querySelector("#cf-name"),
      email: form.querySelector("#cf-email"),
      interest: form.querySelector("#cf-interest"),
      message: form.querySelector("#cf-message"),
    };
    const successBox = form.querySelector(".form-success");

    function setError(input, message) {
      const wrap = input.closest(".form-field");
      wrap.classList.toggle("has-error", Boolean(message));
      wrap.querySelector(".form-error").textContent = message || "";
    }

    function validate() {
      let ok = true;

      if (!fields.name.value.trim()) {
        setError(fields.name, "Please enter your name.");
        ok = false;
      } else {
        setError(fields.name, "");
      }

      const email = fields.email.value.trim();
      if (!email) {
        setError(fields.email, "Please enter your email.");
        ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError(fields.email, "That email doesn't look right.");
        ok = false;
      } else {
        setError(fields.email, "");
      }

      if (!fields.interest.value) {
        setError(fields.interest, "Please choose an option.");
        ok = false;
      } else {
        setError(fields.interest, "");
      }

      if (!fields.message.value.trim()) {
        setError(fields.message, "Please write a short message.");
        ok = false;
      } else {
        setError(fields.message, "");
      }

      return ok;
    }

    // Clear an error as soon as the user fixes the field
    Object.values(fields).forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.closest(".form-field").classList.contains("has-error")) {
          validate();
        }
      });
    });

    const failureBox = form.querySelector(".form-failure");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!validate()) {
        form.querySelector(".has-error input, .has-error select, .has-error textarea")?.focus();
        return;
      }

      successBox.hidden = true;
      failureBox.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) throw new Error("Formspree returned " + response.status);

        successBox.hidden = false;
        form.reset();
      } catch (err) {
        failureBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send message";
      }
    });
  }

  /* ---------- Footer year ---------- */

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
