/**
 * RhythmCode (Püskül) - Python Academy Task Controller (Tasks 1-10)
 * Orchestrates PathForkEngine (and legacy scenes) across Fill, Debug, Parsons,
 * Predict mechanics with progressive glossary scaffolding.
 */
(function () {
    const FAILURE_MESSAGES = {
        wall: 'Püskül duvara çarptı! Kodu veya koşulu kontrol edip tekrar dene.',
        outOfBounds: 'Püskül yol sınırının dışına çıktı! Adım sayısını veya yönü kontrol et.',
        noStar: 'Bu adımda yıldız yok! yildiz_topla() yalnızca yıldız olan adımda çalışır.',
        missingStars: 'Bayrağa ulaştın ama yolda toplanmamış yıldızlar kaldı!',
        notAtGoal: 'Püskül henüz hedefe ulaşamadı. Kodu gözden geçirip tekrar dene.',
        earlyFork: 'Püskül henüz yol ayrımına ulaşmadı! Önce düz gitmelisin.',
        invalidBranch: 'Bu kavşakta o yöne giden bir yol yok!',
        alreadyForked: 'Püskül zaten bir yola girdi! İkinci kez sapamaz.',
        wrongBranch: 'Püskül yanlış yola saptı! Hedef bayrağın bulunduğu yolu kontrol et.',
        wrongBin: 'Paket yanlış sepete gitti! Kırmızı paketler sol sepete, mavi paketler sağ sepete atılmalı.',
        incompleteBelt: 'Banttaki tüm paketler henüz ayıklanmadı! Döngü sayısını kontrol et.',
        patternMismatch: 'Boyanan desen hedef desenle aynı değil. Tekrar sayısını ve renkleri kontrol et!',
        outputMismatch: 'Ekrana yazılan çıktı hedef çıktıyla eşleşmiyor. Satır sırasını ve girintileri kontrol et!',
        wrongPrediction: 'Tahminin tutmadı! Kodu adım adım izleyip doğru yolu tekrar seç.',
        maxSteps: 'Kod çok uzun sürdü (güvenlik sınırı). Döngü sayısını kontrol et.'
    };

    class PythonAcademyController {
        constructor(taskId) {
            this.taskId = parseInt(taskId, 10);
            this.level = window.PythonAcademyLevels ? window.PythonAcademyLevels[this.taskId] : null;
            this.isCompleted = false;
            this.toastTimer = null;
            this.startedAt = Date.now();

            if (!this.level) {
                console.warn(`PythonAcademyLevels[${this.taskId}] not found.`);
                return;
            }

            this.scene = this.level.scene || 'pathfork';
            this.mode = this.level.mode || 'fill'; // fill | debug | parsons | predict
            this.glossaryLockedOff = !!this.level.glossaryLockedOff;
            this.defaultGlossary = typeof this.level.defaultGlossary === 'boolean'
                ? this.level.defaultGlossary
                : !this.glossaryLockedOff;

            this.workspaceRoot = document.getElementById('pyAcademyWorkspace');
            this.editorDrawer = document.getElementById('pyEditorDrawer');
            this.statusEl = document.getElementById('pyTaskStatus');
            this.runBtn = document.getElementById('pyRunBtn');
            this.drawerRunBtn = document.getElementById('pyDrawerRunBtn');
            this.stopBtn = document.getElementById('pyStopBtn');
            this.undoBtn = document.getElementById('pyUndoBtn');
            this.clearBtn = document.getElementById('pyClearBtn');
            this.glossaryBtn = document.getElementById('pyGlossaryBtn');
            this.openDrawerBtn = document.getElementById('pyOpenDrawerBtn');
            this.closeDrawerBtn = document.getElementById('pyCloseDrawerBtn');
            this.drawerBackdrop = document.getElementById('pyDrawerBackdrop');
            this.slotCountBadge = document.getElementById('pySlotCountPill');
            this.stageBadge = document.getElementById('pyStageBadge');
            this.openCountBadge = document.getElementById('pyOpenCountBadge');
            this.canvasEl = document.getElementById('pyGridCanvas');
            this.miniSceneEl = document.getElementById('pyMiniSceneArea');

            this.stages = Array.isArray(this.level.stages) && this.level.stages.length > 0
                ? this.level.stages
                : [{
                    lines: this.level.lines,
                    parsonsLines: this.level.parsonsLines,
                    bank: this.level.bank,
                    initialValues: this.level.initialValues,
                    solution: this.level.solution,
                    target: null
                }];
            this.stageIndex = 0;

            this._initWorld();
            this._initEditor();

            this.runner = new PythonAstRunner(this.world, {
                onLineActive: (lineIdx, badge, tone) => this.editor.setActiveLine(lineIdx, badge, tone)
            });

            this._configureModeUI();
            this._bindEvents();
            this._syncBadges();
            this._showInitialStatus();

            if (window.PuskulGuide && this.taskId === 1) {
                this.guide = new window.PuskulGuide(this);
                const replayBtn = document.getElementById('pyGuideReplayBtn');
                if (replayBtn) {
                    replayBtn.addEventListener('click', () => this.guide.start(true));
                }
                this.guide.maybeAutoStart();
            }
        }

        _showInitialStatus() {
            if (this.mode === 'predict') {
                this._updateStatus('Kodu oku ve Püskül\'ün gideceği yolu (Sol / Düz / Sağ) seç!', 'info', false);
            } else if (this.mode === 'debug') {
                this._updateStatus('Kodda hata var! Hatalı parçaya dokunup doğrusuyla değiştir.', 'info', false);
            } else if (this.mode === 'parsons') {
                this._updateStatus('Satırları ▲ ▼ ile sırala, ◀ ▶ ile girintile ve çalıştır.', 'info', false);
            } else {
                this._updateStatus('Parçaları yerleştir ve çalıştır.', 'neutral', false);
            }
        }

        _bindPredictMode() {
            if (this.mode === 'predict' && typeof this.world.enablePredictMode === 'function') {
                this.world.enablePredictMode((sel) => {
                    this._updateStatus(`Tahminin: ${sel.label} — Şimdi ▶ Kontrol Et butonuna bas!`, 'info');
                });
            }
        }

        _initWorld() {
            if (this.scene === 'pathfork') {
                if (this.canvasEl) this.canvasEl.classList.add('d-none');
                if (this.miniSceneEl) this.miniSceneEl.classList.remove('d-none');
                this.world = new PathForkEngine('pyMiniSceneArea');
                this.world.taskId = this.taskId;
                this.world.loadLevel(this.level, 0);
                this._bindPredictMode();
            } else if (this.scene === 'factory' || this.scene === 'pixel' || this.scene === 'console') {
                if (this.canvasEl) this.canvasEl.classList.add('d-none');
                if (this.miniSceneEl) this.miniSceneEl.classList.remove('d-none');
                this.world = new MiniSceneEngine('pyMiniSceneArea');
                this.world.loadLevel(this.level);
            } else {
                if (this.canvasEl) this.canvasEl.classList.remove('d-none');
                if (this.miniSceneEl) this.miniSceneEl.classList.add('d-none');
                this.world = new GridWorldEngine('pyGridCanvas');
                this.world.loadLevel(this.level, 0);
            }
            this.stageSnapshot = this.world.getSnapshot();
        }

        _initEditor() {
            const editorConfig = {
                codeId: 'pyCodeEditorArea',
                bankId: 'pyTokenBankArea',
                level: this.stages[0],
                taskId: this.taskId,
                glossaryLockedOff: this.glossaryLockedOff,
                defaultGlossary: this.defaultGlossary,
                onChange: () => this._syncBadges()
            };

            if (this.mode === 'parsons' && window.PythonParsonsEditor) {
                this.editor = new PythonParsonsEditor(editorConfig);
            } else {
                this.editor = new PythonSlotEditor(editorConfig);
            }
        }

        _configureModeUI() {
            if (this.glossaryBtn && this.glossaryLockedOff) {
                this.glossaryBtn.classList.add('d-none');
            }
            if (this.mode === 'predict') {
                if (this.runBtn) this.runBtn.textContent = '🔮 Kontrol Et';
                if (this.drawerRunBtn) this.drawerRunBtn.textContent = '🔮 Kontrol Et';
                const bankWrap = document.querySelector('.py-bank-wrap');
                if (bankWrap) {
                    const bankTitle = bankWrap.querySelector('.py-bank-title');
                    const bankArea = document.getElementById('pyTokenBankArea');
                    if (bankTitle) bankTitle.textContent = '🔮 Tahmin Görevi';
                    if (bankArea) {
                        bankArea.textContent = '';
                        const tip = document.createElement('div');
                        tip.className = 'py-parsons-tip';
                        tip.textContent = 'Kodu oku ve Püskül\'ün gideceği yolu (Sol / Düz / Sağ) seç!';
                        bankArea.appendChild(tip);
                    }
                }
            }
        }

        _bindEvents() {
            if (this.runBtn) this.runBtn.addEventListener('click', () => this.runProgram());
            if (this.drawerRunBtn) this.drawerRunBtn.addEventListener('click', () => this.runProgram());
            if (this.stopBtn) this.stopBtn.addEventListener('click', () => this.stopProgram());
            if (this.openDrawerBtn) this.openDrawerBtn.addEventListener('click', () => this._setDrawerOpen(true));
            if (this.closeDrawerBtn) this.closeDrawerBtn.addEventListener('click', () => this._setDrawerOpen(false));
            if (this.drawerBackdrop) this.drawerBackdrop.addEventListener('click', () => this._setDrawerOpen(false));

            if (this.undoBtn) {
                this.undoBtn.addEventListener('click', () => {
                    if (this.editor.undo()) {
                        if (this.mode === 'predict') this._configureModeUI();
                        this._updateStatus('Son değişiklik geri alındı.');
                    }
                });
            }

            if (this.clearBtn) {
                this.clearBtn.addEventListener('click', () => {
                    this.stopProgram();
                    this.editor.clear();
                    if (this.mode === 'predict') {
                        if (typeof this.world.clearPrediction === 'function') {
                            this.world.clearPrediction();
                            this._bindPredictMode();
                        }
                        this._configureModeUI();
                    }
                    this.world.restoreSnapshot(this.stageSnapshot);
                    this._updateStatus('Temizlendi. Tekrar deneyebilirsin.');
                });
            }

            if (this.glossaryBtn && !this.glossaryLockedOff) {
                const syncGlossaryBtn = (active) => {
                    this.glossaryBtn.classList.toggle('is-active', active);
                    this.glossaryBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
                };
                syncGlossaryBtn(this.editor.showGlossary);
                this.glossaryBtn.addEventListener('click', () => {
                    const active = this.editor.toggleGlossary();
                    if (this.mode === 'predict') this._configureModeUI();
                    syncGlossaryBtn(active);
                });
            }

            const retryBtn = document.getElementById('celebrationRetryBtn');
            if (retryBtn) retryBtn.addEventListener('click', () => window.location.reload());

            const nextNavBtn = document.getElementById('pyNextNavBtn');
            if (nextNavBtn && window.AcademyProgress) {
                const nextId = parseInt(nextNavBtn.dataset.nextId || '0', 10);
                const syncNext = () => {
                    if (!nextId) return;
                    const unlocked = window.AcademyProgress.isTaskUnlocked(nextId);
                    nextNavBtn.classList.toggle('is-nav-locked', !unlocked);
                    nextNavBtn.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
                    nextNavBtn.title = unlocked ? 'Sonraki Göreve Geç' : 'Önce bu görevi tamamla!';
                };
                syncNext();
                nextNavBtn.addEventListener('click', (e) => {
                    if (nextId && !window.AcademyProgress.isTaskUnlocked(nextId)) {
                        e.preventDefault();
                        if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                    }
                });
                this._syncNextNav = syncNext;
            }

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.workspaceRoot?.classList.contains('is-drawer-open')) {
                    this._setDrawerOpen(false);
                }
            });

            window.addEventListener('pagehide', () => this.destroy());
        }

        _setDrawerOpen(open) {
            if (!this.workspaceRoot) return;
            this.workspaceRoot.classList.toggle('is-drawer-open', open);
            if (this.editorDrawer) {
                this.editorDrawer.classList.toggle('is-open', open);
            }
            if (this.openDrawerBtn) {
                this.openDrawerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            }
        }

        _syncBadges() {
            const filled = this.editor.getFilledCount();
            const total = this.editor.getTotalSlots();
            if (this.undoBtn) this.undoBtn.disabled = !this.editor.canUndo();
            if (this.slotCountBadge) {
                if (this.mode === 'predict') {
                    this.slotCountBadge.textContent = '🔮 Tahmin';
                    this.slotCountBadge.classList.add('is-complete');
                } else if (this.mode === 'parsons') {
                    this.slotCountBadge.textContent = `🧱 ${total} Satır`;
                    this.slotCountBadge.classList.add('is-complete');
                } else {
                    this.slotCountBadge.textContent = `${filled} / ${total} Boşluk`;
                    this.slotCountBadge.classList.toggle('is-complete', filled === total);
                }
            }
            if (this.openCountBadge) {
                if (this.mode === 'predict') {
                    this.openCountBadge.textContent = '🔮';
                } else {
                    this.openCountBadge.textContent = `${filled}/${total}`;
                }
            }
            if (this.stageBadge) {
                if (this.stages.length > 1) {
                    this.stageBadge.textContent = `Soru ${this.stageIndex + 1} / ${this.stages.length}`;
                    this.stageBadge.classList.remove('d-none');
                } else {
                    this.stageBadge.classList.add('d-none');
                }
            }
        }

        _updateStatus(msg, tone = 'neutral', showToast = true) {
            if (!this.statusEl) return;
            this.statusEl.textContent = msg;
            this.statusEl.dataset.tone = tone;
            if (this.toastTimer) {
                clearTimeout(this.toastTimer);
                this.toastTimer = null;
            }
            if (showToast) {
                this.statusEl.classList.add('is-toast-visible');
                this.toastTimer = setTimeout(() => {
                    this.statusEl.classList.remove('is-toast-visible');
                }, 3200);
            } else {
                this.statusEl.classList.remove('is-toast-visible');
            }
        }

        _setRunningUI(running) {
            if (this.runBtn) this.runBtn.disabled = running;
            if (this.drawerRunBtn) this.drawerRunBtn.disabled = running;
            if (this.stopBtn) this.stopBtn.disabled = !running;
        }

        stopProgram() {
            this.runner.stop();
            this._setRunningUI(false);
            if (this.stageSnapshot) {
                this.world.restoreSnapshot(this.stageSnapshot);
            } else if (typeof this.world.reset === 'function') {
                this.world.reset(false);
            }
            this._updateStatus('Durduruldu. Tekrar deneyebilirsin.');
        }

        async runProgram(options = {}) {
            const isDemo = !!options.isDemo;

            if (this.mode === 'predict') {
                const pred = typeof this.world.getPrediction === 'function' ? this.world.getPrediction() : null;
                if (!pred) {
                    if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                    this._updateStatus('Önce Püskül\'ün gideceği yolu seç!', 'error');
                    this._setDrawerOpen(false);
                    return null;
                }
            } else if (this.editor.hasEmptySlots()) {
                if (!isDemo) {
                    if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                    this._updateStatus('Önce tüm renkli boşlukları doldur!', 'error');
                    this._setDrawerOpen(true);
                }
                return null;
            }

            this._setDrawerOpen(false);
            if (window.RhythmMixer) window.RhythmMixer.ensureContext();
            this._setRunningUI(true);
            if (this.stageSnapshot) {
                this.world.restoreSnapshot(this.stageSnapshot);
            } else {
                this.world.loadLevel(this.level, 0);
            }
            this._updateStatus(isDemo ? '🎬 Püskül demoyu çalıştırıyor...' : 'Python kodu satır satır çalışıyor...', 'info');

            const isLastStage = this.stageIndex >= this.stages.length - 1;
            const runOpts = {};

            if (this.mode === 'predict') {
                const pred = this.world.getPrediction();
                runOpts.predictCheck = (w) => {
                    if (typeof w.matchesPrediction === 'function' && w.matchesPrediction(pred)) {
                        return { status: isLastStage ? 'won' : 'stage_won' };
                    }
                    return { status: 'failed', reason: 'wrongPrediction' };
                };
            }

            const codeLines = this.editor.buildCodeLines();
            let result;
            try {
                result = await this.runner.run(codeLines, runOpts);
            } catch (err) {
                console.error('PythonAstRunner error:', err);
                this._setRunningUI(false);
                if (!isDemo) {
                    this._updateStatus('Kod çalıştırılırken beklenmeyen bir hata oluştu, tekrar dene.', 'error');
                }
                return null;
            }
            this._setRunningUI(false);

            if (isDemo) {
                if (result.status === 'won' || result.status === 'stage_won') {
                    this._updateStatus('🎬 Püskül doğru yola ulaştı! Şimdi sıra sende!', 'success');
                }
                return result;
            }

            if (result.status === 'stopped') return result;

            const effectiveStatus = (result.status === 'won' && !isLastStage) ? 'stage_won' : result.status;

            if (effectiveStatus === 'stage_won') {
                if (window.RhythmMixer) window.RhythmMixer.playPop(720);
                this.stageIndex++;
                this.world.loadLevel(this.level, this.stageIndex);
                this._bindPredictMode();
                this.stageSnapshot = this.world.getSnapshot();
                const nextStage = this.stages[this.stageIndex];
                this.editor.loadStage(nextStage, this.taskId * 100 + this.stageIndex);
                this._configureModeUI();
                this._syncBadges();
                this._updateStatus(`Harika! Şimdi Soru ${this.stageIndex + 1} / ${this.stages.length}!`, 'success');
                return { ...result, status: 'stage_won' };
            }

            const elapsedSec = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));

            if (effectiveStatus === 'syntax_error') {
                this._updateStatus(result.message, 'error');
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                if (window.StudentTelemetry) window.StudentTelemetry.sendEvent(this.taskId, 'syntax_error', elapsedSec);
                this.startedAt = Date.now();
                return;
            }

            if (effectiveStatus !== 'won') {
                const msg = FAILURE_MESSAGES[result.reason] || 'Henüz olmadı, tekrar dene!';
                this._updateStatus(msg, 'error');
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                if (window.StudentTelemetry) window.StudentTelemetry.sendEvent(this.taskId, 'logic_error', elapsedSec);
                this.startedAt = Date.now();
                return;
            }

            if (window.StudentTelemetry) window.StudentTelemetry.sendEvent(this.taskId, 'complete', elapsedSec);
            this._triggerComplete();
        }

        _triggerComplete() {
            if (this.isCompleted) return;
            this.isCompleted = true;

            if (this.world && typeof this.world.notifyWin === 'function') {
                this.world.notifyWin();
            }
            if (window.AcademyProgress) window.AcademyProgress.completeTask(this.taskId);
            if (typeof this._syncNextNav === 'function') this._syncNextNav();
            if (window.RhythmMixer && typeof window.RhythmMixer.playSuccess === 'function') {
                window.RhythmMixer.playSuccess();
            }

            this._updateStatus('Harika! Python kodun kusursuz çalıştı!', 'success');

            const desc = document.getElementById('celebrationDesc');
            if (desc) {
                desc.textContent = this.taskId === 10
                    ? 'Tebrikler! 10 bölümlük Python öğrenme ve transfer sınavını başarıyla tamamladın!'
                    : 'Süpersin! Kodun hatasız çalıştı, bir sonraki bölüme geçebilirsin!';
            }

            const modal = document.getElementById('celebrationModal');
            if (modal) modal.style.display = 'flex';
        }

        destroy() {
            if (this.runner) this.runner.stop();
            if (this.world && typeof this.world.destroy === 'function') this.world.destroy();
        }
    }

    window.PythonAcademyController = PythonAcademyController;

    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('pyAcademyWorkspace');
        if (!root) return;
        const taskId = parseInt(root.dataset.taskId || '0', 10);
        if (Number.isInteger(taskId) && taskId >= 1 && taskId <= 10) {
            window.currentPythonController = new PythonAcademyController(taskId);
        }
    });
})();
