/**
 * RhythmCode (Püskül) - Syntax-Free Block AST Runner (Chapters 3 & 4)
 * Executes repeat, nested repeat, repeatUntilGoal, if, ifElse, and grid actions
 * with live block highlighting, iteration/condition badges, and infinite-loop protection.
 */
(function () {
    class BlockAstRunner {
        constructor(worldEngine, callbacks = {}) {
            this.world = worldEngine;
            this.onBlockActive = callbacks.onBlockActive || (() => {});
            this.onStatus = callbacks.onStatus || (() => {});
            this.isRunning = false;
            this.runToken = 0;
            this.stepDelayMs = 340;
            this.maxSteps = 90;
            this.stepCount = 0;
        }

        stop() {
            this.runToken++;
            this.isRunning = false;
            this.onBlockActive(null, null);
        }

        async run(program, options = {}) {
            const myToken = ++this.runToken;
            this.isRunning = true;
            this.stepCount = 0;
            const fastMode = Boolean(options.fast);
            const delay = fastMode ? 45 : this.stepDelayMs;

            try {
                const outcome = await this._execList(program, myToken, delay);
                if (myToken !== this.runToken) return { status: 'stopped' };

                this.isRunning = false;
                this.onBlockActive(null, null);

                if (outcome && outcome.failed) {
                    return { status: 'failed', reason: outcome.reason };
                }

                if (this.world.isAtGoal() && this.world.allStarsCollected()) {
                    return { status: 'won' };
                }
                if (this.world.isAtGoal() && !this.world.allStarsCollected()) {
                    return { status: 'failed', reason: 'missingStars' };
                }
                return { status: 'failed', reason: 'notAtGoal' };
            } catch (err) {
                this.isRunning = false;
                this.onBlockActive(null, null);
                return { status: 'failed', reason: err?.message || 'error' };
            }
        }

        async _execList(blocks, token, delay) {
            if (!Array.isArray(blocks)) return { failed: false };

            for (let block of blocks) {
                if (token !== this.runToken) return { failed: true, reason: 'stopped' };
                if (this.world.isAtGoal() && this.world.allStarsCollected()) {
                    return { failed: false };
                }

                this.stepCount++;
                if (this.stepCount > this.maxSteps) {
                    return { failed: true, reason: 'maxSteps' };
                }

                if (block.type === 'repeat') {
                    const count = Math.max(1, Math.min(12, parseInt(block.count, 10) || 2));
                    for (let iter = 1; iter <= count; iter++) {
                        if (token !== this.runToken) return { failed: true, reason: 'stopped' };
                        this.onBlockActive(block.id, `Tur ${iter}/${count}`);
                        await this._wait(Math.round(delay * 0.45), token);
                        const res = await this._execList(block.children || [], token, delay);
                        if (res.failed) return res;
                        if (this.world.isAtGoal() && this.world.allStarsCollected()) return { failed: false };
                    }
                    continue;
                }

                if (block.type === 'repeatUntilGoal') {
                    let iter = 0;
                    while (!this.world.isAtGoal()) {
                        if (token !== this.runToken) return { failed: true, reason: 'stopped' };
                        iter++;
                        if (iter > 36 || this.stepCount > this.maxSteps) {
                            return { failed: true, reason: 'maxSteps' };
                        }
                        this.onBlockActive(block.id, `Tur ${iter}`);
                        await this._wait(Math.round(delay * 0.35), token);
                        const res = await this._execList(block.children || [], token, delay);
                        if (res.failed) return res;
                    }
                    continue;
                }

                if (block.type === 'if' || block.type === 'ifElse') {
                    const matched = this.world.evaluateSensor(block.condition);
                    this.onBlockActive(block.id, matched ? 'DOĞRU ✓' : 'YANLIŞ ✗');
                    await this._wait(Math.round(delay * 0.65), token);
                    if (token !== this.runToken) return { failed: true, reason: 'stopped' };

                    const branch = matched ? (block.thenChildren || []) : (block.type === 'ifElse' ? (block.elseChildren || []) : []);
                    const res = await this._execList(branch, token, delay);
                    if (res.failed) return res;
                    continue;
                }

                // Leaf actions
                this.onBlockActive(block.id, null);
                let actionRes = { ok: true };
                if (block.type === 'forward') {
                    actionRes = this.world.stepForward();
                } else if (block.type === 'turnRight') {
                    actionRes = this.world.turnRight();
                } else if (block.type === 'turnLeft') {
                    actionRes = this.world.turnLeft();
                } else if (block.type === 'collect') {
                    actionRes = this.world.collectStar();
                }

                await this._wait(delay, token);
                if (token !== this.runToken) return { failed: true, reason: 'stopped' };
                if (!actionRes.ok) {
                    return { failed: true, reason: actionRes.reason };
                }
            }
            return { failed: false };
        }

        _wait(ms, token) {
            return new Promise((resolve) => {
                setTimeout(() => resolve(token === this.runToken), ms);
            });
        }
    }

    window.BlockAstRunner = BlockAstRunner;
})();
