/**
 * RhythmCode (Püskül) - Teacher Classroom Live Radar & Heatmap Auto-Refresh
 * Uses O(1) indexed DOM maps and Page Visibility pausing to stay smooth even in large classrooms.
 */
(function () {
    const POLL_MS = 8000;
    const STATE_LABELS = {
        done: 'Tamamlandı',
        trying: 'Deniyor',
        struggling: 'Zorlanıyor (3+ hata)',
        none: 'Başlamadı'
    };
    let timerId = null;

    function initLiveRadar() {
        const container = document.getElementById('liveRadarRoot');
        if (!container) return;

        const classroomId = container.getAttribute('data-classroom-id');
        const toggle = document.getElementById('liveRadarToggle');
        const statusEl = document.getElementById('liveRadarStatus');
        const onlineCountEl = document.getElementById('kpiOnlineCount');
        const avgProgressEl = document.getElementById('kpiAvgProgress');
        const totalCompletedEl = document.getElementById('kpiTotalCompleted');
        const studentCountEl = document.getElementById('kpiStudentCount');

        // Pre-index DOM references once for O(1) live updates
        const dotMap = new Map();
        document.querySelectorAll('[data-live-dot]').forEach((el) => {
            dotMap.set(el.getAttribute('data-live-dot'), el);
        });

        const taskBadgeMap = new Map();
        document.querySelectorAll('[data-live-task]').forEach((el) => {
            taskBadgeMap.set(el.getAttribute('data-live-task'), el);
        });

        const hmCellMap = new Map();
        document.querySelectorAll('[data-hm-student][data-hm-task]').forEach((el) => {
            const key = `${el.getAttribute('data-hm-student')}:${el.getAttribute('data-hm-task')}`;
            hmCellMap.set(key, el);
        });

        async function fetchLive() {
            if (document.hidden) return;
            try {
                const res = await fetch(`/Ogretmen/Sinif/${classroomId}/Live`, {
                    credentials: 'same-origin',
                    headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) return;
                const data = await res.json();

                if (onlineCountEl) onlineCountEl.textContent = data.onlineCount ?? 0;
                if (avgProgressEl) avgProgressEl.textContent = `%${data.avgProgress ?? 0}`;
                if (totalCompletedEl) totalCompletedEl.textContent = data.totalCompleted ?? 0;
                if (studentCountEl) studentCountEl.textContent = data.studentCount ?? 0;

                if (Array.isArray(data.students)) {
                    data.students.forEach((st) => {
                        const sid = String(st.id);
                        const dot = dotMap.get(sid);
                        if (dot) {
                            dot.classList.toggle('is-online', !!st.online);
                            dot.title = st.online ? 'Son 5 dakikada aktif' : 'Çevrimdışı';
                        }
                        const taskBadge = taskBadgeMap.get(sid);
                        if (taskBadge && st.lastTaskId > 0) {
                            taskBadge.textContent = `Görev ${st.lastTaskId}`;
                        }
                        if (st.taskStatusMap) {
                            for (let t = 1; t <= 10; t++) {
                                const cell = hmCellMap.get(`${sid}:${t}`);
                                if (!cell) continue;
                                const state = st.taskStatusMap[t] || st.taskStatusMap[String(t)] || 'none';
                                const cls = `hm-${state}`;
                                if (!cell.classList.contains(cls)) {
                                    cell.classList.remove('hm-done', 'hm-trying', 'hm-struggling', 'hm-none');
                                    cell.classList.add(cls);
                                    const desc = `${st.name} — Görev ${t}: ${STATE_LABELS[state] || 'Başlamadı'}`;
                                    cell.setAttribute('aria-label', desc);
                                    cell.setAttribute('title', desc);
                                }
                            }
                        }
                    });
                }

                if (statusEl) {
                    const now = new Date();
                    const hh = String(now.getHours()).padStart(2, '0');
                    const mm = String(now.getMinutes()).padStart(2, '0');
                    const ss = String(now.getSeconds()).padStart(2, '0');
                    statusEl.textContent = `Son güncelleme: ${hh}:${mm}:${ss}`;
                }
            } catch {
                // Silent retry on next poll
            }
        }

        function startPolling() {
            stopPolling();
            fetchLive();
            timerId = window.setInterval(fetchLive, POLL_MS);
        }

        function stopPolling() {
            if (timerId !== null) {
                window.clearInterval(timerId);
                timerId = null;
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (!toggle || !toggle.checked) return;
            if (document.hidden) {
                stopPolling();
            } else {
                startPolling();
            }
        });

        if (toggle) {
            toggle.addEventListener('change', () => {
                if (toggle.checked) {
                    startPolling();
                } else {
                    stopPolling();
                    if (statusEl) statusEl.textContent = 'Canlı takip duraklatıldı';
                }
            });
            if (toggle.checked) startPolling();
        }
    }

    document.addEventListener('DOMContentLoaded', initLiveRadar);
})();
