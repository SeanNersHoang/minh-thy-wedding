/**
 * Minh & Thy — Bottom-of-Page "Quick Dash" Snack Chase Runner
 * Sits in normal flow at the bottom of #registry and runs occasionally when scrolled into view.
 *
 * Also used on the host screen (host.html):
 *  - data-fit="1": the page's CSS sizes the strip and the whole scene scales to its height.
 *  - data-outline="#color": a sticker outline, so the dark clothes show on a dark background.
 */
(() => {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const CELL_W = 180;
  const CELL_H = 192;

  function initRunner() {
    const container = document.getElementById("couple-footer-runner");
    if (!container) return;

    const thySrc = container.dataset.thySrc || "assets/images/thy-atlas.png";
    const minhSrc = container.dataset.minhSrc || "assets/images/minh-atlas.png";
    const drawH = Number(container.dataset.size) || 68;
    const minWait = Number(container.dataset.minWait) || 18;
    const maxWait = Number(container.dataset.maxWait) || 35;
    const initialDelay = Number(container.dataset.initialDelay ?? 1.2);
    const speedMul = Number(container.dataset.speed) || 0.5;
    const runDuration = 5.0; // base seconds before speedMul (10s at 0.5x)

    const fit = container.dataset.fit === "1";
    const outline = container.dataset.outline || "";

    const trackH = Math.round(drawH + 34);
    if (!fit) {
      container.style.position = "relative";
      container.style.width = "100%";
      container.style.height = `${trackH}px`;
      container.style.marginTop = "-16px";
      container.style.marginBottom = "12px";
    }
    container.style.overflow = "hidden";
    container.style.userSelect = "none";
    container.style.webkitUserSelect = "none";

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.cursor = "pointer";
    canvas.style.touchAction = "manipulation";
    canvas.style.webkitTapHighlightColor = "transparent";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const thyImg = new Image();
    const minhImg = new Image();

    let W = 600;
    let H = trackH;
    let DPR = 1;
    let K = 1; // screen px per scene px (data-fit)
    let thyAtlas = thyImg;
    let minhAtlas = minhImg;
    let isVisible = false;
    let spritesReady = false;
    let rafId = null;

    let phase = "waiting"; // "waiting" | "running"
    let waitLeft = initialDelay;
    let tRun = 0;
    let dir = 1;
    let thyBoost = 0;
    let minhBoost = 0;
    let thyPos = { x: -200, y: H - 30 };
    let minhPos = { x: -200, y: H - 30 };
    const fx = [];

    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const smoothstep = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    function resize() {
      if (container.hidden || container.offsetParent === null) return;
      const rect = container.getBoundingClientRect();
      if (rect.width < 10) return;
      K = fit ? rect.height / trackH : 1;
      W = Math.round(rect.width / K);
      H = trackH;
      DPR = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * K * DPR);
      canvas.height = Math.round(H * K * DPR);
      ctx.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
    }

    // The sprite sheet with a solid outline around each figure
    function withOutline(img) {
      if (!outline) return img;
      const make = () => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        return c;
      };
      const shape = make();
      const sc = shape.getContext("2d");
      sc.drawImage(img, 0, 0);
      sc.globalCompositeOperation = "source-in";
      sc.fillStyle = outline;
      sc.fillRect(0, 0, shape.width, shape.height);
      const out = make();
      const oc = out.getContext("2d");
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        oc.drawImage(shape, Math.cos(a) * 4, Math.sin(a) * 4);
      }
      oc.drawImage(img, 0, 0);
      return out;
    }

    function addDust(x, y, vxSign) {
      fx.push({
        kind: "dust",
        x: x + rand(-5, 5),
        y: y + rand(-3, 1),
        vx: vxSign * rand(10, 24),
        vy: rand(-14, -4),
        r: rand(2.2, 4.4),
        age: 0,
        maxAge: rand(0.35, 0.6),
        color: Math.random() < 0.55 ? "#ebe2d4" : "#d7e0d6"
      });
    }

    function addPetal(x, y, vxSign) {
      fx.push({
        kind: "petal",
        x: x + rand(-6, 6),
        y: y + rand(-18, -4),
        vx: vxSign * rand(16, 38),
        vy: rand(-28, -8),
        r: rand(2.2, 3.8),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-5, 5),
        age: 0,
        maxAge: rand(0.7, 1.2),
        color: Math.random() < 0.6 ? "#b96ecd" : "#89a85d"
      });
    }

    function addHeart(x, y, burst) {
      fx.push({
        kind: "heart",
        x: x + rand(-7, 7),
        y: y + rand(-5, 3),
        vx: rand(-12, 12) + (burst ? rand(-22, 22) : 0),
        vy: burst ? rand(-60, -32) : rand(-36, -20),
        r: burst ? rand(4.0, 6.2) : rand(3.5, 5.2),
        rot: rand(-0.22, 0.22),
        age: 0,
        maxAge: rand(0.8, 1.3),
        color: Math.random() < 0.55 ? "#e57f88" : Math.random() < 0.5 ? "#c59b45" : "#d68ac7"
      });
    }

    function addSparkle(x, y) {
      fx.push({
        kind: "sparkle",
        x: x + rand(-12, 12),
        y: y + rand(-10, 10),
        vx: rand(-16, 16),
        vy: rand(-32, -10),
        r: rand(2.8, 5.2),
        age: 0,
        maxAge: rand(0.42, 0.75),
        color: Math.random() < 0.6 ? "#c59b45" : "#f0b478"
      });
    }

    function addStreak(x, y, vxSign) {
      fx.push({
        kind: "streak",
        x,
        y: y + rand(-14, 6),
        vx: vxSign * rand(40, 68),
        vy: rand(-3, 3),
        len: rand(10, 20),
        age: 0,
        maxAge: 0.22,
        color: outline ? "rgba(252, 248, 245, 0.4)" : "rgba(71, 53, 45, 0.24)"
      });
    }

    // True 4-phase run cycle:
    // 0: Wide Stride A -> 1: Tucked Passing (down) -> 2: Wide Laughing Bound B -> 3: High Knee-Lift Push-Off
    function evalRun(t, fps, lookBack, lunge) {
      const ph = (t * fps) % 4;
      const idx = Math.floor(ph);
      const sub = ph - idx;

      let frame = idx;
      if (lookBack && idx === 0) frame = 4;
      if (lunge && idx === 2) frame = 4;

      let lift = 0, sx = 1, sy = 1, tilt = 0.05;
      if (idx === 0) {
        lift = 6.5 + Math.sin(sub * Math.PI) * 3.0;
        sx = 1.02; sy = 0.98; tilt = 0.06;
      } else if (idx === 1) {
        const sq = Math.sin(sub * Math.PI);
        lift = 0;
        sx = 1 + 0.06 * sq; sy = 1 - 0.06 * sq; tilt = 0.02;
      } else if (idx === 2) {
        lift = 8.0 + Math.sin(sub * Math.PI) * 3.5;
        sx = 0.97; sy = 1.04; tilt = 0.075;
      } else {
        lift = 1.5 + sub * 4.5;
        sx = 0.96; sy = 1.05; tilt = 0.05;
      }
      return { frame, lift, sx, sy, tilt };
    }

    function drawSprite(atlas, frameIdx, x, groundY, lift, facing, sx, sy, tilt) {
      const drawW = drawH * (CELL_W / CELL_H);
      const shScale = clamp(1 - lift * 0.015, 0.42, 1);

      ctx.save();
      ctx.fillStyle = "rgba(10, 61, 31, 0.14)";
      ctx.beginPath();
      ctx.ellipse(x, groundY + 1, drawW * 0.27 * shScale, 3.6 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, groundY - lift);
      ctx.rotate(tilt * facing);
      ctx.scale(facing * sx, sy);
      ctx.drawImage(
        atlas,
        frameIdx * CELL_W, 0, CELL_W, CELL_H,
        -drawW * 0.5, -drawH + 3, drawW, drawH
      );
      ctx.restore();
    }

    function updateAndDrawFX(dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const p = fx[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          fx.splice(i, 1);
          continue;
        }
        const t = p.age / p.maxAge;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "dust") {
          p.vx *= Math.pow(0.18, dt);
          p.r += 4 * dt;
        } else if (p.kind === "petal") {
          p.vy += 28 * dt;
          p.rot += p.vrot * dt;
        }

        const a = smoothstep(0, 0.14, t) * (1 - smoothstep(0.55, 1, t));
        ctx.save();
        ctx.globalAlpha = a * (p.kind === "dust" ? 0.7 : 0.92);

        if (p.kind === "dust") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "petal") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "heart") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot + Math.sin(p.age * 5) * 0.12);
          ctx.fillStyle = p.color;
          const s = p.r;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.72);
          ctx.bezierCurveTo(-s * 1.35, -s * 0.15, -s * 1.15, -s * 1.25, 0, -s * 0.42);
          ctx.bezierCurveTo(s * 1.15, -s * 1.25, s * 1.35, -s * 0.15, 0, s * 0.72);
          ctx.fill();
        } else if (p.kind === "sparkle") {
          ctx.translate(p.x, p.y);
          ctx.fillStyle = p.color;
          const o = p.r, n = p.r * 0.34;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rad = k % 2 === 0 ? o : n;
            const ang = (k * Math.PI) / 4;
            const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === "streak") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - Math.sign(p.vx) * p.len, p.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    let lastTs = 0;
    let dustCd = 0;
    let fxCd = 0;

    function tick(ts) {
      if (container.hidden || !isVisible || document.hidden) {
        rafId = null;
        lastTs = 0;
        return;
      }

      if (!lastTs) lastTs = ts;
      const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
      const dt = rawDt * speedMul;
      lastTs = ts;

      ctx.clearRect(0, 0, W, H);

      if (thyBoost > 0) thyBoost = Math.max(0, thyBoost - dt * 2.0);
      if (minhBoost > 0) minhBoost = Math.max(0, minhBoost - dt * 2.0);

      const groundY = H - 6;
      const pad = drawH * 0.78;
      const mapX = (u) => (dir === 1 ? -pad + u * (W + pad * 2) : W + pad - u * (W + pad * 2));

      if (phase === "waiting") {
        waitLeft -= rawDt;
        if (waitLeft <= 0) {
          phase = "running";
          tRun = 0;
        }
        updateAndDrawFX(dt);
        rafId = requestAnimationFrame(tick);
        return;
      }

      const effDur = runDuration * clamp(W / 640, 0.75, 1.55);
      tRun += dt;
      const pNorm = tRun / effDur;

      if (pNorm >= 1.0) {
        phase = "waiting";
        waitLeft = rand(minWait, maxWait);
        dir = -dir;
        thyPos = { x: -200, y: groundY };
        minhPos = { x: -200, y: groundY };
        updateAndDrawFX(dt);
        rafId = requestAnimationFrame(tick);
        return;
      }

      dustCd -= dt;
      fxCd -= dt;

      const minGap = clamp((drawH * 1.25) / (W + pad * 2), 0.12, 0.22);
      const pThy = clamp(pNorm / (1 - minGap * 0.9), 0, 1.05);
      const pMinh = clamp((pNorm - minGap) / (1 - minGap * 0.9), -0.1, 1.05);

      const midHop = pNorm > 0.35 && pNorm < 0.47;
      const hopP = midHop ? (pNorm - 0.35) / 0.12 : 0;
      const lookBack = pNorm > 0.17 && pNorm < 0.29;
      const lunge = pNorm > 0.44 && pNorm < 0.68;

      const kT = evalRun(tRun, 10.6, lookBack, false);
      const kM = evalRun(Math.max(0, tRun - 0.55), 11.2, false, lunge);

      const tx = mapX(pThy);
      const mx = mapX(pMinh);
      thyPos = { x: tx, y: groundY - drawH * 0.5 };
      minhPos = { x: mx, y: groundY - drawH * 0.5 };

      const tBoostLift = thyBoost > 0 ? Math.sin(thyBoost * Math.PI) * 18 : 0;
      const mBoostLift = minhBoost > 0 ? Math.sin(minhBoost * Math.PI) * 18 : 0;

      if (pNorm > minGap) {
        drawSprite(
          minhAtlas,
          minhBoost > 0.35 ? 5 : kM.frame,
          mx, groundY, kM.lift + mBoostLift, dir, kM.sx, kM.sy, kM.tilt + 0.04
        );
      }
      drawSprite(
        thyAtlas,
        midHop || thyBoost > 0.35 ? 5 : kT.frame,
        tx, groundY,
        (midHop ? Math.sin(hopP * Math.PI) * 20 : kT.lift) + tBoostLift,
        dir,
        midHop ? 0.94 : kT.sx,
        midHop ? 1.07 : kT.sy,
        midHop ? 0.02 : kT.tilt
      );

      if (dustCd <= 0) {
        if (pThy > 0.03 && pThy < 0.98) {
          addDust(tx - dir * 14, groundY, -dir);
          if (Math.random() < 0.55) addPetal(tx, groundY, -dir);
        }
        if (pMinh > 0.03 && pMinh < 0.98) {
          addDust(mx - dir * 14, groundY, -dir);
          addStreak(mx - dir * 20, groundY - drawH * 0.45, -dir);
        }
        dustCd = 0.14;
      }
      if (fxCd <= 0 && midHop) {
        addSparkle(tx, groundY - drawH * 0.88);
        addHeart(tx, groundY - drawH * 0.85, false);
        fxCd = 0.26;
      }

      updateAndDrawFX(dt);
      rafId = requestAnimationFrame(tick);
    }

    function maybeStartLoop() {
      if (!container.hidden && spritesReady && isVisible && !document.hidden && !rafId) {
        resize();
        rafId = requestAnimationFrame(tick);
      }
    }

    let lastActivePage = "";
    function syncPageVisibility() {
      const homeSec = document.getElementById("home");
      const activeSec = document.querySelector("main > section.page-view.is-active");
      const onHome = homeSec ? homeSec.classList.contains("is-active") : false;
      const activeId = activeSec ? activeSec.id : (onHome ? "home" : "");

      container.hidden = onHome;
      if (onHome) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          lastTs = 0;
        }
        return;
      }

      if (activeId && activeId !== lastActivePage) {
        lastActivePage = activeId;
        if (phase === "waiting") {
          waitLeft = Math.min(waitLeft, initialDelay);
        }
      }
      resize();
      maybeStartLoop();
    }

    canvas.addEventListener("click", (e) => {
      if (phase !== "running") return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / K;
      const y = (e.clientY - rect.top) / K;
      if (Math.hypot(x - thyPos.x, y - thyPos.y) < 70) {
        thyBoost = 1.0;
        for (let i = 0; i < 5; i++) {
          if (i % 2 === 0) addSparkle(thyPos.x, thyPos.y - 12);
          else addHeart(thyPos.x, thyPos.y - 12, true);
        }
      } else if (Math.hypot(x - minhPos.x, y - minhPos.y) < 70) {
        minhBoost = 1.0;
        for (let i = 0; i < 5; i++) addHeart(minhPos.x, minhPos.y - 12, true);
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((en) => en.isIntersecting);
        if (isVisible) resize();
        maybeStartLoop();
      },
      { threshold: 0.1 }
    );
    io.observe(container);

    // Watch #home and page-view class changes (app.js toggles .is-active on tab switch)
    const sections = document.querySelectorAll("main > section.page-view");
    if (typeof MutationObserver !== "undefined" && sections.length) {
      const mo = new MutationObserver(syncPageVisibility);
      sections.forEach((sec) => mo.observe(sec, { attributes: true, attributeFilter: ["class"] }));
    }
    window.addEventListener("hashchange", syncPageVisibility);

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(container);
    }
    document.addEventListener("visibilitychange", maybeStartLoop);
    window.addEventListener("resize", resize);
    syncPageVisibility();

    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded === 2) {
        thyAtlas = withOutline(thyImg);
        minhAtlas = withOutline(minhImg);
        spritesReady = true;
        resize();
        maybeStartLoop();
      }
    };
    thyImg.onload = onLoad;
    minhImg.onload = onLoad;
    thyImg.src = thySrc;
    minhImg.src = minhSrc;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRunner);
  } else {
    initRunner();
  }
})();
