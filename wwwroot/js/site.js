/**
 * RhythmCode (Püskül) - Global UI Helpers
 * Synchronizes audio mute controls across all pages without inline scripts.
 */
document.addEventListener('DOMContentLoaded', () => {
    const audioBtn = document.getElementById('audioToggleBtn');
    const audioIcon = document.getElementById('audioIcon');
    const audioLabel = document.getElementById('audioLabel');

    function updateAudioBtnUI(muted) {
        if (audioBtn) {
            audioBtn.classList.toggle('muted', Boolean(muted));
            audioBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
        }
        if (audioIcon) {
            audioIcon.textContent = muted ? '🔇' : '🔊';
        }
        if (audioLabel) {
            audioLabel.textContent = muted ? 'Ses: Kapalı' : 'Ses: Açık';
        }
    }

    if (window.RhythmMixer && typeof window.RhythmMixer.isMuted === 'function') {
        updateAudioBtnUI(window.RhythmMixer.isMuted());
    }

    if (audioBtn) {
        audioBtn.addEventListener('click', () => {
            if (window.RhythmMixer) {
                const isMuted = window.RhythmMixer.toggleMute();
                updateAudioBtnUI(isMuted);
                if (!isMuted) {
                    window.RhythmMixer.playNote('Do', 0.2);
                }
            }
        });

        window.addEventListener('audio-mute-changed', (e) => {
            if (e && e.detail) {
                updateAudioBtnUI(e.detail.muted);
            }
        });
    }

    const resetProgressBtn = document.getElementById('resetLocalProgressBtn');
    const resetProgressStatus = document.getElementById('resetLocalProgressStatus');
    if (resetProgressBtn) {
        resetProgressBtn.addEventListener('click', () => {
            if (window.ProgressManager && typeof window.ProgressManager.resetProgress === 'function') {
                window.ProgressManager.resetProgress();
            }
            if (resetProgressStatus) {
                resetProgressStatus.textContent = '✓ Bu cihazdaki yerel ilerleme temizlendi.';
            }
        });
    }
});
