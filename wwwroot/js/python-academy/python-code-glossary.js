/**
 * RhythmCode (Püskül) - Python Code Glossary & Live Turkish Line Explainer (SRP)
 * Maps real Python tokens and full lines into kid-friendly Turkish meanings + icons
 * without altering the authentic Python syntax.
 */
(function () {
    const TOKEN_MAP = {
        'ileri_git()': { icon: '⬆️', label: '1 adım ileri git' },
        'saga_don()': { icon: '↪️', label: 'Sağa dön' },
        'sola_don()': { icon: '↩️', label: 'Sola dön' },
        'yildiz_topla()': { icon: '⭐', label: 'Yıldızı topla' },
        'duvar_var()': { icon: '🧱', label: 'Önde duvar var mı?' },
        'not duvar_var()': { icon: '✅', label: 'Önde duvar yoksa' },
        'yildiz_var()': { icon: '✨', label: 'Burada yıldız var mı?' },
        'not yildiz_var()': { icon: '🚫', label: 'Burada yıldız yoksa' },
        'yol_acik()': { icon: '🛣️', label: 'Önüm açık mı?' },
        'sag_acik()': { icon: '➡️', label: 'Sağ taraf açık mı?' },
        'sol_acik()': { icon: '⬅️', label: 'Sol taraf açık mı?' },
        'if': { icon: '🔀', label: 'Eğer...' },
        'elif': { icon: '🔀', label: 'Değilse eğer...' },
        'else': { icon: '↪️', label: 'Hiçbiri değilse' },
        'for': { icon: '🔁', label: 'Tekrarla' }
    };

    const CONDITION_PHRASES = {
        'duvar_var()': 'önünde duvar varsa',
        'not duvar_var()': 'önünde duvar yoksa',
        'yildiz_var()': 'bu karede yıldız varsa',
        'not yildiz_var()': 'bu karede yıldız yoksa',
        'yol_acik()': 'önündeki yol açıksa',
        'sag_acik()': 'sağ taraf açıksa',
        'sol_acik()': 'sol taraf açıksa'
    };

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

        // 1. for i in range(...)
        if (fullRaw.startsWith('for ')) {
            const rangePart = resolvedParts.find((p) => p.text.startsWith('range('));
            if (rangePart) {
                const m = rangePart.text.match(/^range\(\s*(\d+)\s*\)$/);
                if (m) return `${indentPrefix}İçerideki komutları ${m[1]} kez tekrarla:`;
            }
            const numPart = resolvedParts.find((p) => /^\d+$/.test(p.text));
            if (numPart) return `${indentPrefix}İçerideki komutları ${numPart.text} kez tekrarla:`;
            return `${indentPrefix}İçerideki komutları (kaç kez?) tekrarla:`;
        }

        // 2. else:
        if (fullRaw === 'else:' || fullRaw.startsWith('else')) {
            return `${indentPrefix}Yukarıdaki koşul doğru değilse bunu yap:`;
        }

        // 3. if / elif
        if (fullRaw.startsWith('if ') || fullRaw.startsWith('elif ')) {
            const isElif = fullRaw.startsWith('elif ');
            const condPart = resolvedParts.find((p) => p.kind === 'cond' || CONDITION_PHRASES[p.text]);
            const condText = condPart && condPart.filled
                ? (CONDITION_PHRASES[condPart.text] || condPart.text)
                : '(hangi koşul?)';
            return isElif
                ? `${indentPrefix}Değilse, eğer ${condText}:`
                : `${indentPrefix}Eğer ${condText}:`;
        }

        // 4. Empty keyword slot at line start
        if (resolvedParts.length > 0 && resolvedParts[0].isSlot && !resolvedParts[0].filled && resolvedParts[0].kind === 'kw') {
            return `${indentPrefix}Buraya mor bir kontrol kelimesi (if / elif / else) yerleştir`;
        }

        // 5. Action line
        const actionPart = resolvedParts.find((p) => p.kind === 'action' || TOKEN_MAP[p.text]);
        if (actionPart) {
            if (!actionPart.filled) {
                return `${indentPrefix}Buraya mavi bir hareket/komut yerleştir`;
            }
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
