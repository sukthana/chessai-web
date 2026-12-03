// ChessAI 1.0 Interactive Showcase Script

const PIECE_SVG = {
  K: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/></g></svg>`,
  Q: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
  R: `<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/></g></svg>`,
  B: `<svg viewBox="0 0 45 45"><g fill="none" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g></svg>`,
  N: `<svg viewBox="0 0 45 45"><g fill="none" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><circle cx="15" cy="15.5" r="1" fill="#1b1b1b"/></g></svg>`,
  P: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#1b1b1b" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  k: `<svg viewBox="0 0 45 45"><g fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke="#111"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#23262e"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#23262e"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#cbd5e1" stroke-width="1.1"/></g></svg>`,
  q: `<svg viewBox="0 0 45 45"><g fill="#23262e" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="#cbd5e1" stroke-width="1.1"/></g></svg>`,
  r: `<svg viewBox="0 0 45 45"><g fill="#23262e" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z"/><path d="M14 29.5v-13h17v13H14z"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#cbd5e1" stroke-width="1"/></g></svg>`,
  b: `<svg viewBox="0 0 45 45"><g fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#23262e"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#cbd5e1" stroke-width="1.2"/></g></svg>`,
  n: `<svg viewBox="0 0 45 45"><g fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#23262e"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#23262e"/><circle cx="15" cy="15.5" r="1" fill="#cbd5e1" stroke="none"/></g></svg>`,
  p: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#23262e" stroke="#111" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

const PRESETS = {
  endgame: {
    fen: "5k2/q7/P7/2P4p/5p1P/4P1P1/Q6K/8 w - - 0 51",
    evalText: "Mate in 15",
    stats: "depth 33 • 17.19M nodes • 3.06M nps",
    wdl: [100.0, 0.0, 0.0],
    pv: ["e3f4", "f8e7", "f4f5", "e7f6", "a2e6", "f6g7", "e6g6", "g7f8", "f5f6", "a7f7", "g6f7", "f8f7", "a6a7", "f7f6", "c5c6"]
  },
  tactical: {
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 10",
    evalText: "-2.06 pawns",
    stats: "bench pos 2 • depth 8 • Kiwipete",
    wdl: [4.2, 18.8, 77.0],
    pv: ["e2a6", "b4c3", "d2c3", "e6d5", "e4d5", "h3g2", "f3g2", "f6d5", "e1g1", "d5c3"]
  },
  startpos: {
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    evalText: "+0.29 pawns",
    stats: "bench pos 1 • depth 8 • Startpos",
    wdl: [28.4, 65.2, 6.4],
    pv: ["e2e4", "c7c5", "g1f3", "b8c6", "b1c3", "a7a6", "d2d4", "c5d4", "f3d4"]
  }
};

const UCI_OPTIONS = [
  { name: "Debug Log File", type: "string", def: '""', range: "file path", cat: "performance", desc: "Writes all UCI input/output traffic to a file for debugging." },
  { name: "Threads", type: "spin", def: "1", range: "1 – 1024", cat: "performance", desc: "Number of Lazy SMP search threads (set to CPU physical cores)." },
  { name: "Hash", type: "spin", def: "16", range: "1 – 33554432", cat: "performance", desc: "Transposition table size in MiB (uses Windows Large Pages if available)." },
  { name: "Clear Hash", type: "button", def: "—", range: "action", cat: "performance", desc: "Clears transposition table entries and search histories." },
  { name: "Ponder", type: "check", def: "false", range: "true / false", cat: "time", desc: "Allows thinking on opponent's time and allocates +25% optimumTime." },
  { name: "MultiPV", type: "spin", def: "1", range: "1 – 500", cat: "performance", desc: "Outputs the top N principal variations during search." },
  { name: "Skill Level", type: "spin", def: "20", range: "0 – 20", cat: "eval", desc: "Lowers playing strength via Stockfish MultiPV noise (20 = max strength)." },
  { name: "Move Overhead", type: "spin", def: "10", range: "0 – 5000", cat: "time", desc: "Safety margin in milliseconds reserved for GUI/OS communication." },
  { name: "Slow Mover", type: "spin", def: "100", range: "10 – 1000", cat: "time", desc: "Percentage multiplier on optimum move time (100 = standard)." },
  { name: "nodestime", type: "spin", def: "0", range: "0 – 10000", cat: "time", desc: "Uses searched nodes instead of wall-clock ms (nodes per millisecond)." },
  { name: "UCI_Chess960", type: "check", def: "false", range: "true / false", cat: "performance", desc: "Enables Fischer Random Chess (Chess960) castling rules." },
  { name: "UCI_AnalyseMode", type: "check", def: "false", range: "true / false", cat: "performance", desc: "Indicates analysis mode in UCI-compliant GUIs." },
  { name: "UCI_LimitStrength", type: "check", def: "false", range: "true / false", cat: "eval", desc: "Calibrates engine strength to the target UCI_Elo rating." },
  { name: "UCI_Elo", type: "spin", def: "1320", range: "1320 – 3190", cat: "eval", desc: "Target Elo rating when UCI_LimitStrength is enabled." },
  { name: "UCI_ShowWDL", type: "check", def: "false", range: "true / false", cat: "eval", desc: "Includes Stockfish 19 material-aware Win/Draw/Loss probabilities in info output." },
  { name: "SyzygyPath", type: "string", def: "<empty>", range: "dir path", cat: "syzygy", desc: "Semicolon-separated paths to Syzygy WDL and DTZ tablebase files." },
  { name: "SyzygyProbeDepth", type: "spin", def: "1", range: "1 – 100", cat: "syzygy", desc: "Minimum remaining search depth required to probe max-cardinality TBs." },
  { name: "Syzygy50MoveRule", type: "check", def: "true", range: "true / false", cat: "syzygy", desc: "Respects the 50-move draw rule when scoring Syzygy positions." },
  { name: "SyzygyProbeLimit", type: "spin", def: "7", range: "0 – 7", cat: "syzygy", desc: "Maximum number of pieces on board for Syzygy tablebase probing." },
  { name: "Use NNUE", type: "check", def: "true", range: "true / false", cat: "eval", desc: "Enables Stockfish 19 SFNNv16 neural evaluation (false = classical fallback)." },
  { name: "EvalFile", type: "string", def: "nn-1a298aa575a0.nnue", range: "file / <embedded>", cat: "eval", desc: "Path to external SFNNv16 network or built-in embedded network." }
];

const BUILD_SNIPPETS = {
  pgo: {
    code: "mingw32-make profile-build",
    note: "Runs a two-stage Profile-Guided Optimization build with -O3 -march=native -DUSE_PEXT -mbmi2 -flto=8 and a 16 MB thread stack."
  },
  make: {
    code: "mingw32-make -j8",
    note: "Standard fast parallel release build using g++ with LTO and BMI2 PEXT bitboards."
  },
  cmake: {
    code: "cmake -B build -DCMAKE_BUILD_TYPE=Release\ncmake --build build -j",
    note: "Cross-platform CMake release build generating ChessAI.exe."
  }
};

function parseFenBoard(fen) {
  const boardPart = fen.split(" ")[0];
  const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
  const ranks = boardPart.split("/");
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of ranks[r]) {
      if (ch >= "1" && ch <= "8") {
        c += Number(ch);
      } else {
        grid[r][c++] = ch;
      }
    }
  }
  return grid;
}

