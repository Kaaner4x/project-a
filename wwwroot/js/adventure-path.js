/**
 * RhythmCode (Püskül) - Cinematic Horizontal Panorama Adventure Map Controller (SOLID / SRP)
 * Manages full-viewport horizontal panning (wheel, drag-to-pan, touch swipe, edge arrows, keyboard),
 * continuous 38-node curved SVG road rendering, node/gate states, and chapter celebrations.
 */
class AdventurePathUI {
    constructor(config) {
        this.chapterId = config.chapterId || 0;
        this.isAcademy = config.progressMode === 'academy';
        this.progressStore = this.isAcademy ? window.AcademyProgress : window.ProgressManager;
        this.viewport = document.getElementById('adventureViewport');
        this.worldTrack = document.getElementById('adventureWorldTrack');
        this.roadSvg = document.getElementById('adventureRoadSvg');
        this.prevBtn = document.getElementById('panoramaPrevBtn');
        this.nextBtn = document.getElementById('panoramaNextBtn');
        this.nodes = Array.from(document.querySelectorAll('.panorama-node-wrapper'));
        this.chapterGates = Array.from(document.querySelectorAll('.panorama-gate[data-gate-chapter]'));
        this.resizeTimer = null;
        this.isDragging = false;
        this.dragMoved = false;
    }

    init() {
        const activeNodeElement = this.applyNodeStates();
        this.updateChapterGates();
        this.checkChapterCheer();
        this.setupCameraControls();

        requestAnimationFrame(() => {
            this.renderContinuousRoad();
            this.centerOnNode(activeNodeElement, false);
            this.updateEdgeArrows();
        });

        window.addEventListener('resize', () => {
            clearTimeout(this.resizeTimer);
            this.resizeTimer = setTimeout(() => {
                this.renderContinuousRoad();
                this.updateEdgeArrows();
            }, 120);
        });

        if (this.isAcademy) {
            window.addEventListener('puskul:student-state-synced', () => {
                this.applyNodeStates();
                this.updateChapterGates();
                this.renderContinuousRoad();
            });
        }
    }

    applyNodeStates() {
        const store = this.progressStore;
        const activeTaskId = store
            ? store.getActiveTaskForChapter(this.chapterId)
            : 1;

        let activeNodeElement = null;

        this.nodes.forEach((node) => {
            const taskId = parseInt(node.getAttribute('data-task-id'), 10);
            const isCompleted = store
                ? store.isTaskCompleted(taskId)
                : false;
            const isUnlocked = store
                ? store.isTaskUnlocked(taskId)
                : (taskId === 1);

            const card = document.getElementById(`taskCard-${taskId}`);
            const lockBadge = document.getElementById(`lockBadge-${taskId}`);
            const starBadge = document.getElementById(`starBadge-${taskId}`);
            const indicator = document.getElementById(`puskulIndicator-${taskId}`);

            node.classList.remove('is-completed', 'is-unlocked', 'is-locked', 'is-active');
            if (starBadge) starBadge.style.display = 'none';
            if (indicator) indicator.style.display = 'none';
            if (card) {
                card.removeAttribute('tabindex');
                card.removeAttribute('aria-disabled');
            }

            if (isCompleted) {
                node.classList.add('is-completed');
                if (lockBadge) lockBadge.style.display = 'none';
                if (starBadge) starBadge.style.display = 'flex';
            } else if (isUnlocked) {
                node.classList.add('is-unlocked');
                if (lockBadge) lockBadge.style.display = 'none';
            } else {
                node.classList.add('is-locked');
                if (lockBadge) lockBadge.style.display = 'flex';
                if (card) {
                    card.setAttribute('tabindex', '-1');
                    card.setAttribute('aria-disabled', 'true');
                    if (!card.dataset.lockListenerBound) {
                        card.dataset.lockListenerBound = '1';
                        card.addEventListener('click', (e) => {
                            if (node.classList.contains('is-locked')) {
                                e.preventDefault();
                                this.triggerLockedFeedback(node);
                            }
                        });
                    }
                }
            }

            if (taskId === activeTaskId) {
                node.classList.add('is-active');
                if (indicator) indicator.style.display = 'flex';
                activeNodeElement = node;
            }
        });

        return activeNodeElement;
    }

