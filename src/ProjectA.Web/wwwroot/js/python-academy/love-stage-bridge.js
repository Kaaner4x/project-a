/**
 * Püskül Python Akademi - LÖVE2D WebAssembly Stage Bridge (SRP)
 * Manages the same-origin /love/stage.html iframe, serializes PathForkEngine
 * state into Lua bridge key=value snapshots, and forwards canvas Predict clicks.
 */
(function () {
    function serializeBridgeState(state, rev, eventName) {
        const branches = Array.isArray(state.branches) ? state.branches.join(',') : '';
        const doors = Array.isArray(state.doors)
            ? state.doors.map((d) => `${d.id}:${d.step}:${d.side}`).join(',')
            : '';
        const stars = Array.isArray(state.stars) ? state.stars.join(',') : '';
        const collected = Array.isArray(state.collectedStars) ? state.collectedStars.join(',') : '';
        return [
            `rev=${rev}`,
            `taskId=${state.taskId || 1}`,
            `stepsBeforeFork=${Number.isInteger(state.stepsBeforeFork) ? state.stepsBeforeFork : 0}`,
            `branches=${branches}`,
            `doors=${doors}`,
            `goalStep=${Number.isInteger(state.goalStep) ? state.goalStep : 0}`,
            `goalBranch=${state.goalBranch || ''}`,
            `stars=${stars}`,
            `step=${Number.isInteger(state.step) ? state.step : 0}`,
            `chosenBranch=${state.chosenBranch || ''}`,
            `collectedStars=${collected}`,
            `predictMode=${state.predictMode ? '1' : '0'}`,
            `predictedBranch=${state.predictedBranch || ''}`,
            `event=${eventName || 'sync'}`
        ].join('\n');
    }

    function canRunLoveWebGL() {
        if (typeof window === 'undefined' || typeof document === 'undefined') return false;
        if (typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData === true) return false;
        if (!window.location || !window.location.origin || window.location.origin === 'null') return false;
        if (typeof window.WebGLRenderingContext === 'undefined') return false;
        try {
            const testCanvas = document.createElement('canvas');
            if (!testCanvas || typeof testCanvas.getContext !== 'function') return false;
            return !!(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'));
        } catch (_) {
            return false;
        }
    }

    class LoveStageBridge {
        constructor(options = {}) {
            this.stageUrl = options.stageUrl || '/love/stage.html';
            this.onReady = typeof options.onReady === 'function' ? options.onReady : null;
            this.onPredict = typeof options.onPredict === 'function' ? options.onPredict : null;
            this.onError = typeof options.onError === 'function' ? options.onError : null;

            this.iframe = null;
            this.isReady = false;
            this.hasFailed = false;
            this.rev = 0;
            this.lastPayload = null;
            this._loadTimer = null;
            this._boundOnMessage = this._handleMessage.bind(this);
        }

        mount(hostEl) {
            if (!hostEl || typeof document === 'undefined' || !canRunLoveWebGL()) {
                this.hasFailed = true;
                return false;
            }
            if (this.iframe) return true;

            window.addEventListener('message', this._boundOnMessage);

            const iframe = document.createElement('iframe');
            iframe.className = 'py-love-stage-iframe';
            iframe.src = this.stageUrl;
            iframe.title = 'Püskül LÖVE2D Oyun Sahnesi';
            iframe.setAttribute('loading', 'eager');
            iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
            iframe.setAttribute('aria-label', 'LÖVE2D yol ayrımı oyun sahnesi');
            iframe.addEventListener('load', () => {
                if (this.lastPayload) {
                    this._postPayload(this.lastPayload);
                }
            });
            iframe.addEventListener('error', () => {
                this._triggerError('iframe_load_error');
            });

            this.iframe = iframe;
            hostEl.appendChild(iframe);
            this._loadTimer = window.setTimeout(() => {
                if (!this.isReady && !this.hasFailed) {
                    this._triggerError('iframe_ready_timeout');
                }
            }, 8000);
            return true;
        }

        pushState(state, eventName = 'sync') {
            if (this.hasFailed) return;
            this.rev += 1;
            const payload = serializeBridgeState(state, this.rev, eventName);
            this.lastPayload = payload;
            this._postPayload(payload);
        }

        _postPayload(payload) {
            if (!this.iframe || !this.iframe.contentWindow) return;
            try {
                this.iframe.contentWindow.postMessage(
                    { source: 'puskul-web', type: 'state', payload },
                    window.location.origin
                );
            } catch (_) {
                // Ignore transient postMessage failures while iframe navigates
            }
        }

        _handleMessage(ev) {
            if (!this.iframe || ev.source !== this.iframe.contentWindow) return;
            if (ev.origin !== window.location.origin) return;
            const data = ev.data;
            if (!data || data.source !== 'puskul-love') return;

            if (data.type === 'ready') {
                this.isReady = true;
                if (this._loadTimer) {
                    window.clearTimeout(this._loadTimer);
                    this._loadTimer = null;
                }
                if (this.lastPayload) {
                    this._postPayload(this.lastPayload);
                }
                if (this.onReady) this.onReady(data);
            } else if (data.type === 'predict' && typeof data.branch === 'string') {
                if (this.onPredict) this.onPredict(data.branch);
            } else if (data.type === 'error') {
                this._triggerError(data.detail || 'love_runtime_error');
            }
        }

        _triggerError(detail) {
            if (this.hasFailed) return;
            this.hasFailed = true;
            this.isReady = false;
            if (this._loadTimer) {
                window.clearTimeout(this._loadTimer);
                this._loadTimer = null;
            }
            if (this.onError) this.onError(detail);
        }

        destroy() {
            if (this._loadTimer) {
                window.clearTimeout(this._loadTimer);
                this._loadTimer = null;
            }
            if (typeof window !== 'undefined') {
                window.removeEventListener('message', this._boundOnMessage);
            }
            if (this.iframe && this.iframe.parentNode) {
                this.iframe.parentNode.removeChild(this.iframe);
            }
            this.iframe = null;
            this.isReady = false;
        }
    }

    if (typeof window !== 'undefined') {
        window.LoveStageBridge = LoveStageBridge;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { LoveStageBridge, serializeBridgeState, canRunLoveWebGL };
    }
})();
