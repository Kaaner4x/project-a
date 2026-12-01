/**
 * RhythmCode (Püskül) - Block Chapter Task Controller (Tasks 23-38)
 * Orchestrates GridWorldEngine, BlockDndEditor, and BlockAstRunner,
 * validates multi-variant dynamic maps, and triggers completion modal.
 */
(function () {
    const FAILURE_MESSAGES = {
        wall: 'Püskül duvara çarptı! Dönüş veya duvar koşulu ekleyip tekrar dene.',
        noStar: 'Bu karede toplanacak yıldız yok! Yalnızca yıldızlı karede topla.',
        missingStars: 'Bayrağa ulaştın ama yolda toplanmamış yıldızlar kaldı!',
        notAtGoal: 'Püskül henüz bayrağa ulaşamadı. Tekrar sayısını veya yönleri kontrol et.',
        maxSteps: 'Program çok uzun sürdü (sonsuz döngü koruması). Bloklarını gözden geçir.'
    };

    class BlockTaskController {
        constructor(taskId) {
            this.taskId = parseInt(taskId, 10);
            this.level = window.BlockTaskLevels ? window.BlockTaskLevels[this.taskId] : null;
            this.isCompleted = false;

            if (!this.level) {
                console.warn(`BlockTaskLevels[${this.taskId}] not found.`);
                return;
            }

            this.statusEl = document.getElementById('blockTaskStatus');
            this.runBtn = document.getElementById('blockRunBtn');
            this.stopBtn = document.getElementById('blockStopBtn');
            this.clearBtn = document.getElementById('blockClearBtn');
            this.variantBtn = document.getElementById('blockVariantBtn');

            this.world = new GridWorldEngine('blockGridCanvas');
            this.world.loadLevel(this.level, 0);

            this.editor = new BlockDndEditor({
                paletteId: 'blockPaletteArea',
                workspaceId: 'blockWorkspaceArea',
                budgetId: 'blockBudgetPill',
                allowedBlocks: this.level.allowedBlocks,
                allowedSensors: this.level.allowedSensors,
                maxBlocks: this.level.maxBlocks
            });

            this.runner = new BlockAstRunner(this.world, {
                onBlockActive: (id, badge) => this.editor.setActiveBlock(id, badge)
            });

            this._bindEvents();
            this._updateStatus('Blokları sürükleyip bırak, ardından Çalıştır butonuna bas!');
        }

        _bindEvents() {
            if (this.runBtn) {
                this.runBtn.addEventListener('click', () => this.runProgram());
            }
            if (this.stopBtn) {
                this.stopBtn.addEventListener('click', () => this.stopProgram());
            }
            if (this.clearBtn) {
                this.clearBtn.addEventListener('click', () => {
                    this.stopProgram();
                    this.editor.clear();
                    this.world.reset(false);
                    this._updateStatus('Kod alanı temizlendi. Yeni bloklar sürükleyebilirsin.');
                });
            }
            if (this.variantBtn) {
                if (this.world.getVariantCount() <= 1) {
                    this.variantBtn.classList.add('d-none');
                } else {
                    this.variantBtn.addEventListener('click', () => {
                        this.stopProgram();
                        this.world.reset(true);
                        this._updateStatus(`Harita Düzeni ${this.world.variantIndex + 1} / ${this.world.getVariantCount()} yüklendi.`);
                    });
                }
            }

            window.addEventListener('pagehide', () => this.destroy());
        }

        _updateStatus(msg, tone = 'neutral') {
            if (!this.statusEl) return;
            this.statusEl.textContent = msg;
            this.statusEl.dataset.tone = tone;
        }

        _setRunningUI(running) {
            if (this.runBtn) this.runBtn.disabled = running;
            if (this.stopBtn) this.stopBtn.disabled = !running;
        }

        stopProgram() {
            this.runner.stop();
            this._setRunningUI(false);
            this.world.reset(false);
            this._updateStatus('Durduruldu. Bloklarını düzenleyip tekrar deneyebilirsin.');
        }

        async runProgram() {
            const program = this.editor.getProgram();
            if (!program || program.length === 0) {
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                this._updateStatus('Önce soldan en az bir blok sürükleyip bırak!', 'error');
                return;
            }

            if (window.RhythmMixer) window.RhythmMixer.ensureContext();
            this._setRunningUI(true);

            const totalVariants = this.world.getVariantCount();
            const startVariant = this.world.variantIndex;

            for (let step = 0; step < totalVariants; step++) {
                const vIdx = (startVariant + step) % totalVariants;
                this.world.loadLevel(this.level, vIdx);

                if (totalVariants > 1) {
                    this._updateStatus(`Harita Testi ${step + 1} / ${totalVariants} çalışıyor...`, 'info');
                } else {
                    this._updateStatus('Püskül algoritmanı çalıştırıyor...', 'info');
                }

                const result = await this.runner.run(program, { fast: step > 0 });
                if (result.status === 'stopped') {
                    this._setRunningUI(false);
                    return;
                }

                if (result.status !== 'won') {
                    this._setRunningUI(false);
                    const msg = FAILURE_MESSAGES[result.reason] || 'Henüz olmadı, tekrar dene!';
                    this._updateStatus(msg, 'error');
                    if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                    return;
                }
            }

            this._setRunningUI(false);
            this._triggerComplete();
        }

        _triggerComplete() {
            if (this.isCompleted) return;
            this.isCompleted = true;

            if (window.ProgressManager && typeof window.ProgressManager.completeTask === 'function') {
                window.ProgressManager.completeTask(this.taskId);
            }
            if (window.RhythmMixer && typeof window.RhythmMixer.playSuccess === 'function') {
                window.RhythmMixer.playSuccess();
            }

            this._updateStatus('Harika! Görevi başarıyla tamamladın!', 'success');

            const desc = document.getElementById('celebrationDesc');
            const img = document.getElementById('celebrationPuskulImg');
            if (img) img.src = '/img/firca-yuz.svg';
            if (desc) {
                if (this.taskId === 30) {
                    desc.textContent = 'Müthişsin! 3. Bölüm Döngü Labirenti\'ni ustalıkla bitirdin! Şimdi Karar Kalesi seni bekliyor!';
                } else if (this.taskId === 38) {
                    desc.textContent = 'Efsanesin! Döngüler ve Koşullarla Karar Kalesi\'ni fethettin! Gerçek bir algoritma ustasısın!';
                } else {
                    desc.textContent = 'Süpersin! Blok algoritman tüm testleri kusursuz geçti, Püskül seninle çok gurur duyuyor!';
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

    window.BlockTaskController = BlockTaskController;

    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('blockChapterWorkspace');
        if (!root) return;
        const taskId = parseInt(root.getAttribute('data-task-id'), 10);
        if (Number.isInteger(taskId) && taskId >= 23) {
            window.currentBlockController = new BlockTaskController(taskId);
        }
    });
})();
