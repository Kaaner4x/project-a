(function () {
    const PYTHON_CH1_LEVELS = {
        // Görev 1: İlk Yol Ayrımı (if · Boşluk Tamamla)
        1: {
            scene: 'pathfork',
            mode: 'fill',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 0, branches: ['left', 'right'], goalStep: 0, goalBranch: 'left', stars: [] }],
            lines: [
                { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'karşılaştırma' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] }
            ],
            bank: [
                { id: 'b1', text: '5 > 2', kind: 'cond' },
                { id: 'b2', text: '2 > 5', kind: 'cond' },
                { id: 'b3', text: '3 == 8', kind: 'cond' }
            ],
            solution: { s1: '5 > 2' }
        },

        // Görev 2: İki Yol, Bir Karar (if / else · Boşluk Tamamla)
        2: {
            scene: 'pathfork',
            mode: 'fill',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 0, branches: ['left', 'right'], goalStep: 0, goalBranch: 'right', stars: [] }],
            lines: [
                { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'karşılaştırma' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'yol' }] }
            ],
            bank: [
                { id: 'b1', text: '3 > 7', kind: 'cond' },
                { id: 'b2', text: '7 > 3', kind: 'cond' },
                { id: 'b3', text: 'saga_git()', kind: 'action' },
                { id: 'b4', text: 'sola_git()', kind: 'action' }
            ],
            solution: { s1: '3 > 7', s2: 'saga_git()' }
        },

        // Görev 3: Üçlü Yol Ayrımı (if / elif / else · 2 Aşamalı Tahmin Et)
        3: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], goalStep: 0, goalBranch: 'straight', stars: [] }],
            stages: [
                {
                    variant: { stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], goalStep: 0, goalBranch: 'straight', stars: [], expectedStep: 0 },
                    expectedBranch: 'straight',
                    lines: [
                        { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: '4 > 9', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: '3 + 2 == 5', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
                    ],
                    bank: [],
                    solution: {}
                },
                {
                    variant: { stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], goalStep: 0, goalBranch: 'right', stars: [], expectedStep: 0 },
                    expectedBranch: 'right',
                    lines: [
                        { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: '6 != 6', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: '8 < 5', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
                    ],
                    bank: [],
                    solution: {}
                }
            ]
        },

        // Görev 4: Aynı Yolda Tekrar (for · Boşluk Tamamla)
        4: {
            scene: 'pathfork',
            mode: 'fill',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 4, branches: [], goalStep: 4, goalBranch: null, stars: [] }],
            lines: [
                { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'hareket' }] }
            ],
            bank: [
                { id: 'b1', text: 'range(4)', kind: 'num' },
                { id: 'b2', text: 'range(3)', kind: 'num' },
                { id: 'b3', text: 'range(5)', kind: 'num' },
                { id: 'b4', text: 'duz_git()', kind: 'action' },
                { id: 'b5', text: 'sola_git()', kind: 'action' }
            ],
            solution: { s1: 'range(4)', s2: 'duz_git()' }
        },

        // Görev 5: Yol Üstü Yıldızlar (for + Girinti · Parsons Sırala)
        5: {
            scene: 'pathfork',
            mode: 'parsons',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 3, branches: ['left', 'right'], goalStep: 3, goalBranch: 'right', stars: [1, 2, 3] }],
            parsonsLines: [
                { text: 'duz_git()', initialIndent: 0 },
                { text: 'saga_git()', initialIndent: 0 },
                { text: 'yildiz_topla()', initialIndent: 0 },
                { text: 'for i in range(3):', initialIndent: 0 }
            ],
            parsonsSolution: [
                { text: 'for i in range(3):', indent: 0 },
                { text: 'duz_git()', indent: 1 },
                { text: 'yildiz_topla()', indent: 1 },
                { text: 'saga_git()', indent: 0 }
            ]
        },

        // Görev 6: Bozuk Kavşak (for + if / else · Hata Avı / Debug)
        6: {
            scene: 'pathfork',
            mode: 'debug',
            defaultGlossary: true,
            variants: [{ stepsBeforeFork: 3, branches: ['left', 'right'], goalStep: 3, goalBranch: 'left', stars: [] }],
            lines: [
                { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'karşılaştırma' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
            ],
            initialValues: { s1: 'range(2)', s2: '2 > 8' },
            bank: [
                { id: 'b1', text: 'range(2)', kind: 'num' },
                { id: 'b2', text: 'range(3)', kind: 'num' },
                { id: 'b3', text: 'range(4)', kind: 'num' },
                { id: 'b4', text: '2 > 8', kind: 'cond' },
                { id: 'b5', text: '8 > 2', kind: 'cond' }
            ],
            solution: { s1: 'range(3)', s2: '8 > 2' }
        },

        // Görev 7: Karşılaştırmalı Kavşak (for + if / else · Boşluk Tamamla)
        7: {
            scene: 'pathfork',
            mode: 'fill',
            defaultGlossary: false,
            variants: [{ stepsBeforeFork: 2, branches: ['left', 'right'], goalStep: 2, goalBranch: 'left', stars: [] }],
            lines: [
                { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'karşılaştırma' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
            ],
            bank: [
                { id: 'b1', text: 'range(2)', kind: 'num' },
                { id: 'b2', text: 'range(3)', kind: 'num' },
                { id: 'b3', text: '7 >= 7', kind: 'cond' },
                { id: 'b4', text: '4 > 9', kind: 'cond' },
                { id: 'b5', text: '2 * 3 == 5', kind: 'cond' }
            ],
            solution: { s1: 'range(2)', s2: '7 >= 7' }
        },

        // Görev 8: Yıldızlı Yol Ayrımı (for içinde if · Parsons Sırala)
        8: {
            scene: 'pathfork',
            mode: 'parsons',
            defaultGlossary: false,
            variants: [{ stepsBeforeFork: 3, branches: ['left', 'right'], goalStep: 3, goalBranch: 'left', stars: [1, 3] }],
            parsonsLines: [
                { text: 'yildiz_topla()', initialIndent: 0 },
                { text: 'sola_git()', initialIndent: 0 },
                { text: 'for i in range(3):', initialIndent: 0 },
                { text: 'if yildiz_var():', initialIndent: 0 },
                { text: 'duz_git()', initialIndent: 0 }
            ],
            parsonsSolution: [
                { text: 'for i in range(3):', indent: 0 },
                { text: 'duz_git()', indent: 1 },
                { text: 'if yildiz_var():', indent: 1 },
                { text: 'yildiz_topla()', indent: 2 },
                { text: 'sola_git()', indent: 0 }
            ]
        },

        // Görev 9: Kavşak Dedektifi (TRANSFER SINAVI — Anlam KİLİTLİ KAPALI, 2 Aşamalı Tahmin)
        9: {
            scene: 'pathfork',
            mode: 'predict',
            glossaryLockedOff: true,
            variants: [{ stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], goalStep: 2, goalBranch: 'straight', stars: [] }],
            stages: [
                {
                    variant: { stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], goalStep: 2, goalBranch: 'straight', stars: [], expectedStep: 2 },
                    expectedBranch: 'straight',
                    lines: [
                        { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(2):', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: '5 <= 3', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: '4 * 2 == 8', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
                    ],
                    bank: [],
                    solution: {}
                },
                {
                    variant: { stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], goalStep: 3, goalBranch: 'right', stars: [], expectedStep: 3 },
                    expectedBranch: 'right',
                    lines: [
                        { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { text: '9 > 4', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 2, parts: [{ text: 'duz_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: '7 != 7', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                        { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                        { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
                    ],
                    bank: [],
                    solution: {}
                }
            ]
        },

        // Görev 10: Büyük Yol Ayrımı Finali (TRANSFER SINAVI — Anlam KİLİTLİ KAPALI, Hata Avı)
        10: {
            scene: 'pathfork',
            mode: 'debug',
            glossaryLockedOff: true,
            variants: [{ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], goalStep: 3, goalBranch: 'left', stars: [1, 3] }],
            lines: [
                { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { text: 'yildiz_var()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'karşılaştırma' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'sola_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: '5 < 2', kind: 'cond' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'duz_git()', kind: 'action' }] },
                { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                { indent: 1, parts: [{ text: 'saga_git()', kind: 'action' }] }
            ],
            initialValues: { s1: 'range(2)', s2: '3 >= 9' },
            bank: [
                { id: 'b1', text: 'range(2)', kind: 'num' },
                { id: 'b2', text: 'range(3)', kind: 'num' },
                { id: 'b3', text: 'range(4)', kind: 'num' },
                { id: 'b4', text: '3 >= 9', kind: 'cond' },
                { id: 'b5', text: '9 >= 3', kind: 'cond' },
                { id: 'b6', text: '4 == 9', kind: 'cond' }
            ],
            solution: { s1: 'range(3)', s2: '9 >= 3' }
        }
    };

    if (typeof window !== 'undefined') {
        window.PythonAcademyLevels = Object.assign(window.PythonAcademyLevels || {}, PYTHON_CH1_LEVELS);
        window.PYTHON_CH1_LEVELS = PYTHON_CH1_LEVELS;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { PYTHON_CH1_LEVELS };
    }
})();
