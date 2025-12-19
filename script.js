// Small, tasteful motion. No libraries. No chaos.
// If this breaks, it’s almost certainly a browser from the stone age.

(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Smooth-scroll for same-page anchors
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#'], a[href*='index.html#']");
    if (!a) return;

    const href = a.getAttribute("href");
    const isIndexHash = href && href.startsWith("index.html#");
    const hash = isIndexHash ? href.split("#")[1] : href?.slice(1);

    // Only intercept if target exists on this page
    if (!hash) return;
    const target = document.getElementById(hash);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#" + hash);
  });

  // Reveal on scroll
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (!prefersReduced && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in");
      });
    }, { threshold: 0.12 });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in"));
  }

  // Magnetic buttons (subtle)
  if (!prefersReduced) {
    const magnets = Array.from(document.querySelectorAll(".magnetic"));
    const strength = 10;

    magnets.forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${(x / r.width) * strength}px, ${(y / r.height) * strength}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0px, 0px)";
      });
    });
  }

  // Tilt project cards (pointer devices only)
  if (!prefersReduced && window.matchMedia("(pointer:fine)").matches) {
    const tilts = Array.from(document.querySelectorAll(".tilt"));
    tilts.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * 8;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `translateY(-4px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Click-to-copy for contact items
  const copyables = Array.from(document.querySelectorAll(".copyable[data-copy]"));
  copyables.forEach((el) => {
    el.addEventListener("click", async (e) => {
      // Let mailto/tel still work on long-press etc. This just copies too.
      const txt = el.getAttribute("data-copy");
      if (!txt) return;
      try {
        await navigator.clipboard.writeText(txt);
        el.classList.add("copied");
        const old = el.textContent;
        el.textContent = "Copied ✓";
        setTimeout(() => {
          el.textContent = old;
          el.classList.remove("copied");
        }, 900);
      } catch (_) {
        // Clipboard might be blocked; do nothing.
      }
    });
  });
})();
