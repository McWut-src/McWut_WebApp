(function () {
    "use strict";

    window.McWutGames = window.McWutGames || {};

    // =========================================================================
    // --- 2048 Neon (Reactive 4×4 Grid Puzzle with Persistent Sliding Tiles) ---
    // =========================================================================
    var n2048Stage = document.getElementById("neon2048-stage");
    var n2048Board = document.getElementById("n2048-board");
    var n2048ScoreEl = document.getElementById("n2048-score");
    var n2048MaxTileEl = document.getElementById("n2048-max-tile");
    var n2048MovesEl = document.getElementById("n2048-moves");
    var n2048UndoBtn = document.getElementById("n2048-undo-btn");
    var n2048ResetBtn = document.getElementById("n2048-reset-btn");
    var n2048StartOverlay = document.getElementById("n2048-start-overlay");
    var n2048WinOverlay = document.getElementById("n2048-win-overlay");
    var n2048OverOverlay = document.getElementById("n2048-over-overlay");
    var n2048StartBtn = document.getElementById("n2048-start-btn");
    var n2048AgainBtn = document.getElementById("n2048-again-btn");
    var n2048WinAgainBtn = document.getElementById("n2048-win-again-btn");
    var n2048KeepGoingBtn = document.getElementById("n2048-keep-going-btn");
    var n2048WinScore = document.getElementById("n2048-win-score");
    var n2048WinTile = document.getElementById("n2048-win-tile");
    var n2048WinBest = document.getElementById("n2048-win-best");
    var n2048WinRank = document.getElementById("n2048-win-rank");
    var n2048OverScore = document.getElementById("n2048-over-score");
    var n2048OverTile = document.getElementById("n2048-over-tile");
    var n2048OverBest = document.getElementById("n2048-over-best");
    var n2048OverRank = document.getElementById("n2048-over-rank");
    var n2048RecordBanner = document.getElementById("n2048-record-banner");
    var n2048WinRecordBanner = document.getElementById("n2048-win-record-banner");
    var n2048SaveStatus = document.getElementById("n2048-save-status");

    var TIER_COLORS = {
        2: "#00f0ff",
        4: "#38bdf8",
        8: "#4ade80",
        16: "#a3e635",
        32: "#fbbf24",
        64: "#fb923c",
        128: "#fda4af",
        256: "#f472b6",
        512: "#c084fc",
        1024: "#818cf8",
        2048: "#fef08a"
    };

    var n2048State = {
        active: false,
        mode: "idle",
        grid: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        tiles: [],        // Active tile objects: { id, val, index, el, innerEl }
        nextTileId: 1,
        undoGrid: null,
        undoTiles: null,
        undoScore: 0,
        undoMoves: 0,
        undoCombo: 0,
        score: 0,
        displayScore: 0,
        scoreAnimId: 0,
        moves: 0,
        maxTile: 2,
        combo: 0,
        maxCombo: 0,
        hasWon2048: false,
        submitted: false,
        gameId: 0,
        popIndices: [],
        leaderboard: null
    };

    var slotEls = [];
    var tileLayerEl = null;
    var fxLayerEl = null;
    var pendingCleanups = [];
    var boardInitialized = false;

    function play2048Merge(val) {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var noteMap = {
                4: 261.63, 8: 293.66, 16: 329.63, 32: 392.00,
                64: 440.00, 128: 523.25, 256: 659.25, 512: 783.99,
                1024: 1046.50, 2048: 1318.51
            };
            var freq = noteMap[val] || 1318.51;
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = val >= 256 ? "triangle" : "sine";
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.16);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);

            if (val >= 64) {
                var osc2 = ctx.createOscillator();
                var gain2 = ctx.createGain();
                osc2.type = "sine";
                osc2.frequency.setValueAtTime(freq * 1.5, now + 0.035);
                gain2.gain.setValueAtTime(0.06, now + 0.035);
                gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                osc2.connect(gain2);
                gain2.connect(ctx.destination);
                osc2.start(now + 0.035);
                osc2.stop(now + 0.28);
            }
        } catch (e) {}
    }

    function play2048Slide() {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(185, now);
            osc.frequency.exponentialRampToValueAtTime(112, now + 0.08);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.08);
        } catch (e) {}
    }

    function play2048Invalid() {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(95, now);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.09);
        } catch (e) {}
    }

    function play2048GameOver() {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var notes = [293.66, 261.63, 220.00, 164.81];
            notes.forEach(function (freq, i) {
                var osc = ctx.createOscillator();
                var gain = ctx.createGain();
                osc.type = "sawtooth";
                var t = now + i * 0.1;
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.06, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t);
                osc.stop(t + 0.22);
            });
        } catch (e) {}
    }

    function ensureBoardStructure() {
        if (!n2048Board) return;
        if (boardInitialized && slotEls.length === 16 && tileLayerEl && tileLayerEl.parentNode === n2048Board) {
            return;
        }
        n2048Board.innerHTML = "";
        slotEls = [];
        for (var i = 0; i < 16; i++) {
            var slot = document.createElement("div");
            slot.className = "n2048-cell n2048-slot";
            slot.setAttribute("data-slot", String(i));
            n2048Board.appendChild(slot);
            slotEls.push(slot);
        }
        tileLayerEl = document.createElement("div");
        tileLayerEl.className = "n2048-tile-layer";
        n2048Board.appendChild(tileLayerEl);

        fxLayerEl = document.createElement("div");
        fxLayerEl.className = "n2048-fx-layer";
        fxLayerEl.setAttribute("aria-hidden", "true");
        n2048Board.appendChild(fxLayerEl);

        boardInitialized = true;

        if (typeof ResizeObserver !== "undefined") {
            var ro = new ResizeObserver(function () {
                repositionAllTiles(false);
            });
            ro.observe(n2048Board);
        } else {
            window.addEventListener("resize", function () {
                repositionAllTiles(false);
            });
        }
    }

    function getSlotMetrics(index) {
        ensureBoardStructure();
        var slot = slotEls[index];
        if (slot && slot.offsetWidth > 0) {
            return {
                x: slot.offsetLeft,
                y: slot.offsetTop,
                w: slot.offsetWidth,
                h: slot.offsetHeight
            };
        }
        // Fallback percentage metrics if board is hidden during initial boot
        var bw = (n2048Board && n2048Board.clientWidth) || 340;
        var pad = 10;
        var gap = 10;
        var cellW = (bw - pad * 2 - gap * 3) / 4;
        var r = Math.floor(index / 4);
        var c = index % 4;
        return {
            x: pad + c * (cellW + gap),
            y: pad + r * (cellW + gap),
            w: cellW,
            h: cellW
        };
    }

    function tileTierClass(val) {
        return val <= 2048 ? "tile-" + val : "tile-super";
    }

    function applyTileBox(tile, animate) {
        if (!tile || !tile.el) return;
        var m = getSlotMetrics(tile.index);
        if (!animate) {
            tile.el.classList.add("no-slide");
        } else {
            tile.el.classList.remove("no-slide");
        }
        tile.el.style.width = m.w + "px";
        tile.el.style.height = m.h + "px";
        tile.el.style.transform = "translate3d(" + m.x + "px, " + m.y + "px, 0)";
        if (!animate) {
            // Force reflow so subsequent moves transition smoothly
            void tile.el.offsetWidth;
            tile.el.classList.remove("no-slide");
        }
    }

    function repositionAllTiles(animate) {
        for (var i = 0; i < n2048State.tiles.length; i++) {
            applyTileBox(n2048State.tiles[i], animate);
        }
    }

    function createTileDom(val, index, animKind) {
        ensureBoardStructure();
        var outer = document.createElement("div");
        outer.className = "n2048-tile";
        var inner = document.createElement("div");
        inner.className = "n2048-cell n2048-tile-inner " + tileTierClass(val);
        if (animKind === "spawn") {
            inner.classList.add("is-spawn");
        } else if (animKind === "merge") {
            inner.classList.add("is-merge");
        }
        inner.textContent = String(val);
        outer.appendChild(inner);
        tileLayerEl.appendChild(outer);

        var tileObj = {
            id: n2048State.nextTileId++,
            val: val,
            index: index,
            el: outer,
            innerEl: inner
        };
        applyTileBox(tileObj, false);
        return tileObj;
    }

    function flushPendingCleanups() {
        while (pendingCleanups.length > 0) {
            var fn = pendingCleanups.shift();
            try { fn(); } catch (e) {}
        }
    }

    function spawnMergeFx(index, val, combo) {
        if (!fxLayerEl) return;
        var m = getSlotMetrics(index);
        var cx = m.x + m.w * 0.5;
        var cy = m.y + m.h * 0.5;
        var color = TIER_COLORS[val] || "#00f0ff";

        // 1. Expanding neon shockwave ring
        var ring = document.createElement("div");
        ring.className = "n2048-ring" + (val >= 128 ? " is-major" : "");
        ring.style.left = cx + "px";
        ring.style.top = cy + "px";
        ring.style.width = m.w + "px";
        ring.style.height = m.h + "px";
        ring.style.setProperty("--ring-color", color);
        fxLayerEl.appendChild(ring);

        // 2. Radial spark particles for 32+ merges
        var sparkCount = val >= 512 ? 10 : (val >= 64 ? 7 : (val >= 16 ? 4 : 0));
        var sparks = [];
        for (var s = 0; s < sparkCount; s++) {
            var sp = document.createElement("div");
            sp.className = "n2048-spark";
            var ang = (Math.PI * 2 * s) / sparkCount + (Math.random() - 0.5) * 0.35;
            var dist = m.w * (0.55 + Math.random() * 0.42);
            sp.style.left = cx + "px";
            sp.style.top = cy + "px";
            sp.style.background = color;
            sp.style.boxShadow = "0 0 8px " + color;
            sp.style.setProperty("--dx", Math.cos(ang) * dist + "px");
            sp.style.setProperty("--dy", Math.sin(ang) * dist + "px");
            fxLayerEl.appendChild(sp);
            sparks.push(sp);
        }

        // 3. Floating +Score popup
        var floater = document.createElement("div");
        floater.className = "n2048-floater";
        floater.style.left = cx + "px";
        floater.style.top = (m.y + 8) + "px";
        floater.style.color = color;
        floater.textContent = "+" + val + (combo >= 2 ? " ×" + combo : "");
        fxLayerEl.appendChild(floater);

        setTimeout(function () {
            if (ring.parentNode) ring.parentNode.removeChild(ring);
            if (floater.parentNode) floater.parentNode.removeChild(floater);
            for (var k = 0; k < sparks.length; k++) {
                if (sparks[k].parentNode) sparks[k].parentNode.removeChild(sparks[k]);
            }
        }, 560);
    }

    function triggerBoardFeedback(cls) {
        if (!n2048Board) return;
        n2048Board.classList.remove(
            "is-nudge-left", "is-nudge-right", "is-nudge-up", "is-nudge-down",
            "is-blocked-x", "is-blocked-y"
        );
        void n2048Board.offsetWidth;
        n2048Board.classList.add(cls);
    }

    function updateHudNumbers(animateScore) {
        if (n2048MaxTileEl) n2048MaxTileEl.textContent = n2048State.maxTile.toLocaleString();
        if (n2048MovesEl) n2048MovesEl.textContent = String(n2048State.moves);
        if (!n2048ScoreEl) return;

        if (!animateScore) {
            if (n2048State.scoreAnimId) {
                cancelAnimationFrame(n2048State.scoreAnimId);
                n2048State.scoreAnimId = 0;
            }
            n2048State.displayScore = n2048State.score;
            n2048ScoreEl.textContent = n2048State.score.toLocaleString();
            return;
        }

        var target = n2048State.score;
        var start = n2048State.displayScore;
        if (target === start) {
            n2048ScoreEl.textContent = target.toLocaleString();
            return;
        }
        if (n2048State.scoreAnimId) cancelAnimationFrame(n2048State.scoreAnimId);
        var t0 = performance.now();
        var dur = 210;
        function tick(now) {
            var p = Math.min(1, (now - t0) / dur);
            var eased = 1 - Math.pow(1 - p, 3);
            n2048State.displayScore = Math.round(start + (target - start) * eased);
            n2048ScoreEl.textContent = n2048State.displayScore.toLocaleString();
            if (p < 1) {
                n2048State.scoreAnimId = requestAnimationFrame(tick);
            } else {
                n2048State.scoreAnimId = 0;
                n2048ScoreEl.classList.remove("is-score-pulse");
                void n2048ScoreEl.offsetWidth;
                n2048ScoreEl.classList.add("is-score-pulse");
            }
        }
        n2048State.scoreAnimId = requestAnimationFrame(tick);
    }

    function syncGridFromTiles() {
        var g = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (var i = 0; i < n2048State.tiles.length; i++) {
            var t = n2048State.tiles[i];
            if (t.index >= 0 && t.index < 16) {
                g[t.index] = t.val;
            }
        }
        n2048State.grid = g;
    }

    function n2048SpawnTile(animateSpawn) {
        var empties = [];
        for (var i = 0; i < 16; i++) {
            if (n2048State.grid[i] === 0) empties.push(i);
        }
        if (empties.length === 0) return -1;
        var pick = empties[Math.floor(Math.random() * empties.length)];
        var val = Math.random() < 0.9 ? 2 : 4;
        n2048State.grid[pick] = val;
        var tile = createTileDom(val, pick, animateSpawn === false ? "" : "spawn");
        n2048State.tiles.push(tile);
        return pick;
    }

    function n2048IsGameOver() {
        for (var i = 0; i < 16; i++) {
            if (n2048State.grid[i] === 0) return false;
        }
        for (var r = 0; r < 4; r++) {
            for (var c = 0; c < 4; c++) {
                var val = n2048State.grid[r * 4 + c];
                if (c < 3 && val === n2048State.grid[r * 4 + c + 1]) return false;
                if (r < 3 && val === n2048State.grid[(r + 1) * 4 + c]) return false;
            }
        }
        return true;
    }

    // Rebuilds visual tile layer from n2048State.grid if tiles array is out of sync or on stage unhide
    function n2048RenderBoard() {
        ensureBoardStructure();
        flushPendingCleanups();

        // Check if existing tiles match grid; if so, simply reposition for responsive layout
        var matches = true;
        var checkGrid = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (var t = 0; t < n2048State.tiles.length; t++) {
            var ti = n2048State.tiles[t];
            if (checkGrid[ti.index] !== 0) {
                matches = false;
                break;
            }
            checkGrid[ti.index] = ti.val;
        }
        if (matches) {
            for (var g = 0; g < 16; g++) {
                if (checkGrid[g] !== n2048State.grid[g]) {
                    matches = false;
                    break;
                }
            }
        }

        if (!matches) {
            if (tileLayerEl) tileLayerEl.innerHTML = "";
            n2048State.tiles = [];
            for (var i = 0; i < 16; i++) {
                var val = n2048State.grid[i];
                if (val > 0) {
                    var pop = n2048State.popIndices && n2048State.popIndices.indexOf(i) !== -1;
                    n2048State.tiles.push(createTileDom(val, i, pop ? "merge" : ""));
                }
            }
        } else {
            repositionAllTiles(false);
        }

        n2048State.popIndices = [];
        updateHudNumbers(false);
    }

    function n2048StartGame() {
        ensureBoardStructure();
        flushPendingCleanups();
        if (tileLayerEl) tileLayerEl.innerHTML = "";
        if (fxLayerEl) fxLayerEl.innerHTML = "";

        n2048State.mode = "playing";
        n2048State.gameId++;
        n2048State.submitted = false;
        n2048State.grid = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        n2048State.tiles = [];
        n2048State.undoGrid = null;
        n2048State.undoTiles = null;
        n2048State.undoScore = 0;
        n2048State.undoMoves = 0;
        n2048State.undoCombo = 0;
        n2048State.score = 0;
        n2048State.displayScore = 0;
        n2048State.moves = 0;
        n2048State.maxTile = 2;
        n2048State.combo = 0;
        n2048State.maxCombo = 0;
        n2048State.hasWon2048 = false;

        if (n2048UndoBtn) n2048UndoBtn.disabled = true;
        if (n2048StartOverlay) n2048StartOverlay.hidden = true;
        if (n2048WinOverlay) n2048WinOverlay.hidden = true;
        if (n2048OverOverlay) n2048OverOverlay.hidden = true;
        if (n2048RecordBanner) n2048RecordBanner.hidden = true;
        if (n2048WinRecordBanner) n2048WinRecordBanner.hidden = true;

        n2048SpawnTile(true);
        n2048SpawnTile(true);
        updateHudNumbers(false);
    }

    function n2048TriggerWin() {
        playNewRecordFanfare();
        if (n2048WinScore) n2048WinScore.textContent = n2048State.score.toLocaleString();
        if (n2048WinTile) n2048WinTile.textContent = n2048State.maxTile.toLocaleString();
        var prevBest = n2048State.leaderboard && n2048State.leaderboard.myRecord ? n2048State.leaderboard.myRecord.bestScore : 0;
        if (n2048WinBest) n2048WinBest.textContent = Math.max(prevBest, n2048State.score).toLocaleString();
        if (n2048WinRank) {
            var curRank = n2048State.leaderboard && n2048State.leaderboard.myRecord ? "#" + n2048State.leaderboard.myRecord.rank : "—";
            n2048WinRank.textContent = curRank;
        }
        if (n2048WinRecordBanner) {
            n2048WinRecordBanner.hidden = !(n2048State.score > prevBest && n2048State.score > 0);
        }
        if (n2048WinOverlay) n2048WinOverlay.hidden = false;
        n2048SubmitScore();
    }

    function n2048TriggerGameOver() {
        if (n2048State.mode === "gameover") return;
        n2048State.mode = "gameover";
        play2048GameOver();

        if (n2048OverScore) n2048OverScore.textContent = n2048State.score.toLocaleString();
        if (n2048OverTile) n2048OverTile.textContent = n2048State.maxTile.toLocaleString();

        var prevBest = n2048State.leaderboard && n2048State.leaderboard.myRecord ? n2048State.leaderboard.myRecord.bestScore : 0;
        var optBest = Math.max(prevBest, n2048State.score);
        if (n2048OverBest) n2048OverBest.textContent = optBest.toLocaleString();
        if (n2048OverRank) {
            var curRank = n2048State.leaderboard && n2048State.leaderboard.myRecord ? "#" + n2048State.leaderboard.myRecord.rank : "—";
            n2048OverRank.textContent = curRank;
        }
        if (n2048RecordBanner) {
            n2048RecordBanner.hidden = !(n2048State.score > prevBest && n2048State.score > 0);
        }
        if (n2048SaveStatus) {
            n2048SaveStatus.textContent = n2048State.score > 0 ? "Saving score to global leaderboard…" : "Play again to post a score!";
        }
        if (n2048OverOverlay) {
            n2048OverOverlay.hidden = false;
        }

        n2048SubmitScore();
    }

    function n2048Undo() {
        if (!n2048State.undoGrid || n2048State.mode !== "playing") return;
        flushPendingCleanups();

        var prevTiles = n2048State.undoTiles;
        n2048State.grid = n2048State.undoGrid.slice();
        n2048State.score = n2048State.undoScore;
        n2048State.moves = Math.max(0, n2048State.undoMoves);
        n2048State.combo = n2048State.undoCombo || 0;
        n2048State.undoGrid = null;
        n2048State.undoTiles = null;
        if (n2048UndoBtn) n2048UndoBtn.disabled = true;

        // Animate surviving tiles sliding back to their pre-move positions!
        if (prevTiles && tileLayerEl) {
            var currentById = {};
            for (var i = 0; i < n2048State.tiles.length; i++) {
                currentById[n2048State.tiles[i].id] = n2048State.tiles[i];
            }
            var usedCurrent = {};
            var restored = [];
            for (var p = 0; p < prevTiles.length; p++) {
                var snap = prevTiles[p];
                var existing = currentById[snap.id];
                if (existing) {
                    usedCurrent[existing.id] = true;
                    existing.val = snap.val;
                    existing.index = snap.index;
                    existing.innerEl.className = "n2048-cell n2048-tile-inner " + tileTierClass(snap.val);
                    existing.innerEl.textContent = String(snap.val);
                    applyTileBox(existing, true);
                    restored.push(existing);
                } else {
                    var recreated = createTileDom(snap.val, snap.fromAfterIdx != null ? snap.fromAfterIdx : snap.index, "");
                    recreated.id = snap.id;
                    recreated.index = snap.index;
                    requestAnimationFrame(function (tObj) {
                        return function () { applyTileBox(tObj, true); };
                    }(recreated));
                    restored.push(recreated);
                }
            }
            for (var c = 0; c < n2048State.tiles.length; c++) {
                var rem = n2048State.tiles[c];
                if (!usedCurrent[rem.id] && rem.el && rem.el.parentNode) {
                    rem.el.parentNode.removeChild(rem.el);
                }
            }
            n2048State.tiles = restored;
            play2048Slide();
            updateHudNumbers(true);
        } else {
            n2048RenderBoard();
        }
    }

    function n2048Slide(dir) {
        if (n2048State.mode !== "playing") return false;
        ensureBoardStructure();
        flushPendingCleanups();

        // Map current tiles by cell index
        var tileAt = new Array(16);
        for (var t = 0; t < n2048State.tiles.length; t++) {
            tileAt[n2048State.tiles[t].index] = n2048State.tiles[t];
        }
        // Fallback if grid was manipulated directly before tiles synced
        for (var g = 0; g < 16; g++) {
            if (n2048State.grid[g] > 0 && !tileAt[g]) {
                var recovered = createTileDom(n2048State.grid[g], g, "");
                n2048State.tiles.push(recovered);
                tileAt[g] = recovered;
            }
        }

        var undoSnap = n2048State.tiles.map(function (item) {
            return { id: item.id, val: item.val, index: item.index, fromAfterIdx: item.index };
        });
        var undoSnapById = {};
        for (var u = 0; u < undoSnap.length; u++) {
            undoSnapById[undoSnap[u].id] = undoSnap[u];
        }

        var moved = false;
        var scoreGained = 0;
        var mergedEvents = []; // { tileA, tileB, destIdx, newVal }
        var survivingTiles = [];

        function processLine(indices) {
            var lineTiles = [];
            for (var i = 0; i < 4; i++) {
                if (tileAt[indices[i]]) lineTiles.push(tileAt[indices[i]]);
            }

            var writePos = 0;
            var idx = 0;
            while (idx < lineTiles.length) {
                var cur = lineTiles[idx];
                var destIdx = indices[writePos];
                if (idx + 1 < lineTiles.length && lineTiles[idx + 1].val === cur.val) {
                    var partner = lineTiles[idx + 1];
                    var newVal = cur.val * 2;
                    moved = true;
                    scoreGained += newVal;

                    if (undoSnapById[cur.id]) undoSnapById[cur.id].fromAfterIdx = destIdx;
                    if (undoSnapById[partner.id]) undoSnapById[partner.id].fromAfterIdx = destIdx;

                    cur.index = destIdx;
                    partner.index = destIdx;
                    mergedEvents.push({
                        tileA: cur,
                        tileB: partner,
                        destIdx: destIdx,
                        newVal: newVal
                    });
                    idx += 2;
                } else {
                    if (cur.index !== destIdx) {
                        moved = true;
                        cur.index = destIdx;
                    }
                    if (undoSnapById[cur.id]) undoSnapById[cur.id].fromAfterIdx = destIdx;
                    survivingTiles.push(cur);
                    idx += 1;
                }
                writePos++;
            }
        }

        if (dir === "left") {
            for (var r1 = 0; r1 < 4; r1++) processLine([r1 * 4, r1 * 4 + 1, r1 * 4 + 2, r1 * 4 + 3]);
        } else if (dir === "right") {
            for (var r2 = 0; r2 < 4; r2++) processLine([r2 * 4 + 3, r2 * 4 + 2, r2 * 4 + 1, r2 * 4]);
        } else if (dir === "up") {
            for (var c1 = 0; c1 < 4; c1++) processLine([c1, c1 + 4, c1 + 8, c1 + 12]);
        } else if (dir === "down") {
            for (var c2 = 0; c2 < 4; c2++) processLine([c2 + 12, c2 + 8, c2 + 4, c2]);
        }

        if (!moved) {
            play2048Invalid();
            triggerBoardFeedback((dir === "left" || dir === "right") ? "is-blocked-x" : "is-blocked-y");
            return false;
        }

        // Save undo snapshot before mutating state
        n2048State.undoGrid = n2048State.grid.slice();
        n2048State.undoTiles = undoSnap;
        n2048State.undoScore = n2048State.score;
        n2048State.undoMoves = n2048State.moves;
        n2048State.undoCombo = n2048State.combo;
        if (n2048UndoBtn) n2048UndoBtn.disabled = false;

        // Animate all sliding tiles to their target cells via GPU translate3d
        for (var s = 0; s < survivingTiles.length; s++) {
            applyTileBox(survivingTiles[s], true);
        }
        var createdMergedTiles = [];
        for (var m = 0; m < mergedEvents.length; m++) {
            var ev = mergedEvents[m];
            ev.tileA.el.style.zIndex = "2";
            ev.tileB.el.style.zIndex = "2";
            applyTileBox(ev.tileA, true);
            applyTileBox(ev.tileB, true);

            var mergedTile = createTileDom(ev.newVal, ev.destIdx, "merge");
            mergedTile.el.style.zIndex = "3";
            mergedTile.innerEl.style.opacity = "0";
            survivingTiles.push(mergedTile);
            createdMergedTiles.push({ ev: ev, mergedTile: mergedTile });
        }

        n2048State.tiles = survivingTiles;
        syncGridFromTiles();

        n2048State.score = Math.min(1000000, n2048State.score + scoreGained);
        n2048State.moves++;
        triggerBoardFeedback("is-nudge-" + dir);

        if (mergedEvents.length > 0) {
            n2048State.combo++;
            n2048State.maxCombo = Math.max(n2048State.maxCombo, n2048State.combo);
            var maxVal = 4;
            for (var mv = 0; mv < mergedEvents.length; mv++) {
                if (mergedEvents[mv].newVal > maxVal) maxVal = mergedEvents[mv].newVal;
            }
            play2048Merge(maxVal);
        } else {
            n2048State.combo = 0;
            play2048Slide();
        }

        // Spawn next 2 or 4 tile (slightly delayed visual pop so sliding settles cleanly)
        var spawnedIdx = n2048SpawnTile(false);
        var spawnedTile = null;
        if (spawnedIdx >= 0) {
            spawnedTile = n2048State.tiles[n2048State.tiles.length - 1];
            if (spawnedTile && spawnedTile.innerEl) {
                spawnedTile.innerEl.style.opacity = "0";
            }
        }

        var activeCombo = n2048State.combo;
        var finalized = false;
        function finalizeSlideVisuals() {
            if (finalized) return;
            finalized = true;
            for (var k = 0; k < createdMergedTiles.length; k++) {
                var item = createdMergedTiles[k];
                if (item.ev.tileA.el && item.ev.tileA.el.parentNode) {
                    item.ev.tileA.el.parentNode.removeChild(item.ev.tileA.el);
                }
                if (item.ev.tileB.el && item.ev.tileB.el.parentNode) {
                    item.ev.tileB.el.parentNode.removeChild(item.ev.tileB.el);
                }
                if (item.mergedTile.innerEl) {
                    item.mergedTile.innerEl.style.opacity = "";
                    item.mergedTile.innerEl.classList.remove("is-merge");
                    void item.mergedTile.innerEl.offsetWidth;
                    item.mergedTile.innerEl.classList.add("is-merge");
                }
                item.mergedTile.el.style.zIndex = "";
                spawnMergeFx(item.ev.destIdx, item.ev.newVal, activeCombo);
            }
            if (spawnedTile && spawnedTile.innerEl) {
                spawnedTile.innerEl.style.opacity = "";
                spawnedTile.innerEl.classList.add("is-spawn");
            }
        }

        pendingCleanups.push(finalizeSlideVisuals);
        setTimeout(function () {
            var idxInQueue = pendingCleanups.indexOf(finalizeSlideVisuals);
            if (idxInQueue !== -1) pendingCleanups.splice(idxInQueue, 1);
            finalizeSlideVisuals();
        }, 105);

        var curMax = 2;
        for (var k2 = 0; k2 < 16; k2++) {
            if (n2048State.grid[k2] > curMax) curMax = n2048State.grid[k2];
        }
        n2048State.maxTile = Math.max(n2048State.maxTile, curMax);
        updateHudNumbers(true);

        if (n2048State.maxTile >= 2048 && !n2048State.hasWon2048) {
            n2048State.hasWon2048 = true;
            setTimeout(function () {
                if (n2048State.hasWon2048) n2048TriggerWin();
            }, 220);
        }

        if (n2048IsGameOver()) {
            setTimeout(function () {
                if (n2048IsGameOver()) n2048TriggerGameOver();
            }, 240);
        }

        return true;
    }

    async function n2048SubmitScore() {
        if (n2048State.submitted) return;
        n2048State.submitted = true;
        var gameId = n2048State.gameId;
        var score = Math.max(0, Math.min(1000000, Math.round(n2048State.score)));
        var combo = Math.max(0, Math.min(score, Math.round(n2048State.maxTile)));

        try {
            var res;
            if (window.McWutGames.leaderboard && typeof window.McWutGames.leaderboard.submitScore === "function") {
                res = await window.McWutGames.leaderboard.submitScore("merge-2048", score, combo);
            } else {
                res = await window.mcwut.api("/api/games/merge-2048/scores", {
                    method: "POST",
                    headers: window.mcwut.headers({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ score: score, maxCombo: combo })
                });
            }
            if (!res) return;
            n2048State.leaderboard = res.leaderboard;
            if (GAME_KEY === "merge-2048") {
                renderLeaderboard(res.leaderboard);
            }
            if (gameId !== n2048State.gameId) return;
            if (n2048OverRank) {
                n2048OverRank.textContent = res.rank ? "#" + res.rank : "—";
            }
            if (n2048WinRank) {
                n2048WinRank.textContent = res.rank ? "#" + res.rank : "—";
            }
            if (n2048RecordBanner) {
                n2048RecordBanner.hidden = !res.isNewBest;
            }
            if (n2048WinRecordBanner) {
                n2048WinRecordBanner.hidden = !res.isNewBest;
            }
            if (n2048SaveStatus) {
                n2048SaveStatus.textContent = res.isNewBest
                    ? "New personal record saved to the global leaderboard!"
                    : "Score recorded. Personal best: " + res.bestScore.toLocaleString() + ".";
            }
        } catch (err) {
            if (n2048SaveStatus && gameId === n2048State.gameId) {
                n2048SaveStatus.textContent = "Could not save score: " + (err.message || "Network error");
            }
        }
    }

    if (n2048StartBtn) {
        n2048StartBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            n2048StartGame();
        });
    }
    if (n2048AgainBtn) {
        n2048AgainBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            n2048StartGame();
        });
    }
    if (n2048WinAgainBtn) {
        n2048WinAgainBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            n2048StartGame();
        });
    }
    if (n2048KeepGoingBtn) {
        n2048KeepGoingBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (n2048WinOverlay) n2048WinOverlay.hidden = true;
            n2048State.mode = "playing";
        });
    }
    if (n2048UndoBtn) {
        n2048UndoBtn.addEventListener("click", function () {
            n2048Undo();
        });
    }
    if (n2048ResetBtn) {
        n2048ResetBtn.addEventListener("click", function () {
            n2048StartGame();
        });
    }

    if (n2048Board) {
        var touchStartX = 0;
        var touchStartY = 0;
        n2048Board.addEventListener("touchstart", function (ev) {
            if (ev.touches && ev.touches.length === 1) {
                touchStartX = ev.touches[0].clientX;
                touchStartY = ev.touches[0].clientY;
            }
        }, { passive: true });

        n2048Board.addEventListener("touchend", function (ev) {
            if (!ev.changedTouches || ev.changedTouches.length === 0) return;
            var dx = ev.changedTouches[0].clientX - touchStartX;
            var dy = ev.changedTouches[0].clientY - touchStartY;
            var absX = Math.abs(dx);
            var absY = Math.abs(dy);
            if (Math.max(absX, absY) > 24) {
                if (absX > absY) {
                    n2048Slide(dx > 0 ? "right" : "left");
                } else {
                    n2048Slide(dy > 0 ? "down" : "up");
                }
            }
        }, { passive: true });
    }

    if (n2048Stage) {
        n2048Stage.addEventListener("click", function (ev) {
            var btn = ev.target.closest(".n2048-dpad-btn");
            if (btn) {
                var dir = btn.getAttribute("data-dir");
                if (dir) {
                    n2048Slide(dir);
                }
            }
        });
    }

    window.McWutGames.merge2048 = {
        state: n2048State,
        n2048StartGame: n2048StartGame,
        n2048Slide: n2048Slide,
        n2048Undo: n2048Undo,
        n2048RenderBoard: n2048RenderBoard
    };
    window.n2048State = n2048State;
    window.n2048StartGame = n2048StartGame;
    window.n2048Slide = n2048Slide;
    window.n2048Undo = n2048Undo;
    window.n2048RenderBoard = n2048RenderBoard;
})();
