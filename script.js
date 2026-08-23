// =========================================================
// ЗОЛОТАЯ МИЛЯ — интерактивность лендинга
// =========================================================
(function () {
  "use strict";

  /* ---------- Sticky header + scroll-progress gauge ---------- */
  var header = document.getElementById("site-header");
  var scrollFill = document.getElementById("scroll-fill");
  var CIRC = 2 * Math.PI * 14.5; // matches r=14.5 in the SVG gauge

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      header.classList.toggle("is-compact", y > 40);

      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(y / docHeight, 1) : 0;
      if (scrollFill) scrollFill.style.strokeDashoffset = String(CIRC * (1 - progress));

      updateActiveNav(y);
      ticking = false;
    });
  }
  if (scrollFill) scrollFill.style.strokeDasharray = String(CIRC);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link highlighting ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".main-nav a"));
  var navSections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function updateActiveNav(y) {
    var current = null;
    navSections.forEach(function (sec) {
      if (y + 120 >= sec.offsetTop) current = sec;
    });
    navLinks.forEach(function (a) {
      var match = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("is-active", !!match);
    });
  }

  /* ---------- Mobile nav ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var mainNav = document.getElementById("main-nav");
  navToggle.addEventListener("click", function () {
    var open = mainNav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      mainNav.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Tabs (schedule) ---------- */
  document.querySelectorAll(".tabs").forEach(function (tabGroup) {
    var buttons = tabGroup.querySelectorAll(".tab-btn");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");

        var target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-panel").forEach(function (panel) {
          panel.classList.toggle("is-active", panel.getAttribute("data-panel") === target);
        });
      });
    });
  });

  /* ---------- Era filters (gallery) ---------- */
  var eraButtons = document.querySelectorAll(".era-btn");
  var exhibitCards = document.querySelectorAll(".exhibit-card");
  eraButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      eraButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var era = btn.getAttribute("data-era");
      exhibitCards.forEach(function (card) {
        var show = era === "all" || card.getAttribute("data-era") === era;
        card.style.display = show ? "" : "none";
      });
    });
  });

  /* ---------- Testimonial feature (dot-cycled quote) ---------- */
  var testimonialQuote = document.getElementById("testimonial-quote");
  var testimonialAuthor = document.getElementById("testimonial-author");
  var testimonialDots = document.querySelectorAll("#testimonial-dots button");
  var testimonialTimer = null;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showTestimonial(index) {
    var dot = testimonialDots[index];
    if (!dot || !testimonialQuote) return;
    testimonialQuote.textContent = dot.getAttribute("data-quote");
    testimonialAuthor.textContent = dot.getAttribute("data-author");
    testimonialDots.forEach(function (d, i) {
      d.classList.toggle("is-active", i === index);
      d.setAttribute("aria-selected", String(i === index));
    });
  }

  function scheduleTestimonialRotation() {
    if (reducedMotion || testimonialDots.length < 2) return;
    clearTimeout(testimonialTimer);
    testimonialTimer = setTimeout(function () {
      var current = Array.prototype.findIndex.call(testimonialDots, function (d) { return d.classList.contains("is-active"); });
      showTestimonial((current + 1) % testimonialDots.length);
      scheduleTestimonialRotation();
    }, 7000);
  }

  testimonialDots.forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      showTestimonial(index);
      scheduleTestimonialRotation();
    });
  });

  function stepTestimonial(delta) {
    var current = Array.prototype.findIndex.call(testimonialDots, function (d) { return d.classList.contains("is-active"); });
    var next = (current + delta + testimonialDots.length) % testimonialDots.length;
    showTestimonial(next);
    scheduleTestimonialRotation();
  }
  var testimonialPrev = document.getElementById("testimonial-prev");
  var testimonialNext = document.getElementById("testimonial-next");
  if (testimonialPrev) testimonialPrev.addEventListener("click", function () { stepTestimonial(-1); });
  if (testimonialNext) testimonialNext.addEventListener("click", function () { stepTestimonial(1); });

  scheduleTestimonialRotation();

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      document.querySelectorAll(".faq-item.is-open").forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove("is-open");
          openItem.querySelector(".faq-a").style.maxHeight = null;
        }
      });
      item.classList.toggle("is-open", !isOpen);
      a.style.maxHeight = !isOpen ? a.scrollHeight + "px" : null;
    });
  });

  /* ---------- Modals ---------- */
  var modalRegister = document.getElementById("modal-register");
  var modalExhibit = document.getElementById("modal-exhibit");
  var modalRegisterTariff = document.getElementById("modal-register-tariff");
  var lastFocused = null;

  function openModal(modal) {
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    var focusable = modal.querySelector("input, select, textarea, button:not(.modal-close)");
    if (focusable) focusable.focus();
  }
  function closeModal(modal) {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll("[data-open-modal]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var target = trigger.getAttribute("data-open-modal");
      if (target === "register") {
        var tariff = trigger.getAttribute("data-tariff");
        modalRegisterTariff.textContent = "Тариф: " + (tariff || "Стандартный вход");
        openModal(modalRegister);
      }
    });
  });

  exhibitCards.forEach(function (card) {
    card.addEventListener("click", function () {
      document.getElementById("modal-exhibit-name").textContent = card.getAttribute("data-name");
      var meta = card.getAttribute("data-meta").split(" · ");
      document.querySelector("#modal-exhibit .mile-marker b").textContent = meta[0] || "";
      document.querySelector("#modal-exhibit .mile-marker .of").textContent = "· " + (meta[1] || "");
      document.getElementById("modal-exhibit-story").textContent = card.getAttribute("data-story");
      var detailsList = document.getElementById("modal-exhibit-details");
      detailsList.innerHTML = "";
      var details = (card.getAttribute("data-details") || "").split("|").filter(Boolean);
      details.forEach(function (detail) {
        var li = document.createElement("li");
        li.textContent = detail;
        detailsList.appendChild(li);
      });
      var imgSrc = card.getAttribute("data-img");
      var modalImg = document.getElementById("modal-exhibit-art");
      modalImg.src = imgSrc;
      modalImg.alt = card.getAttribute("data-name");
      openModal(modalExhibit);
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeModal(btn.closest(".modal-overlay"));
    });
  });
  [modalRegister, modalExhibit].forEach(function (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal(modal);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      [modalRegister, modalExhibit].forEach(function (modal) {
        if (modal.classList.contains("is-open")) closeModal(modal);
      });
    }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTitle = document.getElementById("toast-title");
  var toastText = document.getElementById("toast-text");
  var toastTimer = null;
  function showToast(title, text) {
    toastTitle.textContent = title;
    toastText.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 5000);
  }

  /* ---------- Forms (no backend — client-side simulation) ---------- */
  function handleFormSubmit(formId, title, text, closeAfter) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      showToast(title, text);
      form.reset();
      if (closeAfter) closeModal(closeAfter);
    });
  }

  handleFormSubmit("form-register", "Заявка отправлена", "Мы забронировали за вами место и напомним о выставке ближе к дате.", modalRegister);
  handleFormSubmit("form-exhibitor", "Заявка на участие получена", "Комиссия рассмотрит её и ответит в течение 5 дней.");
  handleFormSubmit("form-partner", "Спасибо за интерес к партнёрству", "Мы отправим медиакит и свяжемся в течение 2 рабочих дней.");
  handleFormSubmit("form-newsletter", "Вы подписаны", "Первое письмо с историями об экспонатах придёт в начале следующего месяца.");

  /* ---------- Cookie banner ---------- */
  var cookieBanner = document.getElementById("cookie-banner");
  var COOKIE_KEY = "zm-cookie-consent";
  if (!localStorage.getItem(COOKIE_KEY)) {
    setTimeout(function () { cookieBanner.classList.add("is-visible"); }, 1200);
  }
  function dismissCookieBanner(value) {
    localStorage.setItem(COOKIE_KEY, value);
    cookieBanner.classList.remove("is-visible");
  }
  document.getElementById("cookie-accept").addEventListener("click", function () { dismissCookieBanner("all"); });
  document.getElementById("cookie-settings").addEventListener("click", function () { dismissCookieBanner("essential"); });
})();
