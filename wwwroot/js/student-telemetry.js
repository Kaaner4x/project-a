/**
 * RhythmCode (Püskül) - Student Session Sync & Live Telemetry Client
 * Synchronizes server-side classroom progress + teacher chapter pacing locks,
 * and sends non-blocking telemetry events (attempts, errors, hints, completions).
 */
(function () {
    const StudentTelemetry = {
        activeState: null,

        async syncState() {
            try {
                const res = await fetch('/api/student/state', { credentials: 'same-origin' });
                if (!res.ok) return null;
                const data = await res.json();
                if (!data || !data.active) {
                    if (window.AcademyProgress) window.AcademyProgress.setClassroomPacing(3);
                    window.dispatchEvent(new CustomEvent('puskul:student-state-synced', { detail: null }));
                    return null;
                }
                this.activeState = data;
                if (window.AcademyProgress) {
                    window.AcademyProgress.setClassroomPacing(data.maxUnlockedChapter || 3);
                    if (Array.isArray(data.completedTaskIds)) {
                        window.AcademyProgress.syncCompletedFromServer(data.completedTaskIds);
                    }
                }
                window.dispatchEvent(new CustomEvent('puskul:student-state-synced', { detail: data }));
                this.renderClassroomBanner(data);
                return data;
            } catch {
                return null;
            }
        },

        renderClassroomBanner(data) {
            const slot = document.getElementById('classroomBannerSlot');
            if (!slot || !data) return;

            const hasAnnouncement = data.announcementText && data.announcementText.trim().length > 0;
            const hasTarget = data.targetEndTask && data.targetEndTask >= (data.targetStartTask || 1);
            if (!hasAnnouncement && !hasTarget) {
                slot.classList.add('d-none');
                return;
            }

            slot.textContent = '';
            const bar = document.createElement('div');
            bar.className = 'classroom-announcement-bar shadow-sm';
            bar.style.cssText = 'background:rgba(255,255,255,0.95);border:2px solid #818CF8;border-radius:999px;padding:8px 16px;display:flex;align-items:center;gap:12px;font-size:0.85rem;color:#1E1B4B;';

            const textWrap = document.createElement('div');
            textWrap.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;';

            if (hasAnnouncement) {
                const ann = document.createElement('span');
                ann.innerHTML = '<strong>📢 Öğretmen Notu:</strong> ';
                ann.appendChild(document.createTextNode(data.announcementText));
                textWrap.appendChild(ann);
            }
            if (hasTarget) {
                const badge = document.createElement('span');
                badge.style.cssText = 'background:#EEF2FF;color:#4338CA;font-weight:700;padding:2px 10px;border-radius:999px;';
                let targetLabel = `🎯 Hedef: Görev ${data.targetStartTask}–${data.targetEndTask}`;
                if (data.targetDueDateUtc) {
                    const d = new Date(data.targetDueDateUtc);
                    if (!isNaN(d.getTime())) {
                        targetLabel += ` (Son: ${d.toLocaleDateString('tr-TR')})`;
                    }
                }
                badge.textContent = targetLabel;
                textWrap.appendChild(badge);
            }

            const closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.textContent = '✕';
            closeBtn.setAttribute('aria-label', 'Duyuruyu gizle');
            closeBtn.style.cssText = 'border:none;background:transparent;font-weight:800;color:#64748B;cursor:pointer;padding:0 4px;';
            closeBtn.addEventListener('click', () => slot.classList.add('d-none'));

            bar.appendChild(textWrap);
            bar.appendChild(closeBtn);
            slot.appendChild(bar);
            slot.classList.remove('d-none');
        },

        sendEvent(taskId, eventType, elapsedSeconds = 0) {
            try {
                fetch('/api/telemetry/event', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        taskId: parseInt(taskId, 10),
                        eventType: String(eventType || 'attempt'),
                        elapsedSeconds: Math.max(0, Math.round(elapsedSeconds || 0))
                    })
                }).catch(() => {});
            } catch {
                // Non-blocking: offline or guest mode continues smoothly
            }
        }
    };

    window.StudentTelemetry = StudentTelemetry;

    document.addEventListener('DOMContentLoaded', () => {
        StudentTelemetry.syncState();
    });
})();
