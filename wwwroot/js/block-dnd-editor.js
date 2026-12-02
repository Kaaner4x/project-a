/**
 * RhythmCode (Püskül) - Pointer-Events Drag & Drop Block Editor (Chapters 3 & 4)
 * Supports dragging blocks from palette into root workspace, repeat containers,
 * and if/else branches on both desktop mouse and mobile touch, with live budget tracking.
 */
(function () {
    const SENSOR_LABELS = {
        wallAhead: 'Önümde Duvar Varsa',
        starHere: 'Altımda Yıldız Varsa',
        tileYellow: 'Sarı Karodaysam',
        tilePurple: 'Mor Karodaysam'
    };

    const BLOCK_CATALOG = {
        forward: { label: 'İleri Git', icon: '⬆️', css: 'block-movement' },
        turnRight: { label: 'Sağa Dön', icon: '↷', css: 'block-turn' },
        turnLeft: { label: 'Sola Dön', icon: '↶', css: 'block-turn' },
        collect: { label: 'Yıldızı Topla', icon: '⭐', css: 'block-color' },
        repeat: { label: 'Tekrarla', icon: '🔁', css: 'block-loop', isContainer: true },
        repeatUntilGoal: { label: 'Bayrağa Kadar Tekrarla', icon: '🏁', css: 'block-loop', isContainer: true },
        if: { label: 'Eğer', icon: '❓', css: 'block-condition', isCondition: true },
        ifElse: { label: 'Eğer / Değilse', icon: '🔀', css: 'block-condition', isCondition: true }
    };

    class BlockDndEditor {
        constructor(config) {
            this.paletteEl = document.getElementById(config.paletteId);
            this.workspaceEl = document.getElementById(config.workspaceId);
            this.budgetEl = document.getElementById(config.budgetId);
            this.allowedBlocks = config.allowedBlocks || ['forward', 'turnRight', 'turnLeft', 'repeat'];
            this.allowedSensors = config.allowedSensors || ['wallAhead', 'starHere', 'tileYellow', 'tilePurple'];
            this.maxBlocks = config.maxBlocks || 12;
            this.onChange = config.onChange || (() => {});

            this.program = [];
            this.history = [];
            this.activeBlockId = null;
            this.activeBadge = null;

            // Pointer drag state
            this.dragData = null;
            this.ghostEl = null;
            this.activeDropZone = null;

            this._onPointerMove = this._onPointerMove.bind(this);
            this._onPointerUp = this._onPointerUp.bind(this);

            this.renderPalette();
            this.renderWorkspace();
        }

        _createBlock(type) {
            const id = 'blk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
            if (type === 'repeat') {
                return { id, type, count: 3, children: [] };
            }
            if (type === 'repeatUntilGoal') {
                return { id, type, children: [] };
            }
            if (type === 'if') {
                return { id, type, condition: this.allowedSensors[0] || 'wallAhead', thenChildren: [] };
            }
            if (type === 'ifElse') {
                return { id, type, condition: this.allowedSensors[0] || 'wallAhead', thenChildren: [], elseChildren: [] };
            }
            return { id, type };
        }

        countBlocks(list = this.program) {
            let total = 0;
            for (let b of list) {
                total++;
                if (b.children) total += this.countBlocks(b.children);
                if (b.thenChildren) total += this.countBlocks(b.thenChildren);
                if (b.elseChildren) total += this.countBlocks(b.elseChildren);
            }
            return total;
        }

        getProgram() {
            return this.program;
        }

        _pushHistory() {
            this.history.push(JSON.parse(JSON.stringify(this.program)));
            if (this.history.length > 20) this.history.shift();
        }

        canUndo() {
            return this.history.length > 0;
        }

        undo() {
            if (!this.history.length) return false;
            this.program = this.history.pop();
            this.activeBlockId = null;
            this.activeBadge = null;
            if (window.RhythmMixer) window.RhythmMixer.playPop(380);
            this.renderWorkspace();
            this.onChange();
            return true;
        }

        clear() {
            if (this.program.length > 0) {
                this._pushHistory();
            }
            this.program = [];
            this.activeBlockId = null;
            this.activeBadge = null;
            this.renderWorkspace();
            this.onChange();
        }

        setActiveBlock(blockId, badgeText) {
            this.activeBlockId = blockId;
            this.activeBadge = badgeText;
            this.workspaceEl.querySelectorAll('.dnd-block-card').forEach((el) => {
                const isMatch = blockId && el.dataset.blockId === blockId;
                el.classList.toggle('is-executing', Boolean(isMatch));
                const badgeEl = el.querySelector('.dnd-live-badge');
                if (badgeEl) {
                    badgeEl.textContent = isMatch && badgeText ? badgeText : '';
                    badgeEl.style.display = isMatch && badgeText ? 'inline-flex' : 'none';
                }
            });
        }

        _findListByTarget(targetId, branch, list = this.program) {
            if (targetId === 'root') return this.program;
            for (let b of list) {
                if (b.id === targetId) {
                    if (branch === 'else') return b.elseChildren;
                    if (branch === 'then') return b.thenChildren;
                    return b.children;
                }
                const found =
                    (b.children && this._findListByTarget(targetId, branch, b.children)) ||
                    (b.thenChildren && this._findListByTarget(targetId, branch, b.thenChildren)) ||
                    (b.elseChildren && this._findListByTarget(targetId, branch, b.elseChildren));
                if (found) return found;
            }
            return null;
        }

        _removeBlockById(blockId, list = this.program) {
            const idx = list.findIndex((b) => b.id === blockId);
            if (idx !== -1) {
                return list.splice(idx, 1)[0];
            }
            for (let b of list) {
                const removed =
                    (b.children && this._removeBlockById(blockId, b.children)) ||
                    (b.thenChildren && this._removeBlockById(blockId, b.thenChildren)) ||
                    (b.elseChildren && this._removeBlockById(blockId, b.elseChildren));
                if (removed) return removed;
            }
            return null;
        }

        _isDescendant(parentBlock, targetId) {
            if (!parentBlock) return false;
            if (parentBlock.id === targetId) return true;
            const lists = [parentBlock.children, parentBlock.thenChildren, parentBlock.elseChildren].filter(Boolean);
            return lists.some((arr) => arr.some((child) => this._isDescendant(child, targetId)));
        }

        _findBlockById(blockId, list = this.program) {
            for (let b of list) {
                if (b.id === blockId) return b;
                const found =
                    (b.children && this._findBlockById(blockId, b.children)) ||
                    (b.thenChildren && this._findBlockById(blockId, b.thenChildren)) ||
                    (b.elseChildren && this._findBlockById(blockId, b.elseChildren));
                if (found) return found;
            }
            return null;
        }

        renderPalette() {
            if (!this.paletteEl) return;
            this.paletteEl.textContent = '';

            this.allowedBlocks.forEach((type) => {
                const meta = BLOCK_CATALOG[type];
                if (!meta) return;

                const btn = document.createElement('div');
                btn.className = `block-item ${meta.css} dnd-palette-item`;
                btn.setAttribute('role', 'button');
                btn.setAttribute('tabindex', '0');
                btn.title = 'Sürükle veya tek tıkla ekle';
                btn.dataset.blockType = type;

                const iconSpan = document.createElement('span');
                iconSpan.textContent = meta.icon;
                const labelSpan = document.createElement('span');
                labelSpan.textContent = meta.label;

                btn.appendChild(iconSpan);
                btn.appendChild(labelSpan);

                // Pointer drag start (desktop + mobile) & tap fallback
                btn.addEventListener('pointerdown', (e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    e.preventDefault();
                    this._startDrag(e, { source: 'palette', type, label: `${meta.icon} ${meta.label}`, css: meta.css });
                });

                btn.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this._appendNewBlockTo('root', null, type);
                    }
                });

                this.paletteEl.appendChild(btn);
            });
        }

        _appendNewBlockTo(targetId, branch, type) {
            if (this.countBlocks() >= this.maxBlocks) {
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                if (this.budgetEl) {
                    this.budgetEl.classList.add('budget-over');
                    setTimeout(() => this.budgetEl.classList.remove('budget-over'), 500);
                }
                return;
            }
            const targetList = this._findListByTarget(targetId, branch);
            if (!targetList) return;
            this._pushHistory();
            targetList.push(this._createBlock(type));
            if (window.RhythmMixer) window.RhythmMixer.playPop(520);
            this.renderWorkspace();
            this.onChange();
        }

        _startDrag(e, data) {
            this.dragData = {
                ...data,
                startX: e.clientX,
                startY: e.clientY,
                moved: false
            };

            window.addEventListener('pointermove', this._onPointerMove);
            window.addEventListener('pointerup', this._onPointerUp);
            window.addEventListener('pointercancel', this._onPointerUp);
        }

        _onPointerMove(e) {
            if (!this.dragData) return;
            const dist = Math.hypot(e.clientX - this.dragData.startX, e.clientY - this.dragData.startY);
            if (!this.dragData.moved && dist < 8) return;

            if (!this.dragData.moved) {
                this.dragData.moved = true;
                this.ghostEl = document.createElement('div');
                this.ghostEl.className = `block-item ${this.dragData.css} dnd-drag-ghost`;
                this.ghostEl.textContent = this.dragData.label;
                document.body.appendChild(this.ghostEl);
                document.body.classList.add('is-dragging-block');
            }

            if (this.ghostEl) {
                this.ghostEl.style.left = `${e.clientX}px`;
                this.ghostEl.style.top = `${e.clientY}px`;
            }

            // Detect drop zone under pointer
            const elUnder = document.elementFromPoint(e.clientX, e.clientY);
            const zone = elUnder ? elUnder.closest('.dnd-drop-zone') : null;

            if (this.activeDropZone && this.activeDropZone !== zone) {
                this.activeDropZone.classList.remove('is-drop-hover');
            }
            this.activeDropZone = zone;
            if (this.activeDropZone) {
                this.activeDropZone.classList.add('is-drop-hover');
            }
        }

        _onPointerUp() {
            window.removeEventListener('pointermove', this._onPointerMove);
            window.removeEventListener('pointerup', this._onPointerUp);
            window.removeEventListener('pointercancel', this._onPointerUp);

            const data = this.dragData;
            const zone = this.activeDropZone;

            if (this.ghostEl && this.ghostEl.parentNode) {
                this.ghostEl.parentNode.removeChild(this.ghostEl);
            }
            if (zone) zone.classList.remove('is-drop-hover');
            document.body.classList.remove('is-dragging-block');

            this.dragData = null;
            this.ghostEl = null;
            this.activeDropZone = null;

            if (!data) return;

            // Simple tap on palette block adds to root workspace
            if (!data.moved && data.source === 'palette') {
                this._appendNewBlockTo('root', null, data.type);
                return;
            }

            if (!data.moved || !zone) return;

            const targetId = zone.dataset.dropTarget || 'root';
            const branch = zone.dataset.dropBranch || null;

            if (data.source === 'palette') {
                this._appendNewBlockTo(targetId, branch, data.type);
            } else if (data.source === 'workspace') {
                const draggedBlock = this._findBlockById(data.blockId);
                if (!draggedBlock) return;
                // Prevent dropping a container into itself or its own descendant
                if (targetId !== 'root' && this._isDescendant(draggedBlock, targetId)) return;

                const targetList = this._findListByTarget(targetId, branch);
                if (!targetList) return;

                this._pushHistory();
                const removed = this._removeBlockById(data.blockId);
                if (removed) {
                    targetList.push(removed);
                    if (window.RhythmMixer) window.RhythmMixer.playPop(480);
                    this.renderWorkspace();
                    this.onChange();
                }
            }
        }

        _renderDropZone(blocks, targetId, branch, emptyHint) {
            const zone = document.createElement('div');
            zone.className = targetId === 'root' ? 'dnd-drop-zone dnd-root-zone' : 'dnd-drop-zone dnd-nested-zone';
            zone.dataset.dropTarget = targetId;
            if (branch) zone.dataset.dropBranch = branch;

            if (!blocks || blocks.length === 0) {
                const placeholder = document.createElement('div');
                placeholder.className = 'dnd-empty-hint';
                placeholder.textContent = emptyHint;
                zone.appendChild(placeholder);
            } else {
                blocks.forEach((blk) => {
                    zone.appendChild(this._renderBlockNode(blk));
                });
            }
            return zone;
        }

        _renderBlockNode(block) {
            const meta = BLOCK_CATALOG[block.type] || { label: block.type, icon: '🧩', css: 'block-movement' };
            const card = document.createElement('div');
            card.className = `dnd-block-card ${meta.css}`;
            card.dataset.blockId = block.id;

            const header = document.createElement('div');
            header.className = 'dnd-block-header';

            const dragHandle = document.createElement('span');
            dragHandle.className = 'dnd-drag-handle';
            dragHandle.textContent = '⠿';
            dragHandle.title = 'Taşımak için sürükle';
            dragHandle.addEventListener('pointerdown', (e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                e.preventDefault();
                this._startDrag(e, { source: 'workspace', blockId: block.id, label: `${meta.icon} ${meta.label}`, css: meta.css });
            });

            const titleWrap = document.createElement('div');
            titleWrap.className = 'dnd-block-title';
            const iconEl = document.createElement('span');
            iconEl.textContent = meta.icon;
            const textEl = document.createElement('span');
            textEl.textContent = meta.label;
            titleWrap.appendChild(iconEl);
            titleWrap.appendChild(textEl);

            header.appendChild(dragHandle);
            header.appendChild(titleWrap);

            // Repeat counter controls (- / count / +)
            if (block.type === 'repeat') {
                const countCtrl = document.createElement('div');
                countCtrl.className = 'dnd-count-ctrl';

                const minusBtn = document.createElement('button');
                minusBtn.type = 'button';
                minusBtn.className = 'dnd-mini-btn';
                minusBtn.textContent = '−';
                minusBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this._pushHistory();
                    block.count = Math.max(2, (block.count || 2) - 1);
                    this.renderWorkspace();
                    this.onChange();
                });

                const countBadge = document.createElement('span');
                countBadge.className = 'dnd-count-val';
                countBadge.textContent = `${block.count}x`;

                const plusBtn = document.createElement('button');
                plusBtn.type = 'button';
                plusBtn.className = 'dnd-mini-btn';
                plusBtn.textContent = '+';
                plusBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this._pushHistory();
                    block.count = Math.min(9, (block.count || 2) + 1);
                    this.renderWorkspace();
                    this.onChange();
                });

                countCtrl.appendChild(minusBtn);
                countCtrl.appendChild(countBadge);
                countCtrl.appendChild(plusBtn);
                header.appendChild(countCtrl);
            }

            // Condition sensor selector
            if (block.type === 'if' || block.type === 'ifElse') {
                const select = document.createElement('select');
                select.className = 'dnd-sensor-select';
                select.setAttribute('aria-label', 'Koşul Seç');
                this.allowedSensors.forEach((sensorKey) => {
                    const opt = document.createElement('option');
                    opt.value = sensorKey;
                    opt.textContent = SENSOR_LABELS[sensorKey] || sensorKey;
                    if (block.condition === sensorKey) opt.selected = true;
                    select.appendChild(opt);
                });
                select.addEventListener('change', (e) => {
                    block.condition = e.target.value;
                    this.onChange();
                });
                header.appendChild(select);
            }

            // Live execution badge (Tur 2/4 or DOĞRU ✓)
            const liveBadge = document.createElement('span');
            liveBadge.className = 'dnd-live-badge';
            liveBadge.style.display = 'none';
            header.appendChild(liveBadge);

            // Delete button
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'dnd-del-btn';
            delBtn.textContent = '×';
            delBtn.title = 'Bloğu Sil';
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this._pushHistory();
                this._removeBlockById(block.id);
                if (window.RhythmMixer) window.RhythmMixer.playPop(260);
                this.renderWorkspace();
                this.onChange();
            });
            header.appendChild(delBtn);

            card.appendChild(header);

            // Nested container zones
            if (block.type === 'repeat' || block.type === 'repeatUntilGoal') {
                card.appendChild(this._renderDropZone(block.children, block.id, 'children', 'Blokları buraya sürükle'));
            } else if (block.type === 'if') {
                card.appendChild(this._renderDropZone(block.thenChildren, block.id, 'then', 'DOĞRU ise yapılacakları buraya sürükle'));
            } else if (block.type === 'ifElse') {
                const thenLabel = document.createElement('div');
                thenLabel.className = 'dnd-branch-label';
                thenLabel.textContent = 'İSE (Doğruysa):';
                card.appendChild(thenLabel);
                card.appendChild(this._renderDropZone(block.thenChildren, block.id, 'then', 'Doğruysa buraya sürükle'));

                const elseLabel = document.createElement('div');
                elseLabel.className = 'dnd-branch-label';
                elseLabel.textContent = 'DEĞİLSE (Yanlışsa):';
                card.appendChild(elseLabel);
                card.appendChild(this._renderDropZone(block.elseChildren, block.id, 'else', 'Yanlışsa buraya sürükle'));
            }

            return card;
        }

        renderWorkspace() {
            if (!this.workspaceEl) return;
            this.workspaceEl.textContent = '';
            this.workspaceEl.appendChild(
                this._renderDropZone(this.program, 'root', null, 'Soldaki blokları buraya sürükleyip bırak!')
            );

            if (this.budgetEl) {
                const used = this.countBlocks();
                this.budgetEl.textContent = `${used} / ${this.maxBlocks} Blok`;
                this.budgetEl.classList.toggle('is-full', used >= this.maxBlocks);
            }
        }
    }

    window.BlockDndEditor = BlockDndEditor;
})();
