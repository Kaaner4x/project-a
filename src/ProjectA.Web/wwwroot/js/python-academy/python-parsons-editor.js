/**
 * RhythmCode (Püskül) - Touch-Friendly Parsons Problem Editor (Order + Indentation)
 * Lets students reorder Python lines and adjust indentation (0..2) without typing.
 */
(function () {
    class PythonParsonsEditor {
        constructor(config) {
            this.codeEl = document.getElementById(config.codeId);
            this.bankEl = document.getElementById(config.bankId);
            this.level = config.level;
            this.onChange = config.onChange || (() => {});
            this.glossaryLockedOff = !!config.glossaryLockedOff;
            this.showGlossary = this.glossaryLockedOff
                ? false
                : (typeof config.defaultGlossary === 'boolean' ? config.defaultGlossary : false);

            this.history = [];
            this.items = [];
            this._initItems(this.level.parsonsLines || []);
            this.render();
        }

        _initItems(sourceLines) {
            this.items = sourceLines.map((item, idx) => ({
                id: `p_${idx}`,
                text: item.text,
                indent: item.initialIndent ?? 0
            }));
        }

        loadStage(stageConfig) {
            this.level = stageConfig;
            this.history = [];
            this._initItems(stageConfig.parsonsLines || []);
            this.render();
            this.onChange();
        }

        _pushHistory() {
            this.history.push(this.items.map((x) => ({ ...x })));
            if (this.history.length > 20) this.history.shift();
        }

        canUndo() {
            return this.history.length > 0;
        }

        undo() {
            if (!this.history.length) return false;
            this.items = this.history.pop();
            if (window.RhythmMixer) window.RhythmMixer.playPop(380);
            this.render();
            this.onChange();
            return true;
        }

        clear() {
            this._pushHistory();
            this._initItems(this.level.parsonsLines || []);
            this.render();
            this.onChange();
        }

        toggleGlossary() {
            if (this.glossaryLockedOff) return false;
            this.showGlossary = !this.showGlossary;
            this.render();
            return this.showGlossary;
        }

        getFilledCount() {
            return this.items.length;
        }

        getTotalSlots() {
            return this.items.length;
        }

        hasEmptySlots() {
            return false;
        }

        buildCodeLines() {
            return this.items.map((item, idx) => ({
                lineIndex: idx,
                indent: item.indent,
                text: item.text.trim()
            }));
        }

        setActiveLine(lineIndex, badgeText, tone = 'info') {
            if (!this.codeEl) return;
            this.codeEl.querySelectorAll('.py-parsons-row').forEach((el) => {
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

        _move(idx, delta) {
            const target = idx + delta;
            if (target < 0 || target >= this.items.length) return;
            this._pushHistory();
            const tmp = this.items[idx];
            this.items[idx] = this.items[target];
            this.items[target] = tmp;
            if (window.RhythmMixer) window.RhythmMixer.playPop(500);
            this.render();
            this.onChange();
        }

        _indent(idx, delta) {
            const next = Math.max(0, Math.min(2, this.items[idx].indent + delta));
            if (next === this.items[idx].indent) return;
            this._pushHistory();
            this.items[idx].indent = next;
            if (window.RhythmMixer) window.RhythmMixer.playPop(460);
            this.render();
            this.onChange();
        }

        render() {
            if (!this.codeEl) return;
            this.codeEl.textContent = '';

            this.items.forEach((item, idx) => {
                const row = document.createElement('div');
                row.className = `py-parsons-row py-indent-${item.indent}`;
                row.dataset.lineIndex = String(idx);

                const top = document.createElement('div');
                top.className = 'py-parsons-main';

                const num = document.createElement('span');
                num.className = 'py-line-num';
                num.textContent = String(idx + 1);

                const code = document.createElement('code');
                code.className = 'py-parsons-code';
                code.textContent = item.text;

                const badge = document.createElement('span');
                badge.className = 'py-live-badge';
                badge.style.display = 'none';

                const controls = document.createElement('div');
                controls.className = 'py-parsons-controls';

                const mkBtn = (label, title, disabled, onClick) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'py-parsons-btn';
                    b.textContent = label;
                    b.title = title;
                    b.disabled = disabled;
                    b.addEventListener('click', onClick);
                    return b;
                };

                controls.append(
                    mkBtn('◀', 'Girintiyi azalt', item.indent === 0, () => this._indent(idx, -1)),
                    mkBtn('▶', 'Girintiyi artır (blok içine al)', item.indent >= 2, () => this._indent(idx, 1)),
                    mkBtn('▲', 'Yukarı taşı', idx === 0, () => this._move(idx, -1)),
                    mkBtn('▼', 'Aşağı taşı', idx === this.items.length - 1, () => this._move(idx, 1))
                );

                top.append(num, code, badge, controls);
                row.appendChild(top);

                if (this.showGlossary && window.PythonCodeGlossary && typeof window.PythonCodeGlossary.describeRawLine === 'function') {
                    const gloss = window.PythonCodeGlossary.describeRawLine(item.text, item.indent);
                    if (gloss) {
                        const sub = document.createElement('div');
                        sub.className = 'py-line-gloss';
                        sub.textContent = gloss;
                        row.appendChild(sub);
                    }
                }

                this.codeEl.appendChild(row);
            });

            if (this.bankEl) {
                this.bankEl.textContent = '';
                const tip = document.createElement('div');
                tip.className = 'py-parsons-tip';
                tip.textContent = '🧱 Satırları ▲ ▼ ile sırala, ◀ ▶ ile for / if bloğunun içine kaydır!';
                this.bankEl.appendChild(tip);
            }
        }
    }

    window.PythonParsonsEditor = PythonParsonsEditor;
})();