    setupCameraControls() {
        if (!this.viewport) return;

        // 1. Dikey fare tekerleğini pürüzsüz yatay kaydırmaya çevir
        this.viewport.addEventListener(
            'wheel',
            (e) => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                    this.viewport.scrollLeft += e.deltaY * 1.15;
                }
            },
            { passive: false }
        );

        // 2. Fare ile tutup sürükleyerek kaydırma (Drag-to-Pan)
        let startX = 0;
        let startScrollLeft = 0;

        this.viewport.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            this.isDragging = true;
            this.dragMoved = false;
            startX = e.clientX;
            startScrollLeft = this.viewport.scrollLeft;
            this.viewport.classList.add('is-dragging');
        });

        window.addEventListener('pointermove', (e) => {
            if (!this.isDragging) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 8) this.dragMoved = true;
            this.viewport.scrollLeft = startScrollLeft - dx;
        });

        window.addEventListener('pointerup', () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            this.viewport.classList.remove('is-dragging');
            if (this.dragMoved) {
                setTimeout(() => {
                    this.dragMoved = false;
                }, 40);
            }
        });

        // Sürükleme sonrası yanlışlıkla göreve tıklamayı engelle
        this.viewport.addEventListener(
            'click',
            (e) => {
                if (this.dragMoved) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            },
            true
        );

        // 3. Sağ / sol yarı saydam kenar okları
        const panStep = () => Math.max(280, Math.round(this.viewport.clientWidth * 0.72));

        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.viewport.scrollBy({ left: -panStep(), behavior: 'smooth' });
                setTimeout(() => this.updateEdgeArrows(), 450);
            });
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.viewport.scrollBy({ left: panStep(), behavior: 'smooth' });
                setTimeout(() => this.updateEdgeArrows(), 450);
            });
        }

        // 4. Klavye yön tuşları
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                this.viewport.scrollBy({ left: 260, behavior: 'smooth' });
                setTimeout(() => this.updateEdgeArrows(), 350);
            } else if (e.key === 'ArrowLeft') {
                this.viewport.scrollBy({ left: -260, behavior: 'smooth' });
                setTimeout(() => this.updateEdgeArrows(), 350);
            }
        });

        // 5. Kenar oklarını kaydırma konumuna göre güncelle
        this.viewport.addEventListener('scroll', () => this.updateEdgeArrows(), { passive: true });
        this.viewport.addEventListener('scrollend', () => this.updateEdgeArrows(), { passive: true });
    }

    updateEdgeArrows() {
        if (!this.viewport) return;
        const current = this.viewport.scrollLeft;
        const visibleRight = current + this.viewport.clientWidth;
        const totalWidth = this.viewport.scrollWidth;

        if (this.prevBtn) {
            this.prevBtn.classList.toggle('is-hidden', current <= 16);
        }
        if (this.nextBtn) {
            this.nextBtn.classList.toggle('is-hidden', visibleRight >= totalWidth - 20);
        }
    }

    centerOnNode(node, smooth = true) {
        if (!this.viewport || !node) return;
        const vpRect = this.viewport.getBoundingClientRect();
        const nodeRect = node.getBoundingClientRect();
        const targetLeft =
            this.viewport.scrollLeft + (nodeRect.left - vpRect.left) - vpRect.width / 2 + nodeRect.width / 2;

        this.viewport.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: smooth ? 'smooth' : 'auto'
        });
    }

    renderContinuousRoad() {
        if (!this.roadSvg || !this.worldTrack || this.nodes.length < 2) return;

        const trackRect = this.worldTrack.getBoundingClientRect();
        const width = Math.max(1, Math.round(this.worldTrack.scrollWidth));
        const height = Math.max(1, Math.round(trackRect.height));

        this.roadSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        this.roadSvg.setAttribute('width', width);
        this.roadSvg.setAttribute('height', height);

        const points = this.nodes.map((wrapper) => {
            const target = wrapper.querySelector('.node-badge-circle') || wrapper;
            const rect = target.getBoundingClientRect();
            return {
                x: rect.left - trackRect.left + rect.width / 2,
                y: rect.top - trackRect.top + rect.height / 2,
                isCompleted: wrapper.classList.contains('is-completed'),
                isUnlocked: wrapper.classList.contains('is-unlocked') || wrapper.classList.contains('is-active')
            };
        });

        const fullPath = this.buildHorizontalBezierPath(points);

        const completedPoints = [];
        for (let i = 0; i < points.length; i++) {
            if (points[i].isCompleted) {
                completedPoints.push(points[i]);
                if (i + 1 < points.length && points[i + 1].isUnlocked && !points[i + 1].isCompleted) {
                    completedPoints.push(points[i + 1]);
                }
            }
        }

        const completedPath = completedPoints.length >= 2
            ? this.buildHorizontalBezierPath(completedPoints)
            : '';

        this.roadSvg.innerHTML = '';
        this.appendPath(this.roadSvg, fullPath, 'panorama-road-glow');
        this.appendPath(this.roadSvg, fullPath, 'panorama-road-border');
        this.appendPath(this.roadSvg, fullPath, 'panorama-road-surface');
        this.appendPath(this.roadSvg, fullPath, 'panorama-road-dashes');
        if (completedPath) {
            this.appendPath(this.roadSvg, completedPath, 'panorama-road-completed');
        }
    }

    buildHorizontalBezierPath(points) {
        if (!points.length) return '';
        let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const midX = (p1.x + p2.x) / 2;
            d += ` C ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${midX.toFixed(1)} ${p2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
        }
        return d;
    }

    appendPath(svg, d, className) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', className);
        svg.appendChild(path);
    }

    updateChapterGates() {
        if (!this.chapterGates.length) return;
        const firstTaskByChapter = this.isAcademy
            ? { 1: 1, 2: 16, 3: 31 }
            : { 1: 1, 2: 11, 3: 23, 4: 31 };
        const store = this.progressStore;

        this.chapterGates.forEach((gate) => {
            const chapterNum = parseInt(gate.getAttribute('data-gate-chapter'), 10);
            const firstTask = firstTaskByChapter[chapterNum] || 1;
            const isUnlocked = !store || store.isTaskUnlocked(firstTask);
            gate.classList.toggle('is-gate-unlocked', isUnlocked);

            const pill = gate.querySelector('.panorama-gate-state');
            if (pill) {
                pill.textContent = isUnlocked ? '🔓' : '🔒';
            }
        });
    }

    checkChapterCheer() {
        const modal = document.getElementById('chapterCheerModal');
        const closeBtn = document.getElementById('cheerCloseBtn');
        const cheerMsg = document.getElementById('cheerMessage');
        if (!modal || !closeBtn) return;

        const closeModal = () => {
            modal.style.display = 'none';
        };

        closeBtn.addEventListener('click', closeModal);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                closeModal();
            }
        });

        const store = this.progressStore;
        if (!store) return;

        const chapterCelebrations = this.isAcademy
            ? [
                {
                    id: 3,
                    message: 'Efsanesin! 50 Python görevinin tamamını çözerek Büyük Python Ustası oldun! 🐍👑'
                },
                {
                    id: 2,
                    message: 'Harikasın! 2. Bölüm for döngülerini tamamladın! Şimdi 3. Bölümde if + for ustalığı seni bekliyor! 🚀'
                },
                {
                    id: 1,
                    message: 'Süpersin! 1. Bölüm if / elif / else koşullarını bitirdin! Şimdi 2. Bölüm for döngülerine geçme zamanı! 🔁'
                }
            ]
            : [
                {
                    id: 4,
                    message: 'İnanılmazsın! 38 görevin tamamını bitirip Büyük Macera Ustası oldun! Şimdi Serbest Atölye\'de kendi kodlarını ve ritimlerini yarat! 👑🎉'
                },
                {
                    id: 3,
                    message: 'Müthişsin! 3. Bölüm Döngü Labirenti\'ni ustalıkla tamamladın! Şimdi Karar Kalesi\'nde Eğer / Değilse sensörlerini keşfetme zamanı! 🏰✨'
                },
                {
                    id: 2,
                    message: 'Harikasın! 2. Bölüm İkili Kod Devresi\'ni fethettin! Şimdi 3. Bölümde sürükle-bırak Döngü Labirenti seni bekliyor! 🔁🚀'
                },
                {
                    id: 1,
                    message: 'Harikasın! 1. Bölümün ritmini tamamladın! Şimdi 2. Bölümdeki ikilik (0 ve 1) sayı sistemini ve devreleri keşfetme zamanı! 💡🚀'
                }
            ];

        for (const item of chapterCelebrations) {
            if (store.isChapterCompleted(item.id) && !store.hasCelebratedChapter(item.id)) {
                store.markChapterCelebrated(item.id);
                if (cheerMsg) cheerMsg.textContent = item.message;
                modal.style.display = 'flex';
                closeBtn.focus();
                break;
            }
        }
    }

    triggerLockedFeedback(node) {
        node.classList.remove('is-shaking');
        void node.offsetWidth;
        node.classList.add('is-shaking');

        if (window.RhythmMixer) {
            window.RhythmMixer.playNote('Re', 0.15, 'sawtooth', 0.15);
        }
    }
}

if (typeof window !== 'undefined') {
    window.AdventurePathUI = AdventurePathUI;

    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('adventurePageRoot');
        if (root) {
            const chapterId = parseInt(root.dataset.chapterId || '0', 10) || 0;
            const progressMode = root.dataset.progressMode || 'adventure';
            const pathUI = new AdventurePathUI({ chapterId, progressMode });
            pathUI.init();
        }
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AdventurePathUI };
}
