/**
 * RhythmCode (Püskül) - Python Academy Task Controller (Tasks 1-30)
 * Orchestrates GridWorldEngine, PythonSlotEditor, PythonAstRunner, mobile bottom-sheet drawer,
 * floating toast notifications, and Academy completion celebration.
 */
(function () {
    const FAILURE_MESSAGES = {
        wall: 'Püskül duvara çarptı! Koşulu veya dönüş yönünü kontrol edip tekrar dene.',
        noStar: 'Bu karede yıldız yok! yildiz_topla() yalnızca yıldız olan karede çalışır.',
        missingStars: 'Bayrağa ulaştın ama yolda toplanmamış yıldızlar kaldı!',
        notAtGoal: 'Püskül henüz bayrağa ulaşamadı. Tekrar sayısını veya yönleri gözden geçir.',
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
            this.openCountBadge = document.getElementById('pyOpenCountBadge');

            this.world = new GridWorldEngine('pyGridCanvas');
            this.world.loadLevel(this.level, 0);

            this.editor = new PythonSlotEditor({
                codeId: 'pyCodeEditorArea',
                bankId: 'pyTokenBankArea',
                level: this.level,
                taskId: this.taskId,
                onChange: () => this._syncBadges()
            });

            this.runner = new PythonAstRunner(this.world, {
                onLineActive: (lineIdx, badge, tone) => this.editor.setActiveLine(lineIdx, badge, tone)
            });

            this._bindEvents();
            this._syncBadges();
            this._updateStatus('Parçaları yerleştir ve çalıştır.', 'neutral', false);

            if (window.PuskulGuide) {
                this.guide = new window.PuskulGuide(this);
                const replayBtn = document.getElementById('pyGuideReplayBtn');
                if (replayBtn) {
                    replayBtn.addEventListener('click', () => this.guide.start(true));
                }
                this.guide.maybeAutoStart();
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
                        this._updateStatus('Son değişiklik geri alındı.');
                    }
                });
            }

            if (this.clearBtn) {
                this.clearBtn.addEventListener('click', () => {
                    this.stopProgram();
                    this.editor.clear();
                    this.world.reset(false);
                    this._updateStatus('Boşluklar temizlendi. İstersen Geri Al ile geri getirebilirsin.');
                });
            }

            if (this.glossaryBtn) {
                const syncGlossaryBtn = (active) => {
                    this.glossaryBtn.classList.toggle('is-active', active);
                    this.glossaryBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
                };
                syncGlossaryBtn(this.editor.showGlossary);
                this.glossaryBtn.addEventListener('click', () => {
                    const active = this.editor.toggleGlossary();
                    syncGlossaryBtn(active);
                });
            }

            const retryBtn = document.getElementById('celebrationRetryBtn');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => window.location.reload());
            }

            const hintBtn = document.getElementById('hintToggleBtn');
            const hintPopover = document.getElementById('taskHintPopover');
            const hintCloseBtn = document.getElementById('hintCloseBtn');
            const hintSpeakBtn = document.getElementById('hintSpeakBtn');

            const toggleHint = (show) => {
                if (!hintPopover || !hintBtn) return;
                const shouldShow = typeof show === 'boolean' ? show : hintPopover.hidden;
                hintPopover.hidden = !shouldShow;
                hintBtn.setAttribute('aria-expanded', shouldShow ? 'true' : 'false');
                if (shouldShow && window.StudentTelemetry) {
                    window.StudentTelemetry.sendEvent(this.taskId, 'hint', 0);
                }
                if (!shouldShow && window.speechSynthesis) window.speechSynthesis.cancel();
            };

            if (hintBtn && hintPopover) hintBtn.addEventListener('click', () => toggleHint());
            if (hintCloseBtn) hintCloseBtn.addEventListener('click', () => toggleHint(false));
            if (hintSpeakBtn) {
                hintSpeakBtn.addEventListener('click', () => {
                    if (!('speechSynthesis' in window)) return;
                    const inst = document.getElementById('taskInstructionText')?.textContent || '';
                    const hint = document.getElementById('taskHintText')?.textContent || '';
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(`${inst} ${hint}`);
                    u.lang = 'tr-TR';
                    u.rate = 0.95;
                    window.speechSynthesis.speak(u);
                });
            }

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
                if (e.key === 'Escape') {
                    if (hintPopover && !hintPopover.hidden) toggleHint(false);
                    if (this.workspaceRoot?.classList.contains('is-drawer-open')) this._setDrawerOpen(false);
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
                this.slotCountBadge.textContent = `${filled} / ${total} Boşluk`;
                this.slotCountBadge.classList.toggle('is-complete', filled === total);
            }
            if (this.openCountBadge) {
                this.openCountBadge.textContent = `${filled}/${total}`;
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
            this.world.reset(false);
            this._updateStatus('Durduruldu. Parçaları düzenleyip tekrar deneyebilirsin.');
        }

        async runProgram(options = {}) {
            const isDemo = !!options.isDemo;

            if (this.editor.hasEmptySlots()) {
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
            this.world.loadLevel(this.level, 0);
            this._updateStatus(isDemo ? '🎬 Püskül demoyu çalıştırıyor...' : 'Python kodu satır satır çalışıyor...', 'info');

            const codeLines = this.editor.buildCodeLines();
            let result;
            try {
                result = await this.runner.run(codeLines);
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
                if (result.status === 'won') {
                    this._updateStatus('🎬 Püskül bayrağa ulaştı! Şimdi sıra sende!', 'success');
                }
                return result;
            }

            if (result.status === 'stopped') return result;

            const elapsedSec = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));

            if (result.status === 'syntax_error') {
                this._updateStatus(result.message, 'error');
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                if (window.StudentTelemetry) window.StudentTelemetry.sendEvent(this.taskId, 'syntax_error', elapsedSec);
                this.startedAt = Date.now();
                return;
            }

            if (result.status !== 'won') {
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

            if (window.AcademyProgress) {
                window.AcademyProgress.completeTask(this.taskId);
            }
            if (typeof this._syncNextNav === 'function') {
                this._syncNextNav();
            }
            if (window.RhythmMixer && typeof window.RhythmMixer.playSuccess === 'function') {
                window.RhythmMixer.playSuccess();
            }

            this._updateStatus('Harika! Python kodun kusursuz çalıştı!', 'success');

            const desc = document.getElementById('celebrationDesc');
            if (desc) {
                if (this.taskId === 15) {
                    desc.textContent = 'Müthişsin! 1. Bölüm — Karar Kavşağı görevlerini (15 görevi) bitirdin! Şimdi 2. Bölüm — Ritim Köprüsü seni bekliyor!';
                } else if (this.taskId === 30) {
                    desc.textContent = 'Harikasın! 2. Bölüm — Ritim Köprüsü görevlerini fethettin! Şimdi 3. Bölüm — Ustalık Kalesi zamanı!';
                } else if (this.taskId === 50) {
                    desc.textContent = 'Efsanesin! Tüm 50 görevi tamamlayarak Ustalık Kalesi’nin büyük şampiyonu oldun!';
                } else {
                    desc.textContent = 'Süpersin! Python kodun hatasız çalıştı, Püskül seninle çok gurur duyuyor!';
                }
            }

            const modal = document.getElementById('celebrationModal');
            if (modal) modal.style.display = 'flex';
        }

        destroy() {
            if (this.runner) this.runner.stop();
            if (this.world) this.world.destroy();
        }
    }

    window.PythonAcademyController = PythonAcademyController;

    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('pyAcademyWorkspace');
        if (!root) return;
        const taskId = parseInt(root.dataset.taskId || '0', 10);
        if (Number.isInteger(taskId) && taskId >= 1 && taskId <= 50) {
            window.currentPythonController = new PythonAcademyController(taskId);
        }
    });
})();
