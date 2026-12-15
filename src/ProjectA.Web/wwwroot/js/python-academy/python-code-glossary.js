/**
 * RhythmCode (Püskül) - Python Code Glossary & Live Turkish Line Explainer (SRP)
 * Explains Python syntax & math/logic questions in neutral Turkish without spoiling
 * whether a condition evaluates to True or False.
 */
(function () {
    const TOKEN_MAP = {
        'ileri_git()': { icon: '⬆️', label: '1 adım ileri git' },
        'saga_don()': { icon: '↪️', label: 'Sağa dön' },
        'sola_don()': { icon: '↩️', label: 'Sola dön' },
        'yildiz_topla()': { icon: '⭐', label: 'Yıldızı topla' },
        'True': { icon: '✅', label: 'Doğru (True)' },
        'False': { icon: '❌', label: 'Yanlış (False)' },
        'not False': { icon: '🔄', label: 'Yanlışın değili' },
        'not True': { icon: '🔄', label: 'Doğrunun değili' },
        'duvar_var()': { icon: '🧱', label: 'Önde duvar var mı?' },
        'yildiz_var()': { icon: '✨', label: 'Burada yıldız var mı?' },
        'sari_karo()': { icon: '🟨', label: 'Sarı karede miyim?' },
        'mor_karo()': { icon: '🟪', label: 'Mor karede miyim?' },
        'if': { icon: '🔀', label: 'Eğer...' },
        'elif': { icon: '🔀', label: 'Değilse eğer...' },
        'else': { icon: '↪️', label: 'Hiçbiri değilse' },
        'for': { icon: '🔁', label: 'Tekrarla' }
    };

    function describeComparisonQuestion(expr) {
        const text = String(expr || '').trim();
        if (text === 'True') return 'Doğru (True) ise';
        if (text === 'False') return 'Yanlış (False) ise';
        if (text === 'not False') return 'Yanlışın değili doğruysa';
        if (text === 'not True') return 'Doğrunun değili doğruysa';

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

    function describeLine(line, slotValues, bankMap) {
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
        const indentPrefix = (line.indent || 0) > 0 ? '↳ ' : '';

        if (fullRaw.startsWith('for ')) {
            const rangePart = resolvedParts.find((p) => p.text.startsWith('range('));
            if (rangePart) {
                const m = rangePart.text.match(/^range\(\s*(\d+)\s*\)$/);
                if (m) return `${indentPrefix}İçerideki komutları ${m[1]} kez tekrarla:`;
            }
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

        const actionPart = resolvedParts.find((p) => p.kind === 'action' || TOKEN_MAP[p.text]);
        if (actionPart && actionPart.filled) {
            const info = describeToken(actionPart.text);
            if (info.label) {
                return `${indentPrefix}${info.label}`;
            }
        }

        return '';
    }

    window.PythonCodeGlossary = {
        describeToken,
        describeLine
    };
})();
