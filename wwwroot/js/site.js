(function () {
    var pick = document.querySelector(".color-pick");
    var hex = document.getElementById("color-hex");
    if (pick && hex) {
        pick.addEventListener("input", function () {
            hex.textContent = pick.value;
        });
    }

    function applyTheme(dark) {
        if (dark) {
            document.documentElement.setAttribute("data-theme", "dark");
        } else {
            document.documentElement.removeAttribute("data-theme");
        }
        document.querySelectorAll("[data-theme-value]").forEach(function (btn) {
            var on = (btn.getAttribute("data-theme-value") === "dark") === dark;
            btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
    }

    var savedDark = false;
    try {
        savedDark = localStorage.getItem("mcwut-theme") === "dark";
    } catch (e) { }
    applyTheme(savedDark);

    document.querySelectorAll("[data-theme-value]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var dark = btn.getAttribute("data-theme-value") === "dark";
            applyTheme(dark);
            try {
                if (dark) {
                    localStorage.setItem("mcwut-theme", "dark");
                } else {
                    localStorage.removeItem("mcwut-theme");
                }
            } catch (e) { }
        });
    });

    var button = document.getElementById("rail-toggle");
    if (!button) {
        return;
    }

    function paint(icons) {
        document.documentElement.classList.toggle("is-rail", icons);
        button.setAttribute("aria-pressed", icons ? "true" : "false");
        var label = icons ? "Show names" : "Icons only";
        button.title = label;
        button.setAttribute("aria-label", label);
    }

    paint(document.documentElement.classList.contains("is-rail"));

    button.addEventListener("click", function () {
        var icons = !document.documentElement.classList.contains("is-rail");
        paint(icons);
        try {
            localStorage.setItem("mcwut-nav", icons ? "icons" : "names");
        } catch (e) { }
    });
})();

