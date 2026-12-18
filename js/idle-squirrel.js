/**
 * Minh & Thy — Idle "Card Climbers" Storybook Squirrel Easter Egg
 * When a guest idles on any non-Home page (Schedule, Travel, Registry, FAQs, RSVP),
 * a storybook squirrel bounds in, climbs up a visible card's side border, runs across
 * its top edge, perches to nibble an acorn, and leaps away. Tap/click it to shoo it!
 */
(() => {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const SQ_CELL = 180;
  const CARD_SELECTOR = ".registry-card, .travel-compact-card, .map-card, .program-paper, .split-card, .rsvp-card";
  const IDLE_MS = 10000;      // 10s of inactivity before a squirrel sneaks out
  const REPEAT_MIN_MS = 15000; // 15–28s between visits if guest stays idle
  const REPEAT_MAX_MS = 28000;
  const SQ_SIZE_DESKTOP = 52;
  const SQ_SIZE_MOBILE = 44;

  function initIdleSquirrel() {
    const sqImg = new Image();
    let imgReady = false;
    let imgRequested = false;

    function ensureImageLoaded(cb) {
      if (imgReady) {
        if (cb) cb();
        return;
      }
      if (!imgRequested) {
        imgRequested = true;
        sqImg.onload = () => {
          imgReady = true;
          if (cb) cb();
        };
        sqImg.src = "assets/images/squirrel-atlas.png";
      }
    }

    // Full-viewport transparent pass-through overlay (below header & modals)
    const canvas = document.createElement("canvas");
    canvas.id = "idle-squirrel-layer";
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "45",
      display: "none"
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let W = window.innerWidth;
    let H = window.innerHeight;
    let DPR = 1;
    let rafId = null;
    let idleTimer = null;
    let lastPointer = { x: -1, y: -1 };

    // Active squirrel state (null when no squirrel is on screen)
    let sq = null;
    const fx = [];

    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const smoothstep = (e0, e1, x) => {
      const u = clamp((x - e0) / (e1 - e0), 0, 1);
      return u * u * (3 - 2 * u);
    };

    function resize() {
      W = document.documentElement.clientWidth || window.innerWidth;
      H = window.innerHeight;
      DPR = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function isAllowedPage() {
      if (document.hidden) return false;
      const home = document.getElementById("home");
      if (home && home.classList.contains("is-active")) return false;
      const modal = document.getElementById("gift-modal");
      if (modal && !modal.hidden) return false;
      // Don't interrupt while typing in RSVP form or any input
      const ae = document.activeElement;
      if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT")) {
        return false;
      }
      return true;
    }

    function getHeaderBottom() {
      const hdr = document.getElementById("site-header");
      return hdr ? hdr.getBoundingClientRect().bottom : 64;
    }

    function pickVisibleCard() {
      const activeSection = document.querySelector("main > section.page-view.is-active");
      if (!activeSection || activeSection.id === "home") return null;

      const headerBottom = getHeaderBottom();
      const sqSize = W < 560 ? SQ_SIZE_MOBILE : SQ_SIZE_DESKTOP;
      const cards = Array.from(activeSection.querySelectorAll(CARD_SELECTOR));
      const candidates = [];

      for (const el of cards) {
        const r = el.getBoundingClientRect();
        if (r.width < 150 || r.height < 80) continue;
        // Card top must be visible with room above it for the squirrel to perch below the sticky header
        if (r.top < headerBottom + sqSize * 0.78) continue;
        if (r.top > H - 100) continue;
        if (r.right < 60 || r.left > W - 60) continue;

        const leftRoom = r.left;
        const rightRoom = W - r.right;
        // Prefer whichever side has cleaner margin to climb
        let climbLeft;
        if (leftRoom >= 36 && rightRoom >= 36) {
          climbLeft = Math.random() < 0.5;
        } else {
          climbLeft = leftRoom >= rightRoom;
        }
        candidates.push({ el, climbLeft });
      }

      if (!candidates.length) return null;
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    // --- FX Particles ---
    function addDust(x, y, vxSign) {
      fx.push({
        kind: "dust",
        x: x + rand(-4, 4),
        y: y + rand(-3, 1),
        vx: vxSign * rand(8, 22),
        vy: rand(-14, -4),
        r: rand(2.0, 4.0),
        age: 0,
        maxAge: rand(0.32, 0.54),
        color: Math.random() < 0.55 ? "#ebe2d4" : "#d5ded4"
      });
    }

    function addLeaf(x, y, vxSign) {
      fx.push({
        kind: "leaf",
        x: x + rand(-6, 6),
        y: y + rand(-10, 2),
        vx: vxSign * rand(12, 30),
        vy: rand(-24, -8),
        r: rand(2.2, 3.8),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-5, 5),
        age: 0,
        maxAge: rand(0.6, 1.1),
        color: Math.random() < 0.55 ? "#89a85d" : "#c59b45"
      });
    }

    function addAcorn(x, y, vxSign, floorY) {
      fx.push({
        kind: "acorn",
        x, y,
        vx: vxSign * rand(28, 52),
        vy: rand(-95, -60),
        floorY: Math.min(H - 12, floorY),
        rot: 0,
        vrot: vxSign * 8,
        age: 0,
        maxAge: 1.35
      });
    }

    function addSparkle(x, y) {
      fx.push({
        kind: "sparkle",
        x: x + rand(-10, 10),
        y: y + rand(-10, 10),
        vx: rand(-14, 14),
        vy: rand(-26, -8),
        r: rand(2.5, 4.6),
        age: 0,
        maxAge: rand(0.45, 0.78),
        color: Math.random() < 0.55 ? "#c59b45" : "#e57f88"
      });
    }

    // --- Squirrel Sprite Drawing ---
    function drawSquirrelGround(frameIdx, x, groundY, size, facing, lift, sx, sy, rot, showShadow) {
      if (showShadow) {
        const sh = clamp(1 - lift * 0.018, 0.4, 1);
        ctx.save();
        ctx.fillStyle = "rgba(10, 61, 31, 0.14)";
        ctx.beginPath();
        ctx.ellipse(x, groundY + 1, size * 0.30 * sh, 3.0 * sh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x, groundY - lift);
      ctx.rotate(rot * facing);
      ctx.scale(facing * sx, sy);
      ctx.drawImage(sqImg, frameIdx * SQ_CELL, 0, SQ_CELL, SQ_CELL, -size * 0.5, -size + 3, size, size);
      ctx.restore();
    }

    function drawSquirrelClimb(frameIdx, wallX, centerY, size, gripSide, stretch) {
      ctx.save();
      ctx.translate(wallX, centerY);
      ctx.scale(gripSide, stretch);
      ctx.drawImage(sqImg, frameIdx * SQ_CELL, 0, SQ_CELL, SQ_CELL, -size + 4, -size * 0.5, size, size);
      ctx.restore();
    }

    function evalSquirrelRun(time, fps) {
      const ph = (time * fps) % 2;
      const idx = Math.floor(ph);
      const sub = ph - idx;
      if (idx === 0) {
        return { frame: 0, lift: Math.sin(sub * Math.PI) * 9, sx: 1.05, sy: 0.96, rot: 0.06 };
      }
      const sqAmt = Math.sin(sub * Math.PI);
      return { frame: 1, lift: 0, sx: 1 - 0.04 * sqAmt, sy: 1 + 0.05 * sqAmt, rot: -0.02 };
    }

    function updateAndDrawFX(dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const p = fx[i];
        p.age += dt;
        if (p.age >= p.maxAge) { fx.splice(i, 1); continue; }
        const u = p.age / p.maxAge;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "dust") { p.vx *= Math.pow(0.18, dt); p.r += 3.6 * dt; }
        else if (p.kind === "leaf") { p.vy += 32 * dt; p.rot += p.vrot * dt; }
        else if (p.kind === "acorn") {
          p.vy += 290 * dt;
          p.rot += p.vrot * dt;
          if (p.y > p.floorY) {
            p.y = p.floorY;
            p.vy = -Math.abs(p.vy) * 0.45;
            p.vx *= 0.72;
          }
        }

        const a = smoothstep(0, 0.12, u) * (1 - smoothstep(0.62, 1, u));
        ctx.save();
        ctx.globalAlpha = a * (p.kind === "dust" ? 0.7 : 0.94);
        if (p.kind === "dust") {
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "leaf") {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "acorn") {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = "#c98643"; ctx.strokeStyle = "#47352d"; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(0, 1.5, 4.4, 5.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#6e472d";
          ctx.beginPath(); ctx.ellipse(0, -3.0, 5.0, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (p.kind === "sparkle") {
          ctx.translate(p.x, p.y); ctx.fillStyle = p.color;
          const o = p.r, n = p.r * 0.34;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rad = k % 2 === 0 ? o : n, ang = (k * Math.PI) / 4;
            if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    }

    function stopAnimation(scheduleNext) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      sq = null;
      fx.length = 0;
      ctx.clearRect(0, 0, W, H);
      canvas.style.display = "none";
      if (scheduleNext) {
        scheduleIdleCheck(rand(REPEAT_MIN_MS, REPEAT_MAX_MS));
      }
    }

    function triggerShoo(fleeAwayFromX) {
      if (!sq || sq.shoo) return;
      const fleeDir = fleeAwayFromX !== undefined
        ? (sq.x < fleeAwayFromX ? -1 : 1)
        : (sq.x < W * 0.5 ? -1 : 1);
      sq.shoo = {
        x: sq.x,
        y: sq.y + 14,
        vx: fleeDir * 225,
        vy: -145,
        floorY: Math.min(H - 12, sq.floorY),
        facing: sq.facing,
        age: 0
      };
      addAcorn(sq.x, sq.y, -fleeDir, sq.floorY);
      for (let i = 0; i < 4; i++) addSparkle(sq.x, sq.y - 8);
    }

    function spawnCardClimber() {
      if (sq || !isAllowedPage()) return;
      const pick = pickVisibleCard();
      if (!pick) {
        scheduleIdleCheck(IDLE_MS);
        return;
      }

      ensureImageLoaded(() => {
        if (sq || !isAllowedPage()) return;
        resize();
        const r = pick.el.getBoundingClientRect();
        const size = W < 560 ? SQ_SIZE_MOBILE : SQ_SIZE_DESKTOP;
        // Clamp entry/exit floor so squirrel always stays cleanly inside the visible viewport
        const floorY = clamp(r.bottom, r.top + 85, H - 10);
        sq = {
          el: pick.el,
          climbLeft: pick.climbLeft,
          size,
          t: 0,
          dur: 9.4,
          x: -60,
          y: floorY - 20,
          facing: pick.climbLeft ? 1 : -1,
          floorY,
          perchFrac: rand(0.32, 0.68),
          dustCd: 0,
          shoo: null
        };
        canvas.style.display = "block";
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      });
    }

    let lastTs = 0;
    function tick(ts) {
      if (!sq && fx.length === 0) {
        stopAnimation(true);
        return;
      }
      if (!isAllowedPage()) {
        stopAnimation(false);
        scheduleIdleCheck(IDLE_MS);
        return;
      }

      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      ctx.clearRect(0, 0, W, H);

      if (sq) {
        sq.dustCd -= dt;

        // Shooed flee animation!
        if (sq.shoo) {
          const s = sq.shoo;
          s.age += dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 340 * dt;
          if (s.y >= s.floorY) {
            s.y = s.floorY;
            s.vy = 0;
            const k = evalSquirrelRun(s.age, 11.5);
            drawSquirrelGround(k.frame, s.x, s.floorY, sq.size, Math.sign(s.vx) || 1, k.lift, k.sx, k.sy, k.rot, true);
            if (sq.dustCd <= 0) { addDust(s.x, s.floorY, -Math.sign(s.vx)); sq.dustCd = 0.08; }
          } else {
            drawSquirrelGround(5, s.x, s.y, sq.size, s.facing, 0, 1.04, 1.04, -0.1, false);
          }
          sq.x = s.x;
          sq.y = s.y - sq.size * 0.4;
          if (s.x < -75 || s.x > W + 75 || s.age > 2.4) {
            sq = null;
          }
        } else {
          // Track live card rect every frame so squirrel stays glued to the card!
          const r = sq.el.getBoundingClientRect();
          const hdrBottom = getHeaderBottom();
          if (r.width < 50 || r.top < hdrBottom + 6 || r.top > H - 30) {
            // Card scrolled away or hidden -> gently shoo off
            triggerShoo();
          } else {
            sq.t += dt;
            const t = sq.t;
            const enterFromLeft = sq.climbLeft;
            const dirX = enterFromLeft ? 1 : -1;
            const wallX = enterFromLeft ? r.left : r.right;
            const gripSide = enterFromLeft ? 1 : -1;
            const topY = r.top + 2;
            const floorY = clamp(r.bottom, topY + 80, H - 10);
            sq.floorY = floorY;

            const startTopX = enterFromLeft ? (r.left + 20) : (r.right - 20);
            const perchX = enterFromLeft
              ? (r.left + r.width * sq.perchFrac)
              : (r.right - r.width * sq.perchFrac);

            if (t < 1.5) {
              // 1. Bound in from viewport edge to the card's lower corner
              const u = t / 1.5;
              const startX = enterFromLeft ? -40 : (W + 40);
              const targetX = enterFromLeft ? (wallX - 10) : (wallX + 10);
              const x = startX + (targetX - startX) * u;
              const k = evalSquirrelRun(t, 7.6);
              drawSquirrelGround(k.frame, x, floorY, sq.size, dirX, k.lift, k.sx, k.sy, k.rot, true);
              sq.x = x; sq.y = floorY - sq.size * 0.45; sq.facing = dirX;
              if (sq.dustCd <= 0 && x > 0 && x < W) { addDust(x, floorY, -dirX); sq.dustCd = 0.14; }
            } else if (t < 3.55) {
              // 2. Paw-over-paw vertical climb UP the card's side border
              const u = (t - 1.5) / 2.05;
              const cy = (floorY - 14) + ((topY + 8) - (floorY - 14)) * u;
              const climbPh = Math.floor((t * 6.4) % 2);
              drawSquirrelClimb(climbPh === 0 ? 3 : 4, wallX, cy, sq.size, gripSide, climbPh === 0 ? 1.04 : 0.96);
              sq.x = wallX - gripSide * (sq.size * 0.42); sq.y = cy; sq.facing = gripSide;
              if (sq.dustCd <= 0 && Math.random() < 0.35) { addLeaf(wallX - gripSide * 8, cy + 10, -gripSide); sq.dustCd = 0.28; }
            } else if (t < 5.05) {
              // 3. Scamper across the top border of the card
              const u = (t - 3.55) / 1.5;
              const x = startTopX + (perchX - startTopX) * u;
              const k = evalSquirrelRun(t, 7.2);
              drawSquirrelGround(k.frame, x, topY, sq.size, dirX, k.lift * 0.75, k.sx, k.sy, k.rot, true);
              sq.x = x; sq.y = topY - sq.size * 0.45; sq.facing = dirX;
            } else if (t < 7.25) {
              // 4. Perched happily nibbling an acorn right on top of the card!
              const u = (t - 5.05) / 2.2;
              const nibble = Math.sin(u * Math.PI * 11) * 0.03;
              drawSquirrelGround(2, perchX, topY, sq.size, dirX, 0, 1 + nibble, 1 - nibble, 0, true);
              sq.x = perchX; sq.y = topY - sq.size * 0.45; sq.facing = dirX;
              if (sq.dustCd <= 0 && u > 0.18 && u < 0.85) {
                addSparkle(perchX + dirX * 14, topY - 28);
                sq.dustCd = 0.48;
              }
            } else if (t < 8.05) {
              // 5. Joyful parabolic leap off the card down toward floor
              const u = (t - 7.25) / 0.8;
              const landX = enterFromLeft ? Math.min(W - 24, r.right + 44) : Math.max(24, r.left - 44);
              const x = perchX + (landX - perchX) * u;
              const y = topY + (floorY - topY) * (u * u) - Math.sin(u * Math.PI) * 32;
              drawSquirrelGround(0, x, y, sq.size, dirX, 0, 1.06, 0.95, 0.24 * u, false);
              sq.x = x; sq.y = y - sq.size * 0.35; sq.facing = dirX;
            } else if (t < sq.dur) {
              // 6. Bound swiftly off the edge of the screen!
              const u = (t - 8.05) / (sq.dur - 8.05);
              const landX = enterFromLeft ? Math.min(W - 24, r.right + 44) : Math.max(24, r.left - 44);
              const endX = enterFromLeft ? (W + 65) : -65;
              const x = landX + (endX - landX) * u;
              const k = evalSquirrelRun(t, 8.8);
              drawSquirrelGround(k.frame, x, floorY, sq.size, dirX, k.lift, k.sx, k.sy, k.rot, true);
              sq.x = x; sq.y = floorY - sq.size * 0.45; sq.facing = dirX;
              if (sq.dustCd <= 0 && x > 0 && x < W) { addDust(x, floorY, -dirX); sq.dustCd = 0.12; }
            } else {
              sq = null;
            }
          }
        }
      }

      updateAndDrawFX(dt);
      rafId = requestAnimationFrame(tick);
    }

    function scheduleIdleCheck(delayMs) {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        idleTimer = null;
        if (!sq && isAllowedPage()) {
          spawnCardClimber();
        } else if (!sq) {
          scheduleIdleCheck(IDLE_MS);
        }
      }, delayMs);
    }

    function onUserActivity(ev) {
      // Ignore tiny 1-2px mouse jitter
      if (ev && ev.type === "pointermove") {
        if (Math.hypot(ev.clientX - lastPointer.x, ev.clientY - lastPointer.y) < 10) return;
        lastPointer = { x: ev.clientX, y: ev.clientY };
        // If pointer pokes right near a perched/climbing squirrel, startle it!
        if (sq && !sq.shoo && Math.hypot(ev.clientX - sq.x, ev.clientY - sq.y) < 46) {
          triggerShoo(ev.clientX);
        }
      }

      // If user clicks/taps the squirrel directly, shoo it with a bouncing acorn!
      if (ev && ev.type === "pointerdown" && sq && !sq.shoo) {
        if (Math.hypot(ev.clientX - sq.x, ev.clientY - sq.y) < 58) {
          triggerShoo(ev.clientX);
        }
      }

      // If user starts typing (e.g., RSVP form), gently shoo any active squirrel
      if (ev && ev.type === "keydown" && sq && !sq.shoo) {
        triggerShoo();
      }

      // Reset idle timer only when no squirrel is mid-visit (once it finishes, stopAnimation schedules next)
      if (!sq) {
        scheduleIdleCheck(IDLE_MS);
      }
    }

    // Passive activity listeners (zero scroll/click blocking)
    window.addEventListener("pointermove", onUserActivity, { passive: true });
    window.addEventListener("pointerdown", onUserActivity, { passive: true });
    window.addEventListener("keydown", onUserActivity, { passive: true });
    window.addEventListener("wheel", onUserActivity, { passive: true });
    window.addEventListener("scroll", onUserActivity, { passive: true });
    window.addEventListener("touchstart", onUserActivity, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("hashchange", () => {
      if (sq) stopAnimation(false);
      scheduleIdleCheck(IDLE_MS);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && sq) stopAnimation(false);
      else if (!document.hidden && !sq) scheduleIdleCheck(IDLE_MS);
    });

    // Watch #home class changes so switching to Home hides immediately
    const homeSec = document.getElementById("home");
    if (homeSec && typeof MutationObserver !== "undefined") {
      new MutationObserver(() => {
        if (homeSec.classList.contains("is-active") && sq) {
          stopAnimation(false);
        }
        if (!sq) scheduleIdleCheck(IDLE_MS);
      }).observe(homeSec, { attributes: true, attributeFilter: ["class"] });
    }

    // Watch modal open so squirrels never interrupt Venmo payment flow
    const modal = document.getElementById("gift-modal");
    if (modal && typeof MutationObserver !== "undefined") {
      new MutationObserver(() => {
        if (!modal.hidden && sq) stopAnimation(false);
      }).observe(modal, { attributes: true, attributeFilter: ["hidden"] });
    }

    resize();
    scheduleIdleCheck(IDLE_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initIdleSquirrel);
  } else {
    initIdleSquirrel();
  }
})();