function sqToRC(sq) {
  const file = sq.charCodeAt(0) - 97;
  const rank = 8 - Number(sq[1]);
  return [rank, file];
}

function applyUciMove(grid, uci) {
  const copy = grid.map(row => [...row]);
  const [fr, fc] = sqToRC(uci.slice(0, 2));
  const [tr, tc] = sqToRC(uci.slice(2, 4));
  let piece = copy[fr][fc];
  if (!piece) return { grid: copy, from: [fr, fc], to: [tr, tc] };

  // Handle castling visual rook shift (e1g1, e1c1, e8g8, e8c8)
  if ((piece === "K" || piece === "k") && Math.abs(tc - fc) === 2) {
    const rFromCol = tc > fc ? 7 : 0;
    const rToCol = tc > fc ? 5 : 3;
    copy[fr][rToCol] = copy[fr][rFromCol];
    copy[fr][rFromCol] = null;
  }

  // Handle en-passant capture
  if ((piece === "P" || piece === "p") && fc !== tc && !copy[tr][tc]) {
    copy[fr][tc] = null;
  }

  // Handle promotion
  if (uci.length === 5) {
    const promo = uci[4];
    piece = piece === piece.toUpperCase() ? promo.toUpperCase() : promo.toLowerCase();
  }

  copy[fr][fc] = null;
  copy[tr][tc] = piece;
  return { grid: copy, from: [fr, fc], to: [tr, tc] };
}

