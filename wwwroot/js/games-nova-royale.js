(function () {
    "use strict";

    window.McWutGames = window.McWutGames || {};

    var GAME_KEY = "nova-royale";
    var stageEl = document.getElementById("novaroyale-stage");
    var iframeEl = document.getElementById("nr-iframe");
    var fullscreenBtn = document.getElementById("nr-fullscreen-btn");

    var nrState = {
        active: false,
        loaded: false,
        ready: false,
        leaderboard: null,
        screen: "lobby"
    };

    function getPlayerName() {
        var brand = document.querySelector(".topbar .brand");
        var txt = brand ? brand.textContent.trim() : "";
        return txt || "Operative";
    }

    function isParentMuted() {
        if (window.McWutGames.audio && typeof window.McWutGames.audio.isMuted === "function") {
            return !!window.McWutGames.audio.isMuted();
        }
        try {
            return localStorage.getItem("mcwut-game-mute") === "1";
        } catch (e) {
            return false;
        }
    }

    function postToChild(payload) {
        if (!iframeEl || !iframeEl.contentWindow) return;
        try {
            iframeEl.contentWindow.postMessage(payload, window.location.origin);
        } catch (e) {}
    }

    function pushContext(board) {
        var b = board || nrState.leaderboard;
        if (b) nrState.leaderboard = b;
        postToChild({
            type: "nr:context",
            playerName: getPlayerName(),
            leaderboard: b && Array.isArray(b.entries) ? b.entries : []
        });
    }

    function nrEnsureLoaded() {
        if (!iframeEl) return;
        if (!nrState.loaded) {
            var targetSrc = iframeEl.getAttribute("data-src") || "/games/nova-royale/index.html";
            if (!iframeEl.getAttribute("src")) {
                iframeEl.setAttribute("src", targetSrc);
            }
            nrState.loaded = true;
        }
    }

    function nrSetMuted(muted) {
        postToChild({ type: "nr:set-muted", muted: !!muted });
    }

    function nrPause() {
        nrState.active = false;
        if (stageEl && stageEl.classList.contains("is-css-fullscreen")) {
            exitFullscreen();
        } else if (document.fullscreenElement === stageEl && document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
        }
        postToChild({ type: "nr:pause" });
    }

    function nrResume() {
        nrState.active = true;
        nrEnsureLoaded();
        nrSetMuted(isParentMuted());
        pushContext();
        if (iframeEl) {
            try {
                iframeEl.focus();
            } catch (e) {}
        }
    }

    function nrRestart() {
        nrEnsureLoaded();
        postToChild({ type: "nr:restart" });
        if (iframeEl) {
            try {
                iframeEl.focus();
            } catch (e) {}
        }
    }

    function updateFullscreenBtn(isFull) {
        if (!fullscreenBtn) return;
        fullscreenBtn.innerHTML = isFull ? "&#x2715; Exit Full" : "&#x26F6; Fullscreen";
        fullscreenBtn.setAttribute("aria-pressed", isFull ? "true" : "false");
        fullscreenBtn.title = isFull ? "Exit fullscreen" : "Expand fullscreen";
    }

    function enterFullscreen() {
        if (!stageEl) return;
        if (stageEl.requestFullscreen) {
            stageEl.requestFullscreen().catch(function () {
                stageEl.classList.add("is-css-fullscreen");
                document.body.classList.add("nr-lock-scroll");
                updateFullscreenBtn(true);
            });
        } else {
            stageEl.classList.add("is-css-fullscreen");
            document.body.classList.add("nr-lock-scroll");
            updateFullscreenBtn(true);
        }
    }

    function exitFullscreen() {
        if (!stageEl) return;
        stageEl.classList.remove("is-css-fullscreen");
        document.body.classList.remove("nr-lock-scroll");
        if (document.fullscreenElement === stageEl && document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
        }
        updateFullscreenBtn(false);
    }

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener("click", function () {
            var isFull = (document.fullscreenElement === stageEl) || (stageEl && stageEl.classList.contains("is-css-fullscreen"));
            if (isFull) {
                exitFullscreen();
            } else {
                enterFullscreen();
            }
            if (iframeEl) {
                try { iframeEl.focus(); } catch (e) {}
            }
        });
    }

    document.addEventListener("fullscreenchange", function () {
        var isFull = document.fullscreenElement === stageEl;
        if (!isFull && stageEl) {
            stageEl.classList.remove("is-css-fullscreen");
            document.body.classList.remove("nr-lock-scroll");
        }
        updateFullscreenBtn(isFull);
    });

    if (iframeEl) {
        iframeEl.addEventListener("load", function () {
            nrSetMuted(isParentMuted());
            pushContext();
        });
    }

    window.addEventListener("message", function (ev) {
        if (ev.origin !== window.location.origin) return;
        if (!iframeEl || ev.source !== iframeEl.contentWindow) return;
        var msg = ev.data;
        if (!msg || typeof msg !== "object") return;

        if (msg.type === "nr:ready") {
            nrState.ready = true;
            nrSetMuted(isParentMuted());
            pushContext();
        } else if (msg.type === "nr:screen") {
            nrState.screen = msg.screen || "lobby";
        } else if (msg.type === "nr:sound") {
            var childMuted = !!msg.muted;
            if (window.McWutGames.audio && typeof window.McWutGames.audio.isMuted === "function") {
                if (window.McWutGames.audio.isMuted() !== childMuted && typeof window.McWutGames.audio.setMuted === "function") {
                    window.McWutGames.audio.setMuted(childMuted);
                }
            }
        } else if (msg.type === "nr:score") {
            var score = Math.max(0, Math.min(1000000, Math.round(Number(msg.score) || 0)));
            var maxCombo = Math.max(0, Math.min(100000, Math.round(Number(msg.maxCombo) || 0)));
            if (window.McWutGames.leaderboard && typeof window.McWutGames.leaderboard.submitScore === "function") {
                window.McWutGames.leaderboard.submitScore(GAME_KEY, score, maxCombo)
                    .then(function (res) {
                        if (res && res.leaderboard) {
                            nrState.leaderboard = res.leaderboard;
                            pushContext(res.leaderboard);
                        }
                        postToChild({
                            type: "nr:score-saved",
                            ok: true,
                            isNewBest: !!(res && res.isNewBest),
                            bestScore: res ? res.bestScore : score,
                            rank: res ? res.rank : null
                        });
                    })
                    .catch(function (err) {
                        postToChild({
                            type: "nr:score-saved",
                            ok: false,
                            error: (err && err.message) || "Could not save score."
                        });
                    });
            }
        }
    });

    window.McWutGames.novaRoyale = {
        state: nrState,
        ensureLoaded: nrEnsureLoaded,
        pause: nrPause,
        resume: nrResume,
        restart: nrRestart,
        setMuted: nrSetMuted,
        syncLeaderboard: pushContext
    };

    window.nrState = nrState;
    window.nrEnsureLoaded = nrEnsureLoaded;
    window.nrPause = nrPause;
    window.nrResume = nrResume;
    window.nrRestart = nrRestart;
    window.nrSetMuted = nrSetMuted;
})();
