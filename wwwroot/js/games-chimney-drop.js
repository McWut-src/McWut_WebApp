(function () {
    "use strict";

    window.McWutGames = window.McWutGames || {};

    // =========================================================================
    // --- Chimney Drop (Christmas Canvas 2D gift-timing game) ---
    // Santa's sleigh glides over a snowy village. Tap, click, or press Space to
    // release a present and time it down a chimney. Wind bends every fall.
    // =========================================================================

    var CD_TAU = Math.PI * 2;
    var CD_HEARTS = 3;

    function cdRand(a, b) {
        return a + Math.random() * (b - a);
    }

    function cdClamp(v, a, b) {
        return v < a ? a : (v > b ? b : v);
    }

    function cdRoundRect(ctx, x, y, w, h, r) {
        var radius = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    function ChimneyDropAudio() {
        var ctx = null;
        var muted = false;

        function getCtx() {
            if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
                var AudioCtx = window.AudioContext || window.webkitAudioContext;
                ctx = new AudioCtx();
            }
            if (ctx && ctx.state === "suspended") {
                try { ctx.resume(); } catch (e) {}
            }
            return ctx;
        }

        function bell(freq, delay, duration, volume, type) {
            var c = getCtx();
            if (!c) return;
            var osc = c.createOscillator();
            var gain = c.createGain();
            osc.type = type || "sine";
            osc.frequency.setValueAtTime(freq, c.currentTime + delay);
            gain.gain.setValueAtTime(0.0001, c.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(volume, c.currentTime + delay + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + duration);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(c.currentTime + delay);
            osc.stop(c.currentTime + delay + duration + 0.02);
        }

        return {
            setMuted: function (m) { muted = !!m; },
            deliver: function (combo, perfect, golden) {
                if (muted) return;
                var base = perfect ? 659.25 : 523.25;
                bell(base, 0, 0.22, 0.12, "sine");
                bell(base * 1.25, 0.05, 0.26, 0.09, "sine");
                if (golden) {
                    bell(base * 1.5, 0.1, 0.3, 0.1, "triangle");
                    bell(base * 2, 0.16, 0.34, 0.08, "sine");
                }
                if (combo > 0 && combo % 5 === 0) {
                    bell(base * 1.5, 0.18, 0.3, 0.07, "triangle");
                }
            },
            miss: function () {
                if (muted) return;
                var c = getCtx();
                if (!c) return;
                var osc = c.createOscillator();
                var gain = c.createGain();
                osc.type = "triangle";
                osc.frequency.setValueAtTime(180, c.currentTime);
                osc.frequency.exponentialRampToValueAtTime(56, c.currentTime + 0.24);
                gain.gain.setValueAtTime(0.16, c.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.26);
                osc.connect(gain);
                gain.connect(c.destination);
                osc.start();
                osc.stop(c.currentTime + 0.28);
            },
            windShift: function () {
                if (muted) return;
                bell(392, 0, 0.14, 0.045, "triangle");
                bell(466.16, 0.06, 0.16, 0.04, "triangle");
            },
            gameOver: function () {
                if (muted) return;
                var notes = [523.25, 440, 349.23, 261.63];
                for (var i = 0; i < notes.length; i++) {
                    bell(notes[i], i * 0.11, 0.34, 0.09, "triangle");
                }
            }
        };
    }

    function ChimneyDropGame(viewportEl, canvasEl, options) {
        this.viewport = viewportEl;
        this.canvas = canvasEl;
        this.ctx = canvasEl.getContext("2d");
        this.options = options || {};
        this.audio = new ChimneyDropAudio();
        this.audio.setMuted(!!this.options.muted);

        this.W = 900;
        this.H = 560;
        this.s = 1;
        this.dpr = 1;
        this.floorY = 540;
        this.skyGradient = null;

        this.mode = "idle";
        this.paused = true;
        this.rafId = null;
        this.lastTime = 0;
        this.time = 0;
        this.runId = 0;
        this.trauma = 0;

        this.score = 0;
        this.combo = 0;
        this.multiplier = 1;
        this.maxCombo = 0;
        this.deliveries = 0;
        this.hearts = CD_HEARTS;
        this.wind = 0;
        this.windTarget = 0;
        this.speed = 60;
        this.goldenReady = false;
        this.gift = null;

        this.houses = [];
        this.scrollX = 0;
        this.smoke = [];
        this.smokeTimer = 0;
        this.sparks = [];
        this.popups = [];
        this.flakes = [];
        this.stars = [];
        this.pines = [];
        this.mountains = [];
        this.sleigh = { x: 0, y: 96, bob: 0 };

        this._initBackdrop();
        this._resize();
        this._initHouses();
        this._initControls();
        this._syncSleigh();
        this._emitHud();
        this._render();
    }

    ChimneyDropGame.prototype._initBackdrop = function () {
        var i;
        this.stars = [];
        for (i = 0; i < 78; i++) {
            this.stars.push({
                nx: Math.random(),
                ny: Math.random() * 0.62,
                r: cdRand(0.6, 1.9),
                phase: cdRand(0, CD_TAU),
                speed: cdRand(0.7, 1.9)
            });
        }

        this.flakes = [];
        for (i = 0; i < 92; i++) {
            this.flakes.push({
                x: Math.random() * 900,
                y: Math.random() * 560,
                r: cdRand(0.8, 2.7),
                vy: cdRand(18, 62),
                drift: cdRand(-10, 18),
                alpha: cdRand(0.28, 0.9),
                phase: cdRand(0, CD_TAU)
            });
        }

        this.pines = [];
        for (i = 0; i < 30; i++) {
            this.pines.push({
                nx: Math.random(),
                h: cdRand(30, 74),
                yOff: cdRand(-6, 24),
                layer: Math.random() < 0.5 ? 0 : 1
            });
        }

        this.mountains = [
            { seed: cdRand(0, 100), depth: 0.06, color: "#0d1b31", height: 0.55 },
            { seed: cdRand(0, 100), depth: 0.12, color: "#122441", height: 0.72 }
        ];
    };

    ChimneyDropGame.prototype._initControls = function () {
        var self = this;
        if (!this.viewport) return;

        this.viewport.addEventListener("pointerdown", function (ev) {
            if (ev.target && (ev.target.closest("button") || ev.target.closest("a"))) return;
            if (self.mode !== "playing" || self.paused) return;
            ev.preventDefault();
            self.dropGift();
        }, { passive: false });
    };

    ChimneyDropGame.prototype._resize = function () {
        if (!this.viewport || !this.canvas) return;
        var rect = this.viewport.getBoundingClientRect();
        var w = Math.max(320, rect.width || this.W || 900);
        var h = Math.max(340, rect.height || this.H || 560);
        var dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.W = w;
        this.H = h;
        this.dpr = dpr;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.s = cdClamp(w / 950, 0.68, 1.18);
        this.floorY = h - Math.max(12, 18 * this.s);
        this._syncSleigh();

        var grad = this.ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#040a18");
        grad.addColorStop(0.42, "#0a1b36");
        grad.addColorStop(0.72, "#14324f");
        grad.addColorStop(1, "#20384b");
        this.skyGradient = grad;

        // Keep the village grounded after an orientation change.
        for (var i = 0; i < this.houses.length; i++) {
            var house = this.houses[i];
            house.height = Math.min(house.height, Math.max(70, h * 0.34));
        }
    };

    ChimneyDropGame.prototype._syncSleigh = function () {
        this.sleigh.x = this.W * 0.3;
        this.sleigh.y = Math.max(84, Math.min(126, this.H * 0.16));
    };

    ChimneyDropGame.prototype.resize = function () {
        this._resize();
        this._render();
    };

    ChimneyDropGame.prototype._initHouses = function () {
        this.houses = [];
        var x = -60;
        var guard = 0;
        while (x < this.W + 320 && guard < 30) {
            var house = this._makeHouse(x);
            this.houses.push(house);
            x = house.x + house.width + cdRand(20, 62) * this.s;
            guard++;
        }
    };

    ChimneyDropGame.prototype._makeHouse = function (x) {
        var s = this.s;
        var width = cdRand(152, 196) * s;
        var height = cdRand(104, 142) * s;
        var roofRise = cdRand(46, 62) * s;
        var chimneyWidth = cdRand(34, 50) * s;
        var side = Math.random() < 0.5 ? -1 : 1;
        var chimneyX = x + width * 0.5 + side * cdRand(width * 0.13, width * 0.31);
        chimneyX = cdClamp(chimneyX, x + width * 0.2, x + width * 0.8);

        return {
            x: x,
            width: width,
            height: height,
            roofRise: roofRise,
            chimneyX: chimneyX,
            chimneyWidth: chimneyWidth,
            chimneyHeight: cdRand(40, 56) * s,
            wall: ["#3a2a33", "#2d3540", "#422f2b", "#32304a", "#3b3030"][Math.floor(Math.random() * 5)],
            roof: ["#742f36", "#28465b", "#543050", "#3e5a3a", "#6b3a2c"][Math.floor(Math.random() * 5)],
            seed: Math.random() * 100,
            lights: Math.random() < 0.75
        };
    };

    ChimneyDropGame.prototype._roofYAt = function (house, x) {
        var eave = this.floorY - house.height;
        var left = house.x - 8 * this.s;
        var right = house.x + house.width + 8 * this.s;
        var mid = house.x + house.width * 0.5;
        var apex = eave - house.roofRise;
        if (x <= left) return eave;
        if (x >= right) return eave;
        if (x <= mid) return apex + ((mid - x) / (mid - left)) * (eave - apex);
        return apex + ((x - mid) / (right - mid)) * (eave - apex);
    };

    ChimneyDropGame.prototype._chimneyTop = function (house) {
        return this._roofYAt(house, house.chimneyX) - house.chimneyHeight;
    };

    ChimneyDropGame.prototype.setMuted = function (m) {
        this.audio.setMuted(m);
    };

    ChimneyDropGame.prototype.start = function () {
        this.runId++;
        this.mode = "playing";
        this.paused = false;
        this.gift = null;
        this.score = 0;
        this.combo = 0;
        this.multiplier = 1;
        this.maxCombo = 0;
        this.deliveries = 0;
        this.hearts = CD_HEARTS;
        this.wind = 0;
        this.windTarget = 0;
        this.speed = this.W * 0.09;
        this.goldenReady = false;
        this.trauma = 0;
        this.sparks = [];
        this.popups = [];
        this.smoke = [];
        this._resize();
        this._initHouses();
        this._emitHud();
        this.resume();
    };

    ChimneyDropGame.prototype.pause = function () {
        this.paused = true;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    };

    ChimneyDropGame.prototype.resume = function () {
        if (this.rafId) return;
        this.paused = false;
        this.lastTime = performance.now();
        var self = this;
        this._loopBound = this._loopBound || function (now) { self._tick(now); };
        this.rafId = requestAnimationFrame(this._loopBound);
    };

    ChimneyDropGame.prototype._tick = function (now) {
        this.rafId = null;
        if (this.paused) return;
        var dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.time += dt;
        this._update(dt);
        this._render();
        var self = this;
        this.rafId = requestAnimationFrame(function (next) { self._tick(next); });
    };

    ChimneyDropGame.prototype._update = function (dt) {
        this.trauma = Math.max(0, this.trauma - dt * 1.9);

        var idle = this.mode !== "playing";
        var scrollSpeed = idle ? Math.max(18, this.W * 0.026) : this.speed;
        if (this.mode === "gameover") scrollSpeed *= 0.35;

        var dx = scrollSpeed * dt;
        this.scrollX += dx;
        var i;
        for (i = 0; i < this.houses.length; i++) {
            this.houses[i].x -= dx;
            this.houses[i].chimneyX -= dx;
        }
        while (this.houses.length && this.houses[this.houses.length - 1].x + this.houses[this.houses.length - 1].width < this.W + 300) {
            var last = this.houses[this.houses.length - 1];
            this.houses.push(this._makeHouse(last.x + last.width + cdRand(20, 62) * this.s));
        }
        while (this.houses.length && this.houses[0].x + this.houses[0].width < -120) {
            this.houses.shift();
        }
        if (!this.houses.length) {
            this.houses.push(this._makeHouse(-40));
        }

        this.smokeTimer -= dt;
        if (this.smokeTimer <= 0) {
            this.smokeTimer = 0.22;
            for (i = 0; i < this.houses.length; i++) {
                var house = this.houses[i];
                var top = this._chimneyTop(house);
                if (house.x > -40 && house.x < this.W + 40 && Math.random() < 0.65) {
                    this.smoke.push({
                        x: house.chimneyX + cdRand(-4, 4) * this.s,
                        y: top - 2,
                        vx: cdRand(-6, 6) + this.wind * 0.06,
                        vy: cdRand(-26, -16) * this.s,
                        r: cdRand(3, 6) * this.s,
                        life: 1
                    });
                }
            }
        }

        for (i = this.smoke.length - 1; i >= 0; i--) {
            var puff = this.smoke[i];
            puff.x += puff.vx * dt;
            puff.y += puff.vy * dt;
            puff.vy -= 2 * dt;
            puff.r += 7 * dt * this.s;
            puff.life -= dt * 0.58;
            if (puff.life <= 0) this.smoke.splice(i, 1);
        }

        for (i = this.flakes.length - 1; i >= 0; i--) {
            var flake = this.flakes[i];
            flake.y += (flake.vy + (idle ? 0 : 8)) * dt;
            flake.x += (flake.drift + this.wind * 0.16) * dt;
            if (flake.y > this.H + 6) {
                flake.y = -6;
                flake.x = Math.random() * this.W;
            }
            if (flake.x > this.W + 8) flake.x = -8;
            if (flake.x < -8) flake.x = this.W + 8;
        }

        for (i = this.sparks.length - 1; i >= 0; i--) {
            var sp = this.sparks[i];
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            sp.vy += sp.gravity * dt;
            sp.rot += sp.spin * dt;
            sp.life -= dt * sp.decay;
            if (sp.life <= 0) this.sparks.splice(i, 1);
        }

        for (i = this.popups.length - 1; i >= 0; i--) {
            var pop = this.popups[i];
            pop.y += pop.vy * dt;
            pop.life -= dt * 1.1;
            if (pop.life <= 0) this.popups.splice(i, 1);
        }

        if (this.gift && this.mode === "playing") {
            this._updateGift(dt);
        }
    };

    ChimneyDropGame.prototype._updateGift = function (dt) {
        var g = this.gift;
        g.age += dt;
        g.vy += this.H * 2.55 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rot += g.vx * 0.0016;

        if (g.x < -60 || g.x > this.W + 60) {
            this._missGift(g, "BLOWN AWAY");
            return;
        }

        var house = this._houseAt(g.x);
        if (house) {
            var roofY = this._roofYAt(house, g.x);
            var inChimney = Math.abs(g.x - house.chimneyX) <= house.chimneyWidth * 0.5 + g.size * 0.18;
            var top = this._chimneyTop(house);
            if (inChimney && g.y + g.size * 0.42 >= top) {
                this._deliverGift(g, house);
                return;
            }
            if (g.y + g.size * 0.5 >= roofY) {
                this._missGift(g, "ROOF BUMP");
                return;
            }
        }

        if (g.y - g.size * 0.5 > this.floorY - 2) {
            this._missGift(g, "MISSED");
        }
    };

    ChimneyDropGame.prototype._houseAt = function (x) {
        for (var i = 0; i < this.houses.length; i++) {
            var h = this.houses[i];
            if (x >= h.x - 10 * this.s && x <= h.x + h.width + 10 * this.s) return h;
        }
        return null;
    };

    ChimneyDropGame.prototype.dropGift = function () {
        if (this.mode !== "playing" || this.paused || this.gift) return false;
        var size = 24 * this.s;
        this.gift = {
            x: this.sleigh.x + this.s * 6,
            y: this.sleigh.y + this.s * 22,
            vx: this.wind,
            vy: this.H * 0.28,
            size: size,
            rot: cdRand(-0.12, 0.12),
            age: 0,
            golden: this.goldenReady
        };
        if (this.goldenReady) {
            this.goldenReady = false;
            this._emitHud();
        }
        return true;
    };

    ChimneyDropGame.prototype._deliverGift = function (gift, house) {
        this.gift = null;
        this.deliveries++;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.multiplier = Math.min(5, 1 + Math.floor(this.combo / 4));

        var perfect = Math.abs(gift.x - house.chimneyX) <= house.chimneyWidth * 0.19;
        var points = 100 * this.multiplier;
        if (perfect) points += 60 * this.multiplier;
        if (gift.golden) points *= 3;

        this.score = Math.min(1000000, this.score + points);
        this.speed = Math.min(this.W * 0.185, this.W * 0.09 + this.deliveries * this.W * 0.0032);

        var popText = "+" + points;
        if (gift.golden) popText = "GOLDEN +" + points;
        else if (perfect) popText = "PERFECT +" + points;
        this._popup(popText, gift.x, this._chimneyTop(house) - 16 * this.s, gift.golden ? "#fde047" : (perfect ? "#67e8f9" : "#fda4af"), perfect ? 1.15 : 1);

        var sparkColors = gift.golden
            ? ["#fde047", "#facc15", "#fef9c3", "#fb923c"]
            : ["#f43f5e", "#22c55e", "#facc15", "#e2e8f0"];
        this._burst(house.chimneyX, this._chimneyTop(house), 20, sparkColors, gift.golden ? 1.35 : 1);
        this._ring(house.chimneyX, this._chimneyTop(house), gift.golden ? "#fde047" : "#fda4af");
        this.audio.deliver(this.combo, perfect, gift.golden);

        if (this.combo > 0 && this.combo % 10 === 0) {
            this.score = Math.min(1000000, this.score + 250);
            if (this.hearts < CD_HEARTS) {
                this.hearts++;
                this._popup("MILK & COOKIES +1 GIFT", this.W * 0.5, this.H * 0.38, "#fef9c3", 1.25);
            } else {
                this._popup("COMBO MILESTONE +250", this.W * 0.5, this.H * 0.38, "#fef9c3", 1.25);
            }
        }

        if (this.deliveries > 0 && this.deliveries % 7 === 0) {
            this.goldenReady = true;
        }

        if (this.deliveries >= 3 && this.deliveries % 3 === 0) {
            this._shiftWind();
        }

        this._emitHud();
    };

    ChimneyDropGame.prototype._missGift = function (gift, reason) {
        this.gift = null;
        this.hearts = Math.max(0, this.hearts - 1);
        this.combo = 0;
        this.multiplier = 1;
        this.trauma = 0.75;
        this.audio.miss();
        this._popup(reason, gift.x, this.floorY - 96 * this.s, "#f87171", 0.9);
        this._burst(gift.x, Math.min(this.floorY - 20, gift.y), 12, ["#94a3b8", "#e2e8f0", "#64748b"], 0.85);
        this._emitHud();

        if (this.hearts <= 0) {
            this._triggerGameOver();
        }
    };

    ChimneyDropGame.prototype._shiftWind = function () {
        var cap = Math.min(this.W * 0.2, this.W * 0.06 + (this.deliveries - 3) * this.W * 0.012);
        this.windTarget = cdRand(-cap, cap);
        if (Math.abs(this.windTarget) < cap * 0.22) this.windTarget = 0;
        this.wind = this.windTarget;
        this.audio.windShift();
        this._popup(
            this.wind === 0 ? "CALM WINDS" : ("WIND SHIFT " + (this.wind > 0 ? "\u2192" : "\u2190")),
            this.W * 0.5,
            this.H * 0.3,
            "#7dd3fc",
            1
        );
        this._emitHud();
    };

    ChimneyDropGame.prototype._triggerGameOver = function () {
        if (this.mode === "gameover") return;
        this.mode = "gameover";
        this.runId++;
        var id = this.runId;
        this.audio.gameOver();
        this.trauma = 1;
        var self = this;
        setTimeout(function () {
            if (self.runId !== id) return;
            if (self.options.onGameOver) {
                self.options.onGameOver({
                    score: self.score,
                    maxCombo: self.maxCombo,
                    deliveries: self.deliveries
                });
            }
        }, 650);
    };

    ChimneyDropGame.prototype._popup = function (text, x, y, color, scale) {
        this.popups.push({
            text: text,
            x: x,
            y: y,
            vy: -34 * this.s,
            life: 1.25,
            color: color || "#f8fafc",
            scale: scale || 1
        });
    };

    ChimneyDropGame.prototype._burst = function (x, y, count, colors, power) {
        var p = power || 1;
        for (var i = 0; i < count; i++) {
            var angle = cdRand(0, CD_TAU);
            var speed = cdRand(40, 150) * p * this.s;
            this.sparks.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - cdRand(20, 70) * p,
                gravity: 320 * this.s,
                size: cdRand(2, 5.5) * this.s,
                color: colors[Math.floor(Math.random() * colors.length)],
                rot: cdRand(0, CD_TAU),
                spin: cdRand(-7, 7),
                life: cdRand(0.7, 1.3),
                decay: cdRand(0.9, 1.6),
                kind: "spark"
            });
        }
    };

    ChimneyDropGame.prototype._ring = function (x, y, color) {
        this.sparks.push({
            x: x,
            y: y,
            vx: 0,
            vy: 0,
            gravity: 0,
            size: 6 * this.s,
            color: color,
            rot: 0,
            spin: 0,
            life: 1,
            decay: 1.9,
            kind: "ring"
        });
    };

    ChimneyDropGame.prototype._emitHud = function () {
        if (this.options.onHud) {
            this.options.onHud({
                score: this.score,
                combo: this.combo,
                multiplier: this.multiplier,
                maxCombo: this.maxCombo,
                hearts: this.hearts,
                wind: this.wind,
                windMax: this.W * 0.2,
                goldenReady: this.goldenReady,
                deliveries: this.deliveries,
                mode: this.mode
            });
        }
    };

    // =========================================================================
    // --- Rendering ---
    // =========================================================================

    ChimneyDropGame.prototype._render = function () {
        var ctx = this.ctx;
        if (!ctx) return;
        var W = this.W;
        var H = this.H;
        var s = this.s;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.scale(this.dpr, this.dpr);

        var shake = this.trauma * this.trauma * 9;
        var shakeX = (Math.random() - 0.5) * shake;
        var shakeY = (Math.random() - 0.5) * shake;
        ctx.save();
        ctx.translate(shakeX, shakeY);

        ctx.fillStyle = this.skyGradient || "#071426";
        ctx.fillRect(-12, -12, W + 24, H + 24);

        this._drawStars(ctx);
        this._drawAurora(ctx);
        this._drawMoon(ctx);
        this._drawMountains(ctx);
        this._drawPines(ctx);
        this._drawHouses(ctx);
        this._drawSmoke(ctx);
        this._drawSnowbank(ctx);
        this._drawGift(ctx);
        this._drawSleigh(ctx);
        this._drawFlakes(ctx);
        this._drawSparks(ctx);
        this._drawPopups(ctx);
        this._drawWindMeter(ctx);

        ctx.restore();
    };

    ChimneyDropGame.prototype._drawStars = function (ctx) {
        var W = this.W;
        var H = this.H;
        for (var i = 0; i < this.stars.length; i++) {
            var st = this.stars[i];
            var tw = 0.55 + 0.45 * Math.sin(this.time * st.speed + st.phase);
            ctx.globalAlpha = tw;
            ctx.fillStyle = i % 7 === 0 ? "#bae6fd" : "#e2e8f0";
            ctx.beginPath();
            ctx.arc(st.nx * W, st.ny * H, st.r, 0, CD_TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    };

    ChimneyDropGame.prototype._drawAurora = function (ctx) {
        var W = this.W;
        var H = this.H;
        var s = this.s;
        var time = this.time;
        var ribbon = function (offset, color, alpha, amp) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = alpha;
            var grad = ctx.createLinearGradient(0, H * 0.06, 0, H * 0.52);
            grad.addColorStop(0, color);
            grad.addColorStop(0.55, color);
            grad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 34 * s;
            ctx.lineCap = "round";
            ctx.beginPath();
            for (var x = -40; x <= W + 40; x += 26) {
                var y = H * 0.18
                    + Math.sin(x * 0.006 + time * 0.22 + offset) * 28 * s * amp
                    + Math.sin(x * 0.013 - time * 0.16 + offset) * 12 * s;
                if (x === -40) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
        };
        ribbon(0, "rgba(45, 212, 191, 0.5)", 0.34, 1);
        ribbon(2.1, "rgba(168, 85, 247, 0.36)", 0.22, 0.8);
        ribbon(4.4, "rgba(56, 189, 248, 0.35)", 0.18, 0.62);
    };

    ChimneyDropGame.prototype._drawMoon = function (ctx) {
        var x = this.W * 0.83;
        var y = this.H * 0.14;
        var r = 34 * this.s;

        var glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.6);
        glow.addColorStop(0, "rgba(226, 232, 240, 0.28)");
        glow.addColorStop(0.5, "rgba(186, 230, 253, 0.1)");
        glow.addColorStop(1, "rgba(186, 230, 253, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, r * 3.6, 0, CD_TAU);
        ctx.fill();

        ctx.fillStyle = "#e8eef7";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, CD_TAU);
        ctx.fill();

        ctx.fillStyle = "rgba(148, 163, 184, 0.28)";
        ctx.beginPath();
        ctx.arc(x - r * 0.28, y - r * 0.2, r * 0.22, 0, CD_TAU);
        ctx.arc(x + r * 0.3, y + r * 0.12, r * 0.15, 0, CD_TAU);
        ctx.arc(x + r * 0.05, y + r * 0.42, r * 0.12, 0, CD_TAU);
        ctx.fill();
    };

    ChimneyDropGame.prototype._drawMountains = function (ctx) {
        var W = this.W;
        var H = this.H;
        var horizon = this.floorY - 128 * this.s;
        for (var layer = 0; layer < this.mountains.length; layer++) {
            var m = this.mountains[layer];
            var offset = (this.scrollX * m.depth) % (W + 200);
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.moveTo(-120, H);
            for (var x = -120; x <= W + 120; x += 30) {
                var wx = x + offset;
                var y = horizon
                    - Math.sin(wx * 0.0042 + m.seed) * 34 * this.s * m.height
                    - Math.sin(wx * 0.011 + m.seed * 1.7) * 18 * this.s;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(W + 120, H);
            ctx.closePath();
            ctx.fill();
        }
    };

    ChimneyDropGame.prototype._drawPines = function (ctx) {
        var W = this.W;
        var horizon = this.floorY - 118 * this.s;
        for (var layer = 0; layer < 2; layer++) {
            var offset = (this.scrollX * (0.16 + layer * 0.1)) % (W + 120);
            ctx.fillStyle = layer === 0 ? "rgba(8, 24, 34, 0.82)" : "rgba(9, 30, 40, 0.94)";
            for (var i = 0; i < this.pines.length; i++) {
                var p = this.pines[i];
                if (p.layer !== layer) continue;
                var x = p.nx * W - offset;
                if (x < -60) x += W + 120;
                if (x > W + 60) x -= W + 120;
                var h = p.h * this.s * (layer === 0 ? 0.72 : 1);
                var baseY = horizon + p.yOff * this.s;
                var w = h * 0.42;
                ctx.beginPath();
                ctx.moveTo(x, baseY - h);
                ctx.lineTo(x - w, baseY);
                ctx.lineTo(x + w, baseY);
                ctx.closePath();
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(x, baseY - h * 0.62);
                ctx.lineTo(x - w * 1.15, baseY);
                ctx.lineTo(x + w * 1.15, baseY);
                ctx.closePath();
                ctx.fill();
            }
        }
    };

    ChimneyDropGame.prototype._drawHouses = function (ctx) {
        for (var i = 0; i < this.houses.length; i++) {
            this._drawHouse(ctx, this.houses[i]);
        }
    };

    ChimneyDropGame.prototype._drawHouse = function (ctx, h) {
        var s = this.s;
        var floorY = this.floorY;
        var x = h.x;
        var w = h.width;
        var eave = floorY - h.height;
        var apex = eave - h.roofRise;

        // Soft ground shadow.
        ctx.fillStyle = "rgba(2, 8, 16, 0.32)";
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, floorY + 2, w * 0.56, 7 * s, 0, 0, CD_TAU);
        ctx.fill();

        // Walls.
        ctx.fillStyle = h.wall;
        cdRoundRect(ctx, x, eave, w, h.height + 4, 4 * s);
        ctx.fill();

        // Timber detail.
        ctx.strokeStyle = "rgba(255, 236, 210, 0.09)";
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, eave);
        ctx.lineTo(x + w * 0.5, floorY);
        ctx.moveTo(x, eave + h.height * 0.55);
        ctx.lineTo(x + w, eave + h.height * 0.55);
        ctx.stroke();

        // Windows with warm flicker.
        var winY = eave + h.height * 0.24;
        var winW = w * 0.19;
        var winH = winW * 0.92;
        var flicker = 0.82 + 0.18 * Math.sin(this.time * 2.3 + h.seed);
        var glow = ctx.createRadialGradient(x + w * 0.5, winY + winH * 0.5, 2, x + w * 0.5, winY + winH * 0.5, w * 0.7);
        glow.addColorStop(0, "rgba(253, 186, 116, " + (0.22 * flicker) + ")");
        glow.addColorStop(1, "rgba(253, 186, 116, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x + w * 0.5, winY + winH * 0.5, w * 0.7, 0, CD_TAU);
        ctx.fill();

        var windowXs = [x + w * 0.2, x + w * 0.61];
        for (var wi = 0; wi < 2; wi++) {
            ctx.fillStyle = "rgba(255, 205, 122, " + flicker + ")";
            cdRoundRect(ctx, windowXs[wi], winY, winW, winH, 1.5 * s);
            ctx.fill();
            ctx.strokeStyle = "rgba(74, 47, 29, 0.8)";
            ctx.lineWidth = 1.4 * s;
            ctx.beginPath();
            ctx.moveTo(windowXs[wi] + winW * 0.5, winY);
            ctx.lineTo(windowXs[wi] + winW * 0.5, winY + winH);
            ctx.moveTo(windowXs[wi], winY + winH * 0.5);
            ctx.lineTo(windowXs[wi] + winW, winY + winH * 0.5);
            ctx.stroke();
        }

        // Door and wreath.
        var doorW = w * 0.17;
        var doorH = h.height * 0.34;
        var doorX = x + w * 0.5 - doorW * 0.5;
        var doorY = floorY - doorH;
        ctx.fillStyle = "#241c20";
        cdRoundRect(ctx, doorX, doorY, doorW, doorH, doorW * 0.3);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 220, 160, 0.35)";
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.arc(doorX + doorW * 0.5, doorY + doorH * 0.38, doorW * 0.24, 0, CD_TAU);
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(doorX + doorW * 0.5, doorY + doorH * 0.38 + doorW * 0.24, doorW * 0.06, 0, CD_TAU);
        ctx.fill();

        // Roof.
        ctx.fillStyle = h.roof;
        ctx.beginPath();
        ctx.moveTo(x - 8 * s, eave + 3 * s);
        ctx.lineTo(x + w * 0.5, apex);
        ctx.lineTo(x + w + 8 * s, eave + 3 * s);
        ctx.closePath();
        ctx.fill();

        // Moonlit snow cap on the roof.
        ctx.strokeStyle = "rgba(226, 238, 252, 0.88)";
        ctx.lineWidth = 7 * s;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(x - 5 * s, eave + 1 * s);
        ctx.lineTo(x + w * 0.5, apex - 1 * s);
        ctx.lineTo(x + w + 5 * s, eave + 1 * s);
        ctx.stroke();

        // Snow drift at the eave.
        ctx.fillStyle = "rgba(226, 238, 252, 0.9)";
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, eave + 2 * s, w * 0.52, 3.2 * s, 0, 0, Math.PI);
        ctx.fill();

        // Chimney.
        var cx = h.chimneyX;
        var cw = h.chimneyWidth;
        var roofY = this._roofYAt(h, cx);
        var top = roofY - h.chimneyHeight;
        ctx.fillStyle = "#4a3036";
        ctx.fillRect(cx - cw * 0.5, top, cw, roofY - top + 10 * s);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
        ctx.lineWidth = 1;
        for (var brick = 1; brick < 4; brick++) {
            var by = top + (roofY - top) * (brick / 4);
            ctx.beginPath();
            ctx.moveTo(cx - cw * 0.5, by);
            ctx.lineTo(cx + cw * 0.5, by);
            ctx.stroke();
        }

        // Chimney cap and snow.
        ctx.fillStyle = "#3a252b";
        cdRoundRect(ctx, cx - cw * 0.58, top - 5 * s, cw * 1.16, 5 * s, 1.5 * s);
        ctx.fill();
        ctx.fillStyle = "rgba(226, 238, 252, 0.95)";
        cdRoundRect(ctx, cx - cw * 0.54, top - 8 * s, cw * 1.08, 3 * s, 1.5 * s);
        ctx.fill();

        // Open chimney mouth with a warm inner glow, brighter when a gift is overhead.
        var hover = this.gift && Math.abs(this.gift.x - cx) <= cw * 1.4;
        var mouthGlow = ctx.createRadialGradient(cx, top + 2 * s, 1, cx, top + 2 * s, cw * (hover ? 1.6 : 0.9));
        mouthGlow.addColorStop(0, hover ? "rgba(253, 224, 71, 0.65)" : "rgba(253, 186, 116, 0.28)");
        mouthGlow.addColorStop(1, "rgba(253, 186, 116, 0)");
        ctx.fillStyle = mouthGlow;
        ctx.beginPath();
        ctx.arc(cx, top + 2 * s, cw * (hover ? 1.6 : 0.9), 0, CD_TAU);
        ctx.fill();

        ctx.fillStyle = "#120b10";
        ctx.beginPath();
        ctx.ellipse(cx, top - 1 * s, cw * 0.4, 3.4 * s, 0, 0, CD_TAU);
        ctx.fill();

        // Festive string lights along the eave.
        if (h.lights) {
            var colors = ["#facc15", "#f43f5e", "#22c55e", "#38bdf8"];
            for (var li = 0; li < 6; li++) {
                var lx = x + w * (0.08 + li * 0.17);
                var ly = eave + 5 * s + Math.sin(this.time * 2 + li + h.seed) * 1.2 * s;
                ctx.fillStyle = colors[li % colors.length];
                ctx.globalAlpha = 0.7 + 0.3 * Math.sin(this.time * 3 + li);
                ctx.beginPath();
                ctx.arc(lx, ly, 1.7 * s, 0, CD_TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
    };

    ChimneyDropGame.prototype._drawSmoke = function (ctx) {
        for (var i = 0; i < this.smoke.length; i++) {
            var p = this.smoke[i];
            ctx.globalAlpha = Math.max(0, p.life) * 0.24;
            ctx.fillStyle = "#cbd5e1";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, CD_TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    };

    ChimneyDropGame.prototype._drawSnowbank = function (ctx) {
        var W = this.W;
        var floorY = this.floorY;
        var s = this.s;
        ctx.fillStyle = "rgba(203, 219, 240, 0.22)";
        ctx.beginPath();
        ctx.moveTo(-20, floorY + 20);
        for (var x = -20; x <= W + 20; x += 40) {
            var y = floorY - 2 + Math.sin((x + this.scrollX * 0.4) * 0.03) * 3 * s;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(W + 20, floorY + 20);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(226, 238, 252, 0.55)";
        ctx.beginPath();
        ctx.ellipse(W * 0.1, floorY + 2, 60 * s, 12 * s, 0, 0, CD_TAU);
        ctx.ellipse(W * 0.9, floorY + 4, 80 * s, 14 * s, 0, 0, CD_TAU);
        ctx.fill();
    };

    ChimneyDropGame.prototype._drawGift = function (ctx) {
        if (!this.gift) return;
        var g = this.gift;
        var s = this.s;
        var size = g.size;
        var half = size * 0.5;

        // Fall trail.
        ctx.strokeStyle = g.golden ? "rgba(253, 224, 71, 0.42)" : "rgba(248, 113, 113, 0.28)";
        ctx.lineWidth = 2 * s;
        ctx.setLineDash([3 * s, 6 * s]);
        ctx.beginPath();
        ctx.moveTo(g.x, g.y - size * 0.65);
        ctx.lineTo(g.x - g.vx * 0.035, g.y - size * 1.9);
        ctx.stroke();
        ctx.setLineDash([]);

        // Predicted landing guide.
        var fall = Math.max(0.25, this.floorY - 150 * s - g.y);
        var t = (-g.vy + Math.sqrt(Math.max(0, g.vy * g.vy + 2 * this.H * 2.55 * fall))) / (this.H * 2.55);
        var predX = g.x + g.vx * t;
        var guideY = this.floorY - 128 * s;
        ctx.strokeStyle = g.golden ? "rgba(253, 224, 71, 0.30)" : "rgba(125, 211, 252, 0.28)";
        ctx.lineWidth = 1.4 * s;
        ctx.setLineDash([2 * s, 8 * s]);
        ctx.beginPath();
        ctx.moveTo(g.x, g.y + half);
        ctx.lineTo(predX, guideY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(predX, guideY, 7 * s + Math.sin(this.time * 8) * 1.5 * s, 0, CD_TAU);
        ctx.stroke();

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);

        if (g.golden) {
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 18 * s;
        }

        var boxGrad = ctx.createLinearGradient(-half, -half, half, half);
        if (g.golden) {
            boxGrad.addColorStop(0, "#fef08a");
            boxGrad.addColorStop(0.5, "#facc15");
            boxGrad.addColorStop(1, "#d97706");
        } else {
            boxGrad.addColorStop(0, "#f43f5e");
            boxGrad.addColorStop(0.55, "#dc2626");
            boxGrad.addColorStop(1, "#991b1b");
        }
        ctx.fillStyle = boxGrad;
        cdRoundRect(ctx, -half, -half, size, size, 3 * s);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = g.golden ? "#fff7ed" : "#fde68a";
        ctx.fillRect(-size * 0.08, -half, size * 0.16, size);
        ctx.fillRect(-half, -size * 0.08, size, size * 0.16);

        // Ribbon bow.
        ctx.beginPath();
        ctx.ellipse(-size * 0.16, -half - 1.5 * s, size * 0.16, size * 0.1, -0.5, 0, CD_TAU);
        ctx.ellipse(size * 0.16, -half - 1.5 * s, size * 0.16, size * 0.1, 0.5, 0, CD_TAU);
        ctx.fill();

        ctx.restore();
    };

    ChimneyDropGame.prototype._drawSleigh = function (ctx) {
        var s = this.s;
        var bob = Math.sin(this.time * 2.1) * 3 * s;
        var x = this.sleigh.x;
        var y = this.sleigh.y + bob;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);

        // Moon glow behind the sleigh.
        var glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 92);
        glow.addColorStop(0, "rgba(248, 113, 113, 0.13)");
        glow.addColorStop(1, "rgba(248, 113, 113, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 92, 0, CD_TAU);
        ctx.fill();

        // Harness lines to the reindeer.
        ctx.strokeStyle = "rgba(226, 232, 240, 0.32)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(32, 6);
        ctx.quadraticCurveTo(72, 10, 106, 2);
        ctx.moveTo(34, 2);
        ctx.quadraticCurveTo(74, 2, 108, -10);
        ctx.stroke();

        this._drawReindeer(ctx, 112, -10, 0.9, 0);
        this._drawReindeer(ctx, 154, -2, 0.78, 1.6);

        // Runner.
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-6, 22);
        ctx.quadraticCurveTo(16, 30, 44, 22);
        ctx.quadraticCurveTo(58, 18, 66, 24);
        ctx.stroke();
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(20, 15);
        ctx.lineTo(20, 24);
        ctx.moveTo(44, 13);
        ctx.lineTo(44, 22);
        ctx.stroke();

        // Sleigh body.
        var bodyGrad = ctx.createLinearGradient(0, -12, 0, 22);
        bodyGrad.addColorStop(0, "#ef4444");
        bodyGrad.addColorStop(1, "#991b1b");
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(-22, -8);
        ctx.quadraticCurveTo(2, -16, 34, -8);
        ctx.quadraticCurveTo(48, -4, 54, 6);
        ctx.lineTo(50, 18);
        ctx.quadraticCurveTo(18, 26, -14, 18);
        ctx.quadraticCurveTo(-26, 8, -22, -8);
        ctx.closePath();
        ctx.fill();

        // Gold trim.
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, 15);
        ctx.quadraticCurveTo(16, 23, 48, 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-18, 1);
        ctx.quadraticCurveTo(6, -6, 36, 0);
        ctx.stroke();

        // Gift sack.
        ctx.fillStyle = "#7c2d12";
        ctx.beginPath();
        ctx.ellipse(-18, -3, 13, 16, -0.2, 0, CD_TAU);
        ctx.fill();
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-27, -10);
        ctx.quadraticCurveTo(-18, -15, -9, -9);
        ctx.stroke();

        // Santa.
        ctx.fillStyle = "#e05252";
        ctx.beginPath();
        ctx.ellipse(22, -18, 10, 13, -0.12, 0, CD_TAU);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.ellipse(24, -10, 7.5, 6.5, 0.1, 0, CD_TAU);
        ctx.fill();
        ctx.fillStyle = "#f2c9a0";
        ctx.beginPath();
        ctx.arc(26, -19, 5.2, 0, CD_TAU);
        ctx.fill();
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(20, -24);
        ctx.quadraticCurveTo(28, -34, 34, -23);
        ctx.quadraticCurveTo(28, -25, 20, -24);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(34, -24, 2.4, 0, CD_TAU);
        ctx.fill();

        // Santa's mitt.
        ctx.fillStyle = "#f2c9a0";
        ctx.beginPath();
        ctx.arc(31, 0, 2.6, 0, CD_TAU);
        ctx.fill();

        ctx.restore();

        // A soft warm halo around the sleigh.
        var halo = ctx.createRadialGradient(x, y, 8 * s, x, y, 110 * s);
        halo.addColorStop(0, "rgba(254, 240, 138, 0.08)");
        halo.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, 110 * s, 0, CD_TAU);
        ctx.fill();
    };

    ChimneyDropGame.prototype._drawReindeer = function (ctx, x, y, scale, phase) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        var leg = Math.sin(this.time * 6 + phase) * 4;
        ctx.strokeStyle = "#1e293b";
        ctx.fillStyle = "#1e293b";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";

        // Legs.
        ctx.beginPath();
        ctx.moveTo(-6, 6);
        ctx.lineTo(-8 + leg, 22);
        ctx.moveTo(4, 6);
        ctx.lineTo(6 - leg, 22);
        ctx.stroke();

        // Body and head.
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 7, -0.08, 0, CD_TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(14, -8, 5.5, 3.6, -0.35, 0, CD_TAU);
        ctx.fill();

        // Antlers.
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(13, -11);
        ctx.lineTo(10, -19);
        ctx.lineTo(7, -21);
        ctx.moveTo(11, -16);
        ctx.lineTo(14, -18);
        ctx.moveTo(15, -12);
        ctx.lineTo(19, -20);
        ctx.lineTo(22, -21);
        ctx.moveTo(18, -16);
        ctx.lineTo(16, -19);
        ctx.stroke();

        // Red nose.
        ctx.fillStyle = "#f87171";
        ctx.beginPath();
        ctx.arc(19, -7, 1.5, 0, CD_TAU);
        ctx.fill();
        ctx.restore();
    };

    ChimneyDropGame.prototype._drawFlakes = function (ctx) {
        for (var i = 0; i < this.flakes.length; i++) {
            var f = this.flakes[i];
            ctx.globalAlpha = f.alpha;
            ctx.fillStyle = "#f8fafc";
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, CD_TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    };

    ChimneyDropGame.prototype._drawSparks = function (ctx) {
        for (var i = 0; i < this.sparks.length; i++) {
            var sp = this.sparks[i];
            ctx.globalAlpha = Math.max(0, sp.life);
            if (sp.kind === "ring") {
                ctx.strokeStyle = sp.color;
                ctx.lineWidth = 2.5 * this.s;
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, (1 - sp.life) * 58 * this.s + 5, 0, CD_TAU);
                ctx.stroke();
            } else {
                ctx.fillStyle = sp.color;
                ctx.save();
                ctx.translate(sp.x, sp.y);
                ctx.rotate(sp.rot);
                ctx.fillRect(-sp.size * 0.5, -sp.size * 0.5, sp.size, sp.size * 0.7);
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1;
    };

    ChimneyDropGame.prototype._drawPopups = function (ctx) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (var i = 0; i < this.popups.length; i++) {
            var p = this.popups[i];
            var alpha = Math.min(1, p.life * 1.8);
            ctx.globalAlpha = alpha;
            ctx.font = "800 " + Math.round(15 * this.s * p.scale) + "px system-ui, sans-serif";
            ctx.lineWidth = 4 * this.s;
            ctx.strokeStyle = "rgba(4, 10, 24, 0.75)";
            ctx.strokeText(p.text, p.x, p.y);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, p.y);
        }
        ctx.globalAlpha = 1;
    };

    ChimneyDropGame.prototype._drawWindMeter = function (ctx) {
        var W = this.W;
        var s = this.s;
        var max = Math.max(1, W * 0.2);
        var strength = Math.min(1, Math.abs(this.wind) / max);
        var x = W - 84 * s;
        var y = 24 * s;

        ctx.save();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = "700 " + Math.round(10 * s) + "px system-ui, sans-serif";
        ctx.fillStyle = "rgba(148, 197, 232, 0.8)";
        ctx.fillText("WIND", x - 12 * s, y);

        ctx.translate(x, y);
        if (this.wind < 0) ctx.scale(-1, 1);
        var dir = this.wind === 0 ? 0 : 1;
        ctx.strokeStyle = dir ? "rgba(125, 211, 252, " + (0.4 + strength * 0.55) + ")" : "rgba(125, 211, 252, 0.22)";
        ctx.lineWidth = 1.6 * s;
        ctx.lineCap = "round";
        var bars = 1 + Math.round(strength * 3);
        for (var i = 0; i < bars; i++) {
            var bx = i * 5 * s;
            ctx.beginPath();
            ctx.moveTo(bx, -3 * s);
            ctx.lineTo(bx + 4 * s, 0);
            ctx.lineTo(bx, 3 * s);
            ctx.stroke();
        }
        ctx.restore();
    };

    window.ChimneyDropGame = ChimneyDropGame;

    // =========================================================================
    // --- Host Wiring ---
    // =========================================================================

    var cdStage = document.getElementById("chimney-stage");
    var cdViewport = document.getElementById("chimney-viewport");
    var cdCanvas = document.getElementById("chimney-canvas");
    var cdStartOverlay = document.getElementById("chimney-start-overlay");
    var cdOverOverlay = document.getElementById("chimney-over-overlay");
    var cdStartBtn = document.getElementById("chimney-start-btn");
    var cdAgainBtn = document.getElementById("chimney-again-btn");
    var cdRestartBtn = document.getElementById("chimney-btn-restart");

    var cdRecordBanner = document.getElementById("chimney-record-banner");
    var cdOverBadge = document.getElementById("chimney-over-badge");
    var cdOverTitle = document.getElementById("chimney-over-title");
    var cdOverScore = document.getElementById("chimney-over-score");
    var cdOverCombo = document.getElementById("chimney-over-combo");
    var cdOverDelivered = document.getElementById("chimney-over-delivered");
    var cdOverRank = document.getElementById("chimney-over-rank");
    var cdSaveStatus = document.getElementById("chimney-save-status");

    var cdHudScore = document.getElementById("cd-hud-score");
    var cdHudCombo = document.getElementById("cd-hud-combo");
    var cdHudHearts = document.getElementById("cd-hud-hearts");
    var cdHudWind = document.getElementById("cd-hud-wind");
    var cdGoldenPill = document.getElementById("cd-golden-pill");

    var cdGame = null;
    var cdState = {
        active: false,
        running: false,
        mode: "idle",
        score: 0,
        maxCombo: 0,
        deliveries: 0,
        leaderboard: null,
        bestScore: 0,
        myRank: 0
    };

    function cdFormatWind(value) {
        if (!value || Math.abs(value) < 2) return "calm";
        return (value > 0 ? "\u2192 " : "\u2190 ") + Math.round(Math.abs(value));
    }

    function cdSyncHud(payload) {
        cdState.score = payload.score || 0;
        cdState.maxCombo = payload.maxCombo || cdState.maxCombo || 0;
        cdState.deliveries = payload.deliveries || 0;
        cdState.mode = payload.mode || cdState.mode;

        if (cdHudScore) cdHudScore.textContent = String(cdState.score);
        if (cdHudCombo) cdHudCombo.textContent = "\u00d7" + (payload.multiplier || 1);
        if (cdHudHearts) {
            var hearts = Math.max(0, Math.min(CD_HEARTS, payload.hearts || 0));
            cdHudHearts.textContent = "\u2665".repeat(hearts) + "\u2661".repeat(CD_HEARTS - hearts);
        }
        if (cdHudWind) cdHudWind.textContent = cdFormatWind(payload.wind || 0);
        if (cdGoldenPill) cdGoldenPill.hidden = !payload.goldenReady;
    }

    function cdEnsureGame() {
        if (!cdViewport || !cdCanvas) return null;
        if (cdGame) return cdGame;

        cdGame = new ChimneyDropGame(cdViewport, cdCanvas, {
            muted: (typeof muted !== "undefined" ? muted : false),
            onHud: function (payload) {
                cdSyncHud(payload);
            },
            onGameOver: function (payload) {
                cdHandleEnd(payload);
            }
        });

        if (cdState.leaderboard && cdState.leaderboard.myRecord) {
            cdState.bestScore = cdState.leaderboard.myRecord.bestScore || 0;
            cdState.myRank = cdState.leaderboard.myRecord.rank || 0;
        }
        return cdGame;
    }

    function cdStartGame() {
        var g = cdEnsureGame();
        if (!g) return;
        if (cdStartOverlay) cdStartOverlay.hidden = true;
        if (cdOverOverlay) cdOverOverlay.hidden = true;
        cdState.running = true;
        g.setMuted(typeof muted !== "undefined" ? muted : false);
        g.start();
        if (cdStage) cdStage.hidden = false;
    }

    function cdPause() {
        if (cdGame) cdGame.pause();
        cdState.active = false;
        cdState.running = false;
    }

    function cdResume() {
        if (!cdGame) return;
        cdGame.resize();
        if (!cdGame.paused && cdGame.rafId) return;
        cdGame.resume();
    }

    function cdDrop() {
        if (cdGame) return cdGame.dropGift();
        return false;
    }

    async function cdHandleEnd(payload) {
        if (!cdState.active) return;
        cdState.running = false;
        cdState.mode = "gameover";
        var score = Math.max(0, Math.min(1000000, payload.score || 0));
        var maxCombo = Math.max(0, Math.min(score, payload.maxCombo || 0));
        var delivered = Math.max(0, payload.deliveries || 0);

        if (cdOverTitle) cdOverTitle.textContent = "Delivery Run Over";
        if (cdOverBadge) cdOverBadge.textContent = "NORTH POLE REPORT";
        if (cdOverScore) cdOverScore.textContent = score.toLocaleString();
        if (cdOverCombo) cdOverCombo.textContent = "\u00d7" + maxCombo;
        if (cdOverDelivered) cdOverDelivered.textContent = String(delivered);
        if (cdOverRank) cdOverRank.textContent = cdState.myRank ? "#" + cdState.myRank : "\u2014";
        if (cdSaveStatus) cdSaveStatus.textContent = "Saving score\u2026";
        if (cdRecordBanner) cdRecordBanner.hidden = true;
        if (cdOverOverlay) cdOverOverlay.hidden = false;

        try {
            var res = await submitScore("chimney-drop", score, maxCombo);
            if (res) {
                cdState.leaderboard = res.leaderboard || cdState.leaderboard;
                cdState.bestScore = res.bestScore || cdState.bestScore;
                cdState.myRank = res.rank || cdState.myRank;
                if (cdOverRank) cdOverRank.textContent = res.rank ? "#" + res.rank : "\u2014";
                if (cdRecordBanner) cdRecordBanner.hidden = !res.isNewBest;
                if (cdSaveStatus) {
                    cdSaveStatus.textContent = res.isNewBest
                        ? "New personal record recorded!"
                        : "Score submitted.";
                }
            }
        } catch (e) {
            if (cdSaveStatus) cdSaveStatus.textContent = "Could not save score.";
        }
    }

    if (cdStartBtn) {
        cdStartBtn.addEventListener("click", function () {
            cdStartGame();
        });
    }
    if (cdAgainBtn) {
        cdAgainBtn.addEventListener("click", function () {
            cdStartGame();
        });
    }
    if (cdRestartBtn) {
        cdRestartBtn.addEventListener("click", function () {
            cdStartGame();
        });
    }

    window.McWutGames.chimneyDrop = {
        ChimneyDropGame: ChimneyDropGame,
        state: cdState,
        getGame: function () { return cdGame; },
        ensureGame: cdEnsureGame,
        startGame: cdStartGame,
        pause: cdPause,
        resume: cdResume,
        resize: function () { if (cdGame) cdGame.resize(); },
        drop: cdDrop,
        setMuted: function (m) { if (cdGame) cdGame.setMuted(m); }
    };

    window.cdState = cdState;
    window.cdEnsureGame = cdEnsureGame;
    window.cdStartGame = cdStartGame;
    window.cdPause = cdPause;
    window.cdResume = cdResume;
    window.cdResize = function () { if (cdGame) cdGame.resize(); };
    window.cdDrop = cdDrop;
    window.cdSetMuted = function (m) { if (cdGame) cdGame.setMuted(m); };

    try {
        Object.defineProperty(window, "cdGame", {
            get: function () { return cdGame; },
            set: function (v) { cdGame = v; },
            configurable: true
        });
    } catch (e) {
        window.cdGame = cdGame;
    }

    // Keep the canvas in step with orientation changes, but only while the
    // stage owns the screen so the hub can lay itself out undisturbed.
    var cdResizeQueued = false;
    window.addEventListener("resize", function () {
        if (!cdState.active || !cdGame || cdResizeQueued) return;
        cdResizeQueued = true;
        window.requestAnimationFrame(function () {
            cdResizeQueued = false;
            if (cdState.active) cdResize();
        });
    });
})();