function renderBoard(el, grid, lastMove, flipped = false) {
  el.innerHTML = "";
  const files = "abcdefgh";
  for (let vr = 0; vr < 8; vr++) {
    for (let vc = 0; vc < 8; vc++) {
      const r = flipped ? 7 - vr : vr;
      const c = flipped ? 7 - vc : vc;
      const sq = document.createElement("div");
      const isLight = (r + c) % 2 === 0;
      sq.className = `sq ${isLight ? "sq-light" : "sq-dark"}`;

      if (
        lastMove &&
        ((lastMove.from[0] === r && lastMove.from[1] === c) ||
         (lastMove.to[0] === r && lastMove.to[1] === c))
      ) {
        sq.classList.add("highlight");
      }

      if (vc === 0) {
        const rankLabel = document.createElement("span");
        rankLabel.className = "coord-rank";
        rankLabel.textContent = String(8 - r);
        sq.appendChild(rankLabel);
      }
      if (vr === 7) {
        const fileLabel = document.createElement("span");
        fileLabel.className = "coord-file";
        fileLabel.textContent = files[c];
        sq.appendChild(fileLabel);
      }

      const pc = grid[r][c];
      if (pc && PIECE_SVG[pc]) {
        const wrap = document.createElement("span");
        wrap.className = "piece";
        wrap.innerHTML = PIECE_SVG[pc];
        sq.appendChild(wrap);
      }

      el.appendChild(sq);
    }
  }
}

class PVBoardController {
  constructor(boardEl, preset, onStepChange) {
    this.boardEl = boardEl;
    this.preset = preset;
    this.onStepChange = onStepChange;
    this.flipped = false;
    this.timer = null;
    this.reset();
  }

  setPreset(preset) {
    this.stop();
    this.preset = preset;
    this.reset();
  }

  reset() {
    this.stop();
    this.step = 0;
    this.states = [{ grid: parseFenBoard(this.preset.fen), lastMove: null }];
    let cur = this.states[0].grid;
    for (const m of this.preset.pv) {
      const res = applyUciMove(cur, m);
      this.states.push({ grid: res.grid, lastMove: { from: res.from, to: res.to } });
      cur = res.grid;
    }
    this.draw();
  }

  goTo(idx) {
    this.step = Math.max(0, Math.min(idx, this.states.length - 1));
    this.draw();
  }

  next() {
    if (this.step < this.states.length - 1) {
      this.step++;
      this.draw();
      return true;
    }
    return false;
  }

  prev() {
    if (this.step > 0) {
      this.step--;
      this.draw();
    }
  }

  flip() {
    this.flipped = !this.flipped;
    this.draw();
  }

  togglePlay(btnEl) {
    if (this.timer) {
      this.stop(btnEl);
      return;
    }
    if (this.step >= this.states.length - 1) {
      this.step = 0;
      this.draw();
    }
    if (btnEl) btnEl.innerHTML = "&#9646;&#9646; Pause";
    this.timer = setInterval(() => {
      if (!this.next()) {
        this.stop(btnEl);
      }
    }, 650);
  }

  stop(btnEl) {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (btnEl) btnEl.innerHTML = "&#9654; Play";
  }

