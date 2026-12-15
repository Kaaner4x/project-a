(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    // Görev 1: Doğru Kapı (2 ardışık soru — True ile if bloğunu çalıştırma)
    window.PythonAcademyLevels[1] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [3, 3],
            walls: [[2, 1], [1, 4], [2, 2], [3, 2]],
            stars: [[1, 3]]
        }],
        stages: [
            {
                target: [1, 3],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'True', kind: 'cond' },
                    { id: 'b2', text: 'False', kind: 'cond' }
                ],
                solution: { s1: 'True' }
            },
            {
                target: [3, 3],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'True', kind: 'cond' },
                    { id: 'b2', text: 'False', kind: 'cond' }
                ],
                solution: { s1: 'True' }
            }
        ]
    };

    // Görev 2: Düz Yol (2 ardışık soru — False ile atla, True ile dön)
    window.PythonAcademyLevels[2] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [3, 4],
            walls: [[0, 3], [1, 3], [2, 3], [4, 2]],
            stars: [[3, 2]]
        }],
        stages: [
            {
                target: [3, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'False', kind: 'cond' },
                    { id: 'b2', text: 'True', kind: 'cond' }
                ],
                solution: { s1: 'False' }
            },
            {
                target: [3, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'True', kind: 'cond' },
                    { id: 'b2', text: 'False', kind: 'cond' }
                ],
                solution: { s1: 'True' }
            }
        ]
    };

    // Görev 3: Büyük mü Küçük mü? (3 ardışık sayı karşılaştırması)
    window.PythonAcademyLevels[3] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [4, 1],
            walls: [[0, 3], [1, 3], [3, 4], [2, 0]],
            stars: [[2, 4], [2, 1]]
        }],
        stages: [
            {
                target: [2, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '2 > 7', kind: 'cond' },
                    { id: 'b2', text: '8 > 3', kind: 'cond' },
                    { id: 'b3', text: '5 == 5', kind: 'cond' }
                ],
                solution: { s1: '2 > 7' }
            },
            {
                target: [2, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '9 > 4', kind: 'cond' },
                    { id: 'b2', text: '1 > 6', kind: 'cond' },
                    { id: 'b3', text: '7 < 2', kind: 'cond' }
                ],
                solution: { s1: '9 > 4' }
            },
            {
                target: [4, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '3 < 8', kind: 'cond' },
                    { id: 'b2', text: '9 < 2', kind: 'cond' },
                    { id: 'b3', text: '4 == 7', kind: 'cond' }
                ],
                solution: { s1: '3 < 8' }
            }
        ]
    };

    // Görev 4: Yanlışsa Diğer Yol (3 ardışık if / else sorusu)
    window.PythonAcademyLevels[4] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [4, 2],
            walls: [[2, 4], [1, 5], [1, 1], [5, 2]],
            stars: [[1, 2], [3, 2]]
        }],
        stages: [
            {
                target: [1, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '3 > 8', kind: 'cond' },
                    { id: 'b2', text: '9 > 2', kind: 'cond' },
                    { id: 'b3', text: '4 == 4', kind: 'cond' }
                ],
                solution: { s1: '3 > 8' }
            },
            {
                target: [3, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '6 > 2', kind: 'cond' },
                    { id: 'b2', text: '1 > 5', kind: 'cond' },
                    { id: 'b3', text: '8 < 3', kind: 'cond' }
                ],
                solution: { s1: '6 > 2' }
            },
            {
                target: [4, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '5 < 1', kind: 'cond' },
                    { id: 'b2', text: '7 > 3', kind: 'cond' },
                    { id: 'b3', text: '2 == 2', kind: 'cond' }
                ],
                solution: { s1: '5 < 1' }
            }
        ]
    };

    // Görev 5: Toplama ve Çıkarma (3 ardışık işlem eşitliği)
    window.PythonAcademyLevels[5] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[3, 1], [0, 2], [1, 2], [2, 5], [5, 4]],
            stars: [[2, 1], [2, 4]]
        }],
        stages: [
            {
                target: [2, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '2 + 2 == 5', kind: 'cond' },
                    { id: 'b2', text: '3 + 2 == 5', kind: 'cond' },
                    { id: 'b3', text: '4 + 1 == 5', kind: 'cond' }
                ],
                solution: { s1: '2 + 2 == 5' }
            },
            {
                target: [2, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '3 + 4 == 7', kind: 'cond' },
                    { id: 'b2', text: '5 + 3 == 9', kind: 'cond' },
                    { id: 'b3', text: '6 - 2 == 3', kind: 'cond' }
                ],
                solution: { s1: '3 + 4 == 7' }
            },
            {
                target: [4, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '9 - 4 == 5', kind: 'cond' },
                    { id: 'b2', text: '8 - 3 == 4', kind: 'cond' },
                    { id: 'b3', text: '7 + 1 == 9', kind: 'cond' }
                ],
                solution: { s1: '9 - 4 == 5' }
            }
        ]
    };

    // Görev 6: İki Seçenekli Kavşak (2 ardışık if / elif sorusu)
    window.PythonAcademyLevels[6] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [4, 1],
            walls: [[2, 4], [1, 5], [1, 0], [5, 1]],
            stars: [[1, 1], [3, 1]]
        }],
        stages: [
            {
                target: [1, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru 1' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'soru 2' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '5 - 2 == 4', kind: 'cond' },
                    { id: 'b2', text: '2 * 3 == 6', kind: 'cond' },
                    { id: 'b3', text: '8 - 3 == 5', kind: 'cond' },
                    { id: 'b4', text: '3 * 3 == 8', kind: 'cond' }
                ],
                solution: { s1: '5 - 2 == 4', s2: '2 * 3 == 6' }
            },
            {
                target: [4, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru 1' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'soru 2' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '3 * 3 == 8', kind: 'cond' },
                    { id: 'b2', text: '4 * 2 == 8', kind: 'cond' },
                    { id: 'b3', text: '2 * 4 == 9', kind: 'cond' },
                    { id: 'b4', text: '5 + 5 == 10', kind: 'cond' }
                ],
                solution: { s1: '3 * 3 == 8', s2: '4 * 2 == 8' }
            }
        ]
    };

    // Görev 7: Tekrarlı Yıldız Yolu (3 ardışık for + if sorusu)
    window.PythonAcademyLevels[7] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[4, 0], [5, 1], [3, 2], [3, 3]],
            stars: [[1, 1], [2, 1], [3, 1], [4, 2], [4, 3]]
        }],
        stages: [
            {
                target: [3, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '6 + 1 == 7', kind: 'cond' },
                    { id: 'b2', text: '4 + 4 == 9', kind: 'cond' },
                    { id: 'b3', text: '2 > 5', kind: 'cond' }
                ],
                solution: { s1: '6 + 1 == 7' }
            },
            {
                target: [4, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '10 - 2 == 8', kind: 'cond' },
                    { id: 'b2', text: '9 - 5 == 3', kind: 'cond' },
                    { id: 'b3', text: '3 * 3 == 7', kind: 'cond' }
                ],
                solution: { s1: '10 - 2 == 8' }
            },
            {
                target: [4, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(2):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '3 * 2 == 6', kind: 'cond' },
                    { id: 'b2', text: '2 * 5 == 8', kind: 'cond' },
                    { id: 'b3', text: '7 < 4', kind: 'cond' }
                ],
                solution: { s1: '3 * 2 == 6' }
            }
        ]
    };

    // Görev 8: Değil Kuralı (3 ardışık not sorusu)
    window.PythonAcademyLevels[8] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [4, 2],
            walls: [[2, 4], [1, 5], [1, 1], [4, 3]],
            stars: [[1, 2], [3, 2]]
        }],
        stages: [
            {
                target: [1, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'not False', kind: 'cond' },
                    { id: 'b2', text: 'not True', kind: 'cond' },
                    { id: 'b3', text: '3 == 8', kind: 'cond' }
                ],
                solution: { s1: 'not False' }
            },
            {
                target: [3, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'not True', kind: 'cond' },
                    { id: 'b2', text: 'not False', kind: 'cond' },
                    { id: 'b3', text: '5 > 1', kind: 'cond' }
                ],
                solution: { s1: 'not True' }
            },
            {
                target: [4, 2],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'not True', kind: 'cond' },
                    { id: 'b2', text: 'not False', kind: 'cond' },
                    { id: 'b3', text: '4 == 4', kind: 'cond' }
                ],
                solution: { s1: 'not True' }
            }
        ]
    };

    // Görev 9: Eşit Değil Kuralı (3 ardışık != ve >= sorusu)
    window.PythonAcademyLevels[9] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [4, 4],
            walls: [[2, 1], [1, 0], [1, 5], [5, 4]],
            stars: [[1, 4], [3, 4]]
        }],
        stages: [
            {
                target: [1, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '5 >= 5', kind: 'cond' },
                    { id: 'b2', text: '2 >= 6', kind: 'cond' },
                    { id: 'b3', text: '1 == 3', kind: 'cond' }
                ],
                solution: { s1: '5 >= 5' }
            },
            {
                target: [3, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '4 != 4', kind: 'cond' },
                    { id: 'b2', text: '6 >= 6', kind: 'cond' },
                    { id: 'b3', text: '2 + 2 == 4', kind: 'cond' }
                ],
                solution: { s1: '4 != 4' }
            },
            {
                target: [4, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '6 != 5', kind: 'cond' },
                    { id: 'b2', text: '2 + 2 == 5', kind: 'cond' },
                    { id: 'b3', text: '3 > 9', kind: 'cond' }
                ],
                solution: { s1: '6 != 5' }
            }
        ]
    };

    // Görev 10: Büyük Mantık Finali (3 ardışık karşılaştırma + not sorusu)
    window.PythonAcademyLevels[10] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [4, 1],
            walls: [[2, 4], [1, 5], [1, 0], [5, 1]],
            stars: [[1, 4], [1, 1], [3, 1]]
        }],
        stages: [
            {
                target: [1, 4],
                lines: [
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru 1' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'soru 2' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '4 > 9', kind: 'cond' },
                    { id: 'b2', text: '6 >= 6', kind: 'cond' },
                    { id: 'b3', text: '5 < 2', kind: 'cond' },
                    { id: 'b4', text: '8 != 9', kind: 'cond' }
                ],
                solution: { s1: '4 > 9', s2: '6 >= 6' }
            },
            {
                target: [1, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in range(3):', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: 'not False', kind: 'cond' },
                    { id: 'b2', text: 'not True', kind: 'cond' },
                    { id: 'b3', text: '3 > 8', kind: 'cond' }
                ],
                solution: { s1: 'not False' }
            },
            {
                target: [4, 1],
                lines: [
                    { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'soru' }, { text: ':', kind: 'punct' }] },
                    { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
                    { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
                ],
                bank: [
                    { id: 'b1', text: '9 - 4 == 5', kind: 'cond' },
                    { id: 'b2', text: '5 > 8', kind: 'cond' },
                    { id: 'b3', text: '4 + 1 == 6', kind: 'cond' }
                ],
                solution: { s1: '9 - 4 == 5' }
            }
        ]
    };
})();
