import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const LOVE_SRC_DIR = path.join(ROOT, 'game', 'love');
const LOVE_DIST_DIR = path.join(ROOT, 'game', 'dist');
const LOVE_ARCHIVE = path.join(LOVE_DIST_DIR, 'puskul-pathfork.love');
const WEB_LOVE_DIR = path.join(ROOT, 'src', 'ProjectA.Web', 'wwwroot', 'love');
const FONT_SRC = path.join(ROOT, 'node_modules', 'dejavu-fonts-ttf', 'ttf', 'DejaVuSans-Bold.ttf');
const FONT_DEST = path.join(LOVE_SRC_DIR, 'assets', 'fonts', 'DejaVuSans-Bold.ttf');
const LOVE_JS_CLI = path.join(ROOT, 'node_modules', 'love.js', 'index.js');

// CRC32 table for pure-Node ZIP creation (cross-platform, zero external tools)
const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        t[i] = c >>> 0;
    }
    return t;
})();

function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
        crc = CRC_TABLE[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function collectFiles(dir, baseDir = dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...collectFiles(full, baseDir));
        } else if (entry.isFile()) {
            const rel = path.relative(baseDir, full).replace(/\\/g, '/');
            out.push({ full, rel });
        }
    }
    return out;
}

function createZipBuffer(files) {
    const localChunks = [];
    const centralChunks = [];
    let offset = 0;

    for (const file of files) {
        const nameBuf = Buffer.from(file.rel, 'utf8');
        const raw = fs.readFileSync(file.full);
        const compressed = zlib.deflateRawSync(raw, { level: 9 });
        const crc = crc32(raw);

        const localHeader = Buffer.alloc(30);
        localHeader.writeUInt32LE(0x04034b50, 0);
        localHeader.writeUInt16LE(20, 4);
        localHeader.writeUInt16LE(0, 6);
        localHeader.writeUInt16LE(8, 8);
        localHeader.writeUInt16LE(0, 10);
        localHeader.writeUInt16LE(0, 12);
        localHeader.writeUInt32LE(crc, 14);
        localHeader.writeUInt32LE(compressed.length, 18);
        localHeader.writeUInt32LE(raw.length, 22);
        localHeader.writeUInt16LE(nameBuf.length, 26);
        localHeader.writeUInt16LE(0, 28);

        localChunks.push(localHeader, nameBuf, compressed);

        const centralHeader = Buffer.alloc(46);
        centralHeader.writeUInt32LE(0x02014b50, 0);
        centralHeader.writeUInt16LE(20, 4);
        centralHeader.writeUInt16LE(20, 6);
        centralHeader.writeUInt16LE(0, 8);
        centralHeader.writeUInt16LE(8, 10);
        centralHeader.writeUInt16LE(0, 12);
        centralHeader.writeUInt16LE(0, 14);
        centralHeader.writeUInt32LE(crc, 16);
        centralHeader.writeUInt32LE(compressed.length, 20);
        centralHeader.writeUInt32LE(raw.length, 24);
        centralHeader.writeUInt16LE(nameBuf.length, 28);
        centralHeader.writeUInt16LE(0, 30);
        centralHeader.writeUInt16LE(0, 32);
        centralHeader.writeUInt16LE(0, 34);
        centralHeader.writeUInt16LE(0, 36);
        centralHeader.writeUInt32LE(0, 38);
        centralHeader.writeUInt32LE(offset, 42);

        centralChunks.push(centralHeader, nameBuf);
        offset += localHeader.length + nameBuf.length + compressed.length;
    }

    const centralDir = Buffer.concat(centralChunks);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(files.length, 8);
    eocd.writeUInt16LE(files.length, 10);
    eocd.writeUInt32LE(centralDir.length, 12);
    eocd.writeUInt32LE(offset, 16);
    eocd.writeUInt16LE(0, 20);

    return Buffer.concat([...localChunks, centralDir, eocd]);
}

function buildStageHtml() {
    return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <title>Püskül Yol Ayrımı — LÖVE2D</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #f7f5ff;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #stageWrap {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #canvas {
      width: 100%;
      height: 100%;
      display: block;
      outline: none;
      touch-action: manipulation;
    }
    #loadingBadge {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #4a3b5c;
      font-size: 14px;
      font-weight: 700;
      background: #f7f5ff;
      pointer-events: none;
    }
    #loadingBadge.is-hidden {
      display: none;
    }
  </style>
