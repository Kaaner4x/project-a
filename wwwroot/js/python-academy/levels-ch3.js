/**
 * RhythmCode (Püskül) - Python Academy Chapter 3: if + for Combined (Tasks 21-30)
 * Color-coded fill-in-the-blank Python tasks combining loops and conditions.
 */
(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    // Görev 21: 5 adım yürü, sadece yıldız varsa topla
    window.PythonAcademyLevels[21] = {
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

    // Görev 22: Duvar dedektörü — 7 adım boyunca duvar varsa sağa dön, ileri git
    // Start (0,1) -> East 4 steps to (4,1) -> wall at (5,1) -> turnRight (South) -> 3 steps to (4,4) = 7 forward moves!
    window.PythonAcademyLevels[22] = {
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
            { id: 'b4', text: 'sola_don()', kind: 'action' },
            { id: 'b5', text: 'range(5)', kind: 'num' }
        ],
        solution: { s1: 'range(7)', s2: 'duvar_var()', s3: 'saga_don()' }
    };

    // Görev 23: Sarı işaret takibi (6 adım: 3 doğu + 3 güney)
    window.PythonAcademyLevels[23] = {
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

    // Görev 24: Mor işaret takibi (6 adım: 3 doğu + 3 kuzey)
    window.PythonAcademyLevels[24] = {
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

    // Görev 25: Çift renkli labirent (7 adım: 2 doğu -> sarı sağ -> 2 güney -> mor sol -> 3 doğu)
    window.PythonAcademyLevels[25] = {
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

    // Görev 26: for + if / else — duvar varsa sağa dön, yoksa ileri git
    // Start (0,1), E: 4 fwd to (4,1), 1 turnR (wall [5,1]), 3 fwd to (4,4), 1 turnR (wall [4,5]), 3 fwd to (1,4) = 12 iterations!
    window.PythonAcademyLevels[26] = {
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

    // Görev 27: Yıldızlı duvar koridoru (for + iki if: duvar -> sağa dön, ileri, yıldız -> topla)
    // Start (0,1), E 4 to (4,1) + S 3 to (4,4) = 7 steps
    window.PythonAcademyLevels[27] = {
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

    // Görev 28: Renkli yıldız toplama (for + yıldız + sarı/mor dönüş)
    // Start (0,1), 2E to (2,1) yellow -> 2S to (2,3) purple -> 3E to (5,3) = 7 steps
    window.PythonAcademyLevels[28] = {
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

    // Görev 29: Akıllı kale devriyesi (for + if-else duvar + yıldız)
    // Start (0,1), E: 4 fwd to (4,1), 1 turnR (wall [5,1]), 3 fwd to (4,4), 1 turnR (wall [4,5]), 3 fwd to (1,4) = 12 iterations
    window.PythonAcademyLevels[29] = {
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

    // Görev 30: Büyük Python Ustası Finali (9 adım: 3E -> sarı sağ -> 3S -> mor sol -> 2E -> sarı sağ -> 1S)
    // Start (0,0) -> (3,0)[yellow] -> (3,3)[purple] -> (5,3)[yellow] -> (5,4)[goal] = 3 + 3 + 2 + 1 = 9 steps!
    window.PythonAcademyLevels[30] = {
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
