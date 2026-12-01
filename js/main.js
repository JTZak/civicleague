// Mobile nav toggle
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();

// Footer year
(function () {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
})();

// Countdown to the Christmas Tour of Homes
// Tour date: Sunday, December 6, 2026 (Central Time)
(function () {
  const clock = document.getElementById("countdown");
  if (!clock) return;
  const target = new Date("2026-12-06T13:00:00-06:00").getTime();
  const dayEnd = new Date("2026-12-06T23:59:59-06:00").getTime();
  const cells = {
    d: document.getElementById("cd-days"),
    h: document.getElementById("cd-hours"),
    m: document.getElementById("cd-mins"),
    s: document.getElementById("cd-secs"),
  };

  function pad(n) { return String(n).padStart(2, "0"); }

  function tick() {
    const now = Date.now();
    if (now >= target && now <= dayEnd) {
      clock.innerHTML = '<div class="cd-cell" style="min-width:auto;padding:14px 22px;"><div class="num" style="font-size:24px;">Today is tour day! &#127876;</div></div>';
      clearInterval(timer);
      return;
    }
    if (now > dayEnd) {
      clock.innerHTML = '<div class="cd-cell" style="min-width:auto;padding:14px 22px;"><div class="num" style="font-size:22px;">Thank you for a wonderful tour!</div></div>';
      clearInterval(timer);
      return;
    }
    let diff = Math.floor((target - now) / 1000);
    const days = Math.floor(diff / 86400); diff -= days * 86400;
    const hours = Math.floor(diff / 3600); diff -= hours * 3600;
    const mins = Math.floor(diff / 60);
    const secs = diff - mins * 60;
    cells.d.textContent = days;
    cells.h.textContent = pad(hours);
    cells.m.textContent = pad(mins);
    cells.s.textContent = pad(secs);
  }

  tick();
  const timer = setInterval(tick, 1000);
})();

// Photo lightbox for featured homes (tour page)
(function () {
  const triggers = Array.prototype.slice.call(document.querySelectorAll("[data-full]"));
  if (!triggers.length) return;

  const items = triggers.map(function (t) {
    const img = t.querySelector("img");
    return { src: t.dataset.full, alt: img ? img.alt : "", caption: t.dataset.caption || "" };
  });

  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML =
    '<button type="button" class="lb-btn lb-close" aria-label="Close photo viewer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<figure class="lb-figure"><img class="lb-img" alt=""><figcaption class="lb-caption"><span class="lb-count"></span><span class="lb-text"></span></figcaption></figure>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Next photo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>';
  document.body.appendChild(box);

  const img = box.querySelector(".lb-img");
  const count = box.querySelector(".lb-count");
  const text = box.querySelector(".lb-text");
  const btnClose = box.querySelector(".lb-close");
  const btnPrev = box.querySelector(".lb-prev");
  const btnNext = box.querySelector(".lb-next");
  const focusables = [btnClose, btnPrev, btnNext];
  let index = 0;
  let lastFocus = null;

  function show(i) {
    index = (i + items.length) % items.length;
    img.src = items[index].src;
    img.alt = items[index].alt;
    count.textContent = (index + 1) + " / " + items.length;
    text.textContent = items[index].caption;
  }

  function open(i) {
    lastFocus = triggers[i];
    show(i);
    box.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { box.classList.add("open"); });
    btnClose.focus();
  }

  function close() {
    box.classList.remove("open");
    box.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  triggers.forEach(function (t, i) {
    t.addEventListener("click", function () { open(i); });
  });
  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () { show(index - 1); });
  btnNext.addEventListener("click", function () { show(index + 1); });
  box.addEventListener("click", function (e) {
    if (e.target === box) close();
  });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
    else if (e.key === "Tab") {
      const pos = focusables.indexOf(document.activeElement);
      const next = e.shiftKey ? pos - 1 : pos + 1;
      e.preventDefault();
      focusables[(next + focusables.length) % focusables.length].focus();
    }
  });
})();

// Animated stat counters (home page)
(function () {
  const nums = document.querySelectorAll(".stat .num[data-count]");
  if (!nums.length) return;
  const seen = new WeakSet();
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      const el = entry.target;
      const end = parseInt(el.dataset.count, 10);
      const dur = 1200;
      const start = performance.now();
      function step(t) {
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  nums.forEach(function (el) { io.observe(el); });
})();
