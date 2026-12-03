// Full standard chess rules engine for interactive Play vs ChessAI
class ChessRules {
  constructor(fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1") {
    this.loadFen(fen);
  }

  static isWhite(p) {
    return p !== null && p === p.toUpperCase();
  }

  static colorOf(p) {
    if (!p) return null;
    return p === p.toUpperCase() ? "w" : "b";
  }

  static rcToSq(r, c) {
    return String.fromCharCode(97 + c) + String(8 - r);
  }

  static sqToRc(sq) {
    return [8 - Number(sq[1]), sq.charCodeAt(0) - 97];
  }

  loadFen(fen) {
    const parts = fen.trim().split(/\s+/);
    const boardStr = parts[0];
    this.turn = parts[1] || "w";
    this.castling = parts[2] && parts[2] !== "-" ? parts[2] : "";
    this.ep = parts[3] && parts[3] !== "-" ? parts[3] : null;
    this.halfmove = Number(parts[4] || 0);
    this.fullmove = Number(parts[5] || 1);

    this.grid = Array.from({ length: 8 }, () => Array(8).fill(null));
    const ranks = boardStr.split("/");
    for (let r = 0; r < 8; r++) {
      let c = 0;
      for (const ch of ranks[r]) {
        if (ch >= "1" && ch <= "8") {
          c += Number(ch);
        } else {
          this.grid[r][c++] = ch;
        }
      }
    }
    this.history = [];
    this.repCounts = new Map();
    this._recordRep();
  }

  _boardKey() {
    const rows = this.grid.map(row => row.map(c => c || ".").join("")).join("/");
    return `${rows} ${this.turn} ${this.castling || "-"} ${this.ep || "-"}`;
  }

  _recordRep() {
    const key = this._boardKey();
    this.repCounts.set(key, (this.repCounts.get(key) || 0) + 1);
  }

  toFen() {
    const rows = this.grid.map(row => {
      let out = "";
      let empty = 0;
      for (const cell of row) {
        if (!cell) {
          empty++;
        } else {
          if (empty) {
            out += empty;
            empty = 0;
          }
          out += cell;
        }
      }
      if (empty) out += empty;
      return out;
    });
    return `${rows.join("/")} ${this.turn} ${this.castling || "-"} ${this.ep || "-"} ${this.halfmove} ${this.fullmove}`;
  }

  cloneState() {
    return {
      grid: this.grid.map(r => [...r]),
      turn: this.turn,
      castling: this.castling,
      ep: this.ep,
      halfmove: this.halfmove,
      fullmove: this.fullmove,
      repKey: this._boardKey()
    };
  }

  isSquareAttacked(tr, tc, byColor) {
    const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

    // Pawn attacks
    const pawnDir = byColor === "w" ? 1 : -1; // pawn at tr + pawnDir attacks tr
    const pawnChar = byColor === "w" ? "P" : "p";
    for (const dc of [-1, 1]) {
      const pr = tr + pawnDir;
      const pc = tc + dc;
      if (inBounds(pr, pc) && this.grid[pr][pc] === pawnChar) return true;
    }

    // Knight attacks
    const knightChar = byColor === "w" ? "N" : "n";
    const kJumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of kJumps) {
      const nr = tr + dr, nc = tc + dc;
      if (inBounds(nr, nc) && this.grid[nr][nc] === knightChar) return true;
    }

