/**
 * RhythmCode (Püskül) - Python Code Glossary & Live Turkish Line Explainer (SRP)
 * Translates path-fork, grid, factory, pixel, console, and comparison tokens into
 * neutral Turkish meanings without spoiling True/False answers.
 */
(function () {
    const TOKEN_MAP = {
        'sola_git()': { icon: '⬅️', label: 'Sol yola sap' },
        'saga_git()': { icon: '➡️', label: 'Sağ yola sap' },
        'duz_git()': { icon: '⬆️', label: 'Düz yola devam et' },
        'ileri_git()': { icon: '⬆️', label: '1 adım ileri git' },
        'saga_don()': { icon: '↪️', label: 'Sağa dön' },
        'sola_don()': { icon: '↩️', label: 'Sola dön' },
        'yildiz_topla()': { icon: '⭐', label: 'Yıldızı topla' },
        'sol_sepete_at()': { icon: '⬅️', label: 'Sol (kırmızı) sepete at' },
        'sag_sepete_at()': { icon: '➡️', label: 'Sağ (mavi) sepete at' },
        'sari_boya()': { icon: '🟨', label: 'Kareyi sarıya boya' },
        'mor_boya()': { icon: '🟪', label: 'Kareyi mora boya' },
        'yaz_yildiz()': { icon: '⭐', label: 'Ekrana yıldız yaz' },
        'yaz_nota()': { icon: '🎵', label: 'Ekrana nota yaz' },
        'yaz_alkis()': { icon: '👏', label: 'Ekrana alkış yaz' },
        'True': { icon: '✅', label: 'Doğru (True)' },
        'False': { icon: '❌', label: 'Yanlış (False)' },
        'not False': { icon: '🔄', label: 'Yanlışın değili' },
        'not True': { icon: '🔄', label: 'Doğrunun değili' },
        'duvar_var()': { icon: '🧱', label: 'Önde duvar var mı?' },
        'yildiz_var()': { icon: '✨', label: 'Burada yıldız var mı?' },
        'sari_karo()': { icon: '🟨', label: 'Sarı karede miyim?' },
        'mor_karo()': { icon: '🟪', label: 'Mor karede miyim?' },
        'kirmizi_mi()': { icon: '🔴', label: 'Paket kırmızı mı?' },
        'mavi_mi()': { icon: '🔵', label: 'Paket mavi mi?' },
        'if': { icon: '🔀', label: 'Eğer...' },
        'elif': { icon: '🔀', label: 'Değilse eğer...' },
        'else': { icon: '↪️', label: 'Hiçbiri değilse' },
        'for': { icon: '🔁', label: 'Tekrarla' }
    };

    function describeComparisonQuestion(expr) {
        const text = String(expr || '').trim();
        if (TOKEN_MAP[text]) return TOKEN_MAP[text].label;

        const m = /^(.+?)\s*(==|!=|>=|<=|>|<)\s*(.+)$/.exec(text);
        if (m) {
            const left = m[1].trim();
            const op = m[2];
            const right = m[3].trim();
            if (op === '==') return `${left} eşittir ${right} mi?`;
            if (op === '!=') return `${left} eşit değil mi ${right}?`;
            if (op === '>') return `${left} büyük mü ${right}?`;
            if (op === '<') return `${left} küçük mü ${right}?`;
            if (op === '>=') return `${left} büyük veya eşit mi ${right}?`;
            if (op === '<=') return `${left} küçük veya eşit mi ${right}?`;
        }
        return text;
    }

    function describeToken(rawText) {
        const text = String(rawText || '').trim();
        if (!text) return { icon: '🧩', label: '' };

        if (TOKEN_MAP[text]) {
            return TOKEN_MAP[text];
        }

        const rangeMatch = text.match(/^range\(\s*(\d+)\s*\)$/);
        if (rangeMatch) {
            return { icon: '🔁', label: `${rangeMatch[1]} kez tekrarla` };
        }

        if (/(==|!=|>=|<=|>|<)/.test(text)) {
            return { icon: '❓', label: describeComparisonQuestion(text) };
        }

        if (/^\d+$/.test(text)) {
            return { icon: '🔢', label: `${text} kez` };
        }

        if (text.startsWith('for ')) {
            return { icon: '🔁', label: 'Tekrarla döngüsü' };
        }

        return { icon: '🧩', label: '' };
    }

    function describeRawLine(rawText, indent = 0) {
        const fullRaw = String(rawText || '').trim();
        const indentPrefix = indent > 0 ? '↳ ' : '';
        if (!fullRaw) return '';

        if (fullRaw.startsWith('for ')) {
            const m = fullRaw.match(/range\(\s*(\d+)\s*\)/);
            if (m) return `${indentPrefix}İçerideki komutları ${m[1]} kez tekrarla:`;
            return `${indentPrefix}İçerideki komutları tekrarla:`;
        }

        if (fullRaw === 'else:' || fullRaw.startsWith('else')) {
            return `${indentPrefix}Yukarıdaki koşul YANLIŞ (False) ise bunu yap:`;
        }

        if (fullRaw.startsWith('if ') || fullRaw.startsWith('elif ')) {
            const isElif = fullRaw.startsWith('elif ');
            const innerCond = fullRaw.replace(/^(if|elif)\s+/, '').replace(/:$/, '').trim();
            const translated = innerCond.includes('[')
                ? '(Doğru mu, Yanlış mı seç!)'
                : describeComparisonQuestion(innerCond);
            return isElif
                ? `${indentPrefix}Değilse, eğer (${translated}) DOĞRU ise:`
                : `${indentPrefix}Eğer (${translated}) DOĞRU ise:`;
        }

        const info = describeToken(fullRaw);
        if (info.label) {
            return `${indentPrefix}${info.label}`;
        }
        return '';
    }

    function describeLine(line, slotValues, bankMap) {
        if (typeof line === 'string') {
            return describeRawLine(line, 0);
        }
        const resolvedParts = (line.parts || []).map((part) => {
            if (part.slot) {
                const itemId = slotValues[part.slot];
                const item = itemId ? bankMap.get(itemId) : null;
                return {
                    isSlot: true,
                    filled: !!item,
                    kind: part.kind || 'action',
                    text: item ? item.text.trim() : '',
                    placeholder: part.placeholder || '...'
                };
            }
            return {
                isSlot: false,
                filled: true,
                kind: part.kind || 'punct',
                text: (part.text || '').trim()
            };
        });

        const fullRaw = resolvedParts.map((p) => (p.filled ? p.text : `[${p.placeholder}]`)).join(' ').replace(/\s+:/g, ':').trim();
        return describeRawLine(fullRaw, line.indent || 0);
    }

    window.PythonCodeGlossary = {
        describeToken,
        describeLine,
        describeRawLine
    };
})();
