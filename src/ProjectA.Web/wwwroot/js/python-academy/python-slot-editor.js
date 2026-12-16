/**
 * RhythmCode (Püskül) - Color-Coded Python Fill-in-the-Blank Slot Editor (Zero Typing)
 * Supports Pointer Events drag-and-drop AND tap-to-fill/tap-to-remove, with 20-step Undo.
 */
(function () {
    class PythonSlotEditor {
        constructor(config) {
            this.codeEl = document.getElementById(config.codeId);
            this.bankEl = document.getElementById(config.bankId);
            this.level = config.level;
            this.onChange = config.onChange || (() => {});

            this.slotValues = {}; // slotId -> bankItemId
            this.history = [];
            this.bankItems = this._shuffleBank(this.level.bank || [], config.taskId || 1);
            this.bankMap = new Map(this.bankItems.map((item) => [item.id, item]));
            this.slotDefs = this._collectSlots(this.level.lines || []);
            this._applyInitialValues(this.level.initialValues);

            this.dragData = null;
            this.ghostEl = null;
            this.activeDropSlot = null;
            this.selectedSlotId = null;
            this.glossaryLockedOff = !!config.glossaryLockedOff;
            this.showGlossary = this.glossaryLockedOff
                ? false
                : (typeof config.defaultGlossary === 'boolean' ? config.defaultGlossary : this._loadGlossaryPref());

            this._onPointerMove = this._onPointerMove.bind(this);
            this._onPointerUp = this._onPointerUp.bind(this);

            this.render();
        }

        _applyInitialValues(initialValues) {
            if (!initialValues) return;
            for (const [slotId, tokenText] of Object.entries(initialValues)) {
                const match = this.bankItems.find((b) => b.text === tokenText && !Object.values(this.slotValues).includes(b.id));
                if (match) {
                    this.slotValues[slotId] = match.id;
                }
            }
        }

        loadStage(stageConfig, seed = 1) {
            this.level = stageConfig;
            this.slotValues = {};
            this.history = [];
            this.selectedSlotId = null;
            this.bankItems = this._shuffleBank(stageConfig.bank || [], seed);
            this.bankMap = new Map(this.bankItems.map((item) => [item.id, item]));
            this.slotDefs = this._collectSlots(stageConfig.lines || []);
            this._applyInitialValues(stageConfig.initialValues);
            this.render();
            this.onChange();
        }

        _loadGlossaryPref() {
            try {
                const raw = localStorage.getItem('puskul_py_gloss');
                return raw === '1';
            } catch {
                return false;
            }
        }

        toggleGlossary() {
            if (this.glossaryLockedOff) return false;
            this.showGlossary = !this.showGlossary;
            try {
                localStorage.setItem('puskul_py_gloss', this.showGlossary ? '1' : '0');
            } catch {
                // Ignore storage quota errors
            }
            this.render();
            return this.showGlossary;
        }

        _shuffleBank(bank, seed) {
            const arr = bank.map((b) => ({ ...b }));
            let s = (seed * 9301 + 49297) % 233280;
            for (let i = arr.length - 1; i > 0; i--) {
                s = (s * 9301 + 49297) % 233280;
                const j = s % (i + 1);
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        _collectSlots(lines) {
            const slots = [];
            lines.forEach((line) => {
                (line.parts || []).forEach((part) => {
                    if (part.slot) {
                        slots.push({ id: part.slot, kind: part.kind || 'action', placeholder: part.placeholder || '...' });
                    }
                });
            });
            return slots;
        }

        _pushHistory() {
            this.history.push({ ...this.slotValues });
            if (this.history.length > 20) this.history.shift();
        }

        canUndo() {
            return this.history.length > 0;
        }

        undo() {
            if (!this.history.length) return false;
            this.slotValues = this.history.pop();
            if (window.RhythmMixer) window.RhythmMixer.playPop(380);
            this.render();
            this.onChange();
            return true;
        }

        clear() {
            if (Object.keys(this.slotValues).length > 0) {
                this._pushHistory();
            }
            this.slotValues = {};
            this.render();
            this.onChange();
        }

        getFilledCount() {
            return Object.keys(this.slotValues).length;
        }

        getTotalSlots() {
            return this.slotDefs.length;
        }

        hasEmptySlots() {
            return this.getFilledCount() < this.getTotalSlots();
        }

        _isBankItemUsed(itemId) {
            return Object.values(this.slotValues).includes(itemId);
        }

        _findFirstEmptySlot(preferredKind) {
            if (this.selectedSlotId && !this.slotValues[this.selectedSlotId]) {
                return this.selectedSlotId;
            }
            const match = this.slotDefs.find((s) => !this.slotValues[s.id] && s.kind === preferredKind);
            if (match) return match.id;
            const any = this.slotDefs.find((s) => !this.slotValues[s.id]);
            return any ? any.id : null;
        }

        placeItemInSlot(itemId, slotId) {
            if (!this.bankMap.has(itemId) || !slotId) return;
            this._pushHistory();
            // Remove item from any previous slot
            for (const [k, v] of Object.entries(this.slotValues)) {
                if (v === itemId) delete this.slotValues[k];
            }
            this.slotValues[slotId] = itemId;
            if (this.selectedSlotId === slotId) this.selectedSlotId = null;
            if (window.RhythmMixer) window.RhythmMixer.playPop(540);
            this.render(slotId);
            this.onChange();
        }

        removeFromSlot(slotId) {
            if (!this.slotValues[slotId]) return;
            this._pushHistory();
            delete this.slotValues[slotId];
            this.selectedSlotId = slotId;
            if (window.RhythmMixer) window.RhythmMixer.playPop(300);
            this.render(slotId);
            this.onChange();
        }

        buildCodeLines() {
            return (this.level.lines || []).map((line, idx) => {
                let text = '';
                (line.parts || []).forEach((part) => {
                    if (part.slot) {
                        const itemId = this.slotValues[part.slot];
                        const item = itemId ? this.bankMap.get(itemId) : null;
                        text += item ? item.text : '';
                    } else {
                        text += part.text || '';
                    }
                });
                return {
                    lineIndex: idx,
                    indent: line.indent || 0,
                    text: text.trim()
                };
            });
        }

        setActiveLine(lineIndex, badgeText, tone = 'info') {
            if (!this.codeEl) return;
            this.codeEl.querySelectorAll('.py-code-line').forEach((el) => {
                const idx = parseInt(el.dataset.lineIndex, 10);
                const isMatch = lineIndex !== null && idx === lineIndex;
                el.classList.toggle('is-executing', isMatch);
                const badgeEl = el.querySelector('.py-live-badge');
                if (badgeEl) {
                    if (isMatch && badgeText) {
                        badgeEl.textContent = badgeText;
                        badgeEl.dataset.tone = tone;
                        badgeEl.style.display = 'inline-flex';
                    } else {
                        badgeEl.textContent = '';
                        badgeEl.style.display = 'none';
                    }
                }
            });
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
                this.ghostEl.className = `py-token-chip py-kind-${this.dragData.kind} py-drag-ghost`;
                this.ghostEl.textContent = this.dragData.text;
                document.body.appendChild(this.ghostEl);
                document.body.classList.add('is-dragging-block');
            }

            if (this.ghostEl) {
                this.ghostEl.style.left = `${e.clientX}px`;
                this.ghostEl.style.top = `${e.clientY}px`;
            }

            const elUnder = document.elementFromPoint(e.clientX, e.clientY);
            const slotEl = elUnder ? elUnder.closest('.py-slot') : null;

            if (this.activeDropSlot && this.activeDropSlot !== slotEl) {
                this.activeDropSlot.classList.remove('is-drop-hover');
            }
            this.activeDropSlot = slotEl;
            if (this.activeDropSlot) {
                this.activeDropSlot.classList.add('is-drop-hover');
            }
        }

        _onPointerUp() {
            window.removeEventListener('pointermove', this._onPointerMove);
            window.removeEventListener('pointerup', this._onPointerUp);
            window.removeEventListener('pointercancel', this._onPointerUp);

            const data = this.dragData;
            const slotEl = this.activeDropSlot;

            if (this.ghostEl && this.ghostEl.parentNode) {
                this.ghostEl.parentNode.removeChild(this.ghostEl);
            }
            if (slotEl) slotEl.classList.remove('is-drop-hover');
            document.body.classList.remove('is-dragging-block');

            this.dragData = null;
            this.ghostEl = null;
            this.activeDropSlot = null;

            if (!data) return;

            // Tap behavior (no drag)
            if (!data.moved) {
                if (data.source === 'bank') {
                    const targetSlot = this._findFirstEmptySlot(data.kind);
                    if (targetSlot) {
                        this.placeItemInSlot(data.itemId, targetSlot);
                    } else if (window.RhythmMixer) {
                        window.RhythmMixer.playErrorSoft();
                    }
                } else if (data.source === 'slot') {
                    this.removeFromSlot(data.fromSlotId);
                }
                return;
            }

            // Drag-drop behavior
            if (slotEl && slotEl.dataset.slotId) {
                this.placeItemInSlot(data.itemId, slotEl.dataset.slotId);
            } else if (data.source === 'slot') {
                this.removeFromSlot(data.fromSlotId);
            }
        }

        render(restoreFocusSlotId = null) {
            this._renderCode();
            this._renderBank();
            if (restoreFocusSlotId && this.codeEl) {
                const targetEl = this.codeEl.querySelector(`.py-slot[data-slot-id="${restoreFocusSlotId}"]`);
                if (targetEl) targetEl.focus({ preventScroll: true });
            }
        }

        _detectScopeKind(line) {
            const raw = (line.parts || [])
                .map((part) => {
                    if (part.slot) {
                        const itemId = this.slotValues[part.slot];
                        const item = itemId ? this.bankMap.get(itemId) : null;
                        return item ? item.text : '';
                    }
                    return part.text || '';
                })
                .join(' ');
            if (/\bfor\b/.test(raw) || /\bin\b/.test(raw) || raw.includes('range(')) {
                return 'for';
            }
            if (/^\s*else\b/.test(raw)) {
                return 'else';
            }
            return 'if';
        }

        _buildScopeTree(lines) {
            const indexed = lines.map((line, idx) => ({ line, idx, indent: line.indent || 0 }));
            let cursor = 0;

            const parseLevel = (minIndent) => {
                const nodes = [];
                while (cursor < indexed.length && indexed[cursor].indent >= minIndent) {
                    const current = indexed[cursor];
                    cursor++;

                    if (cursor < indexed.length && indexed[cursor].indent > current.indent) {
                        const children = parseLevel(indexed[cursor].indent);
                        nodes.push({
                            type: 'scope',
                            scopeKind: this._detectScopeKind(current.line),
                            header: current,
                            children
                        });
                    } else {
                        nodes.push({
                            type: 'line',
                            entry: current
                        });
                    }
                }
                return nodes;
            };

            return parseLevel(0);
        }

        _renderCode() {
            if (!this.codeEl) return;
            this.codeEl.textContent = '';

            const nextEmptySlotId = this._findFirstEmptySlot(null);
            const tree = this._buildScopeTree(this.level.lines || []);

            const appendNodes = (nodes, container) => {
                nodes.forEach((node) => {
                    if (node.type === 'scope') {
                        const box = document.createElement('div');
                        box.className = `py-scope-block py-scope-${node.scopeKind}`;

                        const headerEl = this._renderLineElement(node.header.line, node.header.idx, nextEmptySlotId, true);
                        box.appendChild(headerEl);

                        const bodyEl = document.createElement('div');
                        bodyEl.className = 'py-scope-body';
                        appendNodes(node.children, bodyEl);
                        box.appendChild(bodyEl);

                        container.appendChild(box);
                    } else {
                        const lineEl = this._renderLineElement(node.entry.line, node.entry.idx, nextEmptySlotId, false);
                        container.appendChild(lineEl);
                    }
                });
            };

            appendNodes(tree, this.codeEl);
        }

        _renderLineElement(line, idx, nextEmptySlotId, isScopeHeader) {
            const glossary = window.PythonCodeGlossary;
            const indent = line.indent || 0;
            const row = document.createElement('div');
            row.className = `py-code-line ${isScopeHeader ? 'py-scope-header' : ''} ${indent > 0 ? 'is-indented' : ''}`.trim();
            row.dataset.lineIndex = String(idx);

            const mainRow = document.createElement('div');
            mainRow.className = 'py-code-line-main';

            const numEl = document.createElement('span');
            numEl.className = 'py-line-num';
            numEl.textContent = String(idx + 1);
            mainRow.appendChild(numEl);

            const contentEl = document.createElement('div');
            contentEl.className = 'py-line-content';

            (line.parts || []).forEach((part) => {
                if (part.slot) {
                    const slotEl = document.createElement('span');
                    const itemId = this.slotValues[part.slot];
                    const item = itemId ? this.bankMap.get(itemId) : null;
                    const isNext = !item && part.slot === nextEmptySlotId;

                    slotEl.className = `py-slot py-slot-kind-${part.kind || 'action'} ${item ? 'is-filled' : 'is-empty'} ${isNext ? 'is-next-slot' : ''}`;
                    slotEl.dataset.slotId = part.slot;
                    slotEl.setAttribute('role', 'button');
                    slotEl.setAttribute('tabindex', '0');

                    if (item) {
                        const info = glossary ? glossary.describeToken(item.text) : null;
                        if (info && info.icon) {
                            const iconSpan = document.createElement('span');
                            iconSpan.className = 'py-slot-icon';
                            iconSpan.setAttribute('aria-hidden', 'true');
                            iconSpan.textContent = info.icon;
                            slotEl.appendChild(iconSpan);
                        }
                        const txtSpan = document.createElement('span');
                        txtSpan.textContent = item.text;
                        slotEl.appendChild(txtSpan);

                        slotEl.title = info && info.label
                            ? `${info.label} — Çıkarmak için dokun`
                            : 'Çıkarmak için dokun veya başka yere sürükle';
                        slotEl.addEventListener('pointerdown', (e) => {
                            if (e.button !== 0 && e.pointerType === 'mouse') return;
                            e.preventDefault();
                            this._startDrag(e, {
                                source: 'slot',
                                fromSlotId: part.slot,
                                itemId: item.id,
                                text: item.text,
                                kind: item.kind
                            });
                        });
                        slotEl.addEventListener('keydown', (e) => {
                            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Backspace' || e.key === 'Delete') {
                                e.preventDefault();
                                this.removeFromSlot(part.slot);
                            }
                        });
                    } else {
                        const kindIcon = part.kind === 'kw' ? '🟣' : (part.kind === 'cond' || part.kind === 'num' ? '🟠' : '🔵');
                        const iconEl = document.createElement('span');
                        iconEl.setAttribute('aria-hidden', 'true');
                        iconEl.textContent = kindIcon;
                        const lblEl = document.createElement('span');
                        lblEl.textContent = part.placeholder || 'boşluk';
                        slotEl.appendChild(iconEl);
                        slotEl.appendChild(lblEl);

                        const isSelected = this.selectedSlotId === part.slot;
                        if (isSelected) slotEl.classList.add('is-drop-hover');
                        slotEl.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                        slotEl.setAttribute('aria-label', `Boşluk ${part.placeholder || part.slot}: aşağıdan parça seçerek doldur`);
                        slotEl.title = 'Hedef boşluk olarak seçmek için dokun veya Enter tuşuna bas';

                        const selectSlot = () => {
                            this.selectedSlotId = this.selectedSlotId === part.slot ? null : part.slot;
                            this.render(part.slot);
                        };
                        slotEl.addEventListener('click', selectSlot);
                        slotEl.addEventListener('keydown', (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                selectSlot();
                            }
                        });
                    }

                    contentEl.appendChild(slotEl);
                } else {
                    const span = document.createElement('span');
                    span.className = `py-tok py-tok-${part.kind || 'punct'}`;
                    span.textContent = part.text || '';
                    contentEl.appendChild(span);
                }
            });

            const liveBadge = document.createElement('span');
            liveBadge.className = 'py-live-badge';
            liveBadge.style.display = 'none';
            contentEl.appendChild(liveBadge);

            mainRow.appendChild(contentEl);
            row.appendChild(mainRow);

            if (this.showGlossary && glossary) {
                const glossText = glossary.describeLine(line, this.slotValues, this.bankMap);
                if (glossText) {
                    const glossEl = document.createElement('div');
                    glossEl.className = 'py-line-gloss';
                    glossEl.style.paddingLeft = '2.05rem';
                    glossEl.textContent = `# ${glossText}`;
                    row.appendChild(glossEl);
                }
            }

            return row;
        }

        _renderBank() {
            if (!this.bankEl) return;
            this.bankEl.textContent = '';

            const glossary = window.PythonCodeGlossary;

            this.bankItems.forEach((item) => {
                const used = this._isBankItemUsed(item.id);
                const info = glossary ? glossary.describeToken(item.text) : null;

                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = `py-token-chip py-kind-${item.kind} ${used ? 'is-used' : ''}`;
                chip.disabled = used;
                chip.title = used
                    ? 'Bu parça kodda kullanılıyor'
                    : (info && info.label ? `${item.text} — ${info.label} (Yerleştirmek için dokun veya sürükle)` : 'Boşluğa sürükle veya tek tıkla yerleştir');

                const mainLine = document.createElement('span');
                mainLine.className = 'py-chip-main';
                if (info && info.icon) {
                    const ico = document.createElement('span');
                    ico.className = 'py-chip-icon';
                    ico.setAttribute('aria-hidden', 'true');
                    ico.textContent = info.icon;
                    mainLine.appendChild(ico);
                }
                const codeTxt = document.createElement('span');
                codeTxt.textContent = item.text;
                mainLine.appendChild(codeTxt);
                chip.appendChild(mainLine);

                if (this.showGlossary && info && info.label) {
                    const subLine = document.createElement('span');
                    subLine.className = 'py-chip-sub';
                    subLine.textContent = info.label;
                    chip.appendChild(subLine);
                }

                if (!used) {
                    chip.addEventListener('pointerdown', (e) => {
                        if (e.button !== 0 && e.pointerType === 'mouse') return;
                        e.preventDefault();
                        this._startDrag(e, {
                            source: 'bank',
                            itemId: item.id,
                            text: item.text,
                            kind: item.kind
                        });
                    });

                    chip.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            const target = this._findFirstEmptySlot(item.kind);
                            if (target) this.placeItemInSlot(item.id, target);
                        }
                    });
                }

                this.bankEl.appendChild(chip);
            });
        }
    }

    window.PythonSlotEditor = PythonSlotEditor;
})();
