(function () {
  "use strict";

  const screens = Array.from(document.querySelectorAll(".screen"));
  const particlesLayer = document.getElementById("particles-layer");
  const openedGifts = new Set();

  // Gentle Web Audio API music-box melody (no external audio required)
  let audioCtx = null;
  let musicTimer = null;
  let isMusicPlaying = false;
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = musicBtn.querySelector(".music-label");

  const MELODY_NOTES = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    987.77, 783.99, 659.25, 587.33
  ];
  let noteIndex = 0;

  function playNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  function startMusic() {
    if (isMusicPlaying) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    isMusicPlaying = true;
    musicBtn.classList.add("playing");
    musicLabel.textContent = "Music On";
    playNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
    noteIndex += 1;
    musicTimer = window.setInterval(() => {
      playNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
      noteIndex += 1;
    }, 520);
  }

  function stopMusic() {
    isMusicPlaying = false;
    musicBtn.classList.remove("playing");
    musicLabel.textContent = "Music Off";
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  musicBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  function showScreen(id) {
    screens.forEach((sec) => {
      sec.classList.toggle("active", sec.id === id);
      if (sec.id === id) {
        sec.scrollTop = 0;
      }
    });
  }

  function spawnHearts(count = 12, originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
    const glyphs = ["❤", "💖", "💗", "✨", "💕"];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "floating-particle";
      el.textContent = glyphs[i % glyphs.length];
      const spreadX = (Math.random() - 0.5) * 220;
      const spreadY = (Math.random() - 0.5) * 90;
      el.style.left = `${originX + spreadX}px`;
      el.style.top = `${originY + spreadY}px`;
      el.style.fontSize = `${16 + Math.random() * 16}px`;
      el.style.animationDelay = `${Math.random() * 0.25}s`;
      particlesLayer.appendChild(el);
      window.setTimeout(() => el.remove(), 2100);
    }
  }

  // Render accurate January 2027 calendar (Jan 1, 2027 is a Friday)
  function renderJanuary2027() {
    const grid = document.getElementById("jan-2027-grid");
    if (!grid) return;
    const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    daysOfWeek.forEach((d) => {
      const cell = document.createElement("div");
      cell.className = "cal-dow";
      cell.textContent = d;
      grid.appendChild(cell);
    });
    // Jan 1, 2027 = Friday (index 5 -> 5 leading empty cells)
    for (let empty = 0; empty < 5; empty += 1) {
      const spacer = document.createElement("div");
      grid.appendChild(spacer);
    }
    for (let day = 1; day <= 31; day += 1) {
      const cell = document.createElement("div");
      cell.className = day === 1 ? "cal-day today" : "cal-day";
      cell.textContent = String(day);
      grid.appendChild(cell);
    }
  }
  renderJanuary2027();

  // Screen 1 -> Screen 2A
  const envelopeBtn = document.getElementById("open-envelope-btn");
  function openEnvelope() {
    if (envelopeBtn.classList.contains("opening")) return;
    envelopeBtn.classList.add("opening");
    startMusic();
    spawnHearts(14);
    window.setTimeout(() => {
      showScreen("screen-accept");
      envelopeBtn.classList.remove("opening");
    }, 520);
  }
  envelopeBtn.addEventListener("click", openEnvelope);
  envelopeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  // Screen 2A YES / NO
  document.getElementById("btn-yes").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnHearts(18, rect.left + rect.width / 2, rect.top);
    showScreen("screen-gifts");
  });

  document.getElementById("btn-no").addEventListener("click", () => {
    showScreen("screen-angry");
  });

  document.getElementById("btn-try-again").addEventListener("click", () => {
    showScreen("screen-accept");
  });

  // Screen 3 Gift boxes
  document.querySelectorAll(".gift-box-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const giftNum = btn.dataset.gift;
      openedGifts.add(giftNum);
      btn.classList.add("opened");

      const rect = e.currentTarget.getBoundingClientRect();
      spawnHearts(14, rect.left + rect.width / 2, rect.top + 30);

      if (giftNum === "1") {
        showScreen("screen-gift1-a");
      } else if (giftNum === "2") {
        showScreen("screen-gift2-a");
      } else if (giftNum === "3") {
        showScreen("screen-gift3");
      }
    });
  });

  // Gift 1 sub-navigation
  document.getElementById("btn-open-letter").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnHearts(10, rect.left + rect.width / 2, rect.top);
    showScreen("screen-gift1-b");
  });

  document.getElementById("btn-back-scrapbook").addEventListener("click", () => {
    showScreen("screen-gift1-a");
  });

  // Gift 2 sub-navigation
  document.getElementById("btn-to-coupons").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnHearts(10, rect.left + rect.width / 2, rect.top);
    showScreen("screen-gift2-b");
  });

  document.getElementById("btn-back-award").addEventListener("click", () => {
    showScreen("screen-gift2-a");
  });

  // Coupons claim toggle
  document.querySelectorAll(".coupon-ticket").forEach((ticket) => {
    ticket.addEventListener("click", (e) => {
      const nowClaimed = ticket.classList.toggle("claimed");
      const tag = ticket.querySelector(".redeem-tag");
      tag.textContent = nowClaimed ? "Claimed ♥" : "Tap to claim";
      if (nowClaimed) {
        const rect = e.currentTarget.getBoundingClientRect();
        spawnHearts(10, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    });
  });

  // All Back to Gifts buttons
  document.querySelectorAll(".back-to-gifts").forEach((btn) => {
    btn.addEventListener("click", () => {
      showScreen("screen-gifts");
    });
  });

  // Allow direct preview via URL hash (e.g., #screen-gift1-a)
  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && document.getElementById(initialHash)) {
    showScreen(initialHash);
  }
})();
