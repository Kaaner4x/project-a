/**
 * RhythmCode - Free Canvas & Block Workshop Engine (Workshop)
 * Scratch-style block workspace, visual AST interpreter, HTML5 Canvas, and Web Audio API integration.
 */

class WorkshopEngine {
    constructor() {
        this.canvas = document.getElementById('atolyeCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = 500;
        this.height = 500;
        this.dpr = window.devicePixelRatio || 1;
        CanvasEngine.setupHiDPI(this.canvas, this.width, this.height);

        // Fırça Durumu
        this.initialState = {
            x: 250,
            y: 250,
            angle: 0, // 0 = Sağa (Doğu)
            color: '#3B82F6',
            penDown: true
        };
        this.brush = { ...this.initialState };

        // Blok Dizisi (Program AST)
        this.program = [];
        this.isRunning = false;
        this.shouldStop = false;
        this.executionToken = 0;
        this.activeWaitTimer = null;
        this.activeWaitResolver = null;
        this.speed = 400; // ms per step (Normal)
        this.activeLoopId = null; // Aktif seçili hedef döngü

        // Çizim İzi Geçmişi (Paths)
        this.lines = [];

        // DOM Referansları
        this.workspaceEl = document.getElementById('workspaceArea');
        this.statusText = document.getElementById('interpreterStatus');
        this.runSpinner = document.getElementById('workshopRunSpinner');
        this.runBtn = document.getElementById('runProgramBtn');
        this.stopBtn = document.getElementById('stopProgramBtn');

        this._setupPaletteEvents();
        this._setupControlEvents();
        this._initCanvas();
        this.renderWorkspace();
    }

    _setupControlEvents() {
        const clearBtn = document.getElementById('clearWorkspaceBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearWorkspace());
        }

        const resetCanvasBtn = document.getElementById('resetCanvasBtn');
        if (resetCanvasBtn) {
            resetCanvasBtn.addEventListener('click', () => this.resetCanvas());
        }

        if (this.runBtn) {
            this.runBtn.addEventListener('click', () => this.runProgram());
        }

        if (this.stopBtn) {
            this.stopBtn.addEventListener('click', () => this.stopExecution());
        }

        document.querySelectorAll('.workshop-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = btn.dataset.preset;
                if (preset) this.loadPreset(preset);
            });
        });

        const speedBtns = document.querySelectorAll('.workshop-speed-btn');
        speedBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const speedVal = parseInt(btn.dataset.speed, 10);
                if (Number.isFinite(speedVal)) {
                    this.setSpeed(speedVal);
                }
                speedBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    _initCanvas() {
        this.lines = [];
        this.brush = { ...this.initialState };
        this.renderCanvas();
    }

    renderCanvas() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Arka Plan Izgarası
        this.ctx.save();
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Hafif kareli defter ızgarası
        this.ctx.strokeStyle = '#F1F5F9';
        this.ctx.lineWidth = 1;
        for (let x = 25; x < this.width; x += 25) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        for (let y = 25; y < this.height; y += 25) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
        this.ctx.restore();

        // Çizilen çizgileri yeniden oynat
        for (let line of this.lines) {
            this.ctx.save();
            this.ctx.strokeStyle = line.color;
            this.ctx.lineWidth = 4;
            this.ctx.lineCap = 'round';
            this.ctx.beginPath();
            this.ctx.moveTo(line.x1, line.y1);
            this.ctx.lineTo(line.x2, line.y2);
            this.ctx.stroke();
            this.ctx.restore();
        }

        // Fırça İkonu (Çizim yönüne tam hizalı: brush.angle - 90 çünkü yerel fırça ucu +Y eksenindedir)
        CanvasEngine.drawBrush(this.ctx, this.brush.x, this.brush.y, this.brush.angle - 90, 0.8, this.brush.color, this.isRunning);
    }

    _setupPaletteEvents() {
        // Blok Paletinden Tıklama ile Ekleme
        document.querySelectorAll('.palette-block').forEach(item => {
            item.addEventListener('click', () => {
                const type = item.getAttribute('data-type');
                const val = item.getAttribute('data-val');
                const label = item.getAttribute('data-label');
                const cat = item.getAttribute('data-category');
                const icon = item.getAttribute('data-icon');

                const newBlock = {
                    id: 'b_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                    type,
                    val,
                    label,
                    category: cat,
                    icon,
                    children: type === 'loop' ? [] : undefined
                };

                // Eğer aktif seçili bir döngü varsa ve eklenen blok döngü değilse döngünün içine ekle
                if (this.activeLoopId && type !== 'loop') {
                    const loopBlock = this._findBlockById(this.program, this.activeLoopId);
                    if (loopBlock && loopBlock.type === 'loop') {
                        loopBlock.children = loopBlock.children || [];
                        loopBlock.children.push(newBlock);
                        this.renderWorkspace();
                        if (window.RhythmMixer) window.RhythmMixer.playPop(480);
                        return;
                    }
                }

                // Normal durumda ana program akışına ekle
                this.addBlockToWorkspace(newBlock);
                if (type === 'loop') {
                    // Yeni döngü eklendiğinde onu otomatik aktif yuva yap ki içine blok eklenebilsin
                    this.activeLoopId = newBlock.id;
                    this.renderWorkspace();
                }

                if (window.RhythmMixer) window.RhythmMixer.playPop(450);
            });
        });
    }

    _findBlockById(list, blockId) {
        for (let b of list) {
            if (b.id === blockId) return b;
            if (b.children) {
                const found = this._findBlockById(b.children, blockId);
                if (found) return found;
            }
        }
        return null;
    }

    addBlockToWorkspace(block, parentBlock = null) {
        if (parentBlock && parentBlock.type === 'loop') {
            parentBlock.children = parentBlock.children || [];
            parentBlock.children.push(block);
        } else {
            this.program.push(block);
        }
        this.renderWorkspace();
    }

    toggleLoopActive(loopId) {
        if (this.activeLoopId === loopId) {
            this.activeLoopId = null;
        } else {
            this.activeLoopId = loopId;
        }
        this.renderWorkspace();
        if (window.RhythmMixer) window.RhythmMixer.playPop(400);
    }

    updateLoopCount(loopId, delta) {
        const loop = this._findBlockById(this.program, loopId);
        if (loop && loop.type === 'loop') {
            let current = parseInt(loop.val, 10) || 2;
            current = Math.max(1, Math.min(10, current + delta));
            loop.val = current.toString();
            loop.label = `Tekrarla (${current} kez)`;
            this.renderWorkspace();
            if (window.RhythmMixer) window.RhythmMixer.playPop(350);
        }
    }

    moveBlockUp(blockId) {
        this._moveBlock(blockId, -1);
    }

    moveBlockDown(blockId) {
        this._moveBlock(blockId, 1);
    }

    _moveBlock(blockId, delta) {
        const moveInList = (list) => {
            const idx = list.findIndex(b => b.id === blockId);
            if (idx !== -1) {
                const targetIdx = idx + delta;
                if (targetIdx >= 0 && targetIdx < list.length) {
                    const temp = list[idx];
                    list[idx] = list[targetIdx];
                    list[targetIdx] = temp;
                    return true;
                }
                return false;
            }
            for (let b of list) {
                if (b.children && moveInList(b.children)) return true;
            }
            return false;
        };

        if (moveInList(this.program)) {
            this.renderWorkspace();
            if (window.RhythmMixer) window.RhythmMixer.playPop(380);
        }
    }

    moveBlockOut(blockId) {
        // Döngü içindeki bloğu döngünün dışına (ana listeye) çıkar
        for (let i = 0; i < this.program.length; i++) {
            const b = this.program[i];
            if (b.children) {
                const cIdx = b.children.findIndex(c => c.id === blockId);
                if (cIdx !== -1) {
                    const [item] = b.children.splice(cIdx, 1);
                    this.program.splice(i + 1, 0, item);
                    this.renderWorkspace();
                    if (window.RhythmMixer) window.RhythmMixer.playWhoosh(false);
                    return;
                }
            }
        }
    }

    removeBlock(blockId) {
        if (this.activeLoopId === blockId) {
            this.activeLoopId = null;
        }

        const removeRecursive = (list) => {
            const idx = list.findIndex(b => b.id === blockId);
            if (idx !== -1) {
                list.splice(idx, 1);
                return true;
            }
            for (let b of list) {
                if (b.children && removeRecursive(b.children)) return true;
            }
            return false;
        };

        removeRecursive(this.program);
        this.renderWorkspace();
        if (window.RhythmMixer) window.RhythmMixer.playWhoosh(false);
    }

    clearWorkspace() {
        this.program = [];
        this.activeLoopId = null;
        this.renderWorkspace();
        this.resetCanvas();
        if (window.RhythmMixer) window.RhythmMixer.playWhoosh(false);
    }

    resetCanvas() {
        this.stopExecution();
        this._initCanvas();
        this._setStatus('Tuval sıfırlandı. Fırça merkezde hazır!');
    }

    renderWorkspace() {
        if (!this.workspaceEl) return;
        this.workspaceEl.replaceChildren();

        if (this.program.length === 0) {
            const emptyBox = document.createElement('div');
            emptyBox.className = 'text-center py-5 text-muted';

            const iconEl = document.createElement('div');
            iconEl.className = 'fs-1 mb-2';
            iconEl.textContent = '🧩';

            const titleEl = document.createElement('h6');
            titleEl.className = 'fw-bold';
            titleEl.textContent = 'Kodlama Alanı Boş';

            const descEl = document.createElement('p');
            descEl.className = 'small mb-0';
            descEl.textContent = 'Sol paletten bloklara tıklayarak algoritmaya başla!';

            emptyBox.append(iconEl, titleEl, descEl);
            this.workspaceEl.appendChild(emptyBox);
            return;
        }

        // Aktif döngü bildirim çubuğu
        if (this.activeLoopId) {
            const activeLoop = this._findBlockById(this.program, this.activeLoopId);
            if (activeLoop) {
                const banner = document.createElement('div');
                banner.className = 'alert alert-warning py-1.5 px-3 mb-2 small d-flex align-items-center justify-content-between rounded-3 border-0 shadow-sm';

                const infoWrap = document.createElement('div');
                infoWrap.className = 'd-flex align-items-center gap-1.5 fw-bold';

                const pinSpan = document.createElement('span');
                pinSpan.textContent = '📍';

                const labelSpan = document.createElement('span');
                labelSpan.textContent = `'${activeLoop.label}' döngüsünün içine ekleniyor`;

                infoWrap.append(pinSpan, labelSpan);

                const exitBtn = document.createElement('button');
                exitBtn.type = 'button';
                exitBtn.className = 'btn btn-sm btn-outline-dark py-0 px-2 fw-bold';
                exitBtn.textContent = 'Döngüden Çık ↩';
                exitBtn.addEventListener('click', () => this.toggleLoopActive(activeLoop.id));

                banner.append(infoWrap, exitBtn);
                this.workspaceEl.appendChild(banner);
            }
        }

        const createActionButton = (label, title, extraClass, onClick) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = extraClass ? `btn-block-action ${extraClass}` : 'btn-block-action';
            btn.title = title;
            btn.setAttribute('aria-label', title);
            btn.textContent = label;
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                onClick();
            });
            return btn;
        };

        const buildBlockDOM = (block, isInsideLoop = false, index = 0, total = 1) => {
            const div = document.createElement('div');
            div.id = `dom_${block.id}`;
            const isLoopActive = this.activeLoopId === block.id;
            div.className = `block-item block-${block.category} ${isLoopActive ? 'block-loop-active' : ''}`;

            const row = document.createElement('div');
            row.className = 'd-flex align-items-center gap-2 w-100';

            const iconSpan = document.createElement('span');
            iconSpan.className = 'fs-5';
            iconSpan.textContent = block.icon || '🔹';

            const labelSpan = document.createElement('span');
            labelSpan.className = 'fw-bold';
            labelSpan.textContent = block.label;

            row.append(iconSpan, labelSpan);

            if (block.type === 'loop') {
                const count = parseInt(block.val, 10) || 2;
                const stepper = document.createElement('div');
                stepper.className = 'd-flex align-items-center gap-1 workshop-loop-stepper rounded-pill px-2 py-1 ms-2';

                const decBtn = document.createElement('button');
                decBtn.type = 'button';
                decBtn.className = 'btn btn-sm text-white p-0 px-1 fw-bold';
                decBtn.title = 'Tekrar sayısını azalt';
                decBtn.setAttribute('aria-label', 'Tekrar sayısını azalt');
                decBtn.textContent = '-';
                decBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.updateLoopCount(block.id, -1);
                });

                const countSpan = document.createElement('span');
                countSpan.className = 'small fw-bold px-1';
                countSpan.textContent = `${count}x`;

                const incBtn = document.createElement('button');
                incBtn.type = 'button';
                incBtn.className = 'btn btn-sm text-white p-0 px-1 fw-bold';
                incBtn.title = 'Tekrar sayısını artır';
                incBtn.setAttribute('aria-label', 'Tekrar sayısını artır');
                incBtn.textContent = '+';
                incBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.updateLoopCount(block.id, 1);
                });

                stepper.append(decBtn, countSpan, incBtn);
                row.appendChild(stepper);
            }

            const controls = document.createElement('div');
            controls.className = 'd-flex align-items-center gap-1 ms-auto';

            if (index > 0) {
                controls.appendChild(createActionButton('▲', 'Yukarı Taşı', '', () => this.moveBlockUp(block.id)));
            }
            if (index < total - 1) {
                controls.appendChild(createActionButton('▼', 'Aşağı Taşı', '', () => this.moveBlockDown(block.id)));
            }
            if (isInsideLoop) {
                controls.appendChild(createActionButton('⤴', 'Döngüden Çıkar', '', () => this.moveBlockOut(block.id)));
            }
            controls.appendChild(createActionButton('✕', 'Sil', 'btn-block-delete', () => this.removeBlock(block.id)));

            row.appendChild(controls);
            div.appendChild(row);

            if (block.type === 'loop') {
                // Döngü içi buton ve konteyner
                const childContainer = document.createElement('div');
                childContainer.className = `loop-inner-container ${isLoopActive ? 'loop-inner-active' : ''}`;
                childContainer.id = `inner_${block.id}`;

                const toggleActiveBtn = document.createElement('button');
                toggleActiveBtn.type = 'button';
                toggleActiveBtn.className = `btn btn-sm ${isLoopActive ? 'btn-warning text-dark fw-bold' : 'btn-outline-light text-white'} py-1 px-2 w-100 mb-1 rounded-2 small`;
                toggleActiveBtn.textContent = isLoopActive ? '✓ Bloklar Buraya Ekleniyor (Seçili)' : '+ Bu Döngünün İçine Blok Ekle';
                toggleActiveBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleLoopActive(block.id);
                });
                childContainer.appendChild(toggleActiveBtn);

                if (block.children && block.children.length > 0) {
                    block.children.forEach((child, cIdx) => {
                        childContainer.appendChild(buildBlockDOM(child, true, cIdx, block.children.length));
                    });
                } else {
                    const emptyTip = document.createElement('div');
                    emptyTip.className = 'workshop-loop-empty-tip small p-2 text-center fst-italic';
                    emptyTip.textContent = isLoopActive
                        ? '👈 Sol paletten bloklara tıklayarak bu döngünün içine ekle!'
                        : 'Döngü boş. Yukarıdaki "+ Bu Döngünün İçine Blok Ekle" düğmesine bas!';
                    childContainer.appendChild(emptyTip);
                }

                div.appendChild(childContainer);
            }

            return div;
        };

        this.program.forEach((block, idx) => {
            this.workspaceEl.appendChild(buildBlockDOM(block, false, idx, this.program.length));
        });
    }

    // ==========================================
    // PROGRAM YORUMLAYICISI (INTERPRETER)
    // ==========================================
    async runProgram() {
        if (this.isRunning) return;
        if (this.program.length === 0) {
            this._setStatus('Lütfen önce sol paletten blok ekleyin!');
            return;
        }

        if (window.RhythmMixer) window.RhythmMixer.ensureContext();

        const runToken = ++this.executionToken;
        this.isRunning = true;
        this.shouldStop = false;
        this.stepExecutionCount = 0;
        this._updateControls(true);
        this._setStatus('Program yürütülüyor... ▶');

        try {
            await this.executeBlockList(this.program, runToken);
            if (!this.shouldStop && this.executionToken === runToken) {
                this._setStatus('Tebrikler! Algoritma başarıyla tamamlandı 🎉');
                if (window.RhythmMixer) window.RhythmMixer.playSuccess();
            }
        } catch (e) {
            console.error(e);
        } finally {
            if (this.executionToken === runToken) {
                this.isRunning = false;
                this.shouldStop = false;
                this._updateControls(false);
                this._clearBlockHighlights();
                this.renderCanvas();
            }
        }
    }

    stopExecution() {
        if (!this.isRunning && !this.activeWaitTimer) return;
        this.executionToken++;
        this.shouldStop = true;
        this.isRunning = false;
        if (this.activeWaitTimer) {
            clearTimeout(this.activeWaitTimer);
            this.activeWaitTimer = null;
        }
        if (this.activeWaitResolver) {
            const resolve = this.activeWaitResolver;
            this.activeWaitResolver = null;
            resolve();
        }
        this._updateControls(false);
        this._clearBlockHighlights();
        this.renderCanvas();
        this._setStatus('Program durduruldu ⏹');
    }

    setSpeed(speedMs) {
        this.speed = speedMs;
    }

    async executeBlockList(list, runToken = this.executionToken) {
        for (let block of list) {
            if (this.shouldStop || this.executionToken !== runToken) break;
            await this.executeSingleBlock(block, runToken);
        }
    }

    async executeSingleBlock(block, runToken = this.executionToken) {
        if (this.shouldStop || this.executionToken !== runToken) return;

        // Sonsuz döngü ve aşırı bellek tüketimini önleyen güvenlik koruması (Max 1000 adım)
        this.stepExecutionCount = (this.stepExecutionCount || 0) + 1;
        if (this.stepExecutionCount > 1000) {
            this.shouldStop = true;
            this._setStatus('Program çok fazla adım çalıştırdı (Limit: 1000 adım). Güvenlik için durduruldu.');
            return;
        }

        // Görsel Blok Vurgusu
        this._highlightBlock(block.id);
        this._setStatus(`Çalışıyor: ${block.label}`);

        switch (block.type) {
            case 'forward': {
                const dist = parseInt(block.val, 10) || 50;
                const rad = (this.brush.angle * Math.PI) / 180;
                const newX = this.brush.x + Math.cos(rad) * dist;
                const newY = this.brush.y + Math.sin(rad) * dist;

                const clampedX = Math.max(10, Math.min(this.width - 10, newX));
                const clampedY = Math.max(10, Math.min(this.height - 10, newY));

                this.lines.push({
                    x1: this.brush.x,
                    y1: this.brush.y,
                    x2: clampedX,
                    y2: clampedY,
                    color: this.brush.color
                });

                this.brush.x = clampedX;
                this.brush.y = clampedY;

                if (window.RhythmMixer) window.RhythmMixer.playNote('Do', 0.2, 'sine', 0.2);
                this.renderCanvas();
                await this._wait(this.speed);
                break;
            }

            case 'backward': {
                const dist = parseInt(block.val, 10) || 50;
                const rad = (this.brush.angle * Math.PI) / 180;
                const newX = this.brush.x - Math.cos(rad) * dist;
                const newY = this.brush.y - Math.sin(rad) * dist;

                const clampedX = Math.max(10, Math.min(this.width - 10, newX));
                const clampedY = Math.max(10, Math.min(this.height - 10, newY));

                this.lines.push({
                    x1: this.brush.x,
                    y1: this.brush.y,
                    x2: clampedX,
                    y2: clampedY,
                    color: this.brush.color
                });

                this.brush.x = clampedX;
                this.brush.y = clampedY;

                if (window.RhythmMixer) window.RhythmMixer.playNote('Re', 0.2, 'sine', 0.2);
                this.renderCanvas();
                await this._wait(this.speed);
                break;
            }

            case 'turnRight': {
                const deg = parseInt(block.val, 10) || 90;
                this.brush.angle = (this.brush.angle + deg) % 360;
                if (window.RhythmMixer) window.RhythmMixer.playPop(380);
                this.renderCanvas();
                await this._wait(this.speed * 0.7);
                break;
            }

            case 'turnLeft': {
                const deg = parseInt(block.val, 10) || 90;
                this.brush.angle = (this.brush.angle - deg + 360) % 360;
                if (window.RhythmMixer) window.RhythmMixer.playPop(340);
                this.renderCanvas();
                await this._wait(this.speed * 0.7);
                break;
            }

            case 'color': {
                this.brush.color = block.val || '#3B82F6';
                if (window.RhythmMixer) window.RhythmMixer.playSparkle();
                this.renderCanvas();
                await this._wait(this.speed * 0.6);
                break;
            }

            case 'note': {
                const noteName = block.val || 'Do';
                if (window.RhythmMixer) window.RhythmMixer.playNote(noteName, 0.45, 'triangle', 0.4);
                this.renderCanvas();
                await this._wait(this.speed);
                break;
            }

            case 'loop': {
                const count = parseInt(block.val, 10) || 2;
                const children = block.children || [];
                for (let i = 0; i < count; i++) {
                    if (this.shouldStop || this.executionToken !== runToken) break;
                    this._setStatus(`Döngü (${i + 1} / ${count} tekrar)`);
                    if (window.RhythmMixer) window.RhythmMixer.playPercussion(false);
                    await this.executeBlockList(children, runToken);
                }
                break;
            }
        }
    }

    _highlightBlock(blockId) {
        this._clearBlockHighlights();
        const el = document.getElementById(`dom_${blockId}`);
        if (el) el.classList.add('block-running');
    }

    _clearBlockHighlights() {
        document.querySelectorAll('.block-running').forEach(b => b.classList.remove('block-running'));
    }

    _wait(ms) {
        return new Promise(resolve => {
            this.activeWaitResolver = resolve;
            this.activeWaitTimer = setTimeout(() => {
                this.activeWaitTimer = null;
                this.activeWaitResolver = null;
                resolve();
            }, ms);
        });
    }

    _setStatus(text) {
        if (this.statusText) this.statusText.textContent = text;
    }

    _updateControls(running) {
        if (this.runBtn) this.runBtn.disabled = running;
        if (this.stopBtn) this.stopBtn.disabled = !running;
        if (this.runSpinner) this.runSpinner.classList.toggle('d-none', !running);
    }

    // ==========================================
    // HAZIR ŞABLONLAR / PRESETS
    // ==========================================
    loadPreset(name) {
        this.clearWorkspace();

        if (name === 'square') {
            // Kare Çiz: 4 Kez (İleri 60 + Sağa 90 + Nota)
            const loopBlock = {
                id: 'p_sq_loop',
                type: 'loop',
                val: '4',
                label: 'Tekrarla (4 kez)',
                category: 'loop',
                icon: '🔁',
                children: [
                    { id: 'p_sq_fwd', type: 'forward', val: '60', label: 'İleri Git (60 px)', category: 'movement', icon: '🔵' },
                    { id: 'p_sq_trn', type: 'turnRight', val: '90', label: 'Sağa Dön (90°)', category: 'turn', icon: '🔄' },
                    { id: 'p_sq_not', type: 'note', val: 'Mi', label: 'Nota Çal: Mi', category: 'sound', icon: '🎵' }
                ]
            };
            this.program.push(loopBlock);
        } else if (name === 'triangle') {
            // Üçgen Dansı: 3 Kez (İleri 80 + Sağa 120 + Nota)
            const loopBlock = {
                id: 'p_tr_loop',
                type: 'loop',
                val: '3',
                label: 'Tekrarla (3 kez)',
                category: 'loop',
                icon: '🔁',
                children: [
                    { id: 'p_tr_fwd', type: 'forward', val: '80', label: 'İleri Git (80 px)', category: 'movement', icon: '🔵' },
                    { id: 'p_tr_trn', type: 'turnRight', val: '120', label: 'Sağa Dön (120°)', category: 'turn', icon: '🔄' },
                    { id: 'p_tr_not', type: 'note', val: 'Sol', label: 'Nota Çal: Sol', category: 'sound', icon: '🎵' }
                ]
            };
            this.program.push(loopBlock);
        } else if (name === 'star') {
            // Renkli Yıldız
            const loopBlock = {
                id: 'p_st_loop',
                type: 'loop',
                val: '5',
                label: 'Tekrarla (5 kez)',
                category: 'loop',
                icon: '🔁',
                children: [
                    { id: 'p_st_fwd', type: 'forward', val: '90', label: 'İleri Git (90 px)', category: 'movement', icon: '🔵' },
                    { id: 'p_st_trn', type: 'turnRight', val: '144', label: 'Sağa Dön (144°)', category: 'turn', icon: '🔄' },
                    { id: 'p_st_not', type: 'note', val: 'Do5', label: 'Nota Çal: Do5', category: 'sound', icon: '🎵' }
                ]
            };
            this.program.push(loopBlock);
        } else if (name === 'musicScale') {
            // Müzik Merdiveni
            const notes = ['Do', 'Re', 'Mi', 'Sol', 'La', 'Do5'];
            notes.forEach((n, i) => {
                this.program.push({
                    id: `p_sc_${i}`,
                    type: 'note',
                    val: n,
                    label: `Nota Çal: ${n}`,
                    category: 'sound',
                    icon: '🎵'
                });
                this.program.push({
                    id: `p_sc_fwd_${i}`,
                    type: 'forward',
                    val: '35',
                    label: 'İleri Git (35 px)',
                    category: 'movement',
                    icon: '🔵'
                });
            });
        }

        const presetLabels = {
            square: 'Kare',
            triangle: 'Üçgen',
            star: 'Yıldız',
            musicScale: 'Müzik Merdiveni'
        };

        this.renderWorkspace();
        this._setStatus(`'${presetLabels[name] || name}' şablonu yüklendi. 'Çalıştır'a bas!`);
    }
}

if (typeof window !== 'undefined') {
    window.WorkshopEngine = WorkshopEngine;
    window.AtolyeEngine = WorkshopEngine;

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('atolyeCanvas') && !window.workshop) {
            window.workshop = new WorkshopEngine();
        }
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WorkshopEngine };
}
