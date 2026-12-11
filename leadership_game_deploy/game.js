(() => {
  "use strict";

  const LEVELS = window.GAME_LEVELS || [];
  const CHARACTERS = window.GAME_CHARACTERS || [];
  const CHARACTERS_FRONT = window.GAME_CHARACTERS_FRONT || [];

  // Inject scoped Power-Up SVG CSS once
  if (window.POWERUP_CSS) {
    const styleEl = document.createElement("style");
    styleEl.textContent = window.POWERUP_CSS;
    document.head.appendChild(styleEl);
  }

  // ==================== 3-DEVICE LAYOUT PROFILES (EXACT FIGMA COORDS) ====================
  const DEVICE_PROFILES = {
    desktop: {
      w: 1920,
      h: 1080,
      charInX: -360,
      charStopX: 415,
      charOutX: 2020,
      walkSpeed: 380,
      brakeDist: 115,
      dropZone: { x: 988, y: 546, w: 417, h: 234, pad: 44 },
      cardCenters: [
        { x: 51 + 769 / 2, y: 839 + 202 / 2 },
        { x: 1102 + 769 / 2, y: 839 + 202 / 2 }
      ]
    },
    tablet: {
      w: 1366,
      h: 1024,
      charInX: -430,
      charStopX: 186,
      charOutX: 1460,
      walkSpeed: 340,
      brakeDist: 96,
      dropZone: { x: 740, y: 478, w: 350, h: 197, pad: 40 },
      cardCenters: [
        { x: 40 + 614 / 2, y: 838 + 159 / 2 },
        { x: 712 + 614 / 2, y: 838 + 159 / 2 }
      ]
    },
    mobile: {
      w: 720,
      h: 1280,
      charInX: -360,
      charStopX: 34,
      charOutX: 820,
      walkSpeed: 290,
      brakeDist: 72,
      dropZone: { x: 396, y: 582, w: 292, h: 164, pad: 36 },
      cardCenters: [
        { x: 24.5 + 671 / 2, y: 899 + 174 / 2 },
        { x: 24.5 + 671 / 2, y: 1089 + 174 / 2 }
      ]
    }
  };

  let devicePreference = "auto"; // "auto" | "desktop" | "tablet" | "mobile"
  let activeDevice = "desktop";
  let stageScale = 1;

  // ==================== DOM REFS ====================
  const dom = {
    viewportWrap: document.getElementById("viewportWrap"),
    stageCanvas: document.getElementById("stageCanvas"),
    bgQuestion: document.getElementById("bgQuestion"),
    bgAnswer: document.getElementById("bgAnswer"),
    characterLayer: document.getElementById("characterLayer"),
    characterActor: document.getElementById("characterActor"),
    powerupLayer: document.getElementById("powerupLayer"),
    evolutionFlash: document.getElementById("evolutionFlash"),
    dropZone: document.getElementById("dropZone"),
    dropZoneBox: document.getElementById("dropZoneBox"),
    dropZoneText: document.getElementById("dropZoneText"),
    statusBanner: document.getElementById("statusBanner"),
    statusTitle: document.getElementById("statusTitle"),
    questionWrap: document.getElementById("questionWrap"),
    questionText: document.getElementById("questionText"),
    answersWrap: document.getElementById("answersWrap"),
    answerCards: [
      document.getElementById("answerCard0"),
      document.getElementById("answerCard1")
    ],
    answerTexts: [
      document.getElementById("answerText0"),
      document.getElementById("answerText1")
    ],
    dragGhost: document.getElementById("dragGhost"),
    dragGhostText: document.getElementById("dragGhostText"),
    stageCurtain: document.getElementById("stageCurtain"),
    curtainPill: document.getElementById("curtainPill"),
    // Intro & Summary Screens
    caseSummaryScreen: document.getElementById("caseSummaryScreen"),
    howToPlayScreen: document.getElementById("howToPlayScreen"),
    reviewSummaryScreen: document.getElementById("reviewSummaryScreen"),
    btnCaseNext: document.getElementById("btnCaseNext"),
    btnHtpReady: document.getElementById("btnHtpReady"),
    btnReviewPlayAgain: document.getElementById("btnReviewPlayAgain"),
    btnReviewFinish: document.getElementById("btnReviewFinish"),
    htpMiniChar1: document.getElementById("htpMiniChar1"),
    htpMiniChar3Before: document.getElementById("htpMiniChar3Before"),
    htpMiniChar3After: document.getElementById("htpMiniChar3After"),
    reviewCharActor: document.getElementById("reviewCharActor"),
    reviewTierBadge: document.getElementById("reviewTierBadge"),
    reviewScoreChip: document.getElementById("reviewScoreChip"),
    reviewOutfitChip: document.getElementById("reviewOutfitChip"),
    reviewRecapStrip: document.getElementById("reviewRecapStrip"),
    // Floating Device Dock (Outside Canvas)
    dockExpanded: document.getElementById("dockExpanded"),
    btnHideDock: document.getElementById("btnHideDock"),
    btnShowDock: document.getElementById("btnShowDock"),
    dockModeBtns: Array.from(document.querySelectorAll(".dock-btn[data-mode]")),
    btnSound: document.getElementById("btnSound"),
    btnRestart: document.getElementById("btnRestart")
  };

  function getProfile() {
    return DEVICE_PROFILES[activeDevice] || DEVICE_PROFILES.desktop;
  }

  function detectAutoDevice() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (h > w && w < 900) return "mobile";
    if (w <= 1380 && w / Math.max(1, h) < 1.52) return "tablet";
    return "desktop";
  }

  function fitStage() {
    const prof = getProfile();
    const cs = window.getComputedStyle(dom.viewportWrap);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(240, dom.viewportWrap.clientWidth - padX);
    const availH = Math.max(240, dom.viewportWrap.clientHeight - padY);
    stageScale = Math.min(availW / prof.w, availH / prof.h);
    dom.stageCanvas.style.transform = `scale(${stageScale})`;
  }

  function applyDevice(nextDevice, repositionChar = true) {
    if (!DEVICE_PROFILES[nextDevice]) return;
    const changed = activeDevice !== nextDevice;
    activeDevice = nextDevice;
    document.body.dataset.device = activeDevice;
    fitStage();

    if (changed && repositionChar && typeof CharacterRig !== "undefined") {
      const prof = getProfile();
      const rigMode = CharacterRig.getMode();
      if (rigMode === "idle") {
        CharacterRig.forceIdleAt(prof.charStopX);
      } else if (rigMode === "walking_in" || rigMode === "stopping") {
        CharacterRig.updateTargetX(prof.charStopX);
      } else if (rigMode === "starting" || rigMode === "walking_out") {
        CharacterRig.updateTargetX(prof.charOutX);
      }
    }
  }

  function setDevicePreference(mode) {
    devicePreference = mode;
    dom.dockModeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    const resolved = mode === "auto" ? detectAutoDevice() : mode;
    applyDevice(resolved, true);
  }

  window.addEventListener("resize", () => {
    if (devicePreference === "auto") {
      applyDevice(detectAutoDevice(), true);
    } else {
      fitStage();
    }
  });

  // ==================== WEB AUDIO SFX ====================
  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(notes, dur = 0.14, type = "sine", vol = 0.075, gap = 0.085) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + i * gap);
      gain.gain.setValueAtTime(0.0001, now + i * gap);
      gain.gain.linearRampToValueAtTime(vol, now + i * gap + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * gap + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * gap);
      osc.stop(now + i * gap + dur + 0.02);
    });
  }

  function playClickSound() {
    playTone([520, 680], 0.06, "sine", 0.04, 0.04);
  }
  function playStepSound() {
    playTone([135], 0.055, "triangle", 0.022, 0);
  }
  function playPickupSound() {
    playTone([420, 560], 0.07, "sine", 0.04, 0.045);
  }
  function playCorrectDropSound() {
    playTone([523.25, 659.25, 783.99], 0.18, "triangle", 0.075, 0.07);
  }
  function playPowerUpSound() {
    playTone([392, 523.25, 659.25, 783.99, 1046.5], 0.34, "sine", 0.08, 0.09);
  }
  function playWrongSound() {
    playTone([280, 210], 0.24, "sawtooth", 0.045, 0.13);
  }
  function playVictorySound() {
    playTone([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.38, "triangle", 0.085, 0.1);
  }

  // ==================== PRELOAD ALL 20 STAGE BGS ====================
  LEVELS.forEach((lv) => {
    const imgQ = new Image();
    imgQ.src = lv.bgQuestion;
    if (imgQ.decode) imgQ.decode().catch(() => {});
    const imgA = new Image();
    imgA.src = lv.bgAnswer;
    if (imgA.decode) imgA.decode().catch(() => {});
  });

  // ==================== POPULATE HOW-TO-PLAY MINI CHARACTER PREVIEWS ====================
  // Scopes EVERY id, url(#...), href="#...", AND #karakter_orang CSS selector so mini previews
  // NEVER override the live playable character's sleeve/outfit CSS rules!
  function makeSafeMiniSvg(rawSvg, prefix) {
    if (!rawSvg) return "";
    const ids = new Set();
    rawSvg.replace(/\bid="([^"]+)"/g, (_, id) => {
      ids.add(id);
      return _;
    });
    let out = rawSvg;
    ids.forEach((id) => {
      out = out
        .split(`id="${id}"`).join(`id="${prefix}${id}"`)
        .split(`url(#${id})`).join(`url(#${prefix}${id})`)
        .split(`href="#${id}"`).join(`href="#${prefix}${id}"`);
    });
    // Rewrite CSS root selector #karakter_orang inside <style> so it only styles this mini SVG
    out = out.replace(/#karakter_orang\b/g, `#${prefix}karakter_orang`);
    return out;
  }

  if (dom.htpMiniChar1 && CHARACTERS[0]) {
    dom.htpMiniChar1.innerHTML = makeSafeMiniSvg(CHARACTERS[0].svg, "htp1_");
  }
  if (dom.htpMiniChar3Before && CHARACTERS[0]) {
    dom.htpMiniChar3Before.innerHTML = makeSafeMiniSvg(CHARACTERS[0].svg, "htp3a_");
  }
  if (dom.htpMiniChar3After && CHARACTERS[4]) {
    dom.htpMiniChar3After.innerHTML = makeSafeMiniSvg(CHARACTERS[4].svg, "htp3b_");
  }

  // ==================== RIGGED CHARACTER ANIMATOR (15-PIVOT 60 FPS) ====================
  const CharacterRig = (() => {
    const CFG = {
      cycleSec: 1.02,
      stride: 0.92,
      armAmp: 0.88,
      torsoLean: 3.0,
      torsoSway: 2.0,
      headNod: 2.6,
      neckLag: 1.6,
      hipTilt: 1.8
    };
    const IDS = [
      "karakter", "badan_atas", "leher", "kepala", "mata", "pinggul",
      "lengan_kiri", "lengan_bawah_kiri", "lengan_kanan", "lengan_bawah_kanan",
      "kaki_kiri", "kaki_bawah_kiri", "telapak_kaki_kiri",
      "kaki_kanan", "kaki_bawah_kanan", "telapak_kaki_kanan"
    ];
    const REST = {
      R: { thigh: -25.1, kneeBend: 9.9, foot: -8.85, upper: 22.0, elbowBend: -5.4 },
      L: { thigh: 9.1, kneeBend: 31.2, foot: 47.13, upper: -21.8, elbowBend: -9.4 }
    };
    const IDLE = {
      R: { thigh: -2.0, kneeBend: 5.0, foot: 0.0, arm: 3.0, elbowBend: -8.0 },
      L: { thigh: 3.0, kneeBend: 6.0, foot: 0.0, arm: -2.0, elbowBend: -10.0 }
    };
    const FOOT_PTS = {
      R: {
        hip: [114.11, 196.29], knee: [140.86, 253.36], ankle: [162.1, 330.0],
        sole: [[155.66, 357.52], [177.99, 354.04], [200.22, 350.58], [211.57, 347.4]]
      },
      L: {
        hip: [113.35, 193.65], knee: [103.17, 257.36], ankle: [51.5, 317.9],
        sole: [[25.09, 327.96], [40.46, 344.52], [55.77, 361.01], [64.76, 368.63]]
      }
    };
    const GROUND_Y = 362.0;
    const BASE_CYCLE = [
      { thigh: -25, kneeBend: 8, foot: -12, arm: 22, elbowBend: -8 },
      { thigh: -19, kneeBend: 27, foot: 0, arm: 15, elbowBend: -12 },
      { thigh: -2, kneeBend: 8, foot: 0, arm: 0, elbowBend: -17 },
      { thigh: 14, kneeBend: 6, foot: 20, arm: -16, elbowBend: -24 },
      { thigh: 13, kneeBend: 32, foot: 40, arm: -22, elbowBend: -22 },
      { thigh: 6, kneeBend: 54, foot: 30, arm: -14, elbowBend: -20 },
      { thigh: -13, kneeBend: 48, foot: 12, arm: 0, elbowBend: -14 },
      { thigh: -27, kneeBend: 16, foot: -6, arm: 15, elbowBend: -8 }
    ];

    const lerp = (a, b, t) => a + (b - a) * t;
    const smoothstep = (t) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    };

    function sampleCyclic(keys, t01, prop) {
      const n = keys.length;
      const pos = (((t01 % 1) + 1) % 1) * n;
      const i1 = Math.floor(pos) % n;
      const i0 = (i1 - 1 + n) % n, i2 = (i1 + 1) % n, i3 = (i1 + 2) % n;
      const u = pos - Math.floor(pos), u2 = u * u, u3 = u2 * u;
      const p0 = keys[i0][prop], p1 = keys[i1][prop], p2 = keys[i2][prop], p3 = keys[i3][prop];
      return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
    }

    function rotPt([x, y], [ox, oy], deg) {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      const dx = x - ox, dy = y - oy;
      return [ox + dx * c - dy * s, oy + dx * s + dy * c];
    }

    function lowestFootY(side, dh, dk, da) {
      const g = FOOT_PTS[side];
      let maxY = -Infinity;
      for (const pt of g.sole) {
        let p = rotPt(pt, g.ankle, da);
        p = rotPt(p, g.knee, dk);
        p = rotPt(p, g.hip, dh);
        if (p[1] > maxY) maxY = p[1];
      }
      return maxY;
    }

    let els = {};
    let pivots = {};
    let jasBelakang = null;
    let currentTier = 0;

    // Pre-parse all 11 character SVGs once at startup with tier-isolated root CSS IDs
    // so sleeve/outfit styles from one tier can NEVER leak into another tier!
    const cachedTiers = CHARACTERS.map((charData, idx) => {
      const tierId = `karakter_orang_t${idx + 1}`;
      const scopedSvg = charData.svg
        .replace(/id="karakter_orang"/, `id="${tierId}"`)
        .replace(/#karakter_orang\b/g, `#${tierId}`);
      const holder = document.createElement("div");
      holder.innerHTML = scopedSvg;
      const svgEl = holder.firstElementChild;
      const tierEls = {};
      const tierPivots = {};
      for (const id of IDS) {
        const el = svgEl ? svgEl.querySelector("#" + id) : null;
        tierEls[id] = el;
        if (el) {
          const [x, y] = (el.dataset.pivot || "0 0").split(" ").map(Number);
          tierPivots[id] = { x, y };
        }
      }
      return {
        svgEl,
        els: tierEls,
        pivots: tierPivots,
        jasBelakang: svgEl ? svgEl.querySelector("#jas_belakang") : null
      };
    });

    let mode = "idle"; // walking_in | stopping | idle | starting | walking_out
    let posX = 415;
    let targetX = 415;
    let modeTime = 0;
    let phase = 0;
    let prevStepHalf = 0;
    let breathTime = 0;
    let blinkTimer = 2.2;
    let blinkProgress = 0;
    let onDoneCallback = null;

    const STOP_DURATION = 0.52;
    const START_DURATION = 0.30;

    function setTier(tier, popEffect = false) {
      const clamped = Math.max(1, Math.min(cachedTiers.length, tier));
      const cached = cachedTiers[clamped - 1];
      if (!cached || !cached.svgEl) return;
      if (currentTier !== clamped || !dom.characterActor.contains(cached.svgEl)) {
        currentTier = clamped;
        dom.characterActor.replaceChildren(cached.svgEl);
        els = cached.els;
        pivots = cached.pivots;
        jasBelakang = cached.jasBelakang;
      }
      applyPose(0, 0, 1);

      if (popEffect) {
        dom.characterActor.classList.remove("evolve-pop");
        void dom.characterActor.offsetWidth;
        dom.characterActor.classList.add("evolve-pop");
        setTimeout(() => dom.characterActor.classList.remove("evolve-pop"), 460);
      }
    }

    function setPositionX(x) {
      posX = x;
      dom.characterLayer.style.transform = `translate3d(${posX.toFixed(1)}px, 0, 0)`;
    }

    function walkIn(fromX, stopX, cb) {
      setPositionX(fromX);
      targetX = stopX;
      mode = "walking_in";
      modeTime = 0;
      phase = 0;
      prevStepHalf = 0;
      onDoneCallback = cb || null;
    }

    function walkOut(exitX, cb) {
      targetX = exitX;
      mode = "starting";
      modeTime = 0;
      onDoneCallback = cb || null;
    }

    function forceIdleAt(x) {
      setPositionX(x);
      targetX = x;
      mode = "idle";
      modeTime = 0;
      onDoneCallback = null;
    }

    function updateTargetX(newTarget) {
      targetX = newTarget;
    }

    function setRotate(id, deg) {
      if (!els[id]) return;
      const p = pivots[id];
      els[id].setAttribute("transform", `rotate(${deg.toFixed(2)} ${p.x} ${p.y})`);
    }

    function setShoulderTransform(id, dSh, torsoRot) {
      if (!els[id] || !pivots.badan_atas) return;
      const p = pivots[id], w = pivots.badan_atas;
      const [nx, ny] = rotPt([p.x, p.y], [w.x, w.y], torsoRot);
      els[id].setAttribute(
        "transform",
        `translate(${(nx - p.x).toFixed(2)} ${(ny - p.y).toFixed(2)}) rotate(${dSh.toFixed(2)} ${p.x} ${p.y})`
      );
    }

    function applyPose(walkWeight, brakeInertia, blinkScaleY) {
      if (!els.karakter) return;
      const idleWeight = 1 - walkWeight;
      const breath = Math.sin(breathTime * 2.15) * idleWeight;

      const evalLimb = (tSide, rest, idle, sign) => {
        const wThigh = sampleCyclic(BASE_CYCLE, tSide, "thigh") * CFG.stride;
        const wKnee  = Math.max(4, sampleCyclic(BASE_CYCLE, tSide, "kneeBend") * (0.4 + 0.6 * CFG.stride));
        const wFoot  = sampleCyclic(BASE_CYCLE, tSide, "foot") * (0.5 + 0.5 * CFG.stride);
        const wArm   = sampleCyclic(BASE_CYCLE, tSide, "arm") * CFG.armAmp;
        const wElb   = Math.min(-4, sampleCyclic(BASE_CYCLE, tSide, "elbowBend") * (0.5 + 0.5 * CFG.armAmp));

        const thighW = lerp(idle.thigh, wThigh, walkWeight);
        const kneeB  = lerp(idle.kneeBend, wKnee, walkWeight);
        const footW  = lerp(idle.foot, wFoot, walkWeight);
        const armW   = lerp(idle.arm + breath * 0.75 * sign, wArm, walkWeight);
        const elbowB = lerp(idle.elbowBend + breath * 0.55, wElb, walkWeight);

        const dHip   = thighW - rest.thigh;
        const dKnee  = kneeB - rest.kneeBend;
        const dAnkle = footW - (rest.foot + dHip + dKnee);
        const dSh    = armW - rest.upper;
        const dElb   = elbowB - rest.elbowBend;
        return { dHip, dKnee, dAnkle, dSh, dElb };
      };

      const R = evalLimb(phase, REST.R, IDLE.R, 1);
      const L = evalLimb(phase + 0.5, REST.L, IDLE.L, -1);

      const rad2 = phase * Math.PI * 4;
      const hipTilt  = Math.sin(rad2) * CFG.hipTilt * walkWeight;
      const torsoRot = lerp(0.5 + breath * 0.55, CFG.torsoLean + Math.sin(rad2 - 0.55) * CFG.torsoSway, walkWeight) + brakeInertia;
      const neckRot  = lerp(-breath * 0.25, -CFG.torsoLean * 0.35 + Math.sin(rad2 - 1.1) * CFG.neckLag, walkWeight) - brakeInertia * 0.35;
      const headRot  = lerp(-breath * 0.35, -CFG.torsoLean * 0.45 + Math.sin(rad2 - 1.55) * CFG.headNod, walkWeight) - brakeInertia * 0.45;

      setRotate("kaki_kanan", R.dHip);
      setRotate("kaki_bawah_kanan", R.dKnee);
      setRotate("telapak_kaki_kanan", R.dAnkle);
      setRotate("kaki_kiri", L.dHip);
      setRotate("kaki_bawah_kiri", L.dKnee);
      setRotate("telapak_kaki_kiri", L.dAnkle);
      setShoulderTransform("lengan_kanan", R.dSh, torsoRot);
      setRotate("lengan_bawah_kanan", R.dElb);
      setShoulderTransform("lengan_kiri", L.dSh, torsoRot);
      setRotate("lengan_bawah_kiri", L.dElb);
      setRotate("pinggul", hipTilt);
      setRotate("badan_atas", torsoRot);
      if (jasBelakang && pivots.badan_atas) {
        const w = pivots.badan_atas;
        jasBelakang.setAttribute("transform", `rotate(${torsoRot.toFixed(2)} ${w.x} ${w.y})`);
      }
      setRotate("leher", neckRot);
      setRotate("kepala", headRot);

      if (els.mata && pivots.mata) {
        const pm = pivots.mata;
        if (blinkScaleY < 0.999) {
          els.mata.setAttribute("transform", `translate(${pm.x} ${pm.y}) scale(1 ${blinkScaleY.toFixed(3)}) translate(${-pm.x} ${-pm.y})`);
        } else {
          els.mata.removeAttribute("transform");
        }
      }

      const lowestY = Math.max(
        lowestFootY("R", R.dHip, R.dKnee, R.dAnkle),
        lowestFootY("L", L.dHip, L.dKnee, L.dAnkle)
      );
      const bodyTy = GROUND_Y - lowestY;
      const bodyTx = Math.sin(rad2 - 0.4) * 2.2 * CFG.stride * walkWeight;
      els.karakter.setAttribute("transform", `translate(${bodyTx.toFixed(2)} ${bodyTy.toFixed(2)})`);
    }

    function update(dt) {
      modeTime += dt;
      breathTime += dt;

      const prof = getProfile();
      const walkSpeed = prof.walkSpeed;
      const brakeDist = prof.brakeDist;

      let walkWeight = 0;
      let brakeInertia = 0;

      if (mode === "walking_in") {
        walkWeight = 1;
        phase = (phase + dt / CFG.cycleSec) % 1;
        const stepHalf = Math.floor(phase * 2);
        if (stepHalf !== prevStepHalf) {
          prevStepHalf = stepHalf;
          if (posX > -120) playStepSound();
        }
        setPositionX(posX + walkSpeed * dt);
        if (posX >= targetX - brakeDist) {
          mode = "stopping";
          modeTime = 0;
        }
      } else if (mode === "stopping") {
        const u = Math.min(1, modeTime / STOP_DURATION);
        const vel = (1 - u) * (1 - u);
        phase = (phase + (dt / CFG.cycleSec) * vel * 0.72) % 1;
        walkWeight = 1 - smoothstep(u);
        brakeInertia = Math.sin(u * Math.PI) * 1.9;
        // Glide smoothly toward exact targetX
        const nextX = posX + (targetX - posX) * Math.min(1, dt * 8.5);
        setPositionX(nextX);
        if (u >= 1) {
          setPositionX(targetX);
          mode = "idle";
          modeTime = 0;
          const cb = onDoneCallback;
          onDoneCallback = null;
          if (cb) cb();
        }
      } else if (mode === "idle") {
        walkWeight = 0;
      } else if (mode === "starting") {
        const u = Math.min(1, modeTime / START_DURATION);
        walkWeight = smoothstep(u);
        phase = (phase + (dt / CFG.cycleSec) * (0.3 + 0.7 * u)) % 1;
        setPositionX(posX + walkSpeed * (0.25 + 0.75 * u) * dt);
        if (u >= 1) {
          mode = "walking_out";
          modeTime = 0;
        }
      } else if (mode === "walking_out") {
        walkWeight = 1;
        phase = (phase + (dt * 1.12) / CFG.cycleSec) % 1;
        const stepHalf = Math.floor(phase * 2);
        if (stepHalf !== prevStepHalf) {
          prevStepHalf = stepHalf;
          if (posX < prof.w - 40) playStepSound();
        }
        setPositionX(posX + walkSpeed * 1.25 * dt);
        if (posX >= targetX) {
          mode = "idle";
          modeTime = 0;
          const cb = onDoneCallback;
          onDoneCallback = null;
          if (cb) cb();
        }
      }

      // Natural eye blinking
      let blinkScaleY = 1;
      if (blinkProgress > 0) {
        blinkProgress += dt / 0.16;
        if (blinkProgress >= 1) {
          blinkProgress = 0;
          blinkTimer = 2.1 + Math.random() * 2.8;
        } else {
          blinkScaleY = 1 - Math.sin(blinkProgress * Math.PI) * 0.92;
        }
      } else {
        blinkTimer -= dt;
        if (blinkTimer <= 0) blinkProgress = 0.001;
      }

      applyPose(walkWeight, brakeInertia, blinkScaleY);
    }

    return {
      setTier,
      walkIn,
      walkOut,
      forceIdleAt,
      updateTargetX,
      update,
      getMode: () => mode,
      getTier: () => currentTier
    };
  })();

  // ==================== POWER-UP VFX ENGINE (GPU-OPTIMIZED 60 FPS) ====================
  const PowerUpFX = (() => {
    const fastPowerupSvg = (window.POWERUP_SVG || "").replace(/\sfilter="url\(#[^"]+\)"/g, "");
    dom.powerupLayer.innerHTML = fastPowerupSvg;
    const CX = 203.35;
    const CY = 183.01;
    const DURATION = 2.45;
    const SPEED_MULT = 1.85;

    const els = {
      halo: dom.powerupLayer.querySelector("#core_halo"),
      innerRing: dom.powerupLayer.querySelector("#inner_ring"),
      echo: dom.powerupLayer.querySelector("#vortex_echo"),
      base: dom.powerupLayer.querySelector("#vortex_base"),
      particles: dom.powerupLayer.querySelector("#vortex_particles"),
      highlights: dom.powerupLayer.querySelector("#vortex_highlights"),
      orb: dom.powerupLayer.querySelector("#core_orb"),
      pulseRing: dom.powerupLayer.querySelector("#pulse_ring")
    };

    let particleNodes = null;
    function ensureParticles() {
      if (particleNodes || !els.particles) return;
      particleNodes = Array.from(els.particles.children).map((node, idx) => {
        const box = node.getBBox();
        const px = box.x + box.width * 0.5;
        const py = box.y + box.height * 0.5;
        return {
          node, px, py,
          dx: px - CX, dy: py - CY,
          lag: (idx % 7) * 0.025,
          twinkleFreq: 7 + (idx % 5) * 2.3,
          twinklePhase: idx * 1.17,
          extraSpin: (idx % 2 === 0 ? 1 : 0.75) * (0.85 + (idx % 4) * 0.12)
        };
      });
    }
    requestAnimationFrame(() => ensureParticles());

    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smoothstep = (t) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
    const easeInQuad = (t) => { const c = clamp01(t); return c * c; };
    const easeOutCubic = (t) => { const c = 1 - clamp01(t); return 1 - c * c * c; };
    const easeInOutCubic = (t) => {
      const c = clamp01(t);
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
    };

    function setCenteredTransform(el, angleDeg, sx, sy) {
      if (!el) return;
      el.setAttribute(
        "transform",
        `translate(${CX} ${CY}) rotate(${angleDeg.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-CX} ${-CY})`
      );
    }

    let playing = false;
    let elapsed = 0;
    let spinAngle = 0;
    let peakTriggered = false;
    let onPeakCb = null;
    let onFinishCb = null;

    function play({ onPeak, onFinish } = {}) {
      dom.powerupLayer.classList.add("active");
      ensureParticles();
      elapsed = 0;
      spinAngle = 0;
      peakTriggered = false;
      onPeakCb = onPeak || null;
      onFinishCb = onFinish || null;
      playing = true;
    }

    function stop() {
      playing = false;
      dom.powerupLayer.classList.remove("active");
    }

    function update(rawDt) {
      if (!playing || !els.base) return;
      const dt = rawDt * SPEED_MULT;
      elapsed += dt;
      const t = Math.min(1, elapsed / DURATION);

      const summon = smoothstep(t / 0.18);
      const gather = easeInOutCubic((t - 0.14) / 0.62);
      const peak   = smoothstep((t - 0.55) / 0.24);
      const vanish = smoothstep((t - 0.83) / 0.17);

      const angVel = lerp(125, 620, easeInQuad(clamp01(t / 0.82))) * (1 - vanish * 0.45);
      spinAngle += angVel * dt;

      const baseScaleY = lerp(1.24, 0.22, gather) * lerp(1, 0.45, vanish);
      const baseScaleX = baseScaleY * lerp(1.0, 0.90, gather);

      const swirlAlpha = summon * (1 - smoothstep((t - 0.76) / 0.18));
      setCenteredTransform(els.base, spinAngle, baseScaleX, baseScaleY);
      els.base.setAttribute("opacity", Math.max(0, swirlAlpha).toFixed(3));

      const echoAlpha = summon * 0.52 * (1 - smoothstep((t - 0.72) / 0.20));
      setCenteredTransform(els.echo, spinAngle * 0.72 - 22, baseScaleX * 1.12, baseScaleY * 1.12);
      els.echo.setAttribute("opacity", Math.max(0, echoAlpha).toFixed(3));

      const hiAlpha = summon * (0.85 + peak * 0.15) * (1 - smoothstep((t - 0.78) / 0.17));
      setCenteredTransform(els.highlights, spinAngle * 1.24, baseScaleX * 0.94, baseScaleY * 0.94);
      els.highlights.setAttribute("opacity", Math.max(0, hiAlpha).toFixed(3));

      if (particleNodes) {
        for (const p of particleNodes) {
          const pt = clamp01((t - 0.05 - p.lag) / (0.76 - p.lag));
          const pull = easeInQuad(pt);
          const rScaleY = lerp(1.18, 0.04, pull);
          const rScaleX = rScaleY * lerp(1.0, 0.90, pull);
          const pAngle = (spinAngle * 0.85 * p.extraSpin) * Math.PI / 180;
          const cosA = Math.cos(pAngle), sinA = Math.sin(pAngle);
          const ndx = (p.dx * rScaleX) * cosA - (p.dy * rScaleY) * sinA;
          const ndy = (p.dx * rScaleX) * sinA + (p.dy * rScaleY) * cosA;
          const tx = (CX + ndx) - p.px;
          const ty = (CY + ndy) - p.py;
          const twinkle = 0.70 + 0.30 * Math.sin(t * p.twinkleFreq * Math.PI + p.twinklePhase);
          const pScale = lerp(0.95, 1.4, Math.sin(pt * Math.PI)) * (1 - vanish);
          const pOpacity = summon * twinkle * (1 - smoothstep((pt - 0.85) / 0.15)) * (1 - vanish);
          p.node.setAttribute(
            "transform",
            `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) translate(${p.px.toFixed(1)} ${p.py.toFixed(1)}) scale(${Math.max(0.05, pScale).toFixed(3)}) translate(${(-p.px).toFixed(1)} ${(-p.py).toFixed(1)})`
          );
          p.node.setAttribute("opacity", Math.max(0, pOpacity).toFixed(3));
        }
      }

      const ringProg = clamp01((t - 0.16) / 0.62);
      els.innerRing.setAttribute("r", lerp(168, 22, easeInOutCubic(ringProg)).toFixed(2));
      els.innerRing.setAttribute("stroke-width", lerp(3.5, 8.5, ringProg).toFixed(2));
      els.innerRing.setAttribute("opacity", Math.max(0, smoothstep(ringProg / 0.25) * (1 - smoothstep((ringProg - 0.78) / 0.22)) * 0.9).toFixed(3));

      const haloBuild = smoothstep((t - 0.20) / 0.56);
      els.halo.setAttribute("r", Math.max(1, lerp(65, 175, haloBuild) * lerp(1, 0.35, vanish)).toFixed(2));
      els.halo.setAttribute("opacity", Math.max(0, haloBuild * 0.95 * (1 - vanish)).toFixed(3));

      const orbBuild = smoothstep((t - 0.36) / 0.42);
      const pulseBeat = 1 + Math.sin(t * 28) * 0.06 * orbBuild * (1 - vanish);
      const orbR = lerp(8, 72, orbBuild) * pulseBeat * lerp(1, 1.32, smoothstep((t - 0.80) / 0.08)) * lerp(1, 0.05, vanish);
      els.orb.setAttribute("r", Math.max(0.5, orbR).toFixed(2));
      els.orb.setAttribute("opacity", Math.max(0, orbBuild * (1 - easeInQuad(vanish))).toFixed(3));

      const flashProg = clamp01((t - 0.78) / 0.22);
      els.pulseRing.setAttribute("r", lerp(24, 155, easeOutCubic(flashProg)).toFixed(2));
      els.pulseRing.setAttribute("stroke-width", lerp(8, 1.2, flashProg).toFixed(2));
      els.pulseRing.setAttribute("opacity", Math.max(0, Math.sin(flashProg * Math.PI) * 0.92).toFixed(3));

      if (!peakTriggered && t >= 0.76) {
        peakTriggered = true;
        if (onPeakCb) onPeakCb();
      }

      if (t >= 1) {
        playing = false;
        dom.powerupLayer.classList.remove("active");
        const cb = onFinishCb;
        onFinishCb = null;
        if (cb) cb();
      }
    }

    return { play, stop, update };
  })();

  // ==================== GAME STATE ====================
  let currentStageIdx = 0;      // 0..9
  let characterTier = 1;        // 1..11 (starts at Lv.1 Intern; +1 per correct answer!)
  let correctCount = 0;
  let stageResults = new Array(LEVELS.length).fill(null); // null | true | false
  let currentChoices = [];
  let phaseState = "CASE_SUMMARY"; // CASE_SUMMARY | HOW_TO_PLAY | WALKING_IN | AWAITING | RESOLVING | REVIEW_SUMMARY
  let activeTimers = [];

  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      activeTimers = activeTimers.filter((t) => t !== id);
      fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }

  function clearAllTimers() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
  }

  function shuffleTwo(choices) {
    const copy = choices.map((c) => ({ ...c }));
    if (Math.random() < 0.5) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
  }

  // ==================== SCREEN MANAGEMENT ====================
  function hideAllScreens() {
    dom.caseSummaryScreen.classList.add("hidden");
    dom.howToPlayScreen.classList.add("hidden");
    dom.reviewSummaryScreen.classList.add("hidden");
  }

  function showCaseSummary() {
    clearAllTimers();
    PowerUpFX.stop();
    cancelActiveDrag();
    phaseState = "CASE_SUMMARY";
    hideStatusBanner();
    dom.questionWrap.classList.add("hidden");
    dom.dropZone.classList.add("hidden");
    dom.answersWrap.classList.add("hidden");
    dom.stageCurtain.classList.remove("visible");
    hideAllScreens();
    dom.caseSummaryScreen.classList.remove("hidden");
  }

  function showHowToPlay() {
    playClickSound();
    phaseState = "HOW_TO_PLAY";
    hideAllScreens();
    dom.howToPlayScreen.classList.remove("hidden");
  }

  function showStatusBanner(isCorrect, title) {
    dom.statusBanner.classList.remove("hidden", "tone-correct", "tone-wrong");
    dom.statusBanner.classList.add(isCorrect ? "tone-correct" : "tone-wrong");
    dom.statusTitle.textContent = title;
  }

  function hideStatusBanner() {
    dom.statusBanner.classList.add("hidden");
  }

  function resetDropZoneUI() {
    dom.dropZone.classList.remove("drag-over", "state-correct", "state-wrong");
    dom.dropZoneText.textContent = "DROP ANSWER HERE";
  }

  // ==================== STAGE FLOW ====================
  function loadStage(idx, withCurtain = true) {
    clearAllTimers();
    PowerUpFX.stop();
    cancelActiveDrag();
    hideAllScreens();

    currentStageIdx = idx;
    const lv = LEVELS[idx];
    phaseState = "WALKING_IN";

    hideStatusBanner();
    dom.questionWrap.classList.add("hidden");
    dom.dropZone.classList.add("hidden");
    dom.answersWrap.classList.add("hidden");
    dom.bgAnswer.classList.remove("visible");
    dom.evolutionFlash.classList.remove("flash");
    resetDropZoneUI();

    dom.curtainPill.textContent = `Level ${lv.stage} — ${lv.title}`;

    const beginScene = () => {
      dom.bgQuestion.src = lv.bgQuestion;
      dom.bgAnswer.src = lv.bgAnswer;
      dom.questionText.textContent = lv.question;

      currentChoices = shuffleTwo(lv.choices);
      currentChoices.forEach((ch, slot) => {
        dom.answerTexts[slot].textContent = ch.text;
        dom.answerCards[slot].classList.remove("disabled", "locked-other", "dragging-source");
      });

      const prof = getProfile();
      CharacterRig.setTier(characterTier, false);

      // Scene 1: Character walks in from left edge and stops naturally before obstacle
      CharacterRig.walkIn(prof.charInX, prof.charStopX, () => {
        phaseState = "AWAITING";
        dom.questionWrap.classList.remove("hidden");
        dom.dropZone.classList.remove("hidden");
        dom.answersWrap.classList.remove("hidden");
      });
    };

    if (withCurtain) {
      dom.stageCurtain.classList.add("visible");
      scheduleTimer(() => {
        beginScene();
        scheduleTimer(() => {
          dom.stageCurtain.classList.remove("visible");
        }, 260);
      }, 320);
    } else {
      dom.stageCurtain.classList.remove("visible");
      beginScene();
    }
  }

  function handleAnswerDrop(slotIdx) {
    if (phaseState !== "AWAITING") return;
    phaseState = "RESOLVING";

    const choice = currentChoices[slotIdx];

    // Lock answer cards visually
    dom.answerCards.forEach((card, i) => {
      card.classList.add("disabled");
      if (i !== slotIdx) card.classList.add("locked-other");
    });

    // Show dropped answer text inside Drop Zone
    dom.dropZone.classList.remove("drag-over");
    dom.dropZoneText.textContent = choice.text;

    if (choice.isCorrect) {
      // ===== SCENE 2A & 3A: Drop -> Pause -> "Great Decision" -> Pause -> Power-Up -> Evolve -> Walk Out =====
      stageResults[currentStageIdx] = true;
      correctCount = stageResults.filter((r) => r === true).length;
      dom.dropZone.classList.add("state-correct");
      playCorrectDropSound();

      // Step 1: Brief pause after drop, then show "Great Decision"
      scheduleTimer(() => {
        showStatusBanner(true, "Great Decision");
      }, 450);

      // Step 2: Pause so user reads "Great Decision", then start Power-Up & evolution
      scheduleTimer(() => {
        playPowerUpSound();
        const nextTier = Math.min(CHARACTERS.length, characterTier + 1);

        dom.dropZone.classList.add("hidden");
        dom.answersWrap.classList.add("hidden");

        PowerUpFX.play({
          onPeak: () => {
            dom.evolutionFlash.classList.remove("flash");
            void dom.evolutionFlash.offsetWidth;
            dom.evolutionFlash.classList.add("flash");

            characterTier = nextTier;
            CharacterRig.setTier(characterTier, true);
            dom.bgAnswer.classList.add("visible");
          },
          onFinish: () => {
            scheduleTimer(() => {
              hideStatusBanner();
              dom.questionWrap.classList.add("hidden");
              CharacterRig.walkOut(getProfile().charOutX, () => {
                advanceToNextOrEnd();
              });
            }, 450);
          }
        });
      }, 1300);
    } else {
      // ===== SCENE 2B & 3B: Drop + Shake -> Pause -> "Poor Decision!" -> Pause -> Walk Out Unchanged =====
      stageResults[currentStageIdx] = false;
      correctCount = stageResults.filter((r) => r === true).length;
      dom.dropZone.classList.add("state-wrong");
      playWrongSound();

      // Step 1: Brief pause after drop/shake, then show "Poor Decision!"
      scheduleTimer(() => {
        showStatusBanner(false, "Poor Decision!");
      }, 550);

      // Step 2: Pause so user reads "Poor Decision!", then fade UI & walk out unchanged (Scene 3B)
      scheduleTimer(() => {
        hideStatusBanner();
        dom.questionWrap.classList.add("hidden");
        dom.dropZone.classList.add("hidden");
        dom.answersWrap.classList.add("hidden");
        CharacterRig.walkOut(getProfile().charOutX, () => {
          advanceToNextOrEnd();
        });
      }, 2100);
    }
  }

  function advanceToNextOrEnd() {
    hideStatusBanner();
    if (currentStageIdx + 1 < LEVELS.length) {
      loadStage(currentStageIdx + 1, true);
    } else {
      showReviewSummary();
    }
  }

  function showReviewSummary() {
    clearAllTimers();
    PowerUpFX.stop();
    cancelActiveDrag();
    phaseState = "REVIEW_SUMMARY";

    hideStatusBanner();
    dom.questionWrap.classList.add("hidden");
    dom.dropZone.classList.add("hidden");
    dom.answersWrap.classList.add("hidden");
    dom.stageCurtain.classList.remove("visible");

    playVictorySound();

    const clampedTier = Math.max(1, Math.min(CHARACTERS.length, characterTier));
    const charMeta = CHARACTERS[clampedTier - 1] || CHARACTERS[0];
    const frontMeta = CHARACTERS_FRONT[clampedTier - 1];

    // Dynamic character reflects exact reached tier (Lv.1 .. Lv.11)
    if (frontMeta && frontMeta.svg) {
      dom.reviewCharActor.innerHTML = frontMeta.svg;
    } else if (charMeta && charMeta.svg) {
      dom.reviewCharActor.innerHTML = makeSafeMiniSvg(charMeta.svg, "rev_");
    }

    dom.reviewTierBadge.textContent = `Hasil Akhir · Lv.${clampedTier} ${charMeta.role}`;
    dom.reviewScoreChip.textContent = `Keputusan Tepat: ${correctCount} / ${LEVELS.length}`;
    dom.reviewOutfitChip.textContent = `Peran: ${charMeta.role}`;

    dom.reviewRecapStrip.innerHTML = "";
    LEVELS.forEach((lv, i) => {
      const ok = stageResults[i] === true;
      const chip = document.createElement("div");
      chip.className = `recap-chip ${ok ? "ok" : "fail"}`;
      chip.innerHTML = `<span>${ok ? "✓" : "✕"}</span><span>Lv.${lv.stage}</span>`;
      chip.title = `Level ${lv.stage}: ${lv.title} (${ok ? "Great Decision" : "Poor Decision"})`;
      dom.reviewRecapStrip.appendChild(chip);
    });

    hideAllScreens();
    dom.reviewSummaryScreen.classList.remove("hidden");
  }

  function startNewGame() {
    ensureAudio();
    playClickSound();
    clearAllTimers();
    PowerUpFX.stop();
    cancelActiveDrag();

    currentStageIdx = 0;
    characterTier = 1;
    correctCount = 0;
    stageResults = new Array(LEVELS.length).fill(null);

    hideAllScreens();
    loadStage(0, false);
  }

  // ==================== SMOOTH POINTER DRAG & DROP (+ CLICK AUTO-FLY WITH HAND) ====================
  let dragState = null;

  function clientToStageCoords(clientX, clientY) {
    const rect = dom.stageCanvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / stageScale,
      y: (clientY - rect.top) / stageScale
    };
  }

  function isPointOverDropZone(stageX, stageY) {
    const dz = getProfile().dropZone;
    return (
      stageX >= dz.x - dz.pad &&
      stageX <= dz.x + dz.w + dz.pad &&
      stageY >= dz.y - dz.pad &&
      stageY <= dz.y + dz.h + dz.pad
    );
  }

  function cancelActiveDrag() {
    if (!dragState) return;
    dom.answerCards[dragState.slot].classList.remove("dragging-source");
    dom.dragGhost.classList.add("hidden");
    dom.dragGhost.classList.remove("over-target", "flying");
    dom.dropZone.classList.remove("drag-over");
    dragState = null;
  }

  function flyCardToDropZone(slotIdx, startX, startY) {
    const choice = currentChoices[slotIdx];
    if (!choice) return;
    const dz = getProfile().dropZone;

    dom.answerCards[slotIdx].classList.add("dragging-source");
    dom.dragGhostText.textContent = choice.text;
    dom.dragGhost.classList.remove("hidden", "flying", "over-target");
    dom.dragGhost.style.left = `${startX}px`;
    dom.dragGhost.style.top = `${startY}px`;
    void dom.dragGhost.offsetWidth;

    playPickupSound();
    dom.dragGhost.classList.add("flying", "over-target");
    dom.dropZone.classList.add("drag-over");
    dom.dragGhost.style.left = `${dz.x + dz.w / 2}px`;
    dom.dragGhost.style.top = `${dz.y + dz.h / 2}px`;

    scheduleTimer(() => {
      dom.dragGhost.classList.add("hidden");
      dom.dragGhost.classList.remove("flying", "over-target");
      dom.dropZone.classList.remove("drag-over");
      dom.answerCards[slotIdx].classList.remove("dragging-source");
      handleAnswerDrop(slotIdx);
    }, 360);
  }

  dom.answerCards.forEach((card, slotIdx) => {
    card.addEventListener("pointerdown", (e) => {
      if (phaseState !== "AWAITING" || e.button > 0) return;
      ensureAudio();
      e.preventDefault();
      card.setPointerCapture(e.pointerId);

      const pt = clientToStageCoords(e.clientX, e.clientY);
      dragState = {
        slot: slotIdx,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startStageX: pt.x,
        startStageY: pt.y,
        moved: false,
        overDrop: false,
        stageRect: dom.stageCanvas.getBoundingClientRect()
      };
    });

    card.addEventListener("pointermove", (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - dragState.startClientX, e.clientY - dragState.startClientY);
      if (!dragState.moved && dist > 8) {
        dragState.moved = true;
        playPickupSound();
        card.classList.add("dragging-source");
        dom.dragGhostText.textContent = currentChoices[slotIdx].text;
        dom.dragGhost.classList.remove("hidden", "flying");
      }
      if (dragState.moved) {
        const r = dragState.stageRect;
        const x = (e.clientX - r.left) / stageScale;
        const y = (e.clientY - r.top) / stageScale;
        dom.dragGhost.style.left = `${x}px`;
        dom.dragGhost.style.top = `${y}px`;
        const over = isPointOverDropZone(x, y);
        if (over !== dragState.overDrop) {
          dragState.overDrop = over;
          dom.dragGhost.classList.toggle("over-target", over);
          dom.dropZone.classList.toggle("drag-over", over);
        }
      }
    });

    const finishPointer = (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const state = dragState;
      dragState = null;

      if (card.hasPointerCapture(e.pointerId)) {
        card.releasePointerCapture(e.pointerId);
      }

      if (!state.moved) {
        const center = getProfile().cardCenters[slotIdx];
        flyCardToDropZone(slotIdx, center.x, center.y);
        return;
      }

      card.classList.remove("dragging-source");
      dom.dragGhost.classList.add("hidden");
      dom.dragGhost.classList.remove("over-target", "flying");
      dom.dropZone.classList.remove("drag-over");

      if (state.overDrop) {
        handleAnswerDrop(slotIdx);
      }
    };

    card.addEventListener("pointerup", finishPointer);
    card.addEventListener("pointercancel", () => cancelActiveDrag());

    // Keyboard accessibility (Enter / Space)
    card.addEventListener("keydown", (e) => {
      if (phaseState !== "AWAITING") return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ensureAudio();
        const center = getProfile().cardCenters[slotIdx];
        flyCardToDropZone(slotIdx, center.x, center.y);
      }
    });
  });

  // ==================== BUTTON & DOCK LISTENERS ====================
  dom.btnCaseNext.addEventListener("click", () => {
    ensureAudio();
    showHowToPlay();
  });

  dom.btnHtpReady.addEventListener("click", startNewGame);
  dom.btnReviewPlayAgain.addEventListener("click", startNewGame);
  dom.btnReviewFinish.addEventListener("click", () => {
    playClickSound();
    currentStageIdx = 0;
    characterTier = 1;
    correctCount = 0;
    stageResults = new Array(LEVELS.length).fill(null);
    showCaseSummary();
  });

  dom.dockModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setDevicePreference(btn.dataset.mode));
  });

  dom.btnSound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    dom.btnSound.textContent = soundEnabled ? "🔊" : "🔇";
    dom.btnSound.title = soundEnabled ? "Suara Aktif" : "Suara Dibisukan";
  });

  dom.btnRestart.addEventListener("click", () => {
    showCaseSummary();
  });

  dom.btnHideDock.addEventListener("click", () => {
    dom.dockExpanded.classList.add("hidden");
    dom.btnShowDock.classList.remove("hidden");
    document.body.classList.add("dock-hidden");
    fitStage();
  });

  dom.btnShowDock.addEventListener("click", () => {
    dom.btnShowDock.classList.add("hidden");
    dom.dockExpanded.classList.remove("hidden");
    document.body.classList.remove("dock-hidden");
    fitStage();
  });

  // ==================== MAIN ANIMATION LOOP ====================
  let lastTime = performance.now();
  function mainLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    CharacterRig.update(dt);
    PowerUpFX.update(dt);

    requestAnimationFrame(mainLoop);
  }

  // ==================== INITIALIZATION & OPTIONAL URL QUERY PARAMS ====================
  const urlParams = new URLSearchParams(location.search);
  const paramDevice = urlParams.get("device");
  const paramScreen = urlParams.get("screen");
  const paramStage = parseInt(urlParams.get("stage") || "", 10);
  const paramTier = parseInt(urlParams.get("tier") || "", 10);
  const paramInstant = urlParams.get("instant") === "1";

  if (paramDevice && DEVICE_PROFILES[paramDevice]) {
    setDevicePreference(paramDevice);
  } else {
    setDevicePreference("auto");
  }

  if (!isNaN(paramTier) && paramTier >= 1 && paramTier <= CHARACTERS.length) {
    characterTier = paramTier;
  }

  if (paramScreen === "htp") {
    showHowToPlay();
  } else if (paramScreen === "review" || paramScreen === "end") {
    const defaultCorrect = Math.max(0, characterTier - 1);
    const paramCorrect = parseInt(urlParams.get("correct") || String(defaultCorrect), 10);
    correctCount = Math.max(0, Math.min(LEVELS.length, isNaN(paramCorrect) ? defaultCorrect : paramCorrect));
    stageResults = LEVELS.map((_, i) => i < correctCount);
    currentStageIdx = LEVELS.length - 1;
    showReviewSummary();
  } else if (!isNaN(paramStage) && paramStage >= 1 && paramStage <= LEVELS.length) {
    hideAllScreens();
    currentStageIdx = paramStage - 1;
    for (let i = 0; i < currentStageIdx; i++) stageResults[i] = true;
    correctCount = currentStageIdx;

    if (paramInstant) {
      const lv = LEVELS[currentStageIdx];
      dom.bgQuestion.src = lv.bgQuestion;
      dom.bgAnswer.src = lv.bgAnswer;
      dom.questionText.textContent = lv.question;
      currentChoices = lv.choices.map((c) => ({ ...c }));
      currentChoices.forEach((ch, slot) => {
        dom.answerTexts[slot].textContent = ch.text;
        dom.answerCards[slot].classList.remove("disabled", "locked-other", "dragging-source");
      });
      CharacterRig.setTier(characterTier, false);
      CharacterRig.forceIdleAt(getProfile().charStopX);
      phaseState = "AWAITING";
      dom.questionWrap.classList.remove("hidden");
      dom.dropZone.classList.remove("hidden");
      dom.answersWrap.classList.remove("hidden");
    } else {
      loadStage(currentStageIdx, false);
    }
  } else {
    // Default clean entry: Case Summary screen
    CharacterRig.setTier(characterTier, false);
    CharacterRig.forceIdleAt(getProfile().charStopX);
    showCaseSummary();
  }

  requestAnimationFrame(mainLoop);
})();