window.mcwut = window.mcwut || {
    csrfToken: function () {
        var meta = document.querySelector('meta[name="request-verification-token"]');
        return meta ? meta.getAttribute("content") : "";
    },
    headers: function (extra) {
        return Object.assign({
            "RequestVerificationToken": (window.mcwut.csrfToken ? window.mcwut.csrfToken() : ""),
            "Accept": "application/json"
        }, extra || {});
    },
    api: async function (url, options) {
        var response = await fetch(url, options);
        if (response.status === 204) {
            return null;
        }
        var text = await response.text();
        var data = null;
        if (text) {
            try {
                data = JSON.parse(text);
            } catch (err) {
                if (response.ok) {
                    throw err;
                }
            }
        }
        if (!response.ok) {
            var message = data && (data.error || data.title) ? (data.error || data.title) : "Request failed (" + response.status + ")";
            throw new Error(message);
        }
        return data;
    },
    esc: function (value) {
        return String(value ?? "").replace(/[&<>"']/g, function (ch) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "\"": "&quot;",
                "'": "&#39;"
            }[ch];
        });
    },
    sameId: function (a, b) {
        return String(a || "").toLowerCase() === String(b || "").toLowerCase();
    },
    safeColor: function (value) {
        var color = String(value || "").trim().toLowerCase();
        return /^#[0-9a-f]{6}$/.test(color) ? color : "#0b1f3a";
    },
    pillInk: function (color) {
        var hex = window.mcwut.safeColor(color).slice(1);
        var r = parseInt(hex.slice(0, 2), 16);
        var g = parseInt(hex.slice(2, 4), 16);
        var b = parseInt(hex.slice(4, 6), 16);
        return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? "#0b1f3a" : "#ffffff";
    },
    formatSize: function (bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    },
    formatExpiry: function (iso) {
        if (!iso) {
            return "Forever";
        }
        var when = new Date(iso);
        return when.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    },
    _audioCtx: null,
    playChime: function (kind, themeOverride) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try {
            if (!window.mcwut._audioCtx) {
                window.mcwut._audioCtx = new Ctx();
            }
            var ctx = window.mcwut._audioCtx;
            if (ctx.state === "suspended") {
                ctx.resume().catch(function () {});
            }
            var theme = themeOverride || document.body.getAttribute("data-chime") || "classic";
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (kind === "send") {
                osc.type = "sine";
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                return;
            }

            if (theme === "soft-bell" || theme === "arcade-8bit") {
                // Pure crystal bell: soft sine chime with high shimmer
                osc.type = "sine";
                osc.frequency.setValueAtTime(880, now); // A5
                osc.frequency.setValueAtTime(1318.51, now + 0.07); // E6
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
                osc.start(now);
                osc.stop(now + 0.32);
            } else if (theme === "acoustic-wood" || theme === "voxel-pop") {
                // Warm acoustic marimba / wooden tap
                osc.type = "triangle";
                osc.frequency.setValueAtTime(440, now); // A4
                osc.frequency.exponentialRampToValueAtTime(370, now + 0.09);
                gain.gain.setValueAtTime(0.09, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
                osc.start(now);
                osc.stop(now + 0.14);
            } else if (theme === "executive-pulse" || theme === "court-buzzer") {
                // Executive discrete pulse: subtle two-tone sine
                osc.type = "sine";
                osc.frequency.setValueAtTime(659.25, now); // E5
                osc.frequency.setValueAtTime(783.99, now + 0.08); // G5
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                osc.start(now);
                osc.stop(now + 0.22);
            } else if (theme === "minimal-tap" || theme === "dojo-gong") {
                // Minimalist studio tick: discrete subtle tap
                osc.type = "triangle";
                osc.frequency.setValueAtTime(523.25, now); // C5
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                osc.start(now);
                osc.stop(now + 0.06);
            } else {
                // Classic studio chime: warm harmonic interval (D5 to A5)
                osc.type = "sine";
                osc.frequency.setValueAtTime(587.33, now); // D5
                osc.frequency.setValueAtTime(880, now + 0.08); // A5
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
                osc.start(now);
                osc.stop(now + 0.26);
            }
        } catch (e) {}
    },
    toast: function (text, options) {
        if (!text) return null;
        options = options || {};
        var kind = options.kind || "info";
        var duration = typeof options.duration === "number" ? options.duration : 2800;

        var host = document.getElementById("mcwut-toast-host");
        if (!host) {
            host = document.createElement("div");
            host.id = "mcwut-toast-host";
            host.className = "mcwut-toast-host";
            host.setAttribute("aria-live", "polite");
            host.setAttribute("role", "status");
            document.body.appendChild(host);
        }

        while (host.children.length >= 3) {
            host.removeChild(host.firstElementChild);
        }

        var el = document.createElement("div");
        el.className = "mcwut-toast is-" + kind;

        var iconSvg = options.icon;
        if (!iconSvg && window.mcwutIcon) {
            if (kind === "ok") iconSvg = window.mcwutIcon("spark");
            else if (kind === "warn" || kind === "err") iconSvg = window.mcwutIcon("activity");
            else if (kind === "info") iconSvg = window.mcwutIcon("bell");
        }

        var iconHtml = iconSvg
            ? '<span class="mcwut-toast-icon" aria-hidden="true">' + iconSvg + '</span>'
            : "";

        el.innerHTML = iconHtml + '<span class="mcwut-toast-text">' + window.mcwut.esc(text) + '</span>';

        var dismissed = false;
        function dismiss() {
            if (dismissed) return;
            dismissed = true;
            el.classList.add("is-leaving");
            setTimeout(function () {
                if (el.parentNode === host) {
                    host.removeChild(el);
                }
            }, 180);
        }

        el.addEventListener("click", dismiss);
        host.appendChild(el);

        if (duration > 0) {
            setTimeout(dismiss, duration);
        }
        return el;
    }
};

