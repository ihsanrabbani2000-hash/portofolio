/* =========================================================
   Portofolio - Muhammad Ihsan Rabbani
   Interaksi: navbar scroll, smooth scroll, modal kaca,
   reveal-on-scroll, salin ringkasan profil
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Data proyek untuk modal ---------- */
  var PROJECTS = {
    "taman-kenangan": {
      kicker: "Web · Vanilla JS",
      title: "Taman Kenangan",
      summary:
        "Web RPG interaktif berbasis HTML, CSS, dan JavaScript murni tanpa framework: pemain menjelajahi taman, mengumpulkan surat, dan membuka potongan cerita satu per satu.",
      highlights: [
        "Membangun game loop (requestAnimationFrame) dengan state sederhana: posisi pemain, item terbuka, dan progres cerita.",
        "Kontrol sentuh (virtual joystick + tombol aksi) supaya nyaman dimainkan di ponsel, plus kontrol keyboard untuk desktop.",
        "Alur cerita berbentuk surat bertingkat, jadi konten mudah ditambah tanpa mengubah mesin permainannya.",
        "Optimasi ringan: tanpa library eksternal, aset berupa SVG/CSS agar dimuat cepat di jaringan sekolah."
      ],
      stack: ["HTML", "CSS", "JavaScript", "SVG", "Touch API"]
    },
    sentinelscan: {
      kicker: "Python · Security",
      title: "SentinelScan & CTF Notes",
      summary:
        "Kumpulan skrip utilitas keamanan berbasis Python beserta catatan terstruktur hasil latihan CTF: analisis cipher, inspeksi endpoint, dan dokumentasi langkah penyelesaian.",
      highlights: [
        "Skrip Python untuk pengujian cipher klasik (Caesar, Vigenere, substitusi) dan decode bertahap (base64/hex/binary).",
        "Utilitas inspeksi endpoint: pembaca header, pengecekan respons, dan pencatatan temuan ke file log terformat.",
        "Template catatan CTF agar setiap tantangan punya alur: observasi hipotesis eksekusi hasil.",
        "Semua dijalankan lokal dan hanya pada target yang memang boleh diuji (latihan/CTF platform)."
      ],
      stack: ["Python", "Requests", "CLI", "CyberChef", "Markdown"]
    },
    "riset-kti": {
      kicker: "Riset · Menulis",
      title: "Riset & KTI",
      summary:
        "Penyusunan karya tulis ilmiah (KTI) dengan pendekatan kualitatif: dari penentuan isu, pengumpulan data, sampai struktur presentasi ringkas untuk lomba/seminar sekolah.",
      highlights: [
        "Menyusun kerangka KTI: latar belakang, rumusan masalah, metode kualitatif, temuan, dan rekomendasi.",
        "Observasi serta pencatatan data lapangan yang dirapikan ke tabel ringkasan agar mudah dikutip.",
        "Membuat struktur slide presentasi maksimal 10 halaman dengan alur cerita yang jelas.",
        "Latihan sesi tanya-jawab untuk memperkuat argumentasi saat presentasi."
      ],
      stack: ["Research", "Academic Writing", "Data Kualitatif", "Presentasi"]
    }
  };

  var PROFILE_SUMMARY =
    "Muhammad Ihsan Rabbani - pelajar Kelas XI di Batam. " +
    "Fokus: pengembangan web (HTML/CSS/JavaScript), keamanan siber & CTF dengan Python, serta riset karya tulis ilmiah. " +
    "Proyek: Taman Kenangan (web RPG), SentinelScan & CTF Notes (utilitas keamanan Python), Riset & KTI. " +
    "Terbuka untuk kolaborasi proyek web, latihan CTF, dan diskusi teknis.";

  var topbar = document.getElementById("topbar");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[data-nav]"));

  /* =========================================================
     1. Navbar: sedikit berubah saat di-scroll
     ========================================================= */
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 12);
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* =========================================================
     2. Smooth scroll internal dengan offset navbar
     ========================================================= */
  function navOffset() {
    var h = topbar ? topbar.getBoundingClientRect().height : 0;
    return h + 14;
  }

  function scrollToTarget(target) {
    var top = window.pageYOffset + target.getBoundingClientRect().top - navOffset();
    target.setAttribute("tabindex", "-1");
    window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? "auto" : "smooth" });
    try {
      history.replaceState(null, "", "#" + target.id);
    } catch (e) {
      /* diabaikan (mis. file://) */
    }
  }

  document.addEventListener("click", function (ev) {
    var link = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute("href");
    if (!id || id === "#" || id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    if (!target) return;
    ev.preventDefault();
    scrollToTarget(target);
    if (link.hasAttribute("data-close")) closeModal();
  });

  /* Highlight tautan navbar sesuai section aktif */
  var sections = ["proyek", "keahlian", "kontak"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* =========================================================
     3. Modal kaca untuk detail proyek
     ========================================================= */
  var modalRoot = document.getElementById("project-modal");
  var modal = modalRoot ? modalRoot.querySelector(".modal") : null;
  var elKicker = document.getElementById("modal-kicker");
  var elTitle = document.getElementById("modal-title");
  var elSummary = document.getElementById("modal-summary");
  var elHighlights = document.getElementById("modal-highlights");
  var elStack = document.getElementById("modal-stack");
  var lastTrigger = null;

  function fillModal(data) {
    elKicker.textContent = data.kicker;
    elTitle.textContent = data.title;
    elSummary.textContent = data.summary;

    elHighlights.textContent = "";
    data.highlights.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      elHighlights.appendChild(li);
    });

    elStack.textContent = "";
    data.stack.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      elStack.appendChild(li);
    });
  }

  function focusables() {
    return Array.prototype.slice.call(
      modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function onKeydown(ev) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      closeModal();
      return;
    }
    if (ev.key !== "Tab") return;
    var items = focusables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  function openModal(card) {
    var data = PROJECTS[card.getAttribute("data-project")];
    if (!data || !modalRoot) return;
    lastTrigger = card;
    fillModal(data);
    modalRoot.hidden = false;
    /* force reflow agar transisi berjalan */
    void modal.offsetWidth;
    modalRoot.classList.add("is-open");
    document.body.classList.add("is-locked");
    document.addEventListener("keydown", onKeydown);
    var x = modal.querySelector(".modal-x");
    if (x) x.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modalRoot || modalRoot.hidden) return;
    modalRoot.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    document.removeEventListener("keydown", onKeydown);
    window.setTimeout(function () {
      if (!modalRoot.classList.contains("is-open")) modalRoot.hidden = true;
    }, reduceMotion ? 0 : 260);
    if (lastTrigger && document.body.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll(".card[data-project]"));
  cards.forEach(function (card) {
    card.setAttribute("aria-label", (PROJECTS[card.getAttribute("data-project")] || {}).title + " - lihat detail");
    card.addEventListener("click", function () { openModal(card); });
    card.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        openModal(card);
      }
    });
  });

  if (modalRoot) {
    modalRoot.addEventListener("click", function (ev) {
      if (ev.target.closest("[data-close]")) closeModal();
    });
  }

  /* =========================================================
     4. Reveal halus saat di-scroll (efek hover/transisi lembut)
     ========================================================= */
  var revealTargets = Array.prototype.slice.call(
    document.querySelectorAll(".grid .card, .section-head, .contact-panel")
  );

  if (!reduceMotion && "IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach(function (el) { el.classList.add("reveal"); });
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var index = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(index, 4) * 70 + "ms";
        el.classList.add("in");
        revealer.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealTargets.forEach(function (el) { revealer.observe(el); });
  }

  /* =========================================================
     5. Salin ringkasan profil (Clipboard API + fallback)
     ========================================================= */
  var statusEl = document.getElementById("copy-status");
  var statusTimer = null;

  function showStatus(msg, isError) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle("err", !!isError);
    statusEl.classList.add("show");
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      statusEl.classList.remove("show");
    }, 2600);
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copySummary(btn) {
    var label = btn ? btn.textContent : "";
    function done(ok) {
      if (ok) {
        showStatus("Ringkasan profil tersalin ke clipboard.");
        if (btn) {
          btn.classList.add("copied");
          var original = label;
          btn.textContent = "Tersalin \u2713";
          window.setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove("copied");
          }, 1600);
        }
      } else {
        showStatus("Browser memblokir penyalinan otomatis.", true);
      }
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(PROFILE_SUMMARY).then(
        function () { done(true); },
        function () { done(legacyCopy(PROFILE_SUMMARY)); }
      );
    } else {
      done(legacyCopy(PROFILE_SUMMARY));
    }
  }

  ["copy-note", "copy-hero"].forEach(function (id) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener("click", function () { copySummary(btn); });
  });

  /* =========================================================
     6. Inisialisasi
     ========================================================= */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Bila gambar hero gagal muat, layer gradient + noise tetap bekerja,
     cukup turunkan opasitas layer gambar agar tidak ada blok abu-abu. */
  var photo = document.querySelector(".hero-photo");
  if (photo) {
    var probe = new Image();
    probe.onerror = function () { photo.style.opacity = "0"; };
    probe.src = "https://picsum.photos/id/1018/1600/900?grayscale";
  }
})();

