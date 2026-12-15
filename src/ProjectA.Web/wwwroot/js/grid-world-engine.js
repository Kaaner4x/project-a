/**
 * RhythmCode (Püskül) - Interactive Grid World Engine (Chapters 3 & 4)
 * Renders 6x6 / 8x8 grid stages with walls, colored sensor tiles, stars, goal flag,
 * and Püskül character with directional facing and sensor queries.
 */
(function () {
    const DIRS = [
        { dx: 1, dy: 0, angle: 0 },     // 0: East (Sağ)
        { dx: 0, dy: 1, angle: 90 },    // 1: South (Aşağı)
        { dx: -1, dy: 0, angle: 180 },  // 2: West (Sol)
        { dx: 0, dy: -1, angle: 270 }   // 3: North (Yukarı)
    ];

    class GridWorldEngine {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;

            this.ctx = this.canvas.getContext('2d');
            this.width = 480;
            this.height = 480;
            CanvasEngine.setupHiDPI(this.canvas, this.width, this.height);

            this.particles = new ParticleSystem();
            this.level = null;
            this.variantIndex = 0;
            this.gridSize = 6;
            this.walls = new Set();
            this.tiles = new Map(); // "x,y" -> 'yellow' | 'purple'
            this.stars = new Set(); // "x,y"
            this.collectedStars = new Set();
            this.goal = { x: 5, y: 0 };
            this.player = { x: 0, y: 0, dir: 0 };
            this.trail = [];
            this.bumpTimer = 0;
            this.animId = null;
            this._isDestroyed = false;

            this._loop = this._loop.bind(this);
            this._loop();
        }

        loadLevel(levelConfig, variantIdx = 0) {
            this.level = levelConfig;
            const variants = Array.isArray(levelConfig.variants) && levelConfig.variants.length > 0
                ? levelConfig.variants
                : [levelConfig];
            this.variantIndex = variantIdx % variants.length;
            const active = variants[this.variantIndex];

            this.gridSize = active.gridSize || levelConfig.gridSize || 6;
            this.walls = new Set((active.walls || []).map(([x, y]) => `${x},${y}`));
            this.tiles = new Map();
            (active.yellowTiles || []).forEach(([x, y]) => this.tiles.set(`${x},${y}`, 'yellow'));
            (active.purpleTiles || []).forEach(([x, y]) => this.tiles.set(`${x},${y}`, 'purple'));
            this.stars = new Set((active.stars || []).map(([x, y]) => `${x},${y}`));
            this.collectedStars = new Set();
            this.goal = { x: active.goal[0], y: active.goal[1] };
            this.player = {
                x: active.start[0],
                y: active.start[1],
                dir: active.startDir ?? 0
            };
            this.trail = [{ x: this.player.x, y: this.player.y }];
            this.bumpTimer = 0;
        }

        reset(nextVariant = false) {
            if (!this.level) return;
            const variants = Array.isArray(this.level.variants) ? this.level.variants : [this.level];
            const idx = nextVariant && variants.length > 1
                ? (this.variantIndex + 1) % variants.length
                : this.variantIndex;
            this.loadLevel(this.level, idx);
        }

        getVariantCount() {
            if (!this.level || !Array.isArray(this.level.variants)) return 1;
            return Math.max(1, this.level.variants.length);
        }

        getSnapshot() {
            return {
                player: { x: this.player.x, y: this.player.y, dir: this.player.dir },
                collectedStars: Array.from(this.collectedStars),
                trail: this.trail.map((p) => ({ x: p.x, y: p.y }))
            };
        }

        restoreSnapshot(snap) {
            if (!snap) return;
            this.player = { x: snap.player.x, y: snap.player.y, dir: snap.player.dir };
            this.collectedStars = new Set(snap.collectedStars || []);
            this.trail = (snap.trail || []).map((p) => ({ x: p.x, y: p.y }));
            this.bumpTimer = 0;
        }

        isAt(x, y) {
            return this.player.x === x && this.player.y === y;
        }

        // --- SENSORS ---
        isWallAhead() {
            const d = DIRS[this.player.dir];
            const nx = this.player.x + d.dx;
            const ny = this.player.y + d.dy;
            if (nx < 0 || ny < 0 || nx >= this.gridSize || ny >= this.gridSize) return true;
            return this.walls.has(`${nx},${ny}`);
        }

        hasStarHere() {
            const key = `${this.player.x},${this.player.y}`;
            return this.stars.has(key) && !this.collectedStars.has(key);
        }

        getTileColorHere() {
            return this.tiles.get(`${this.player.x},${this.player.y}`) || null;
        }

        isAtGoal() {
            return this.player.x === this.goal.x && this.player.y === this.goal.y;
        }

        allStarsCollected() {
            return this.collectedStars.size >= this.stars.size;
        }

        evaluateSensor(sensorName) {
            switch (sensorName) {
                case 'wallAhead': return this.isWallAhead();
                case 'starHere': return this.hasStarHere();
                case 'tileYellow': return this.getTileColorHere() === 'yellow';
                case 'tilePurple': return this.getTileColorHere() === 'purple';
                default: return false;
            }
        }

        // --- ACTIONS ---
        stepForward() {
            if (this.isWallAhead()) {
                this.bumpTimer = 14;
                if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
                return { ok: false, reason: 'wall' };
            }
            const d = DIRS[this.player.dir];
            this.player.x += d.dx;
            this.player.y += d.dy;
            this.trail.push({ x: this.player.x, y: this.player.y });
            if (window.RhythmMixer) window.RhythmMixer.playNote('Do', 0.14, 'triangle', 0.22);
            return { ok: true };
        }

        turnRight() {
            this.player.dir = (this.player.dir + 1) % 4;
            if (window.RhythmMixer) window.RhythmMixer.playPop(440);
            return { ok: true };
        }

        turnLeft() {
            this.player.dir = (this.player.dir + 3) % 4;
            if (window.RhythmMixer) window.RhythmMixer.playPop(380);
            return { ok: true };
        }

        collectStar() {
            const key = `${this.player.x},${this.player.y}`;
            if (this.stars.has(key) && !this.collectedStars.has(key)) {
                this.collectedStars.add(key);
                const center = this._cellCenter(this.player.x, this.player.y);
                this.particles.burst(center.x, center.y, 24);
                if (window.RhythmMixer) {
                    window.RhythmMixer.playNote('Sol', 0.25, 'sine', 0.35);
                    window.RhythmMixer.playSparkle();
                }
                return { ok: true, collected: true };
            }
            if (window.RhythmMixer) window.RhythmMixer.playErrorSoft();
            return { ok: false, reason: 'noStar' };
        }

        _cellMetrics() {
            const pad = 20;
            const boardSize = this.width - pad * 2;
            const cellSize = boardSize / this.gridSize;
            return { pad, boardSize, cellSize };
        }

        _cellCenter(gx, gy) {
            const { pad, cellSize } = this._cellMetrics();
            return {
                x: pad + gx * cellSize + cellSize / 2,
                y: pad + gy * cellSize + cellSize / 2
            };
        }

        _loop() {
            if (this._isDestroyed) return;
            if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
                this.render();
            }
            this.animId = requestAnimationFrame(this._loop);
        }

        render() {
            if (!this.ctx) return;
            const ctx = this.ctx;
            const { pad, boardSize, cellSize } = this._cellMetrics();

            ctx.clearRect(0, 0, this.width, this.height);

            // Board backdrop (flat Redshift mist)
            ctx.save();
            ctx.fillStyle = '#F4F2F8';
            ctx.fillRect(0, 0, this.width, this.height);

            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#B8B0C8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(pad - 6, pad - 6, boardSize + 12, boardSize + 12, 6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Grid cells
            for (let y = 0; y < this.gridSize; y++) {
                for (let x = 0; x < this.gridSize; x++) {
                    const key = `${x},${y}`;
                    const cx = pad + x * cellSize;
                    const cy = pad + y * cellSize;
                    const isWall = this.walls.has(key);
                    const tileColor = this.tiles.get(key);

                    ctx.save();
                    if (isWall) {
                        this._drawWallCell(ctx, cx, cy, cellSize);
                    } else {
                        if (tileColor === 'yellow') {
                            ctx.fillStyle = '#FEF08A';
                            ctx.strokeStyle = '#C25E00';
                            ctx.lineWidth = 2;
                        } else if (tileColor === 'purple') {
                            ctx.fillStyle = '#E9D5FF';
                            ctx.strokeStyle = '#6A3A9A';
                            ctx.lineWidth = 2;
                        } else {
                            ctx.fillStyle = (x + y) % 2 === 0 ? '#FFFFFF' : '#F4F2F8';
                            ctx.strokeStyle = '#B8B0C8';
                            ctx.lineWidth = 1.5;
                        }
                        ctx.beginPath();
                        ctx.roundRect(cx + 2, cy + 2, cellSize - 4, cellSize - 4, 4);
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();
                }
            }

            // Trail line (flat crisp stroke)
            if (this.trail.length > 1) {
                ctx.save();
                ctx.strokeStyle = 'rgba(106, 58, 154, 0.28)';
                ctx.lineWidth = Math.max(4, cellSize * 0.12);
                ctx.lineCap = 'square';
                ctx.lineJoin = 'miter';
                ctx.beginPath();
                this.trail.forEach((pt, idx) => {
                    const c = this._cellCenter(pt.x, pt.y);
                    if (idx === 0) ctx.moveTo(c.x, c.y);
                    else ctx.lineTo(c.x, c.y);
                });
                ctx.stroke();
                ctx.restore();
            }

            // Collectible stars (static flat star, no continuous bobbing)
            this.stars.forEach((key) => {
                if (this.collectedStars.has(key)) return;
                const [sx, sy] = key.split(',').map(Number);
                const c = this._cellCenter(sx, sy);
                const rOuter = cellSize * 0.27;
                CanvasEngine.drawStar(ctx, c.x, c.y, 5, rOuter, rOuter * 0.48, '#F59E0B', '#C25E00');
            });

            // Goal flag (flat sharp-light badge, no continuous pulse)
            const gc = this._cellCenter(this.goal.x, this.goal.y);
            ctx.save();
            ctx.translate(gc.x, gc.y);
            const gHalf = cellSize * 0.34;
            ctx.fillStyle = this.isAtGoal() ? '#DCFCE7' : '#ECFDF5';
            ctx.strokeStyle = '#0F9D76';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-gHalf, -gHalf, gHalf * 2, gHalf * 2, 4);
            ctx.fill();
            ctx.stroke();

            ctx.font = `${Math.round(cellSize * 0.42)}px "Segoe UI Emoji", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🏁', 0, 1);
            ctx.restore();

            // Püskül character
            const pc = this._cellCenter(this.player.x, this.player.y);
            ctx.save();
            let shakeX = 0;
            if (this.bumpTimer > 0) {
                this.bumpTimer *= 0.82;
                if (this.bumpTimer < 0.2) this.bumpTimer = 0;
                shakeX = Math.sin(this.bumpTimer * 3) * 5;
            }

            const dirObj = DIRS[this.player.dir];
            const scale = Math.min(1.0, (cellSize / 68) * 0.92);

            // 1. Püskül body
            CanvasEngine.drawBrush(ctx, pc.x + shakeX, pc.y, dirObj.angle - 90, scale, '#6A3A9A', this.isAtGoal());

            // 2. Crisp flat #FF1A7A directional triangle in front of Püskül
            this._drawDirectionArrow(ctx, pc.x + shakeX, pc.y, dirObj, cellSize);
            ctx.restore();

            // Particles
            this.particles.update();
            this.particles.draw(ctx);
        }

        _drawWallCell(ctx, cx, cy, cellSize) {
            const x = cx + 2;
            const y = cy + 2;
            const w = cellSize - 4;
            const h = cellSize - 4;
            const r = 4;

            // Flat 2px hard bottom ledge
            ctx.fillStyle = '#150D22';
            ctx.beginPath();
            ctx.roundRect(x, y + 2, w, h - 2, r);
            ctx.fill();

            // Flat dark purple brick block (zero gradient)
            ctx.fillStyle = '#2E1F42';
            ctx.strokeStyle = '#1E142D';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h - 2, r);
            ctx.fill();
            ctx.stroke();

            // Clip inner flat brick courses
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(x + 1, y + 1, w - 2, h - 4, 3);
            ctx.clip();

            const innerH = h - 2;
            const row1 = y + innerH * 0.34;
            const row2 = y + innerH * 0.67;

            // Flat alternate brick tones (zero gradient)
            ctx.fillStyle = '#3B2854';
            ctx.fillRect(x + 1, y + 1, w * 0.5 - 1, row1 - y - 1);
            ctx.fillRect(x + w * 0.26, row1, w * 0.48, row2 - row1);
            ctx.fillRect(x + w * 0.5, row2, w * 0.5 - 1, y + innerH - row2);

            // Crisp flat mortar lines (3 courses)
            ctx.strokeStyle = '#6A5A7A';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, row1);
            ctx.lineTo(x + w, row1);
            ctx.moveTo(x, row2);
            ctx.lineTo(x + w, row2);
            ctx.moveTo(x + w * 0.5, y);
            ctx.lineTo(x + w * 0.5, row1);
            ctx.moveTo(x + w * 0.26, row1);
            ctx.lineTo(x + w * 0.26, row2);
            ctx.moveTo(x + w * 0.74, row1);
            ctx.lineTo(x + w * 0.74, row2);
            ctx.moveTo(x + w * 0.5, row2);
            ctx.lineTo(x + w * 0.5, y + innerH);
            ctx.stroke();

            ctx.restore();
        }

        _drawDirectionArrow(ctx, px, py, dirObj, cellSize) {
            const rad = (dirObj.angle * Math.PI) / 180;
            const dist = cellSize * 0.38;
            const arrowLen = Math.max(12, cellSize * 0.22);
            const arrowHalfW = Math.max(8, cellSize * 0.15);

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(rad);
            ctx.translate(dist, 0);

            // Sharp flat #FF1A7A triangle (zero blur, zero bobbing)
            ctx.fillStyle = '#FF1A7A';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.lineJoin = 'miter';
            ctx.beginPath();
            ctx.moveTo(arrowLen * 0.65, 0);
            ctx.lineTo(-arrowLen * 0.45, -arrowHalfW);
            ctx.lineTo(-arrowLen * 0.45, arrowHalfW);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        }

        destroy() {
            this._isDestroyed = true;
            if (this.animId) {
                cancelAnimationFrame(this.animId);
                this.animId = null;
            }
        }
    }

    window.GridWorldEngine = GridWorldEngine;
})();
