(function () {
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('select[data-custom-target]').forEach((selectEl) => {
            const targetId = selectEl.dataset.customTarget;
            const wrap = targetId ? document.getElementById(targetId) : null;
            const input = wrap ? wrap.querySelector('input') : null;
            if (!wrap || !input) return;

            const sync = () => {
                const isOther = selectEl.value === '__other__';
                wrap.classList.toggle('d-none', !isOther);
                input.required = isOther;
                if (isOther) {
                    input.focus();
                } else {
                    input.value = '';
                }
            };

            selectEl.addEventListener('change', sync);
        });
    });
})();
