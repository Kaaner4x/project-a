/**
 * RhythmCode (Püskül) - CSP-Safe Teacher Panel UI Actions (No Inline JS)
 * Handles declarative confirm prompts (data-confirm-message), print buttons (data-print-trigger),
 * and back navigation (data-back-trigger).
 */
(function () {
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('form[data-confirm-message]').forEach((form) => {
            form.addEventListener('submit', (e) => {
                const msg = form.getAttribute('data-confirm-message') || 'Bu işlemi onaylıyor musunuz?';
                if (!window.confirm(msg)) {
                    e.preventDefault();
                }
            });
        });

        document.querySelectorAll('[data-print-trigger]').forEach((btn) => {
            btn.addEventListener('click', () => window.print());
        });

        document.querySelectorAll('[data-back-trigger]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.history.length > 1) {
                    window.history.back();
                } else {
                    window.location.href = '/Ogretmen/Panel';
                }
            });
        });
    });
})();
