/**
 * RhythmCode (Püskül) - Python Academy Chapter 2: for i in range(...) (Tasks 16-30)
 * Spiral progression: each loop pattern is introduced and immediately reinforced.
 */
(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    // Görev 16: İlk döngüm (1 boşluk — range(4))
    window.PythonAcademyLevels[16] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [4, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'range(2)', kind: 'num' }
        ],
        solution: { s1: 'range(4)' }
    };

    // Görev 17: Pekiştirme — 5 adım uzun koridor
    window.PythonAcademyLevels[17] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [5, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(5)', kind: 'num' },
            { id: 'b2', text: 'ileri_git()', kind: 'action' },
            { id: 'b3', text: 'range(3)', kind: 'num' }
        ],
        solution: { s1: 'range(5)', s2: 'ileri_git()' }
    };

    // Görev 18: 3 yıldızlı döngü
    window.PythonAcademyLevels[18] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [4, 2],
            walls: [[1, 1], [2, 1], [3, 1], [4, 1], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[2, 2], [3, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(3)', kind: 'num' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'range(5)', kind: 'num' }
        ],
        solution: { s1: 'range(3)', s2: 'yildiz_topla()' }
    };

    // Görev 19: Pekiştirme — 4 yıldızlı koridor
    window.PythonAcademyLevels[19] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [4, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[1, 2], [2, 2], [3, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut 1' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'ileri_git()', kind: 'action' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'range(2)', kind: 'num' }
        ],
        solution: { s1: 'range(4)', s2: 'ileri_git()', s3: 'yildiz_topla()' }
    };

    // Görev 20: İkişer adım + yıldız
    window.PythonAcademyLevels[20] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [4, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[2, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'adım 1' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(2)', kind: 'num' },
            { id: 'b2', text: 'ileri_git()', kind: 'action' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'range(4)', kind: 'num' }
        ],
        solution: { s1: 'range(2)', s2: 'ileri_git()', s3: 'yildiz_topla()' }
    };

    // Görev 21: Pekiştirme — 1 adım + 2 kez (2 adım + yıldız)
    window.PythonAcademyLevels[21] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [5, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
            stars: [[3, 2], [5, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'döngü' }, { text: ' i in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'for', kind: 'kw' },
            { id: 'b2', text: 'range(2)', kind: 'num' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'range(3)', kind: 'num' }
        ],
        solution: { s1: 'for', s2: 'range(2)', s3: 'yildiz_topla()' }
    };

    // Görev 22: L Yolu (4 sağa, saga_don, 3 aşağı)
    window.PythonAcademyLevels[22] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[0, 2], [1, 2], [2, 2], [3, 2], [3, 3], [3, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar 1' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's3', kind: 'num', placeholder: 'tekrar 2' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'range(3)', kind: 'num' },
            { id: 'b4', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(4)', s2: 'saga_don()', s3: 'range(3)' }
    };

    // Görev 23: Pekiştirme — Ters L Yolu (3 sağa, sola_don, 3 yukarı)
    window.PythonAcademyLevels[23] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [4, 1],
            walls: [[1, 3], [2, 3], [3, 3], [3, 2], [3, 1]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar 1' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's3', kind: 'num', placeholder: 'tekrar 2' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(3)', kind: 'num' },
            { id: 'b2', text: 'sola_don()', kind: 'action' },
            { id: 'b3', text: 'range(3)', kind: 'num' },
            { id: 'b4', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'range(3)', s2: 'sola_don()', s3: 'range(3)' }
    };

    // Görev 24: 2 basamaklı merdiven
    window.PythonAcademyLevels[24] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [3, 2],
            walls: [[1, 3], [2, 2], [3, 4], [4, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'basamak' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş 1' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(2)', kind: 'num' },
            { id: 'b2', text: 'sola_don()', kind: 'action' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'range(4)', kind: 'num' }
        ],
        solution: { s1: 'range(2)', s2: 'sola_don()', s3: 'saga_don()' }
    };

    // Görev 25: Pekiştirme — 3 basamaklı yıldızlı merdiven
    window.PythonAcademyLevels[25] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [4, 1],
            walls: [[1, 3], [2, 2], [3, 1], [3, 4], [4, 3]],
            stars: [[2, 3], [3, 2], [4, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'basamak' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş 1' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'topla' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(3)', kind: 'num' },
            { id: 'b2', text: 'sola_don()', kind: 'action' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'range(4)', kind: 'num' }
        ],
        solution: { s1: 'range(3)', s2: 'sola_don()', s3: 'yildiz_topla()', s4: 'saga_don()' }
    };

    // Görev 26: Zikzak patika (2 tur)
    window.PythonAcademyLevels[26] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [3, 3],
            walls: [[1, 2], [2, 3], [3, 1], [4, 2]],
            stars: [[2, 2], [3, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş 1' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(2)', kind: 'num' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'range(3)', kind: 'num' }
        ],
        solution: { s1: 'range(2)', s2: 'saga_don()', s3: 'sola_don()' }
    };

    // Görev 27: U şeklinde 3 kenarlı bahçe
    window.PythonAcademyLevels[27] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [1, 4],
            walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
            stars: [[4, 1], [4, 4], [1, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'kenar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut 1' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(3)', kind: 'num' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'range(4)', kind: 'num' }
        ],
        solution: { s1: 'range(3)', s2: 'yildiz_topla()', s3: 'saga_don()' }
    };

    // Görev 28: Pekiştirme — Kare bahçe turu (4 kenar)
    window.PythonAcademyLevels[28] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [1, 1],
            walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
            stars: [[4, 1], [4, 4], [1, 4], [1, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'döngü' }, { text: ' i in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'kenar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut 1' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'action', placeholder: 'komut 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'for', kind: 'kw' },
            { id: 'b2', text: 'range(4)', kind: 'num' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'for', s2: 'range(4)', s3: 'yildiz_topla()', s4: 'saga_don()' }
    };

    // Görev 29: İlk iç içe for (2 kenar × 3 adım)
    window.PythonAcademyLevels[29] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [4, 4],
            walls: [[1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]],
            stars: [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'dış' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'for j in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'iç' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(2)', kind: 'num' },
            { id: 'b2', text: 'range(3)', kind: 'num' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(2)', s2: 'range(3)', s3: 'yildiz_topla()', s4: 'saga_don()' }
    };

    // Görev 30: Bölüm 2 Final — 3 kenar × 3 adım iç içe for
    window.PythonAcademyLevels[30] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [1, 4],
            walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
            stars: [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'döngü' }, { text: ' i in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'kenar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'for j in ', kind: 'kw' }, { slot: 's3', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'topla' }] },
            { indent: 1, parts: [{ slot: 's5', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'for', kind: 'kw' },
            { id: 'b2', text: 'range(3)', kind: 'num' },
            { id: 'b3', text: 'range(3)', kind: 'num' },
            { id: 'b4', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b5', text: 'saga_don()', kind: 'action' },
            { id: 'b6', text: 'range(4)', kind: 'num' }
        ],
        solution: { s1: 'for', s2: 'range(3)', s3: 'range(3)', s4: 'yildiz_topla()', s5: 'saga_don()' }
    };
})();
