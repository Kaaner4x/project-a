/**
 * RhythmCode (Püskül) - Zero-CDN Standards-Compliant QR Code SVG Generator (Byte Mode, ECC L)
 * Powers the Smartboard Classroom Join QR modal and Copy-Link button.
 */
(function () {
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    for (let i = 0, x = 1; i < 255; i++) {
        EXP[i] = x;
        LOG[x] = i;
        x = x << 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

    function gfMul(a, b) {
        return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    }

    function rsPoly(ecLen) {
        let poly = [1];
        for (let i = 0; i < ecLen; i++) {
            const next = new Array(poly.length + 1).fill(0);
            for (let j = 0; j < poly.length; j++) {
                next[j] ^= poly[j];
                next[j + 1] ^= gfMul(poly[j], EXP[i]);
            }
            poly = next;
        }
        return poly;
    }

    function rsEncode(data, ecLen) {
        const gen = rsPoly(ecLen);
        const res = new Uint8Array(ecLen);
        for (let i = 0; i < data.length; i++) {
            const factor = data[i] ^ res[0];
            res.copyWithin(0, 1);
            res[ecLen - 1] = 0;
            if (factor !== 0) {
                for (let j = 0; j < ecLen; j++) {
                    res[j] ^= gfMul(gen[j + 1], factor);
                }
            }
        }
        return res;
    }

    // Version table for ECC Level L (single block versions 1..5, up to 106 UTF-8 bytes)
    const VERSIONS = [
        null,
        { size: 21, dataBytes: 19, ecBytes: 7, align: [] },
        { size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
        { size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
        { size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
        { size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] }
    ];

    function encodeQrMatrix(text) {
        const bytes = new TextEncoder().encode(text);
        let ver = 1;
        while (ver < VERSIONS.length && bytes.length + 2 > VERSIONS[ver].dataBytes) ver++;
        const spec = VERSIONS[Math.min(ver, VERSIONS.length - 1)];
        const payload = bytes.slice(0, spec.dataBytes - 2);

        const bits = [];
        const pushBits = (val, len) => {
            for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
        };
        pushBits(0b0100, 4); // Byte mode
        pushBits(payload.length, 8);
        for (const b of payload) pushBits(b, 8);
        pushBits(0, Math.min(4, spec.dataBytes * 8 - bits.length));
        while (bits.length % 8 !== 0) bits.push(0);

        const data = new Uint8Array(spec.dataBytes);
        for (let i = 0; i < bits.length / 8; i++) {
            let v = 0;
            for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
            data[i] = v;
        }
        let padToggle = 0;
        for (let i = bits.length / 8; i < spec.dataBytes; i++) {
            data[i] = (padToggle++ % 2 === 0) ? 0xEC : 0x11;
        }

        const ec = rsEncode(data, spec.ecBytes);
        const codewords = new Uint8Array(data.length + ec.length);
        codewords.set(data, 0);
        codewords.set(ec, data.length);

        const n = spec.size;
        const m = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
        const setMod = (r, c, val) => {
            if (r >= 0 && r < n && c >= 0 && c < n) m[r][c] = val ? 1 : 0;
        };

        // Finder patterns + separators
        const drawFinder = (r0, c0) => {
            for (let r = -1; r <= 7; r++) {
                for (let c = -1; c <= 7; c++) {
                    const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
                    const dark = inside && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
                    setMod(r0 + r, c0 + c, dark);
                }
            }
        };
        drawFinder(0, 0);
        drawFinder(0, n - 7);
        drawFinder(n - 7, 0);

        // Alignment pattern (version >= 2)
        if (spec.align.length >= 2) {
            const c = spec.align[1];
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
                    setMod(c + dr, c + dc, dark);
                }
            }
        }

        // Timing patterns
        for (let i = 8; i < n - 8; i++) {
            setMod(6, i, i % 2 === 0);
            setMod(i, 6, i % 2 === 0);
        }
        setMod(n - 8, 8, 1); // Dark module

        // Reserve format info cells
        const isFormat = (r, c) =>
            (r === 8 && (c <= 8 || c >= n - 8)) ||
            (c === 8 && (r <= 8 || r >= n - 7));

        // Place data bits (mask 0: (r + c) % 2 === 0)
        let bitIdx = 0;
        for (let col = n - 1; col >= 1; col -= 2) {
            if (col === 6) col--;
            const upward = ((n - 1 - col) >> 1) % 2 === 0;
            for (let step = 0; step < n; step++) {
                const row = upward ? n - 1 - step : step;
                for (let d = 0; d < 2; d++) {
                    const c = col - d;
                    if (m[row][c] !== -1 || isFormat(row, c)) continue;
                    const bytePos = bitIdx >> 3;
                    const bit = bytePos < codewords.length ? ((codewords[bytePos] >> (7 - (bitIdx & 7))) & 1) : 0;
                    bitIdx++;
                    const masked = bit ^ (((row + c) % 2 === 0) ? 1 : 0);
                    m[row][c] = masked;
                }
            }
        }

        // Format info for ECC L (01) + Mask 0 (000) => 111011111000100
        const fmt = 0b111011111000100;
        const fmtBit = (i) => (fmt >> (14 - i)) & 1;
        const coords1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
        const coords2 = [[n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8], [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1]];
        for (let i = 0; i < 15; i++) {
            const b = fmtBit(i);
            m[coords1[i][0]][coords1[i][1]] = b;
            m[coords2[i][0]][coords2[i][1]] = b;
        }

        return m;
    }

    function renderQrSvg(text) {
        const matrix = encodeQrMatrix(text);
        const n = matrix.length;
        const pad = 2;
        const total = n + pad * 2;
        let rects = '';
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (matrix[r][c] === 1) {
                    rects += `<rect x="${c + pad}" y="${r + pad}" width="1" height="1" fill="#0F172A"/>`;
                }
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF"/>${rects}</svg>`;
    }

    window.PuskulQr = { renderQrSvg };

    document.addEventListener('DOMContentLoaded', () => {
        const showQrBtn = document.getElementById('showQrBtn');
        const closeQrBtn = document.getElementById('closeQrBtn');
        const overlay = document.getElementById('qrModalOverlay');
        const wrap = document.getElementById('qrCodeCanvasWrap');
        const copyBtn = document.getElementById('copyJoinBtn');

        if (showQrBtn && overlay && wrap) {
            showQrBtn.addEventListener('click', () => {
                const url = showQrBtn.dataset.qrUrl || window.location.origin + '/Katil';
                wrap.innerHTML = renderQrSvg(url);
                overlay.style.display = 'flex';
            });
        }
        if (closeQrBtn && overlay) {
            closeQrBtn.addEventListener('click', () => { overlay.style.display = 'none'; });
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) overlay.style.display = 'none';
            });
        }
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                const url = copyBtn.dataset.copyUrl || '';
                try {
                    await navigator.clipboard.writeText(url);
                    const old = copyBtn.textContent;
                    copyBtn.textContent = '✅ Kopyalandı!';
                    setTimeout(() => { copyBtn.textContent = old; }, 2000);
                } catch {
                    window.prompt('Bağlantıyı kopyalayın:', url);
                }
            });
        }
    });
})();
