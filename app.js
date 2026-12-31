(function () {
  "use strict";

  const SCREENS = [
    "index.html",
    "welcome.html",
    "wishes.html",
    "months.html",
    "timeline.html",
    "poem.html",
    "letter.html",
    "friends.html",
    "finale.html"
  ];

  const currentFile = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  const currentIndex = Math.max(0, SCREENS.indexOf(currentFile));

  if (window.history && typeof window.history.replaceState === "function") {
    window.history.replaceState({ screenIndex: currentIndex, file: currentFile }, "", window.location.href);
  }

  function navigateTo(index) {
    if (index < 0 || index >= SCREENS.length || index === currentIndex) return;
    window.location.href = SCREENS[index];
  }

  // Keyboard arrow navigation
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "audio" || tag === "video") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      navigateTo(currentIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      navigateTo(currentIndex - 1);
    }
  });

  // Touch swipe gestures (ignoring interactive elements)
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener("touchstart", (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    if (e.target.closest(".wish-card, .month-card, .envelope, audio, video, .poem-lines, button, a, label")) {
      touchStartX = 0;
      return;
    }
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    if (!touchStartX || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = 0;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) navigateTo(currentIndex + 1);
      else navigateTo(currentIndex - 1);
    }
  }, { passive: true });

  // Subtle canvas particles tailored to each screen
  const canvas = document.getElementById("particlesCanvas");
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    const screen = document.body.dataset.screen || "envelope";
    const palettes = {
      envelope: ["#fff9f3", "#f4c2ce", "#e8c48b"],
      welcome: ["#fffdf5", "#d9ccf7", "#f0d399"],
      wishes: ["#fff6ea", "#f3b69e", "#e7b9c8"],
      months: ["#fffdf4", "#b4d4ba", "#e7c98f"],
      timeline: ["#fff5ef", "#deb2be", "#e4c29b"],
      poem: ["#fff9ee", "#e2b59b", "#d9b4c4"],
      letter: ["#fff7ea", "#d9a2ad", "#e2c38d"],
      friends: ["#ffffff", "#f39d87", "#88cbb5", "#f2c66d"],
      finale: ["#fff7e6", "#ff9ebb", "#ffd166", "#8ecae6"]
    };
    const colors = palettes[screen] || palettes.envelope;
    const count = screen === "friends" || screen === "finale" ? 36 : 24;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, { passive: true });

    const motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.22 + Math.random() * 0.55),
      alpha: 0.25 + Math.random() * 0.55,
      color: colors[i % colors.length]
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Screen 1: Envelope interaction
  const envelope = document.getElementById("envelope");
  const enterBtn = document.getElementById("enterWelcomeBtn");
  if (envelope) {
    const openEnvelope = () => {
      envelope.classList.add("is-open");
      envelope.setAttribute("aria-expanded", "true");
    };
    envelope.addEventListener("click", openEnvelope);
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });
    if (enterBtn) {
      enterBtn.addEventListener("click", (e) => {
        if (!envelope.classList.contains("is-open")) {
          e.preventDefault();
          openEnvelope();
          window.setTimeout(() => { window.location.href = "welcome.html"; }, 620);
        }
      });
    }
  }

  // Screen 3: Six Wishes independent 3D entrances, pointer tilt, Z-open & reverse close
  const wishCards = Array.from(document.querySelectorAll(".wish-card"));
  if (wishCards.length) {
    const STAGGER_MS = 480;
    const ENTER_MS = 1250;
    const CLOSE_MS = 560;
    const cardTimers = new WeakMap();

    function scheduleTimer(card, fn, delayMs) {
      const existing = cardTimers.get(card) || [];
      const id = window.setTimeout(() => {
        const next = (cardTimers.get(card) || []).filter((t) => t !== id);
        cardTimers.set(card, next);
        fn();
      }, delayMs);
      existing.push(id);
      cardTimers.set(card, existing);
    }

    function clearCardTimers(card) {
      const existing = cardTimers.get(card) || [];
      existing.forEach((id) => window.clearTimeout(id));
      cardTimers.delete(card);
    }

    wishCards.forEach((card, idx) => {
      const cls = `is-entering-${(idx % 6) + 1}`;
      card.style.setProperty("--float-delay", `${(-idx * 0.9).toFixed(2)}s`);

      if (prefersReduced) {
        card.classList.add("is-settled");
      } else {
        scheduleTimer(card, () => {
          card.classList.add(cls);
          scheduleTimer(card, () => {
            card.classList.remove(cls);
            card.classList.add("is-settled");
          }, ENTER_MS);
        }, idx * STAGGER_MS);
      }

      // Pointer-driven 3D tilt & reflection glint on desktop
      card.addEventListener("pointermove", (e) => {
        if (!card.classList.contains("is-settled") || card.classList.contains("is-open")) return;
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        card.style.setProperty("--ptr-rx", `${(-ny * 18).toFixed(1)}deg`);
        card.style.setProperty("--ptr-ry", `${(nx * 22).toFixed(1)}deg`);
        card.style.setProperty("--ptr-tx", `${(nx * 10).toFixed(1)}px`);
        card.style.setProperty("--ptr-ty", `${(ny * 8).toFixed(1)}px`);
        card.style.setProperty("--glint-x", `${((nx + 0.5) * 100).toFixed(0)}%`);
        card.style.setProperty("--glint-y", `${((ny + 0.5) * 100).toFixed(0)}%`);
      }, { passive: true });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--ptr-rx", "0deg");
        card.style.setProperty("--ptr-ry", "0deg");
        card.style.setProperty("--ptr-tx", "0px");
        card.style.setProperty("--ptr-ty", "0px");
      }, { passive: true });

      const toggle = () => {
        const opening = !card.classList.contains("is-open");
        clearCardTimers(card);
        card.classList.remove("is-closing", "is-exiting", `is-entering-${(idx % 6) + 1}`);

        if (opening) {
          wishCards.forEach((other, otherIdx) => {
            if (other !== card && other.classList.contains("is-open")) {
              clearCardTimers(other);
              other.classList.remove("is-open", `is-entering-${(otherIdx % 6) + 1}`);
              other.setAttribute("aria-expanded", "false");
              other.classList.add("is-closing");
              scheduleTimer(other, () => {
                other.classList.remove("is-closing");
                other.classList.add("is-settled");
              }, CLOSE_MS);
            }
          });
          card.classList.add("is-open", "is-settled");
          card.setAttribute("aria-expanded", "true");
        } else {
          card.classList.remove("is-open");
          card.setAttribute("aria-expanded", "false");
          card.classList.add("is-closing");
          scheduleTimer(card, () => {
            card.classList.remove("is-closing");
            card.classList.add("is-settled");
          }, CLOSE_MS);
        }
      };

      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  // Screen 4: Twelve Months seasonal cards
  document.querySelectorAll(".month-card").forEach((card) => {
    const toggle = () => {
      const open = card.classList.toggle("is-open");
      card.setAttribute("aria-expanded", String(open));
    };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Screen 6: Synchronized Poem Audio Engine
  const poemContainer = document.getElementById("poemLines");
  const audio = document.getElementById("poemAudio");
  if (poemContainer && audio) {
    const POEM_TIMINGS = [
      { start: 0.0,  end: 2.2,  text: "🌸 तुम प्रेम का अनंत विस्तार प्रिये" },
      { start: 2.2,  end: 5.1,  text: "तुम रत्न-विभूषित श्रृंगार प्रिये," },
      { start: 5.1,  end: 7.9,  text: "शिव के मस्तक का चंद्रहार प्रिये।" },
      { start: 7.9,  end: 10.4, text: "तुम स्नेह-सुधा, तुम रामचरित," },
      { start: 10.4, end: 13.0, text: "तुम कौशल्या का अभिमान प्रिये।" },
      { start: 13.0, end: 16.4, text: "खुले केश, पांचाली-सा तेज लिए," },
      { start: 16.4, end: 19.3, text: "लज्जा में छिपा स्वाभिमान प्रिये।" },
      { start: 19.3, end: 22.1, text: "ज्ञानियों में तुम मन्दोदरी," },
      { start: 22.1, end: 25.0, text: "मर्यादा में तुम सीता समान प्रिये।" },
      { start: 25.0, end: 27.9, text: "तुम कोमल कमल की पंखुड़ी," },
      { start: 27.9, end: 30.7, text: "तुम गुलाब की मुस्कान प्रिये।" },
      { start: 30.7, end: 33.6, text: "माधव की बंसी के स्वर-सी," },
      { start: 33.6, end: 36.5, text: "तुम प्रेम का अनुपम गान प्रिये।" },
      { start: 36.5, end: 39.4, text: "तुममें भक्ति, तुममें अनुराग," },
      { start: 39.4, end: 42.3, text: "तुममें सौंदर्य का सम्मान प्रिये।" },
      { start: 42.3, end: 45.4, text: "शब्दों में कैसे बाँधूँ तुमको," },
      { start: 45.4, end: 48.3, text: "तुम प्रेम का अनंत विस्तार प्रिये। ❤️" }
    ];

    const lineEls = POEM_TIMINGS.map((item) => {
      const div = document.createElement("div");
      div.className = "poem-line";
      div.textContent = item.text;
      div.setAttribute("role", "button");
      div.setAttribute("tabindex", "0");
      div.title = "Jump to this line";
      const seek = () => {
        audio.currentTime = item.start;
        audio.play().catch(() => {});
      };
      div.addEventListener("click", seek);
      div.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          seek();
        }
      });
      poemContainer.appendChild(div);
      return div;
    });

    const progressFill = document.getElementById("progressFill");
    const playBtn = document.getElementById("poemPlayBtn");
    const pauseBtn = document.getElementById("poemPauseBtn");
    const replayBtn = document.getElementById("poemReplayBtn");
    const resyncBtn = document.getElementById("poemResyncBtn");
    const statusEl = document.getElementById("poemSyncStatus");

    let activeIndex = -1;

    function updateSync() {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 48.277;
      const t = audio.currentTime || 0;
      let idx = POEM_TIMINGS.findIndex((seg, i) => {
        const nextStart = i + 1 < POEM_TIMINGS.length ? POEM_TIMINGS[i + 1].start : dur;
        return t >= seg.start && t < Math.min(seg.end, nextStart + 0.35);
      });
      if (idx === -1 && t >= POEM_TIMINGS[POEM_TIMINGS.length - 1].start) {
        idx = POEM_TIMINGS.length - 1;
      }

      if (idx !== activeIndex) {
        activeIndex = idx;
        lineEls.forEach((el, i) => {
          el.classList.toggle("is-active", i === idx);
          el.classList.toggle("is-done", idx >= 0 && i < idx);
        });
        if (idx >= 0 && lineEls[idx]) {
          lineEls[idx].scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }

      if (progressFill) {
        progressFill.style.width = `${Math.min(100, Math.max(0, (t / dur) * 100))}%`;
      }
      if (statusEl) {
        const label = idx >= 0 ? `Line ${idx + 1} of ${POEM_TIMINGS.length}` : "Ready to listen";
        statusEl.textContent = `${label} · ${t.toFixed(1)}s / ${dur.toFixed(1)}s`;
      }
    }

    audio.addEventListener("timeupdate", updateSync);
    audio.addEventListener("seeked", updateSync);
    audio.addEventListener("play", () => { activeIndex = -1; updateSync(); });
    audio.addEventListener("ended", updateSync);

    if (playBtn) playBtn.addEventListener("click", () => audio.play().catch(() => {}));
    if (pauseBtn) pauseBtn.addEventListener("click", () => audio.pause());
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        audio.currentTime = 0;
        activeIndex = -1;
        audio.play().catch(() => {});
      });
    }
    if (resyncBtn) {
      resyncBtn.addEventListener("click", () => {
        activeIndex = -1;
        updateSync();
      });
    }
  }

  // Screen 8: Friends' Video lazy loader & local preview picker
  const friendsVideo = document.getElementById("friendsVideo");
  const friendsPlaceholder = document.getElementById("friendsPlaceholder");
  const videoPicker = document.getElementById("videoPicker");

  if (friendsVideo) {
    const src = friendsVideo.dataset.src || "assets/friends-messages.mp4";
    friendsVideo.autoplay = false;
    friendsVideo.src = src;

    friendsVideo.addEventListener("error", () => {
      friendsVideo.hidden = true;
      if (friendsPlaceholder) friendsPlaceholder.hidden = false;
    });

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      fetch(src, { method: "HEAD" })
        .then((res) => {
          const ok = res && res.ok;
          friendsVideo.hidden = !ok;
          if (friendsPlaceholder) friendsPlaceholder.hidden = ok;
        })
        .catch(() => {
          friendsVideo.hidden = true;
          if (friendsPlaceholder) friendsPlaceholder.hidden = false;
        });
    } else {
      friendsVideo.hidden = true;
      if (friendsPlaceholder) friendsPlaceholder.hidden = false;
    }
  }

  if (videoPicker && friendsVideo) {
    videoPicker.addEventListener("change", () => {
      const file = videoPicker.files && videoPicker.files[0];
      if (!file) return;
      if (friendsVideo.dataset.blobUrl) {
        URL.revokeObjectURL(friendsVideo.dataset.blobUrl);
      }
      const url = URL.createObjectURL(file);
      friendsVideo.dataset.blobUrl = url;
      friendsVideo.src = url;
      friendsVideo.autoplay = false;
      friendsVideo.hidden = false;
      if (friendsPlaceholder) friendsPlaceholder.hidden = true;
      friendsVideo.load();
    });
  }

  // Screen 9: Full-screen firecracker engine
  const fwCanvas = document.getElementById("fireworksCanvas");
  if (fwCanvas && !prefersReduced) {
    const fwCtx = fwCanvas.getContext("2d");
    let fwW = (fwCanvas.width = window.innerWidth);
    let fwH = (fwCanvas.height = window.innerHeight);
    window.addEventListener("resize", () => {
      fwW = fwCanvas.width = window.innerWidth;
      fwH = fwCanvas.height = window.innerHeight;
    }, { passive: true });

    const sparks = [];
    const palette = ["#ffd166", "#ff758f", "#ffb703", "#f8f9fa", "#cdb4db", "#ff9f1c"];

    function spawnBurst(x, y) {
      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.8 + Math.random() * 4.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.014,
          size: 1.6 + Math.random() * 2.4,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }

    const burstBtn = document.getElementById("burstMoreBtn");
    if (burstBtn) {
      burstBtn.addEventListener("click", () => {
        spawnBurst(fwW * (0.25 + Math.random() * 0.5), fwH * (0.18 + Math.random() * 0.32));
      });
    }
    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      spawnBurst(e.clientX, e.clientY);
    });

    let lastAuto = 0;
    function loopFireworks(now) {
      fwCtx.fillStyle = "rgba(23, 12, 22, 0.18)";
      fwCtx.fillRect(0, 0, fwW, fwH);

      if (now - lastAuto > 950) {
        lastAuto = now;
        spawnBurst(fwW * (0.15 + Math.random() * 0.7), fwH * (0.15 + Math.random() * 0.38));
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.988;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        fwCtx.globalAlpha = Math.max(0, s.alpha);
        fwCtx.fillStyle = s.color;
        fwCtx.beginPath();
        fwCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        fwCtx.fill();
      }
      fwCtx.globalAlpha = 1;
      requestAnimationFrame(loopFireworks);
    }
    spawnBurst(fwW * 0.5, fwH * 0.28);
    requestAnimationFrame(loopFireworks);
  }

  // === 3D Spatial Depth: Petals, Pointer Parallax, Transition Exit & 12-Month Deck ===
  (function initSpatial3D() {
    if (prefersReduced) return;

    const petalsWrap = document.createElement("div");
    petalsWrap.className = "depth-petals";
    petalsWrap.setAttribute("aria-hidden", "true");
    const petalCount = window.innerWidth < 768 ? 4 : 7;
    for (let i = 0; i < petalCount; i++) {
      const p = document.createElement("span");
      p.className = "depth-petal";
      p.style.left = `${(i * 15 + 7) % 94}%`;
      p.style.top = `${(i * 19 + 11) % 86}%`;
      p.style.setProperty("--petal-size", `${11 + (i % 3) * 5}px`);
      p.style.setProperty("--petal-blur", i % 2 === 0 ? "0.4px" : "1.8px");
      p.style.setProperty("--petal-rot", `${(i * 37) % 180}deg`);
      p.style.setProperty("--petal-dur", `${14 + (i % 4) * 3}s`);
      p.style.setProperty("--petal-delay", `${-i * 2.1}s`);
      petalsWrap.appendChild(p);
    }
    document.body.appendChild(petalsWrap);

    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      let rafId = 0;
      let tx = 0;
      let ty = 0;
      document.addEventListener("pointermove", (e) => {
        tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          const root = document.documentElement;
          root.style.setProperty("--px-far", `${(-tx * 14).toFixed(1)}px`);
          root.style.setProperty("--py-far", `${(-ty * 10).toFixed(1)}px`);
          root.style.setProperty("--px-mid", `${(tx * 22).toFixed(1)}px`);
          root.style.setProperty("--py-mid", `${(ty * 16).toFixed(1)}px`);
          root.style.setProperty("--px-near", `${(tx * 30).toFixed(1)}px`);
          root.style.setProperty("--py-near", `${(ty * 22).toFixed(1)}px`);
          rafId = 0;
        });
      }, { passive: true });
    }

    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const targetIdx = SCREENS.indexOf(href.toLowerCase());
      if (targetIdx === -1 || targetIdx === currentIndex) return;
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const dir = targetIdx > currentIndex ? -1 : 1;
        document.documentElement.style.setProperty("--exit-dir", String(dir));
        document.body.classList.add("is-leaving");
        window.setTimeout(() => { window.location.href = href; }, 340);
      });
    });

    const monthsGrid = document.querySelector(".months-grid");
    const monthsCards = Array.from(document.querySelectorAll(".month-card"));
    if (monthsGrid && monthsCards.length === 12) {
      let activeMonth = 0;
      let carouselMode = true;

      const controls = document.createElement("div");
      controls.className = "months-stage-controls";
      controls.innerHTML =
        '<button type="button" class="btn" id="monthPrev3D">← Prev Month</button>' +
        '<button type="button" class="btn primary" id="monthViewToggle">Grid View</button>' +
        '<button type="button" class="btn" id="monthNext3D">Next Month →</button>';
      monthsGrid.parentNode.insertBefore(controls, monthsGrid);

      function layout3D() {
        if (!carouselMode) {
          monthsGrid.classList.remove("is-carousel");
          monthsCards.forEach((c) => {
            c.style.transform = "";
            c.style.opacity = "";
            c.style.zIndex = "";
            c.style.pointerEvents = "";
          });
          return;
        }
        monthsGrid.classList.add("is-carousel");
        const total = monthsCards.length;
        monthsCards.forEach((card, i) => {
          let offset = i - activeMonth;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;
          const abs = Math.abs(offset);
          if (abs > 3) {
            card.style.opacity = "0";
            card.style.pointerEvents = "none";
            card.style.transform = `translate3d(${offset * 140}px, 0, -420px) scale(0.65)`;
            card.style.zIndex = "0";
            return;
          }
          card.style.pointerEvents = "auto";
          const x = offset * (window.innerWidth < 600 ? 120 : 210);
          const z = -abs * 115;
          const ry = -offset * 16;
          const scale = Math.max(0.74, 1 - abs * 0.11);
          card.style.opacity = String(Math.max(0.32, 1 - abs * 0.24));
          card.style.zIndex = String(20 - abs * 4);
          card.style.transform = `translate3d(${x}px, ${abs * 6}px, ${z}px) rotateY(${ry}deg) scale(${scale})`;
        });
      }

      layout3D();
      window.addEventListener("resize", layout3D, { passive: true });

      const prevBtn = document.getElementById("monthPrev3D");
      const nextBtn = document.getElementById("monthNext3D");
      const toggleBtn = document.getElementById("monthViewToggle");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          activeMonth = (activeMonth - 1 + 12) % 12;
          layout3D();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          activeMonth = (activeMonth + 1) % 12;
          layout3D();
        });
      }
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          carouselMode = !carouselMode;
          toggleBtn.textContent = carouselMode ? "Grid View" : "3D Deck View";
          layout3D();
        });
      }
      monthsCards.forEach((card, i) => {
        card.addEventListener("click", () => {
          if (carouselMode) {
            activeMonth = i;
            layout3D();
          }
        });
      });
    }
  })();
})();