  draw() {
    const st = this.states[this.step];
    renderBoard(this.boardEl, st.grid, st.lastMove, this.flipped);
    if (this.onStepChange) this.onStepChange(this.step);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Mobile nav toggle
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  menuBtn.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileNav.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => mobileNav.classList.remove("open"))
  );

  // Hero board controller
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const heroCtrl = new PVBoardController(
    document.getElementById("heroBoard"),
    PRESETS.endgame
  );
  document.getElementById("heroPrevBtn").addEventListener("click", () => {
    heroCtrl.stop(heroPlayBtn);
    heroCtrl.prev();
  });
  document.getElementById("heroNextBtn").addEventListener("click", () => {
    heroCtrl.stop(heroPlayBtn);
    heroCtrl.next();
  });
  document.getElementById("heroResetBtn").addEventListener("click", () => {
    heroCtrl.reset();
    heroPlayBtn.innerHTML = "&#9654; Play PV";
  });
  heroPlayBtn.addEventListener("click", () => {
    heroCtrl.togglePlay(heroPlayBtn);
    if (!heroCtrl.timer) heroPlayBtn.innerHTML = "&#9654; Play PV";
  });

  // Explorer & Play vs ChessAI Controller
  const explorerBoardEl = document.getElementById("explorerBoard");
  const modePlayBtn = document.getElementById("modePlayBtn");
  const modePvBtn = document.getElementById("modePvBtn");
  const playBoardControls = document.getElementById("playBoardControls");
  const pvBoardControls = document.getElementById("pvBoardControls");
  const playModePanel = document.getElementById("playModePanel");
  const pvPresetTabs = document.getElementById("pvPresetTabs");

  const expPlayBtn = document.getElementById("expPlayBtn");
  const expEvalLabel = document.getElementById("expEvalLabel");
  const expEvalText = document.getElementById("expEvalText");
  const expStatsText = document.getElementById("expStatsText");
  const expFenText = document.getElementById("expFenText");
  const expMovesLabel = document.getElementById("expMovesLabel");
  const expMovesStrip = document.getElementById("expMovesStrip");
  const expWdlW = document.getElementById("expWdlW");
  const expWdlD = document.getElementById("expWdlD");
  const expWdlL = document.getElementById("expWdlL");
  const expSegW = document.getElementById("expSegW");
  const expSegD = document.getElementById("expSegD");
  const expSegL = document.getElementById("expSegL");

  const API_BASE = window.location.protocol.startsWith("http") ? "" : "http://127.0.0.1:8080";
  let currentMode = "play";

  function setWdlBar(w, d, l) {
    expWdlW.textContent = `Win ${w.toFixed(1)}%`;
    expWdlD.textContent = `Draw ${d.toFixed(1)}%`;
    expWdlL.textContent = `Loss ${l.toFixed(1)}%`;
    expSegW.style.width = `${w}%`;
    expSegD.style.width = `${d}%`;
    expSegL.style.width = `${l}%`;
  }

  // --- PV Explorer Controller ---
  function updateExplorerMeta(step) {
    const chips = expMovesStrip.querySelectorAll(".move-chip");
    chips.forEach((ch, idx) => ch.classList.toggle("active", idx + 1 === step));
  }

  const expCtrl = new PVBoardController(
    explorerBoardEl,
    PRESETS.endgame,
    updateExplorerMeta
  );

  function loadExplorerPreset(key) {
    const p = PRESETS[key];
    expEvalLabel.textContent = "Evaluation";
    expEvalText.textContent = p.evalText;
    expStatsText.textContent = p.stats;
    expFenText.textContent = p.fen;
    setWdlBar(p.wdl[0], p.wdl[1], p.wdl[2]);

    expMovesStrip.innerHTML = "";
    p.pv.forEach((mv, idx) => {
      const btn = document.createElement("button");
      btn.className = "move-chip";
      btn.textContent = `${idx + 1}. ${mv}`;
      btn.addEventListener("click", () => {
        expCtrl.stop(expPlayBtn);
        expCtrl.goTo(idx + 1);
      });
      expMovesStrip.appendChild(btn);
    });

    expCtrl.setPreset(p);
  }

  document.querySelectorAll(".preset-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".preset-tab").forEach(t => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      loadExplorerPreset(tab.dataset.preset);
    });
  });

  document.getElementById("expFirstBtn").addEventListener("click", () => {
    expCtrl.stop(expPlayBtn);
    expCtrl.goTo(0);
  });
  document.getElementById("expPrevBtn").addEventListener("click", () => {
    expCtrl.stop(expPlayBtn);
    expCtrl.prev();
  });
  document.getElementById("expNextBtn").addEventListener("click", () => {
    expCtrl.stop(expPlayBtn);
    expCtrl.next();
  });
  document.getElementById("expFlipBtn").addEventListener("click", () => expCtrl.flip());
  expPlayBtn.addEventListener("click", () => expCtrl.togglePlay(expPlayBtn));

  // --- Play vs ChessAI Controller ---
  class PlayVsEngineController {
    constructor() {
      this.game = new ChessRules();
      this.humanColor = "w";
      this.flipped = false;
      this.selected = null; // [r, c]
      this.legalForSelected = [];
      this.moveUcis = [];
      this.lastMove = null;
      this.thinking = false;
      this.gameId = 0;
      this.engineOnline = false;
      this.pendingPromo = null;

      this.connBar = document.getElementById("engineConnBar");
      this.connText = document.getElementById("connText");
      this.promoOverlay = document.getElementById("promoOverlay");
      this.promoChoices = document.getElementById("promoChoices");
      this.sideSelect = document.getElementById("playSideSelect");
      this.timeSelect = document.getElementById("playTimeSelect");
      this.skillSelect = document.getElementById("playSkillSelect");

      this._bindEvents();
      this.checkHealth();
    }

    _bindEvents() {
      document.getElementById("playNewBtn").addEventListener("click", () => this.newGame());
      document.getElementById("playUndoBtn").addEventListener("click", () => this.undoMove());
      document.getElementById("playFlipBtn").addEventListener("click", () => {
        this.flipped = !this.flipped;
        this.render();
      });
      this.sideSelect.addEventListener("change", () => {
        this.humanColor = this.sideSelect.value;
        this.flipped = this.humanColor === "b";
        this.newGame();
      });
    }

    async checkHealth() {
      try {
        const res = await fetch(`${API_BASE}/api/health`);
        const data = await res.json();
        if (data && data.ok) {
          this.engineOnline = true;
          this.connBar.classList.remove("offline");
          this.connBar.classList.add("online");
          this.connText.textContent = "Connected to ChessAI 1.0 (local UCI bridge ready)";
          return true;
        }
      } catch (_) {}
      this.engineOnline = false;
      this.connBar.classList.remove("online");
      this.connBar.classList.add("offline");
      this.connText.innerHTML =
        'Engine bridge offline — run <code>start_website.bat</code> (or <code>python website/server.py</code>) to play against <code>ChessAI.exe</code>.';
      return false;
    }

    async newGame() {
      this.gameId += 1;
      const myGameId = this.gameId;
      this.thinking = false;
      this.selected = null;
      this.legalForSelected = [];
      this.moveUcis = [];
      this.lastMove = null;
      this.pendingPromo = null;
      this.promoOverlay.classList.add("hidden");
      this.game.loadFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
      expEvalLabel.textContent = "Game Status & Eval";
      expStatsText.textContent = "Ready • ChessAI 1.0";
      setWdlBar(50.0, 0.0, 50.0);
      this.render();

      const online = this.engineOnline || (await this.checkHealth());
      if (myGameId !== this.gameId) return;

      if (online) {
        await fetch(`${API_BASE}/api/newgame`, { method: "POST" }).catch(() => {});
        if (myGameId !== this.gameId) return;
      }

      if (this.game.turn !== this.humanColor) {
        await this.requestEngineMove(myGameId);
      }
    }

    undoMove() {
      if (this.thinking || !this.moveUcis.length) return;
      // Undo back to human's turn
      this.game.undo();
      this.moveUcis.pop();
      if (this.game.turn !== this.humanColor && this.moveUcis.length) {
        this.game.undo();
        this.moveUcis.pop();
      }
      this.selected = null;
      this.legalForSelected = [];
      const prevUci = this.moveUcis[this.moveUcis.length - 1];
      this.lastMove = prevUci
        ? { from: ChessRules.sqToRc(prevUci.slice(0, 2)), to: ChessRules.sqToRc(prevUci.slice(2, 4)) }
        : null;
      this.render();
    }

    _showPromoPicker(movesForSquare) {
      this.promoChoices.innerHTML = "";
      const color = this.humanColor;
      for (const pr of ["q", "r", "b", "n"]) {
        const mv = movesForSquare.find(m => m.promo === pr);
        if (!mv) continue;
        const btn = document.createElement("button");
        btn.className = "promo-btn";
        const pieceKey = color === "w" ? pr.toUpperCase() : pr;
        btn.innerHTML = PIECE_SVG[pieceKey];
        btn.title = pr.toUpperCase();
        btn.addEventListener("click", () => {
          this.promoOverlay.classList.add("hidden");
          this._commitHumanMove(mv);
        });
        this.promoChoices.appendChild(btn);
      }
      this.promoOverlay.classList.remove("hidden");
    }

    async _commitHumanMove(mv) {
      this.game.makeMove(mv.uci);
      this.moveUcis.push(mv.uci);
      this.lastMove = { from: mv.from, to: mv.to };
      this.selected = null;
      this.legalForSelected = [];
      this.render();

      const status = this.game.gameStatus();
      if (!status.over) {
        await this.requestEngineMove();
      }
    }

    async requestEngineMove(expectedGameId = this.gameId) {
      const online = this.engineOnline || (await this.checkHealth());
      if (expectedGameId !== this.gameId) return;
      if (!online) {
        expStatsText.textContent = "Bridge offline — start server.py";
        return;
      }

      this.thinking = true;
      expEvalText.textContent = "ChessAI is thinking...";
      this.renderMetaOnly();

      try {
        const res = await fetch(`${API_BASE}/api/uci`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fen: "startpos",
            moves: this.moveUcis,
            movetime: Number(this.timeSelect.value),
            skill: Number(this.skillSelect.value),
            threads: 1
          })
        });
        const data = await res.json();
        if (expectedGameId !== this.gameId) return;
        if (!res.ok || data.error) {
          expStatsText.textContent = data.error || `Engine HTTP ${res.status}`;
          return;
        }
        if (data.bestmove && data.bestmove !== "(none)") {
          const mv = this.game.makeMove(data.bestmove);
          if (mv) {
            this.moveUcis.push(mv.uci);
            this.lastMove = { from: mv.from, to: mv.to };
            this._updateEngineTelemetry(data);
          } else {
            expStatsText.textContent = `Illegal engine move: ${data.bestmove}`;
          }
        }
      } catch (err) {
        if (expectedGameId === this.gameId) {
          expStatsText.textContent = "Engine request failed";
        }
      } finally {
        if (expectedGameId === this.gameId) {
          this.thinking = false;
          this.render();
        }
      }
    }

    _updateEngineTelemetry(data) {
      // Score from UCI is relative to side-to-move (which was AI before its move)
      const aiColor = this.humanColor === "w" ? "b" : "w";
      const sign = aiColor === "w" ? 1 : -1;

      if (data.scoreType === "mate" && data.scoreValue !== null) {
        const m = data.scoreValue * sign;
        expEvalText.textContent = m > 0 ? `White mates in ${m}` : `Black mates in ${Math.abs(m)}`;
        setWdlBar(m > 0 ? 100 : 0, 0, m < 0 ? 100 : 0);
      } else if (data.scoreType === "cp" && data.scoreValue !== null) {
        const cpWhite = data.scoreValue * sign;
        const pawns = (cpWhite / 100).toFixed(2);
        expEvalText.textContent = `${cpWhite >= 0 ? "+" : ""}${pawns} pawns`;
        // Logistic WDL approximation for display
        const winProb = 100 / (1 + Math.exp(-cpWhite / 180));
        const drawProb = Math.max(0, 35 * Math.exp(-Math.abs(cpWhite) / 220));
        const scale = 100 / (winProb + drawProb + (100 - winProb));
        const w = Math.min(100, Math.max(0, winProb * scale));
        const d = Math.min(100 - w, Math.max(0, drawProb * scale));
        const l = Math.max(0, 100 - w - d);
        setWdlBar(w, d, l);
      }

      const parts = [];
      if (data.depth !== null) parts.push(`depth ${data.depth}`);
      if (data.nodes !== null) {
        parts.push(
          data.nodes >= 1e6
            ? `${(data.nodes / 1e6).toFixed(2)}M nodes`
            : `${Math.round(data.nodes / 1000)}k nodes`
        );
      }
      if (data.nps !== null) {
        parts.push(
          data.nps >= 1e6
            ? `${(data.nps / 1e6).toFixed(2)}M nps`
            : `${Math.round(data.nps / 1000)}k nps`
        );
      }
      if (parts.length) expStatsText.textContent = parts.join(" • ");
    }

    onSquareClick(r, c) {
      if (currentMode !== "play" || this.thinking) return;
      const status = this.game.gameStatus();
      if (status.over || this.game.turn !== this.humanColor) return;

      // Check if clicking a legal destination for currently selected piece
      if (this.selected) {
        const matching = this.legalForSelected.filter(m => m.to[0] === r && m.to[1] === c);
        if (matching.length === 1) {
          this._commitHumanMove(matching[0]);
          return;
        }
        if (matching.length > 1) {
          this._showPromoPicker(matching);
          return;
        }
      }

      // Select own piece
      const p = this.game.grid[r][c];
      if (p && ChessRules.colorOf(p) === this.humanColor) {
        if (this.selected && this.selected[0] === r && this.selected[1] === c) {
          this.selected = null;
          this.legalForSelected = [];
        } else {
          this.selected = [r, c];
          this.legalForSelected = this.game
            .legalMoves()
            .filter(m => m.from[0] === r && m.from[1] === c);
        }
      } else {
        this.selected = null;
        this.legalForSelected = [];
      }
      this.render();
    }

    renderMetaOnly() {
      expFenText.textContent = this.game.toFen();
      expMovesStrip.innerHTML = "";
      this.moveUcis.forEach((mv, idx) => {
        const chip = document.createElement("span");
        chip.className = "move-chip" + (idx === this.moveUcis.length - 1 ? " active" : "");
        const moveNo = Math.floor(idx / 2) + 1;
        chip.textContent = idx % 2 === 0 ? `${moveNo}. ${mv}` : mv;
        expMovesStrip.appendChild(chip);
      });
      expMovesStrip.scrollTop = expMovesStrip.scrollHeight;
    }

    render() {
      if (currentMode !== "play") return;
      const status = this.game.gameStatus();
      if (!this.thinking && (status.over || !this.moveUcis.length)) {
        expEvalText.textContent = status.text;
      }
      this.renderMetaOnly();

      const kingInCheck = this.game.inCheck(this.game.turn) ? this.game.findKing(this.game.turn) : null;
      const legalTargets = new Map();
      for (const m of this.legalForSelected) {
        legalTargets.set(`${m.to[0]},${m.to[1]}`, true);
      }

      explorerBoardEl.innerHTML = "";
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const r = this.flipped ? 7 - vr : vr;
          const c = this.flipped ? 7 - vc : vc;
          const isLight = (r + c) % 2 === 0;
          const sq = document.createElement("div");
          sq.className = `sq playable ${isLight ? "sq-light" : "sq-dark"}`;

          if (
            this.lastMove &&
            ((this.lastMove.from[0] === r && this.lastMove.from[1] === c) ||
              (this.lastMove.to[0] === r && this.lastMove.to[1] === c))
          ) {
            sq.classList.add("highlight");
          }
          if (this.selected && this.selected[0] === r && this.selected[1] === c) {
            sq.classList.add("selected");
          }
          if (kingInCheck && kingInCheck[0] === r && kingInCheck[1] === c) {
            sq.classList.add("in-check");
          }
          if (legalTargets.has(`${r},${c}`)) {
            sq.classList.add(this.game.grid[r][c] ? "legal-cap" : "legal-dot");
          }

          if (vc === 0) {
            const rk = document.createElement("span");
            rk.className = "coord-rank";
            rk.textContent = String(8 - r);
            sq.appendChild(rk);
          }
          if (vr === 7) {
            const fl = document.createElement("span");
            fl.className = "coord-file";
            fl.textContent = String.fromCharCode(97 + c);
            sq.appendChild(fl);
          }

          const piece = this.game.grid[r][c];
          if (piece) {
            const span = document.createElement("span");
            span.className = "piece";
            span.innerHTML = PIECE_SVG[piece];
            sq.appendChild(span);
          }

          sq.addEventListener("click", () => this.onSquareClick(r, c));
          explorerBoardEl.appendChild(sq);
        }
      }
    }
  }

  const playCtrl = new PlayVsEngineController();

  function switchBoardMode(mode) {
    currentMode = mode;
    const isPlay = mode === "play";
    modePlayBtn.classList.toggle("active", isPlay);
    modePvBtn.classList.toggle("active", !isPlay);
    modePlayBtn.setAttribute("aria-selected", String(isPlay));
    modePvBtn.setAttribute("aria-selected", String(!isPlay));

    playBoardControls.classList.toggle("hidden", !isPlay);
    pvBoardControls.classList.toggle("hidden", isPlay);
    playModePanel.classList.toggle("hidden", !isPlay);
    pvPresetTabs.classList.toggle("hidden", isPlay);

    if (isPlay) {
      expCtrl.stop(expPlayBtn);
      expEvalLabel.textContent = "Game Status & Eval";
      expMovesLabel.textContent = "Game Move History";
      playCtrl.render();
    } else {
      expEvalLabel.textContent = "Evaluation";
      expMovesLabel.textContent = "Principal Variation (click any move)";
      const activePresetTab = pvPresetTabs.querySelector(".preset-tab.active");
      loadExplorerPreset(activePresetTab ? activePresetTab.dataset.preset : "endgame");
    }
  }

  modePlayBtn.addEventListener("click", () => switchBoardMode("play"));
  modePvBtn.addEventListener("click", () => switchBoardMode("pv"));

  // Start in Play vs ChessAI mode
  switchBoardMode("play");

  // Copy FEN
  const copyFenBtn = document.getElementById("copyFenBtn");
  copyFenBtn.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(expFenText.textContent).catch(() => {});
    copyFenBtn.textContent = "Copied!";
    setTimeout(() => (copyFenBtn.textContent = "Copy FEN"), 1200);
  });

  // UCI Options table
  const uciTableBody = document.getElementById("uciTableBody");
  const uciSearch = document.getElementById("uciSearch");
  let currentCat = "all";

  function renderUciTable() {
    const q = uciSearch.value.trim().toLowerCase();
    const filtered = UCI_OPTIONS.filter(opt => {
      const catOk = currentCat === "all" || opt.cat === currentCat;
      const textOk =
        !q ||
        opt.name.toLowerCase().includes(q) ||
        opt.desc.toLowerCase().includes(q) ||
        opt.type.toLowerCase().includes(q);
      return catOk && textOk;
    });

    uciTableBody.innerHTML = "";
    if (!filtered.length) {
      uciTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px;">No matching UCI options found.</td></tr>`;
      return;
    }

    for (const opt of filtered) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><code>${opt.name}</code></td>
        <td><span class="type-badge">${opt.type}</span></td>
        <td><span class="mono-tag">${opt.def}</span></td>
        <td><span class="mono-tag">${opt.range}</span></td>
        <td style="color:var(--text-muted)">${opt.desc}</td>
      `;
      uciTableBody.appendChild(tr);
    }
  }

  renderUciTable();
  uciSearch.addEventListener("input", renderUciTable);

  document.querySelectorAll("#uciFilterPills .pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#uciFilterPills .pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentCat = pill.dataset.cat;
      renderUciTable();
    });
  });

  // Build tabs
  const buildCodeText = document.getElementById("buildCodeText");
  const buildCodeNote = document.getElementById("buildCodeNote");
  document.querySelectorAll(".code-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".code-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const s = BUILD_SNIPPETS[tab.dataset.tab];
      buildCodeText.textContent = s.code;
      buildCodeNote.textContent = s.note;
    });
  });

  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      await navigator.clipboard?.writeText(target.textContent).catch(() => {});
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = "Copy"), 1200);
    });
  });
});
