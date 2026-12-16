(function () {
    const lineIf = (cond) => ({ indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: cond, kind: 'cond' }, { text: ':', kind: 'punct' }] });
    const lineElif = (cond) => ({ indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: cond, kind: 'cond' }, { text: ':', kind: 'punct' }] });
    const lineElse = () => ({ indent: 0, parts: [{ text: 'else', kind: 'kw-else' }, { text: ':', kind: 'punct' }] });
    const lineFor = (n) => ({ indent: 0, parts: [{ text: 'for ', kind: 'kw-for' }, { text: `i in range(${n}):`, kind: 'punct' }] });
    const lineAct = (act, indent = 1) => ({ indent, parts: [{ text: act, kind: 'action' }] });
    const lineNestedIf = (cond, indent = 1) => ({ indent, parts: [{ text: 'if ', kind: 'kw' }, { text: cond, kind: 'cond' }, { text: ':', kind: 'punct' }] });

    const stage = (variant, expectedBranch, lines) => ({
        variant: { ...variant, goalStep: variant.stepsBeforeFork, goalBranch: expectedBranch, expectedStep: variant.stepsBeforeFork },
        expectedBranch,
        lines,
        bank: [],
        solution: {}
    });

    const PYTHON_CH1_LEVELS = {
        // Görev 1: İlk Karar (if / else · 2 Aşama)
        1: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'left', [
                    lineIf('5 > 2'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'right', [
                    lineIf('2 > 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 2: Eşitlik ve Fark (==, != · 2 Aşama)
        2: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'left', [
                    lineIf('3 + 2 == 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'right', [
                    lineIf('6 != 6'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 3: Büyük veya Eşit (>=, <= · 2 Aşama)
        3: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'left', [
                    lineIf('7 >= 7'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 0, branches: ['left', 'right'], stars: [] }, 'right', [
                    lineIf('9 <= 4'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 4: Üçlü Yol Ayrımı (if / elif / else · 3 Aşama)
        4: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], stars: [] }, 'straight', [
                    lineIf('4 > 9'),
                    lineAct('sola_git()'),
                    lineElif('3 + 2 == 5'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], stars: [] }, 'right', [
                    lineIf('6 != 6'),
                    lineAct('sola_git()'),
                    lineElif('8 < 5'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 0, branches: ['left', 'straight', 'right'], stars: [] }, 'left', [
                    lineIf('9 >= 9'),
                    lineAct('sola_git()'),
                    lineElif('2 + 2 == 4'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 5: İlk Döngü ve Kavşak (for + if / else · 2 Aşama)
        5: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 2, branches: ['left', 'right'], stars: [] }, 'left', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('8 > 3'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 3, branches: ['left', 'right'], stars: [] }, 'right', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineIf('4 == 9'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 6: İşlemli Karşılaştırmalar (for + if / elif / else · 2 Aşama)
        6: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], stars: [] }, 'straight', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('2 * 3 == 5'),
                    lineAct('sola_git()'),
                    lineElif('10 - 3 == 7'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], stars: [] }, 'left', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineIf('4 * 2 == 8'),
                    lineAct('sola_git()'),
                    lineElif('5 > 1'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 7: Döngü İçinde Koşul (for içinde if + kavşak · 2 Aşama)
        7: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 2, branches: ['left', 'right'], stars: [] }, 'right', [
                    lineFor(2),
                    lineNestedIf('5 > 1', 1),
                    lineAct('duz_git()', 2),
                    lineIf('6 < 6'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], stars: [] }, 'straight', [
                    lineFor(3),
                    lineNestedIf('3 < 9', 1),
                    lineAct('duz_git()', 2),
                    lineIf('7 != 7'),
                    lineAct('sola_git()'),
                    lineElif('2 + 6 == 8'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 8: Yıldızlı Yol (for + if yildiz_var() + if / else · 2 Aşama)
        8: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                stage({ stepsBeforeFork: 3, branches: ['left', 'right'], stars: [1, 3] }, 'left', [
                    lineFor(3),
                    lineAct('duz_git()', 1),
                    lineNestedIf('yildiz_var()', 1),
                    lineAct('yildiz_topla()', 2),
                    lineIf('9 >= 3'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 2, branches: ['left', 'right'], stars: [1, 2] }, 'right', [
                    lineFor(2),
                    lineAct('duz_git()', 1),
                    lineNestedIf('yildiz_var()', 1),
                    lineAct('yildiz_topla()', 2),
                    lineIf('5 < 2'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 9: Transfer Sınavı I (Anlam KİLİTLİ KAPALI · 3 Aşama)
        9: {
            scene: 'pathfork',
            mode: 'predict',
            glossaryLockedOff: true,
            stages: [
                stage({ stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], stars: [] }, 'straight', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('5 <= 3'),
                    lineAct('sola_git()'),
                    lineElif('4 * 2 == 8'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], stars: [] }, 'right', [
                    lineFor(3),
                    lineNestedIf('9 > 4', 1),
                    lineAct('duz_git()', 2),
                    lineIf('7 != 7'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], stars: [] }, 'left', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('3 * 3 == 9'),
                    lineAct('sola_git()'),
                    lineElif('8 > 2'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 10: Transfer Sınavı II / Final (Anlam KİLİTLİ KAPALI · 3 Aşama)
        10: {
            scene: 'pathfork',
            mode: 'predict',
            glossaryLockedOff: true,
            stages: [
                stage({ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], stars: [1, 3] }, 'left', [
                    lineFor(3),
                    lineAct('duz_git()', 1),
                    lineNestedIf('yildiz_var()', 1),
                    lineAct('yildiz_topla()', 2),
                    lineIf('9 >= 3'),
                    lineAct('sola_git()'),
                    lineElif('5 < 2'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 2, branches: ['left', 'straight', 'right'], stars: [2] }, 'right', [
                    lineFor(2),
                    lineAct('duz_git()', 1),
                    lineNestedIf('yildiz_var()', 1),
                    lineAct('yildiz_topla()', 2),
                    lineIf('12 <= 10'),
                    lineAct('sola_git()'),
                    lineElif('5 + 4 != 9'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                stage({ stepsBeforeFork: 3, branches: ['left', 'straight', 'right'], stars: [1, 2] }, 'straight', [
                    lineFor(3),
                    lineAct('duz_git()', 1),
                    lineNestedIf('yildiz_var()', 1),
                    lineAct('yildiz_topla()', 2),
                    lineIf('6 > 8'),
                    lineAct('sola_git()'),
                    lineElif('3 * 4 == 12'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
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
