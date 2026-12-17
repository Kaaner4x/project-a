(function () {
    const lineIf = (cond, indent = 0) => ({ indent, parts: [{ text: 'if ', kind: 'kw' }, { text: cond, kind: 'cond' }, { text: ':', kind: 'punct' }] });
    const lineElif = (cond, indent = 0) => ({ indent, parts: [{ text: 'elif ', kind: 'kw' }, { text: cond, kind: 'cond' }, { text: ':', kind: 'punct' }] });
    const lineElse = (indent = 0) => ({ indent, parts: [{ text: 'else', kind: 'kw-else' }, { text: ':', kind: 'punct' }] });
    const lineFor = (n, indent = 0) => ({ indent, parts: [{ text: 'for ', kind: 'kw-for' }, { text: `i in range(${n}):`, kind: 'punct' }] });
    const lineAct = (act, indent = 1) => ({ indent, parts: [{ text: act, kind: 'action' }] });

    const DOORS_1_TO_3 = [
        { id: 'A', step: 1, side: 'left' },
        { id: 'B', step: 1, side: 'right' },
        { id: 'C', step: 2, side: 'left' },
        { id: 'D', step: 2, side: 'right' },
        { id: 'E', step: 3, side: 'left' },
        { id: 'F', step: 3, side: 'right' }
    ];

    const DOORS_2_TO_3 = [
        { id: 'A', step: 2, side: 'left' },
        { id: 'B', step: 2, side: 'right' },
        { id: 'C', step: 3, side: 'left' },
        { id: 'D', step: 3, side: 'right' }
    ];

    const DOORS_2_TO_4 = [
        { id: 'A', step: 2, side: 'left' },
        { id: 'B', step: 2, side: 'right' },
        { id: 'C', step: 3, side: 'left' },
        { id: 'D', step: 3, side: 'right' },
        { id: 'E', step: 4, side: 'left' },
        { id: 'F', step: 4, side: 'right' }
    ];

    const forkStage = (branches, expectedBranch, lines) => ({
        variant: { stepsBeforeFork: 0, branches, doors: [], goalStep: 0, goalBranch: expectedBranch, expectedStep: 0, stars: [] },
        expectedBranch,
        lines,
        bank: [],
        solution: {}
    });

    const doorStage = (corridorSteps, doors, expectedDoorId, lines) => {
        const targetDoor = doors.find((d) => d.id === expectedDoorId);
        const expStep = targetDoor ? targetDoor.step : corridorSteps;
        return {
            variant: { stepsBeforeFork: corridorSteps, branches: [], doors, goalStep: expStep, goalBranch: expectedDoorId, expectedStep: expStep, stars: [] },
            expectedBranch: expectedDoorId,
            lines,
            bank: [],
            solution: {}
        };
    };

    const PYTHON_CH1_LEVELS = {
        // Görev 1: Temel if / else (Doğru, Yanlış ve Ters Yön · 3 Aşama)
        1: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                forkStage(['left', 'right'], 'left', [
                    lineIf('5 > 2'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'right'], 'right', [
                    lineIf('2 > 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'right'], 'right', [
                    lineIf('3 < 7'),
                    lineAct('saga_git()'),
                    lineElse(),
                    lineAct('sola_git()')
                ])
            ]
        },

        // Görev 2: Karşılaştırma Operatörleri (==, !=, >= · 3 Aşama)
        2: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                forkStage(['left', 'right'], 'left', [
                    lineIf('3 + 2 == 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'right'], 'right', [
                    lineIf('6 != 6'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'right'], 'left', [
                    lineIf('7 >= 7'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 3: Üçlü Yol Ayrımı (if / elif / else tüm dallar + öncelik · 3 Aşama)
        3: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                forkStage(['left', 'straight', 'right'], 'straight', [
                    lineIf('4 > 9'),
                    lineAct('sola_git()'),
                    lineElif('3 + 2 == 5'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'straight', 'right'], 'right', [
                    lineIf('6 != 6'),
                    lineAct('sola_git()'),
                    lineElif('8 < 5'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'straight', 'right'], 'left', [
                    lineIf('9 >= 9'),
                    lineAct('sola_git()'),
                    lineElif('2 + 2 == 4'),
                    lineAct('duz_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 4: İç İçe if Kararı (3 Aşama)
        4: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                forkStage(['left', 'straight', 'right'], 'left', [
                    lineIf('8 > 3'),
                    lineIf('4 == 4', 1),
                    lineAct('sola_git()', 2),
                    lineElse(1),
                    lineAct('duz_git()', 2),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'straight', 'right'], 'straight', [
                    lineIf('6 >= 6'),
                    lineIf('5 < 2', 1),
                    lineAct('sola_git()', 2),
                    lineElse(1),
                    lineAct('duz_git()', 2),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                forkStage(['left', 'straight', 'right'], 'right', [
                    lineIf('3 > 9'),
                    lineIf('7 == 7', 1),
                    lineAct('sola_git()', 2),
                    lineElse(1),
                    lineAct('duz_git()', 2),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 5: İlk Döngü ve Kapılar (Adım 1: A/B, Adım 2: C/D, Adım 3: E/F · 3 Aşama)
        5: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                doorStage(3, DOORS_1_TO_3, 'A', [
                    lineFor(1),
                    lineAct('duz_git()'),
                    lineAct('sola_git()', 0)
                ]),
                doorStage(3, DOORS_1_TO_3, 'D', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineAct('saga_git()', 0)
                ]),
                doorStage(3, DOORS_1_TO_3, 'E', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineAct('sola_git()', 0)
                ])
            ]
        },

        // Görev 6: Döngü ve Karar (Adım 2: A/B, Adım 3: C/D · 3 Aşama)
        6: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                doorStage(3, DOORS_2_TO_3, 'A', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('8 > 3'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_2_TO_3, 'D', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineIf('4 == 9'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_2_TO_3, 'B', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('5 <= 2'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 7: Döngü + Ek Adım (Adım 2: A/B, Adım 3: C/D, Adım 4: E/F · 3 Aşama)
        7: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                doorStage(4, DOORS_2_TO_4, 'C', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineAct('duz_git()', 0),
                    lineIf('7 >= 7'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(4, DOORS_2_TO_4, 'F', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineAct('duz_git()', 0),
                    lineIf('2 * 3 == 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(4, DOORS_2_TO_4, 'B', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('6 != 6'),
                    lineAct('duz_git()'),
                    lineAct('saga_git()', 0)
                ])
            ]
        },

        // Görev 8: Döngü + if / elif / else Kapıları (Adım 1-3: A-F · 3 Aşama)
        8: {
            scene: 'pathfork',
            mode: 'predict',
            defaultGlossary: false,
            stages: [
                doorStage(3, DOORS_1_TO_3, 'E', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('2 * 3 == 5'),
                    lineAct('sola_git()'),
                    lineElif('10 - 3 == 7'),
                    lineAct('duz_git()'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_1_TO_3, 'D', [
                    lineFor(1),
                    lineAct('duz_git()'),
                    lineIf('4 * 2 == 8'),
                    lineAct('duz_git()'),
                    lineAct('saga_git()'),
                    lineElif('5 > 1'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_1_TO_3, 'F', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineIf('9 - 4 == 6'),
                    lineAct('sola_git()'),
                    lineElif('3 * 2 < 5'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 9: Transfer Sınavı I (Anlam KİLİTLİ KAPALI · A-F Kapıları · 3 Aşama)
        9: {
            scene: 'pathfork',
            mode: 'predict',
            glossaryLockedOff: true,
            stages: [
                doorStage(3, DOORS_1_TO_3, 'D', [
                    lineFor(2),
                    lineIf('5 > 1', 1),
                    lineAct('duz_git()', 2),
                    lineIf('6 < 6'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_1_TO_3, 'F', [
                    lineFor(3),
                    lineIf('9 > 4', 1),
                    lineAct('duz_git()', 2),
                    lineIf('7 != 7'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(3, DOORS_1_TO_3, 'C', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('3 * 3 == 9'),
                    lineAct('sola_git()'),
                    lineElif('8 > 2'),
                    lineAct('duz_git()'),
                    lineAct('saga_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ])
            ]
        },

        // Görev 10: Transfer Sınavı II / Final (Anlam KİLİTLİ KAPALI · Adım 2-4 A-F Kapıları · 3 Aşama)
        10: {
            scene: 'pathfork',
            mode: 'predict',
            glossaryLockedOff: true,
            stages: [
                doorStage(4, DOORS_2_TO_4, 'D', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('9 >= 3'),
                    lineAct('duz_git()'),
                    lineIf('5 < 2'),
                    lineAct('sola_git()'),
                    lineElse(),
                    lineAct('saga_git()')
                ]),
                doorStage(4, DOORS_2_TO_4, 'E', [
                    lineFor(3),
                    lineAct('duz_git()'),
                    lineIf('4 + 4 == 8'),
                    lineAct('duz_git()'),
                    lineIf('12 <= 10'),
                    lineAct('saga_git()'),
                    lineElse(),
                    lineAct('sola_git()')
                ]),
                doorStage(4, DOORS_2_TO_4, 'A', [
                    lineFor(2),
                    lineAct('duz_git()'),
                    lineIf('6 > 8'),
                    lineAct('duz_git()'),
                    lineIf('3 * 4 == 12'),
                    lineAct('sola_git()'),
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
