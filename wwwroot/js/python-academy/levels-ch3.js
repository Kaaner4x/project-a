/**
 * RhythmCode (Püskül) - Python Academy Chapter 3: if + for Combined (Tasks 31-50)
 * Spiral progression: pairs of introduce + reinforce leading up to the Task 50 Grand Finale.
 */
(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    // Görev 31: İlk yıldız avı (4 adım, 2 yıldız)
    window.PythonAcademyLevels[31] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [5, 2],
            walls: [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
            stars: [[2, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'range(2)', kind: 'num' }
        ],
        solution: { s1: 'range(4)', s2: 'yildiz_var()' }
    };

    // Görev 32: Pekiştirme — 5 adım, 3 yıldız
    window.PythonAcademyLevels[32] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [5, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
            stars: [[1, 2], [3, 2], [5, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(5)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'range(5)', s2: 'yildiz_var()', s3: 'yildiz_topla()' }
    };

    // Görev 33: İlk duvar dedektörü (5 adım: 3E -> wall at (4,1) -> 2S to (3,3))
    window.PythonAcademyLevels[33] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [3, 3],
            walls: [[4, 1], [0, 2], [1, 2], [2, 2], [4, 2], [4, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(5)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'range(3)', kind: 'num' }
        ],
        solution: { s1: 'range(5)', s2: 'duvar_var()' }
    };

    // Görev 34: Pekiştirme — 7 adım duvar koridoru
    window.PythonAcademyLevels[34] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [5, 2], [5, 3], [5, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(7)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(7)', s2: 'duvar_var()', s3: 'saga_don()' }
    };

    // Görev 35: Sarı işaret takibi (6 adım: 3E + 3S)
    window.PythonAcademyLevels[35] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [3, 4],
            walls: [[0, 2], [1, 2], [2, 2]],
            yellowTiles: [[3, 1]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' }
        ],
        solution: { s1: 'range(6)', s2: 'sari_karo()', s3: 'saga_don()' }
    };

    // Görev 36: Pekiştirme — İki sarı köşe (9 adım: 3E -> (4,1) yellow -> 3S -> (4,4) yellow -> 3W -> (1,4))
    window.PythonAcademyLevels[36] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [1, 4],
            walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
            yellowTiles: [[4, 1], [4, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'döngü' }, { text: ' i in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'for', kind: 'kw' },
            { id: 'b2', text: 'range(9)', kind: 'num' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'range(6)', kind: 'num' }
        ],
        solution: { s1: 'for', s2: 'range(9)', s3: 'sari_karo()', s4: 'saga_don()' }
    };

    // Görev 37: Mor işaret takibi (6 adım: 3E + 3N)
    window.PythonAcademyLevels[37] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [3, 1],
            walls: [[0, 3], [1, 3], [2, 3]],
            purpleTiles: [[3, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'mor_karo()', kind: 'cond' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'range(6)', s2: 'mor_karo()', s3: 'sola_don()' }
    };

    // Görev 38: Pekiştirme — İki mor köşe (9 adım: 3E -> (4,4) purple -> 3N -> (4,1) purple -> 3W -> (1,1))
    window.PythonAcademyLevels[38] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [1, 1],
            walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
            purpleTiles: [[4, 4], [4, 1]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(9)', kind: 'num' },
            { id: 'b2', text: 'mor_karo()', kind: 'cond' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'sari_karo()', kind: 'cond' }
        ],
        solution: { s1: 'range(9)', s2: 'mor_karo()', s3: 'sola_don()' }
    };

    // Görev 39: Sarı ve mor birlikte (6 adım: 2E -> (2,1) yellow -> 2S -> (2,3) purple -> 2E -> (4,3))
    window.PythonAcademyLevels[39] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 3],
            walls: [[0, 2], [1, 2], [3, 1], [3, 2]],
            yellowTiles: [[2, 1]],
            purpleTiles: [[2, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'sola_don()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'mor_karo()', kind: 'cond' },
            { id: 'b4', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'range(6)', s2: 'sari_karo()', s3: 'mor_karo()' }
    };

    // Görev 40: Pekiştirme — Çift renkli labirent (7 adım)
    window.PythonAcademyLevels[40] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [5, 3],
            walls: [[0, 2], [1, 2], [3, 1], [3, 2]],
            yellowTiles: [[2, 1]],
            purpleTiles: [[2, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'kw', placeholder: 'veya eğer' }, { text: ' ', kind: 'punct' }, { slot: 's4', kind: 'cond', placeholder: 'renk 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'sola_don()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(7)', kind: 'num' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'elif', kind: 'kw' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' },
            { id: 'b5', text: 'else', kind: 'kw' }
        ],
        solution: { s1: 'range(7)', s2: 'sari_karo()', s3: 'elif', s4: 'mor_karo()' }
    };

    // Görev 41: for + if / else — 1 köşe (8 tur: 4E + 1 turnR + 3S = 8)
    window.PythonAcademyLevels[41] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tur' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'kw', placeholder: 'değilse' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(8)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'else', kind: 'kw' },
            { id: 'b4', text: 'range(6)', kind: 'num' }
        ],
        solution: { s1: 'range(8)', s2: 'duvar_var()', s3: 'else' }
    };

    // Görev 42: Pekiştirme — 2 köşeli if-else koridoru (12 tur)
    window.PythonAcademyLevels[42] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [1, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 5]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tur' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'kw', placeholder: 'değilse' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(12)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'else', kind: 'kw' },
            { id: 'b5', text: 'range(8)', kind: 'num' }
        ],
        solution: { s1: 'range(12)', s2: 'duvar_var()', s3: 'saga_don()', s4: 'else' }
    };

    // Görev 43: Yıldızlı duvar yolu (6 adım: 3E + 3S, 2 yıldız)
    window.PythonAcademyLevels[43] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [3, 4],
            walls: [[4, 1], [0, 2], [1, 2], [2, 2]],
            stars: [[2, 1], [3, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'koşul 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b4', text: 'sari_karo()', kind: 'cond' }
        ],
        solution: { s1: 'range(6)', s2: 'duvar_var()', s3: 'yildiz_var()' }
    };

    // Görev 44: Pekiştirme — 7 adım, 3 yıldızlı duvar koridoru
    window.PythonAcademyLevels[44] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2]],
            stars: [[2, 1], [4, 2], [4, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'koşul 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(7)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b4', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(7)', s2: 'duvar_var()', s3: 'yildiz_var()', s4: 'yildiz_topla()' }
    };

    // Görev 45: Sarı karoda yıldız avı (6 adım: 3E -> yellow -> 3S, 2 yıldız)
    window.PythonAcademyLevels[45] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [3, 4],
            walls: [[0, 2], [1, 2], [2, 2]],
            yellowTiles: [[3, 1]],
            stars: [[2, 1], [3, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(6)', s2: 'yildiz_var()', s3: 'sari_karo()', s4: 'saga_don()' }
    };

    // Görev 46: Pekiştirme — Renkli yıldız labirenti (7 adım, sarı + mor + 3 yıldız)
    window.PythonAcademyLevels[46] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [5, 3],
            walls: [[0, 2], [1, 2], [3, 1], [3, 2]],
            yellowTiles: [[2, 1]],
            purpleTiles: [[2, 3]],
            stars: [[1, 1], [2, 2], [4, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's4', kind: 'cond', placeholder: 'renk 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's5', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(7)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' },
            { id: 'b5', text: 'sola_don()', kind: 'action' },
            { id: 'b6', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'range(7)', s2: 'yildiz_var()', s3: 'sari_karo()', s4: 'mor_karo()', s5: 'sola_don()' }
    };

    // Görev 47: Kale devriyesi başlangıç (8 tur: if-else duvar + yıldız)
    window.PythonAcademyLevels[47] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2]],
            stars: [[2, 1], [4, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tur' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'else:', kind: 'kw' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'koşul 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'topla' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(8)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b4', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b5', text: 'range(12)', kind: 'num' }
        ],
        solution: { s1: 'range(8)', s2: 'duvar_var()', s3: 'yildiz_var()', s4: 'yildiz_topla()' }
    };

    // Görev 48: Pekiştirme — Akıllı kale devriyesi (12 tur, 2 köşe, 3 yıldız)
    window.PythonAcademyLevels[48] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [1, 4],
            walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 5]],
            stars: [[2, 1], [4, 3], [2, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'tur' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 1, parts: [{ text: 'else:', kind: 'kw' }] },
            { indent: 2, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's4', kind: 'cond', placeholder: 'koşul 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's5', kind: 'action', placeholder: 'topla' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(12)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b5', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b6', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(12)', s2: 'duvar_var()', s3: 'saga_don()', s4: 'yildiz_var()', s5: 'yildiz_topla()' }
    };

    // Görev 49: Ustalık ön finali (8 adım: 2E -> yellow(2,0) -> 2S -> purple(2,2) -> 2E -> yellow(4,2) -> 2S -> goal(4,4))
    window.PythonAcademyLevels[49] = {
        gridSize: 6,
        variants: [{
            start: [0, 0], startDir: 0, goal: [4, 4],
            walls: [[0, 1], [1, 1], [3, 0], [3, 1], [2, 3], [3, 3]],
            yellowTiles: [[2, 0], [4, 2]],
            purpleTiles: [[2, 2]],
            stars: [[1, 0], [2, 2], [4, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for i in ', kind: 'kw' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş 1' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's5', kind: 'cond', placeholder: 'renk 2' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'sola_don()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(8)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'mor_karo()', kind: 'cond' },
            { id: 'b6', text: 'range(9)', kind: 'num' }
        ],
        solution: { s1: 'range(8)', s2: 'yildiz_var()', s3: 'sari_karo()', s4: 'saga_don()', s5: 'mor_karo()' }
    };

    // Görev 50: Büyük Python Ustası Finali (9 adım, 4 yıldız, 3 dönüş)
    window.PythonAcademyLevels[50] = {
        gridSize: 6,
        variants: [{
            start: [0, 0], startDir: 0, goal: [5, 4],
            walls: [[0, 1], [1, 1], [2, 1], [4, 0], [4, 1], [4, 2]],
            yellowTiles: [[3, 0], [5, 3]],
            purpleTiles: [[3, 3]],
            stars: [[2, 0], [3, 2], [4, 3], [5, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'döngü' }, { text: ' i in ', kind: 'kw' }, { slot: 's2', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's4', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's5', kind: 'action', placeholder: 'dönüş 1' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { text: 'mor_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's6', kind: 'action', placeholder: 'dönüş 2' }] }
        ],
        bank: [
            { id: 'b1', text: 'for', kind: 'kw' },
            { id: 'b2', text: 'range(9)', kind: 'num' },
            { id: 'b3', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b4', text: 'sari_karo()', kind: 'cond' },
            { id: 'b5', text: 'saga_don()', kind: 'action' },
            { id: 'b6', text: 'sola_don()', kind: 'action' },
            { id: 'b7', text: 'range(7)', kind: 'num' }
        ],
        solution: { s1: 'for', s2: 'range(9)', s3: 'yildiz_var()', s4: 'sari_karo()', s5: 'saga_don()', s6: 'sola_don()' }
    };
})();
