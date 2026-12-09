/**
 * RhythmCode (Püskül) - Teacher Classroom Live Radar & Heatmap Auto-Refresh
 * Polls /Ogretmen/Sinif/{id}/Live every 8 seconds when enabled to update online indicators,
 * KPI counters, and 50-task heatmap cells without a full page reload.
 */
(function () {
    const POLL_MS = 8000;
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

        async function fetchLive() {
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
                        const dot = document.querySelector(`[data-live-dot="${st.id}"]`);
                        if (dot) {
                            dot.classList.toggle('is-online', !!st.online);
                            dot.title = st.online ? 'Son 5 dakikada aktif' : 'Çevrimdışı';
                        }
                        const taskBadge = document.querySelector(`[data-live-task="${st.id}"]`);
                        if (taskBadge && st.lastTaskId > 0) {
                            taskBadge.textContent = `Görev ${st.lastTaskId}`;
                        }
                        if (st.taskStatusMap) {
                            for (let t = 1; t <= 50; t++) {
                                const cell = document.querySelector(`[data-hm-student="${st.id}"][data-hm-task="${t}"]`);
                                if (!cell) continue;
                                const state = st.taskStatusMap[t] || st.taskStatusMap[String(t)] || 'none';
                                cell.classList.remove('hm-done', 'hm-trying', 'hm-struggling', 'hm-none');
                                cell.classList.add(`hm-${state}`);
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