</head>
<body>
  <div id="stageWrap">
    <div id="loadingBadge">LÖVE2D sahnesi yükleniyor...</div>
    <canvas id="canvas" width="640" height="440" oncontextmenu="event.preventDefault()"></canvas>
  </div>

  <script>
    (function () {
      var EVENT_PREFIX = '__LOVE_EVT__:';
      var fsReady = false;
      var pendingPayload = null;
      var loadingBadge = document.getElementById('loadingBadge');
      var canvasEl = document.getElementById('canvas');

      function postToParent(type, extra) {
        if (!window.parent || window.parent === window) return;
        var msg = Object.assign({ source: 'puskul-love', type: type }, extra || {});
        window.parent.postMessage(msg, window.location.origin);
      }

      function writeBridgeState(payload) {
        if (!payload || typeof payload !== 'string') return;
        if (!fsReady || typeof Module.FS_createDataFile !== 'function') {
          pendingPayload = payload;
          return;
        }
        try {
          if (typeof Module.FS_unlink === 'function') {
            try { Module.FS_unlink('/bridge/state.txt'); } catch (_) {}
          }
          var bytes = new TextEncoder().encode(payload);
          Module.FS_createDataFile('/bridge', 'state.txt', bytes, true, true, false);
        } catch (err) {
          console.warn('LÖVE2D bridge write failed:', err);
        }
      }

      window.addEventListener('message', function (ev) {
        if (ev.origin !== window.location.origin) return;
        var data = ev.data;
        if (!data || data.source !== 'puskul-web') return;
        if (data.type === 'state' && typeof data.payload === 'string') {
          writeBridgeState(data.payload);
        }
      });

      canvasEl.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        postToParent('error', { detail: 'webglcontextlost' });
      }, false);

      window.Module = {
        arguments: ['./game.love'],
        INITIAL_MEMORY: 33554432,
        canvas: canvasEl,
        print: function (line) {
          var text = String(line || '');
          if (text.indexOf(EVENT_PREFIX) === 0) {
            var body = text.slice(EVENT_PREFIX.length);
            var sep = body.indexOf(':');
            var evType = sep >= 0 ? body.slice(0, sep) : body;
            var evVal = sep >= 0 ? body.slice(sep + 1) : '';
            if (evType === 'ready') {
              if (loadingBadge) loadingBadge.classList.add('is-hidden');
              postToParent('ready', { runtime: evVal || 'love11' });
            } else if (evType === 'predict') {
              postToParent('predict', { branch: evVal });
            }
          }
        },
        printErr: function (text) {
          console.warn('[LOVE2D]', text);
        },
        preRun: [function () {
          try {
            if (typeof Module.FS_createPath === 'function') {
              Module.FS_createPath('/', 'bridge', true, true);
              fsReady = true;
              if (pendingPayload) {
                var queued = pendingPayload;
                pendingPayload = null;
                writeBridgeState(queued);
              }
            }
          } catch (err) {
            console.warn('LÖVE2D bridge preRun failed:', err);
          }
        }],
        setStatus: function (text) {
          if (!text && loadingBadge && Module.remainingDependencies === 0) {
            loadingBadge.textContent = 'LÖVE2D başlatılıyor...';
          }
        },
        totalDependencies: 0,
        remainingDependencies: 0,
        monitorRunDependencies: function (left) {
          this.remainingDependencies = left;
          this.totalDependencies = Math.max(this.totalDependencies, left);
        }
      };

      window.onerror = function (msg) {
        postToParent('error', { detail: String(msg || 'runtime_error') });
      };

      window.applicationLoad = function () {
        try {
          Love(window.Module);
        } catch (err) {
          postToParent('error', { detail: String(err && err.message ? err.message : err) });
        }
      };
    })();
  </script>
  <script src="game.js"></script>
  <script async src="love.js" onload="window.applicationLoad()"></script>
</body>
</html>
`;
}

function main() {
    // 1. Ensure Turkish-capable open-source TTF font is bundled in game/love/assets/fonts
    if (!fs.existsSync(FONT_SRC)) {
        throw new Error(`Missing font source: ${FONT_SRC}. Run 'npm install' first.`);
    }
    fs.mkdirSync(path.dirname(FONT_DEST), { recursive: true });
    fs.copyFileSync(FONT_SRC, FONT_DEST);

    // 2. Package game/love/ into game/dist/puskul-pathfork.love
    fs.mkdirSync(LOVE_DIST_DIR, { recursive: true });
    const files = collectFiles(LOVE_SRC_DIR);
    const zipBuf = createZipBuffer(files);
    fs.writeFileSync(LOVE_ARCHIVE, zipBuf);
    console.log(`[love-build] Packaged ${files.length} files -> ${path.relative(ROOT, LOVE_ARCHIVE)} (${zipBuf.length} bytes)`);

    // 3. Build WebAssembly bundle using love.js compatibility build (no COEP/SharedArrayBuffer needed)
    fs.rmSync(WEB_LOVE_DIR, { recursive: true, force: true });
    fs.mkdirSync(WEB_LOVE_DIR, { recursive: true });
    execFileSync(
        process.execPath,
        [LOVE_JS_CLI, '-c', '-m', '33554432', '-t', 'Puskul Yol Ayrimi', LOVE_ARCHIVE, WEB_LOVE_DIR],
        { stdio: 'inherit' }
    );

    // 4. Replace stock love.js template with our frameless bridged stage.html
    fs.rmSync(path.join(WEB_LOVE_DIR, 'index.html'), { force: true });
    fs.rmSync(path.join(WEB_LOVE_DIR, 'theme'), { recursive: true, force: true });
    fs.writeFileSync(path.join(WEB_LOVE_DIR, 'stage.html'), buildStageHtml(), 'utf8');

    console.log(`[love-build] WebAssembly LOVE2D stage ready in ${path.relative(ROOT, WEB_LOVE_DIR)}`);
}

main();
