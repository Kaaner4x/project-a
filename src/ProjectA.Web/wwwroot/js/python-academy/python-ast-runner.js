/**
 * RhythmCode (Püskül) - Safe Line-by-Line Python Subset AST Parser & Runner (Zero eval)
 * Supports: if / elif / else, for <var> in range(<N>):, ileri_git(), saga_don(), sola_don(), yildiz_topla()
 * Sensors: duvar_var(), yildiz_var(), sari_karo(), mor_karo()
 */
(function () {
    const SENSOR_MAP = {
        'duvar_var()': 'wallAhead',
        'yildiz_var()': 'starHere',
        'sari_karo()': 'tileYellow',
        'mor_karo()': 'tilePurple'
    };

    const ACTION_SET = new Set(['ileri_git()', 'saga_don()', 'sola_don()', 'yildiz_topla()']);

    function parsePythonLines(lines) {
        let pos = 0;

        function parseBlock(expectedIndent) {
            const stmts = [];
            while (pos < lines.length) {
                const line = lines[pos];
                if (!line.text) {
                    pos++;
                    continue;
                }
                if (line.indent < expectedIndent) break;
                if (line.indent > expectedIndent) {
                    return { error: `Satır ${line.lineIndex + 1} girintisi hatalı!` };
                }

                const text = line.text;

                // Action statement
                if (ACTION_SET.has(text)) {
                    stmts.push({ type: 'action', action: text, lineIndex: line.lineIndex });
                    pos++;
                    continue;
                }

                // for <var> in range(<N>):
                const forMatch = /^for\s+([a-zA-Z_]\w*)\s+in\s+range\((\d+)\)\s*:$/.exec(text);
                if (forMatch) {
                    const loopVar = forMatch[1];
                    const count = parseInt(forMatch[2], 10);
                    const lineIndex = line.lineIndex;
                    pos++;
                    const bodyRes = parseBlock(expectedIndent + 1);
                    if (bodyRes.error) return bodyRes;
                    if (!bodyRes.stmts.length) {
                        return { error: `Satır ${lineIndex + 1} döngü içi boş olamaz!` };
                    }
                    stmts.push({ type: 'for', loopVar, count, body: bodyRes.stmts, lineIndex });
                    continue;
                }

                // if <sensor>:
                const ifMatch = /^if\s+([a-zA-Z_]\w*\(\))\s*:$/.exec(text);
                if (ifMatch && SENSOR_MAP[ifMatch[1]]) {
                    const branches = [];
                    const firstCond = SENSOR_MAP[ifMatch[1]];
                    const firstLine = line.lineIndex;
                    pos++;
                    const thenRes = parseBlock(expectedIndent + 1);
                    if (thenRes.error) return thenRes;
                    branches.push({ cond: firstCond, body: thenRes.stmts, lineIndex: firstLine });

                    // Optional elif branches
                    while (pos < lines.length && lines[pos].indent === expectedIndent) {
                        const elifMatch = /^elif\s+([a-zA-Z_]\w*\(\))\s*:$/.exec(lines[pos].text);
                        if (!elifMatch) break;
                        if (!SENSOR_MAP[elifMatch[1]]) {
                            return { error: `Satır ${lines[pos].lineIndex + 1}: Bilinmeyen koşul '${elifMatch[1]}'!` };
                        }
                        const elifLine = lines[pos].lineIndex;
                        pos++;
                        const elifRes = parseBlock(expectedIndent + 1);
                        if (elifRes.error) return elifRes;
                        branches.push({ cond: SENSOR_MAP[elifMatch[1]], body: elifRes.stmts, lineIndex: elifLine });
                    }

                    // Optional else branch
                    let elseBody = null;
                    let elseLine = null;
                    if (pos < lines.length && lines[pos].indent === expectedIndent && /^else\s*:$/.test(lines[pos].text)) {
                        elseLine = lines[pos].lineIndex;
                        pos++;
                        const elseRes = parseBlock(expectedIndent + 1);
                        if (elseRes.error) return elseRes;
                        elseBody = elseRes.stmts;
                    }

                    stmts.push({ type: 'ifChain', branches, elseBody, elseLine, lineIndex: firstLine });
                    continue;
                }

                return {
                    error: `Satır ${line.lineIndex + 1} geçersiz Python kodu! Renkli boşluklara uygun parçayı yerleştir.`
                };
            }
            return { stmts };
        }

        const result = parseBlock(0);
        if (result.error) return result;
        if (pos < lines.length) {
            return { error: `Satır ${lines[pos].lineIndex + 1} beklenmeyen ifade!` };
        }
        return { ast: result.stmts };
    }

    class PythonAstRunner {
        constructor(world, options = {}) {
            this.world = world;
            this.onLineActive = options.onLineActive || (() => {});
            this.stepDelayMs = options.stepDelayMs || 380;
            this.maxSteps = options.maxSteps || 200;
            this.isRunning = false;
            this.runToken = 0;
        }

        stop() {
            this.runToken++;
            this.isRunning = false;
            this.onLineActive(null, '');
        }

        _wait(ms, token) {
            return new Promise((resolve) => {
                setTimeout(() => resolve(token === this.runToken), ms);
            });
        }

        async run(codeLines, opts = {}) {
            const parsed = parsePythonLines(codeLines);
            if (parsed.error) {
                return { status: 'syntax_error', message: parsed.error };
            }

            const token = ++this.runToken;
            this.isRunning = true;
            const delay = opts.instant ? 0 : this.stepDelayMs;
            let steps = 0;

            const execList = async (stmts) => {
                for (const stmt of stmts) {
                    if (token !== this.runToken) return { status: 'stopped' };
                    if (++steps > this.maxSteps) return { status: 'failed', reason: 'maxSteps' };

                    if (stmt.type === 'action') {
                        this.onLineActive(stmt.lineIndex, '▶', 'info');
                        let res = { ok: true };
                        if (stmt.action === 'ileri_git()') res = this.world.stepForward();
                        else if (stmt.action === 'saga_don()') this.world.turnRight();
                        else if (stmt.action === 'sola_don()') this.world.turnLeft();
                        else if (stmt.action === 'yildiz_topla()') res = this.world.collectStar();

                        if (!res.ok) {
                            return { status: 'failed', reason: res.reason };
                        }
                        if (delay > 0) {
                            const cont = await this._wait(delay, token);
                            if (!cont) return { status: 'stopped' };
                        }
                    } else if (stmt.type === 'for') {
                        for (let i = 0; i < stmt.count; i++) {
                            if (token !== this.runToken) return { status: 'stopped' };
                            this.onLineActive(stmt.lineIndex, `${stmt.loopVar} = ${i}`, 'loop');
                            if (delay > 0) {
                                const cont = await this._wait(Math.round(delay * 0.55), token);
                                if (!cont) return { status: 'stopped' };
                            }
                            const sub = await execList(stmt.body);
                            if (sub.status !== 'ok') return sub;
                        }
                    } else if (stmt.type === 'ifChain') {
                        let matched = false;
                        for (const br of stmt.branches) {
                            if (token !== this.runToken) return { status: 'stopped' };
                            const condVal = typeof this.world.evaluateSensor === 'function'
                                ? this.world.evaluateSensor(br.cond)
                                : this.world.sense(br.cond);
                            this.onLineActive(br.lineIndex, condVal ? 'True ✓' : 'False ✗', condVal ? 'true' : 'false');
                            if (delay > 0) {
                                const cont = await this._wait(Math.round(delay * 0.6), token);
                                if (!cont) return { status: 'stopped' };
                            }
                            if (condVal) {
                                matched = true;
                                const sub = await execList(br.body);
                                if (sub.status !== 'ok') return sub;
                                break;
                            }
                        }
                        if (!matched && stmt.elseBody) {
                            this.onLineActive(stmt.elseLine, 'else ✓', 'true');
                            if (delay > 0) {
                                const cont = await this._wait(Math.round(delay * 0.5), token);
                                if (!cont) return { status: 'stopped' };
                            }
                            const sub = await execList(stmt.elseBody);
                            if (sub.status !== 'ok') return sub;
                        }
                    }
                }
                return { status: 'ok' };
            };

            const finalRes = await execList(parsed.ast);
            this.isRunning = false;
            this.onLineActive(null, '');

            if (finalRes.status !== 'ok') return finalRes;
            const won = typeof this.world.isWon === 'function'
                ? this.world.isWon()
                : (this.world.isAtGoal() && this.world.allStarsCollected());
            if (won) return { status: 'won' };
            if (this.world.isAtGoal() && !this.world.allStarsCollected()) {
                return { status: 'failed', reason: 'missingStars' };
            }
            return { status: 'failed', reason: 'notAtGoal' };
        }
    }

    if (typeof window !== 'undefined') {
        window.PythonAstRunner = PythonAstRunner;
        window.parsePythonLines = parsePythonLines;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { PythonAstRunner, parsePythonLines };
    }
})();
