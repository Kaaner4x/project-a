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
            bar.className = 'classroom-announcement-bar';
            bar.style.cssText = 'background:#FFFFFF;border:2px solid #6A3A9A;border-radius:6px;box-shadow:0 2px 0 #4E2776;padding:8px 14px;display:flex;align-items:center;gap:12px;font-size:0.85rem;color:#241A32;';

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
                badge.style.cssText = 'background:#F4F2F8;color:#6A3A9A;border:1px solid #6A3A9A;font-weight:700;padding:2px 8px;border-radius:4px;';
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
            closeBtn.style.cssText = 'border:none;background:transparent;font-weight:800;color:#6A5A7A;cursor:pointer;padding:0 4px;';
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