    // King attacks
    const kingChar = byColor === "w" ? "K" : "k";
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = tr + dr, kc = tc + dc;
        if (inBounds(kr, kc) && this.grid[kr][kc] === kingChar) return true;
      }
    }

    // Sliding pieces: Rook/Queen (orthogonal) and Bishop/Queen (diagonal)
    const rookChar = byColor === "w" ? "R" : "r";
    const bishopChar = byColor === "w" ? "B" : "b";
    const queenChar = byColor === "w" ? "Q" : "q";

    const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of ortho) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) {
        const p = this.grid[r][c];
        if (p) {
          if (p === rookChar || p === queenChar) return true;
          break;
        }
        r += dr; c += dc;
      }
    }

    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of diag) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) {
        const p = this.grid[r][c];
        if (p) {
          if (p === bishopChar || p === queenChar) return true;
          break;
        }
        r += dr; c += dc;
      }
    }

    return false;
  }

  findKing(color) {
    const target = color === "w" ? "K" : "k";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (this.grid[r][c] === target) return [r, c];
      }
    }
    return null;
  }

  inCheck(color = this.turn) {
    const kingPos = this.findKing(color);
    if (!kingPos) return false;
    const opp = color === "w" ? "b" : "w";
    return this.isSquareAttacked(kingPos[0], kingPos[1], opp);
  }

  _pseudoMoves() {
    const moves = [];
    const us = this.turn;
    const them = us === "w" ? "b" : "w";
    const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.grid[r][c];
        if (!p || ChessRules.colorOf(p) !== us) continue;
        const type = p.toUpperCase();
        const fromSq = ChessRules.rcToSq(r, c);

        if (type === "P") {
          const dir = us === "w" ? -1 : 1;
          const startRank = us === "w" ? 6 : 1;
          const promoRank = us === "w" ? 0 : 7;

          const pushMove = (tr, tc, isEp = false) => {
            const toSq = ChessRules.rcToSq(tr, tc);
            if (tr === promoRank) {
              for (const pr of ["q", "r", "b", "n"]) {
                moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + toSq + pr, promo: pr, ep: false });
              }
            } else {
              moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + toSq, ep: isEp });
            }
          };

          // Single push
          if (inBounds(r + dir, c) && !this.grid[r + dir][c]) {
            pushMove(r + dir, c);
            // Double push
            if (r === startRank && !this.grid[r + 2 * dir][c]) {
              moves.push({ from: [r, c], to: [r + 2 * dir, c], uci: fromSq + ChessRules.rcToSq(r + 2 * dir, c), doublePawn: true });
            }
          }

          // Captures + en passant
          for (const dc of [-1, 1]) {
            const tr = r + dir, tc = c + dc;
            if (!inBounds(tr, tc)) continue;
            const target = this.grid[tr][tc];
            if (target && ChessRules.colorOf(target) === them) {
              pushMove(tr, tc);
            } else if (this.ep && ChessRules.rcToSq(tr, tc) === this.ep) {
              pushMove(tr, tc, true);
            }
          }
        } else if (type === "N") {
          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const tr = r + dr, tc = c + dc;
            if (!inBounds(tr, tc)) continue;
            const target = this.grid[tr][tc];
            if (!target || ChessRules.colorOf(target) === them) {
              moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + ChessRules.rcToSq(tr, tc) });
            }
          }
        } else if (type === "B" || type === "R" || type === "Q") {
          const dirs = [];
          if (type === "B" || type === "Q") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
          if (type === "R" || type === "Q") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
          for (const [dr, dc] of dirs) {
            let tr = r + dr, tc = c + dc;
            while (inBounds(tr, tc)) {
              const target = this.grid[tr][tc];
              if (!target) {
                moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + ChessRules.rcToSq(tr, tc) });
              } else {
                if (ChessRules.colorOf(target) === them) {
                  moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + ChessRules.rcToSq(tr, tc) });
                }
                break;
              }
              tr += dr; tc += dc;
            }
          }
        } else if (type === "K") {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const tr = r + dr, tc = c + dc;
              if (!inBounds(tr, tc)) continue;
              const target = this.grid[tr][tc];
              if (!target || ChessRules.colorOf(target) === them) {
                moves.push({ from: [r, c], to: [tr, tc], uci: fromSq + ChessRules.rcToSq(tr, tc) });
              }
            }
          }
          // Castling
          const homeRank = us === "w" ? 7 : 0;
          if (r === homeRank && c === 4 && !this.inCheck(us)) {
            const kRight = us === "w" ? "K" : "k";
            const qRight = us === "w" ? "Q" : "q";
            if (this.castling.includes(kRight) && !this.grid[homeRank][5] && !this.grid[homeRank][6]) {
              if (!this.isSquareAttacked(homeRank, 5, them) && !this.isSquareAttacked(homeRank, 6, them)) {
                moves.push({ from: [r, c], to: [homeRank, 6], uci: fromSq + ChessRules.rcToSq(homeRank, 6), castle: "K" });
              }
            }
            if (this.castling.includes(qRight) && !this.grid[homeRank][3] && !this.grid[homeRank][2] && !this.grid[homeRank][1]) {
              if (!this.isSquareAttacked(homeRank, 3, them) && !this.isSquareAttacked(homeRank, 2, them)) {
                moves.push({ from: [r, c], to: [homeRank, 2], uci: fromSq + ChessRules.rcToSq(homeRank, 2), castle: "Q" });
              }
            }
          }
        }
      }
    }
    return moves;
  }

  legalMoves() {
    const us = this.turn;
    const pseudo = this._pseudoMoves();
    const legal = [];

    for (const mv of pseudo) {
      const snap = this.cloneState();
      this._applyRaw(mv);
      if (!this.inCheck(us)) {
        legal.push(mv);
      }
      this._restoreState(snap);
    }
    return legal;
  }

  _applyRaw(mv) {
    const [fr, fc] = mv.from;
    const [tr, tc] = mv.to;
    let piece = this.grid[fr][fc];
    const captured = this.grid[tr][tc];
    const us = this.turn;

    // En passant capture removes the pawn behind target square
    if (mv.ep) {
      const capRow = us === "w" ? tr + 1 : tr - 1;
      this.grid[capRow][tc] = null;
    }

    // Castling rook move
    if (mv.castle === "K") {
      this.grid[fr][5] = this.grid[fr][7];
      this.grid[fr][7] = null;
    } else if (mv.castle === "Q") {
      this.grid[fr][3] = this.grid[fr][0];
      this.grid[fr][0] = null;
    }

    // Promotion
    if (mv.promo) {
      piece = us === "w" ? mv.promo.toUpperCase() : mv.promo.toLowerCase();
    }

    this.grid[tr][tc] = piece;
    this.grid[fr][fc] = null;

    // Update castling rights
    let cr = this.castling;
    if (piece === "K") cr = cr.replace(/[KQ]/g, "");
    if (piece === "k") cr = cr.replace(/[kq]/g, "");
    if (fr === 7 && fc === 7 || tr === 7 && tc === 7) cr = cr.replace("K", "");
    if (fr === 7 && fc === 0 || tr === 7 && tc === 0) cr = cr.replace("Q", "");
    if (fr === 0 && fc === 7 || tr === 0 && tc === 7) cr = cr.replace("k", "");
    if (fr === 0 && fc === 0 || tr === 0 && tc === 0) cr = cr.replace("q", "");
    this.castling = cr;

    // Update en passant target
    if (mv.doublePawn) {
      const epRow = (fr + tr) / 2;
      this.ep = ChessRules.rcToSq(epRow, fc);
    } else {
      this.ep = null;
    }

    // Clocks
    if (piece.toUpperCase() === "P" || captured || mv.ep) {
      this.halfmove = 0;
    } else {
      this.halfmove += 1;
    }
    if (us === "b") this.fullmove += 1;
    this.turn = us === "w" ? "b" : "w";
  }

  _restoreState(snap) {
    this.grid = snap.grid.map(r => [...r]);
    this.turn = snap.turn;
    this.castling = snap.castling;
    this.ep = snap.ep;
    this.halfmove = snap.halfmove;
    this.fullmove = snap.fullmove;
  }

  makeMove(uci) {
    const legal = this.legalMoves();
    const mv = legal.find(m => m.uci === uci);
    if (!mv) return null;

    const snap = this.cloneState();
    snap.uci = uci;
    this.history.push(snap);
    this._applyRaw(mv);
    this._recordRep();
    return mv;
  }

  undo() {
    if (!this.history.length) return false;
    const curKey = this._boardKey();
    const cnt = this.repCounts.get(curKey) || 0;
    if (cnt <= 1) this.repCounts.delete(curKey);
    else this.repCounts.set(curKey, cnt - 1);

    const snap = this.history.pop();
    this._restoreState(snap);
    return true;
  }

  _hasInsufficientMaterial() {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.grid[r][c];
        if (p && p.toUpperCase() !== "K") {
          pieces.push({ p: p.toUpperCase(), color: (r + c) % 2 });
        }
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0].p === "N" || pieces[0].p === "B")) return true;
    if (pieces.length === 2 && pieces[0].p === "B" && pieces[1].p === "B" && pieces[0].color === pieces[1].color) {
      return true;
    }
    return false;
  }

  gameStatus() {
    const legal = this.legalMoves();
    if (legal.length === 0) {
      if (this.inCheck(this.turn)) {
        const winner = this.turn === "w" ? "b" : "w";
        return {
          over: true,
          result: "checkmate",
          winner,
          text: winner === "w" ? "Checkmate — White wins!" : "Checkmate — Black wins!"
        };
      }
      return { over: true, result: "stalemate", winner: null, text: "Stalemate — Draw" };
    }
    if (this.halfmove >= 100) {
      return { over: true, result: "draw50", winner: null, text: "Draw by 50-move rule" };
    }
    if ((this.repCounts.get(this._boardKey()) || 0) >= 3) {
      return { over: true, result: "repetition", winner: null, text: "Draw by threefold repetition" };
    }
    if (this._hasInsufficientMaterial()) {
      return { over: true, result: "insufficient", winner: null, text: "Draw — Insufficient material" };
    }
    return {
      over: false,
      result: null,
      winner: null,
      text: (this.turn === "w" ? "White to move" : "Black to move") + (this.inCheck(this.turn) ? " (Check!)" : "")
    };
  }
}
