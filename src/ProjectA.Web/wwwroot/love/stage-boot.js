(function () {
  var EVENT_PREFIX = '__LOVE_EVT__:';
  var fsReady = false;
  var pendingPayload = null;
  var loadingBadge = document.getElementById('loadingBadge');
  var canvasEl = document.getElementById('canvas');

  if (canvasEl) {
    canvasEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });
  }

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
    if (window.parent && ev.source !== window.parent) return;
    var data = ev.data;
    if (!data || data.source !== 'puskul-web') return;
    if (data.type === 'state' && typeof data.payload === 'string') {
      writeBridgeState(data.payload);
    }
  });

  if (canvasEl) {
    canvasEl.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      postToParent('error', { detail: 'webglcontextlost' });
    }, false);
  }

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

  var booted = false;
  function bootLove() {
    if (booted) return;
    if (typeof window.Love !== 'function') return;
    booted = true;
    try {
      window.Love(window.Module);
    } catch (err) {
      postToParent('error', { detail: String(err && err.message ? err.message : err) });
    }
  }

  function wireLoveScript() {
    if (typeof window.Love === 'function') {
      bootLove();
      return;
    }
    var loveScript = document.getElementById('loveEngineScript');
    if (loveScript) {
      loveScript.addEventListener('load', bootLove);
      loveScript.addEventListener('error', function () {
        postToParent('error', { detail: 'love_js_load_failed' });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireLoveScript);
  } else {
    wireLoveScript();
  }
})();