// --- Subtle Antigravity-Inspired Ambient Snowfall (Games Hub & Gift Lists only) ---
(function () {
    "use strict";

    var hubView = document.getElementById("game-hub-view");
    var giftsPage = document.getElementById("gifts-page");
    if (!hubView && !giftsPage) {
        return;
    }

    var STORAGE_KEY = "mcwut-xmas-snow";
    var prefersReduced = false;
    try {
        prefersReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {}

    var savedPref = null;
    try {
        savedPref = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}

    var enabled = savedPref === "on" ? true : (savedPref === "off" ? false : !prefersReduced);
    var canvas = null;
    var ctx = null;
    var flakes = [];
    var rafId = 0;
    var lastTs = 0;
    var viewW = 0;
    var viewH = 0;
    var dpr = 1;

    function isSceneEligible() {
        if (!enabled || document.hidden) return false;
        if (giftsPage) return true;
        if (hubView && !hubView.hidden) return true;
        return false;
    }

    function updateDomState() {
        document.documentElement.setAttribute("data-snow", enabled ? "on" : "off");
        var btns = document.querySelectorAll("[data-snow-toggle]");
        for (var i = 0; i < btns.length; i++) {
            btns[i].setAttribute("aria-pressed", enabled ? "true" : "false");
            var lbl = enabled ? "Hide winter snow" : "Show winter snow";
            btns[i].title = lbl;
            btns[i].setAttribute("aria-label", lbl);
        }
    }

    function seedFlakes() {
        var count = Math.max(22, Math.min(42, Math.round((viewW * viewH) / 28000)));
        flakes = [];
        for (var i = 0; i < count; i++) {
            flakes.push({
                x: Math.random() * viewW,
                y: Math.random() * viewH,
                r: 0.85 + Math.random() * 1.45,
                vy: 11 + Math.random() * 18,
                vx: (Math.random() - 0.5) * 7,
                swayAmp: 6 + Math.random() * 12,
                swayFreq: 0.35 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.22 + Math.random() * 0.44
            });
        }
    }

    function resizeCanvas() {
        if (!canvas) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        var nextW = window.innerWidth || document.documentElement.clientWidth || 1024;
        var nextH = window.innerHeight || document.documentElement.clientHeight || 768;
        if (nextW === viewW && nextH === viewH && canvas.width === Math.floor(nextW * dpr)) {
            return;
        }
        viewW = nextW;
        viewH = nextH;
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
        if (flakes.length === 0) {
            seedFlakes();
        }
    }

    function ensureCanvas() {
        if (canvas) return;
        canvas = document.createElement("canvas");
        canvas.className = "xmas-snow-canvas";
        canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas);
        ctx = canvas.getContext("2d");
        resizeCanvas();
        seedFlakes();
        window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    function step(ts) {
        if (!isSceneEligible()) {
            rafId = 0;
            if (canvas) canvas.style.opacity = "0";
            return;
        }
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;

        if (ctx && viewW > 0 && viewH > 0) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, viewW, viewH);

            var isDark = document.documentElement.getAttribute("data-theme") === "dark";
            var tSec = ts * 0.001;

            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.y += f.vy * dt;
                f.x += (f.vx + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp * 0.45) * dt;

                if (f.y > viewH + 6) {
                    f.y = -6;
                    f.x = Math.random() * viewW;
                }
                if (f.x < -10) f.x = viewW + 8;
                else if (f.x > viewW + 10) f.x = -8;

                if (!isDark) {
                    // Subtle cool-frost halo so white specks whisper cleanly against light surfaces
                    ctx.fillStyle = "rgba(120, 158, 208, " + (f.alpha * 0.48).toFixed(3) + ")";
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r + 0.7, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = isDark
                    ? "rgba(244, 249, 255, " + f.alpha.toFixed(3) + ")"
                    : "rgba(255, 255, 255, " + Math.min(0.92, f.alpha + 0.34).toFixed(3) + ")";
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        rafId = requestAnimationFrame(step);
    }

    function sync() {
        updateDomState();
        if (isSceneEligible()) {
            ensureCanvas();
            resizeCanvas();
            canvas.style.opacity = "1";
            if (!rafId) {
                lastTs = 0;
                rafId = requestAnimationFrame(step);
            }
        } else {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
            if (canvas) {
                canvas.style.opacity = "0";
            }
        }
    }

    function toggle() {
        enabled = !enabled;
        try {
            localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
        } catch (e) {}
        sync();
    }

    document.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-snow-toggle]");
        if (btn) {
            ev.preventDefault();
            toggle();
        }
    });

    document.addEventListener("visibilitychange", sync);

    window.mcwut = window.mcwut || {};
    window.mcwut.snow = {
        sync: sync,
        toggle: toggle,
        isEnabled: function () { return enabled; }
    };

    sync();
})();


