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
            this.pulse = 0;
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
                this.pulse += 0.05;
                this.render();
            }
            this.animId = requestAnimationFrame(this._loop);
        }

        render() {
            if (!this.ctx) return;
            const ctx = this.ctx;
            const { pad, boardSize, cellSize } = this._cellMetrics();

            ctx.clearRect(0, 0, this.width, this.height);

            // Board backdrop (Redshift mist)
            ctx.save();
            ctx.fillStyle = '#F4F2F8';
            ctx.fillRect(0, 0, this.width, this.height);

            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#B8B0C8';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(pad - 6, pad - 6, boardSize + 12, boardSize + 12, 18);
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
                            ctx.strokeStyle = '#D97706';
                            ctx.lineWidth = 2.2;
                        } else if (tileColor === 'purple') {
                            ctx.fillStyle = '#E9D5FF';
                            ctx.strokeStyle = '#6A3A9A';
                            ctx.lineWidth = 2.2;
                        } else {
                            ctx.fillStyle = (x + y) % 2 === 0 ? '#FFFFFF' : '#F4F2F8';
                            ctx.strokeStyle = '#DDD7EA';
                            ctx.lineWidth = 1.2;
                        }
                        ctx.beginPath();
                        ctx.roundRect(cx + 2, cy + 2, cellSize - 4, cellSize - 4, 8);
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();
                }
            }

            // Trail line
            if (this.trail.length > 1) {
                ctx.save();
                ctx.strokeStyle = 'rgba(106, 58, 154, 0.32)';
                ctx.lineWidth = Math.max(4, cellSize * 0.14);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                this.trail.forEach((pt, idx) => {
                    const c = this._cellCenter(pt.x, pt.y);
                    if (idx === 0) ctx.moveTo(c.x, c.y);
                    else ctx.lineTo(c.x, c.y);
                });
                ctx.stroke();
                ctx.restore();
            }

            // Collectible stars
            this.stars.forEach((key) => {
                if (this.collectedStars.has(key)) return;
                const [sx, sy] = key.split(',').map(Number);
                const c = this._cellCenter(sx, sy);
                const bob = Math.sin(this.pulse * 1.4 + sx + sy) * 3;
                const rOuter = cellSize * 0.27;
                CanvasEngine.drawStar(ctx, c.x, c.y + bob, 5, rOuter, rOuter * 0.48, '#FBBF24', '#D97706');
            });

            // Goal flag
            const gc = this._cellCenter(this.goal.x, this.goal.y);
            ctx.save();
            const goalPulse = 1 + Math.sin(this.pulse * 1.6) * 0.06;
            ctx.translate(gc.x, gc.y);
            ctx.scale(goalPulse, goalPulse);
            ctx.fillStyle = this.isAtGoal() ? '#DCFCE7' : '#ECFDF5';
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 0.34, 0, Math.PI * 2);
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

            // 1. Directional sight beam (shows which tile Püskül faces)
            this._drawDirectionCone(ctx, pc.x + shakeX, pc.y, dirObj, cellSize);

            // 2. Püskül body
            CanvasEngine.drawBrush(ctx, pc.x + shakeX, pc.y, dirObj.angle - 90, scale, '#6A3A9A', this.isAtGoal());

            // 3. Bold, pulsing high-contrast directional arrow in front of Püskül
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
            const r = 9;

            // Drop shadow for 3D elevation
            ctx.fillStyle = 'rgba(36, 26, 50, 0.28)';
            ctx.beginPath();
            ctx.roundRect(x + 1, y + 3, w, h, r);
            ctx.fill();

            // Rich dark brick block gradient
            const grad = ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, '#46315E');
            grad.addColorStop(0.55, '#2E1F42');
            grad.addColorStop(1, '#1E132E');
            ctx.fillStyle = grad;
            ctx.strokeStyle = '#150D22';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, r);
            ctx.fill();
            ctx.stroke();

            // Clip inner brick courses
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, r - 1);
            ctx.clip();

            // Top bevel highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
            ctx.fillRect(x, y, w, 4);

            // Brick mortar lines (3 courses)
            const row1 = y + h * 0.34;
            const row2 = y + h * 0.67;
            ctx.strokeStyle = 'rgba(184, 176, 200, 0.42)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            // Horizontal mortar
            ctx.moveTo(x, row1);
            ctx.lineTo(x + w, row1);
            ctx.moveTo(x, row2);
            ctx.lineTo(x + w, row2);
            // Staggered vertical mortar
            ctx.moveTo(x + w * 0.5, y);
            ctx.lineTo(x + w * 0.5, row1);
            ctx.moveTo(x + w * 0.26, row1);
            ctx.lineTo(x + w * 0.26, row2);
            ctx.moveTo(x + w * 0.74, row1);
            ctx.lineTo(x + w * 0.74, row2);
            ctx.moveTo(x + w * 0.5, row2);
            ctx.lineTo(x + w * 0.5, y + h);
            ctx.stroke();

            // Subtle warm highlight on individual bricks
            ctx.fillStyle = 'rgba(255, 106, 138, 0.12)';
            ctx.fillRect(x + 2, row1 + 1, w * 0.24 - 2, row2 - row1 - 2);
            ctx.fillRect(x + w * 0.5 + 1, y + 4, w * 0.5 - 3, row1 - y - 5);

            ctx.restore();
        }

        _drawDirectionCone(ctx, px, py, dirObj, cellSize) {
            const rad = (dirObj.angle * Math.PI) / 180;
            const beamLen = cellSize * 0.92;
            const spread = 0.44; // ~25 deg half-angle

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(rad);

            const grad = ctx.createRadialGradient(0, 0, cellSize * 0.12, 0, 0, beamLen);
            grad.addColorStop(0, 'rgba(255, 26, 122, 0.28)');
            grad.addColorStop(0.6, 'rgba(255, 106, 138, 0.15)');
            grad.addColorStop(1, 'rgba(255, 106, 138, 0.0)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, beamLen, -spread, spread);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        _drawDirectionArrow(ctx, px, py, dirObj, cellSize) {
            const rad = (dirObj.angle * Math.PI) / 180;
            const bob = Math.sin(this.pulse * 2.2) * 2.4;
            const dist = cellSize * 0.37 + bob;
            const arrowLen = Math.max(12, cellSize * 0.22);
            const arrowHalfW = Math.max(8, cellSize * 0.155);

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(rad);
            ctx.translate(dist, 0);

            // Outer white halo + shadow for instant readability on any tile
            ctx.shadowColor = 'rgba(36, 26, 50, 0.38)';
            ctx.shadowBlur = 6;
            ctx.shadowOffsetY = 2;

            ctx.fillStyle = '#FF1A7A';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.6;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(arrowLen * 0.65, 0);
            ctx.lineTo(-arrowLen * 0.45, -arrowHalfW);
            ctx.lineTo(-arrowLen * 0.22, 0);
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
