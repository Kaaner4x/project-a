/**
 * RhythmCode (Püskül) - Interactive Step-by-Step Guide & Live Auto-Solve Demo (SRP)
 * Active on each chapter's opening task: Task 1 (if), Task 16 (for), Task 31 (if + for).
 * Features spotlight highlights, flying chip animation, live demo execution (no telemetry/completion),
 * and automatic reset so the student practices the solution hands-on ("Şimdi sıra sende!").
 */
(function () {
    const SEEN_STORAGE_KEY = 'puskul_py_guide_seen_v1';

    const GUIDE_SCRIPTS = {
        1: [
            {
                mascot: '/img/firca-fikir.svg',
                title: 'Merhaba! Ben Püskül 🐾',
                text: 'Yol ayrımı sınavına hoş geldin! Soldaki kod alanında koşullar ve döngülerle beni doğru yoldaki bayrağa ulaştıracaksın. Her satırın Türkçe anlamı da hemen altında!',
                target: '#pyCodeEditorArea',
                mobileDrawer: true
            },
            {
                mascot: '/img/firca-yuz.svg',
                title: 'Karşılaştırma Doğruysa Çalışır 🧩',
                text: 'Sol yola sapmam için sola_git() komutu çalışmalı! Yani if boşluğuna sonucu DOĞRU (True) olan karşılaştırmayı seçmelisin.',
                target: '#pyTokenBankArea',
                mobileDrawer: true
            },
            {
                mascot: '/img/firca-yuz.svg',
                title: 'Şimdi Beni İzle! 🎬',
                text: '"5 > 2" doğru olduğu için boşluğa yerleştirip çalıştırıyorum — sol yola sapışımı izle!',
                target: '#pyCodeEditorArea',
                mobileDrawer: true,
                autoDemo: true,
                demoPlacements: [
                    { slotId: 's1', text: '5 > 2' }
                ]
            },
            {
                mascot: '/img/firca-fikir.svg',
                title: 'Şimdi Sıra Sende! 🚀',
                text: 'Tahtayı senin için temizledim! Şimdi parçayı kendin yerleştirip ▶ Çalıştır butonuna basarak sınava başla!',
                target: '#pyTokenBankArea',
                mobileDrawer: true,
                resetForStudent: true
            }
        ]
    };

    class PuskulGuide {
        constructor(controller) {
            this.controller = controller;
            this.taskId = controller.taskId;
            this.steps = GUIDE_SCRIPTS[this.taskId] || null;
            this.currentStep = -1;
            this.isRunning = false;
            this.isDemoBusy = false;
            this.spotlightEl = null;
            this.cardEl = null;
        }

        hasGuide() {
            return Array.isArray(this.steps) && this.steps.length > 0;
        }

        _getSeenList() {
            try {
                const raw = localStorage.getItem(SEEN_STORAGE_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }

        _markSeen() {
            try {
                const list = this._getSeenList();
                if (!list.includes(this.taskId)) {
                    list.push(this.taskId);
                    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(list));
                }
            } catch {
                // ignore storage errors
            }
        }

        maybeAutoStart() {
            if (!this.hasGuide()) return;
            if (this._getSeenList().includes(this.taskId)) return;
            window.setTimeout(() => this.start(false), 420);
        }

        _resetWorld() {
            if (typeof this.controller.world.reset === 'function') {
                this.controller.world.reset(false);
            } else if (this.controller.stageSnapshot && typeof this.controller.world.restoreSnapshot === 'function') {
                this.controller.world.restoreSnapshot(this.controller.stageSnapshot);
            }
        }

        start(forceReplay = true) {
            if (!this.hasGuide()) return;
            if (this.isRunning && !forceReplay) return;

            this.controller.stopProgram();
            this.controller.editor.clear();
            this._resetWorld();

            this.isRunning = true;
            this.currentStep = 0;
            this._ensureCard();
            this._renderStep();
        }

        close(resetBoard = false) {
            this.isRunning = false;
            this.isDemoBusy = false;
            this._clearSpotlight();
            if (this.cardEl && this.cardEl.parentNode) {
                this.cardEl.parentNode.removeChild(this.cardEl);
            }
            this.cardEl = null;
            this._markSeen();

            if (resetBoard) {
                this.controller.stopProgram();
                this.controller.editor.clear();
                this._resetWorld();
                this.controller._updateStatus('Şimdi sıra sende! Parçayı boşluğa yerleştir ve ▶ Çalıştır’a bas.', 'info', false);
            }
        }

        _ensureCard() {
            if (this.cardEl) return;
            const card = document.createElement('aside');
            card.id = 'pyPuskulGuideCard';
            card.className = 'py-guide-card';
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-label', 'Püskül Rehber Anlatımı');
            document.body.appendChild(card);
            this.cardEl = card;
        }

        _clearSpotlight() {
            if (this.spotlightEl) {
                this.spotlightEl.classList.remove('py-guide-spotlight');
                this.spotlightEl = null;
            }
        }

        _applySpotlight(selector) {
            this._clearSpotlight();
            if (!selector) return;
            const el = document.querySelector(selector);
            if (el) {
                el.classList.add('py-guide-spotlight');
                this.spotlightEl = el;
            }
        }

        _renderStep() {
            if (!this.isRunning || !this.cardEl) return;
            const step = this.steps[this.currentStep];
            if (!step) {
                this.close(false);
                return;
            }

            if (window.innerWidth <= 991.98 && typeof step.mobileDrawer === 'boolean') {
                this.controller._setDrawerOpen(step.mobileDrawer);
            }

            this._applySpotlight(step.target);

            if (step.resetForStudent) {
                this.controller.stopProgram();
                this.controller.editor.clear();
                this._resetWorld();
            }

            const isLast = this.currentStep === this.steps.length - 1;
            const nextLabel = step.autoDemo
                ? '🎬 Püskül Çözsün!'
                : (isLast ? '🚀 Kendim Deneyeyim!' : 'İleri ▶');

            this.cardEl.textContent = '';

            const inner = document.createElement('div');
            inner.className = 'py-guide-inner';

            const img = document.createElement('img');
            img.src = step.mascot || '/img/firca-fikir.svg';
            img.alt = 'Püskül';
            img.className = 'py-guide-mascot';
            inner.appendChild(img);

            const body = document.createElement('div');
            body.className = 'py-guide-body';

            const head = document.createElement('div');
            head.className = 'py-guide-head';
            const titleEl = document.createElement('strong');
            titleEl.className = 'py-guide-title';
            titleEl.textContent = step.title;
            const stepBadge = document.createElement('span');
            stepBadge.className = 'py-guide-step-pill';
            stepBadge.textContent = `${this.currentStep + 1} / ${this.steps.length}`;
            head.appendChild(titleEl);
            head.appendChild(stepBadge);
            body.appendChild(head);

            const textEl = document.createElement('p');
            textEl.className = 'py-guide-text';
            textEl.textContent = step.text;
            body.appendChild(textEl);

            const actions = document.createElement('div');
            actions.className = 'py-guide-actions';

            const skipBtn = document.createElement('button');
            skipBtn.type = 'button';
            skipBtn.className = 'btn btn-sm btn-outline-secondary px-3 fw-bold';
            skipBtn.textContent = 'Atla';
            skipBtn.addEventListener('click', () => this.close(true));

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'btn-fun btn-primary-fun btn-sm px-3 py-1 fw-bold';
            nextBtn.textContent = nextLabel;
            nextBtn.addEventListener('click', () => {
                if (this.isDemoBusy) return;
                if (step.autoDemo) {
                    this._runLiveDemo(step, nextBtn);
                } else if (isLast) {
                    this.close(true);
                } else {
                    this.currentStep++;
                    this._renderStep();
                }
            });

            actions.appendChild(skipBtn);
            actions.appendChild(nextBtn);
            body.appendChild(actions);

            inner.appendChild(body);
            this.cardEl.appendChild(inner);
        }

        async _runLiveDemo(step, triggerBtn) {
            this.isDemoBusy = true;
            if (triggerBtn) {
                triggerBtn.disabled = true;
                triggerBtn.textContent = '⏳ Püskül çözüyor...';
            }

            this.controller.editor.clear();
            this._resetWorld();

            // 1. Animate each chip flying into its slot
            for (const p of (step.demoPlacements || [])) {
                if (!this.isRunning) return;
                const bankItem = this.controller.editor.bankItems.find(
                    (b) => b.text.trim() === p.text.trim() && !this.controller.editor._isBankItemUsed(b.id)
                );
                if (!bankItem) continue;

                await this._animateChipToSlot(bankItem.text, p.slotId, bankItem.kind);
                if (!this.isRunning) return;
                this.controller.editor.placeItemInSlot(bankItem.id, p.slotId);
                await this._sleep(360);
            }

            if (!this.isRunning) return;

            // 2. Highlight Run button & run program in demo mode
            if (window.innerWidth <= 991.98) {
                this.controller._setDrawerOpen(false);
                await this._sleep(260);
            }

            this._applySpotlight('#pyMiniSceneArea');
            await this._sleep(250);
            await this.controller.runProgram({ isDemo: true });

            if (!this.isRunning) return;
            await this._sleep(650);

            this.isDemoBusy = false;
            this.currentStep++;
            this._renderStep();
        }

        async _animateChipToSlot(chipText, slotId, kind) {
            const slotEl = document.querySelector(`.py-slot[data-slot-id="${slotId}"]`);
            const bankBtns = Array.from(document.querySelectorAll('#pyTokenBankArea .py-token-chip:not(.is-used)'));
            const chipEl = bankBtns.find((btn) => btn.textContent.includes(chipText));
            if (!slotEl || !chipEl) {
                await this._sleep(250);
                return;
            }

            const fromRect = chipEl.getBoundingClientRect();
            const toRect = slotEl.getBoundingClientRect();

            const flyer = document.createElement('div');
            flyer.className = `py-token-chip py-kind-${kind || 'action'} py-flying-chip`;
            flyer.textContent = chipText;
            flyer.style.left = `${fromRect.left + fromRect.width / 2}px`;
            flyer.style.top = `${fromRect.top + fromRect.height / 2}px`;
            document.body.appendChild(flyer);

            // Force layout then fly to slot center
            flyer.getBoundingClientRect();
            flyer.style.left = `${toRect.left + toRect.width / 2}px`;
            flyer.style.top = `${toRect.top + toRect.height / 2}px`;
            flyer.style.transform = 'translate(-50%, -50%) scale(1.06)';

            await this._sleep(620);
            if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
        }

        _sleep(ms) {
            return new Promise((resolve) => window.setTimeout(resolve, ms));
        }
    }

    window.PuskulGuide = PuskulGuide;
})();
