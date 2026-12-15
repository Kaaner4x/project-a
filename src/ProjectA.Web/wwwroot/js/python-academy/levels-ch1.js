(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    window.PythonAcademyLevels[1] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [1, 4],
            walls: [[2, 2], [2, 3], [2, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'duvar_var()', kind: 'cond' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'yildiz_var()', kind: 'cond' }
        ],
        solution: { s1: 'duvar_var()', s2: 'saga_don()' }
    };

    window.PythonAcademyLevels[2] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [2, 4],
            walls: [[3, 2], [1, 3], [1, 4]],
            yellowTiles: [[2, 2]],
            purpleTiles: [[2, 1]],
            stars: [[2, 3]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'renk' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 0, parts: [{ text: 'elif ', kind: 'kw' }, { text: 'mor_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'sari_karo()', kind: 'cond' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b4', text: 'sola_don()', kind: 'action' },
            { id: 'b5', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'sari_karo()', s2: 'saga_don()', s3: 'yildiz_var()' }
    };

    window.PythonAcademyLevels[3] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [4, 2],
            walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[1, 2], [2, 2], [3, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'range(3)', kind: 'num' },
            { id: 'b4', text: 'range(5)', kind: 'num' },
            { id: 'b5', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'range(4)', s2: 'yildiz_topla()' }
    };

    window.PythonAcademyLevels[4] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [4, 4],
            walls: [[5, 1], [3, 2], [3, 3], [3, 4], [4, 5]],
            stars: [[4, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'ilk adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's2', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's3', kind: 'num', placeholder: 'ikinci adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(4)', kind: 'num' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'range(3)', kind: 'num' },
            { id: 'b4', text: 'sola_don()', kind: 'action' },
            { id: 'b5', text: 'range(5)', kind: 'num' }
        ],
        solution: { s1: 'range(4)', s2: 'saga_don()', s3: 'range(3)' }
    };

    window.PythonAcademyLevels[5] = {
        gridSize: 6,
        variants: [{
            start: [0, 2], startDir: 0, goal: [5, 2],
            walls: [[1, 1], [2, 1], [3, 1], [4, 1], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[2, 2], [4, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(5)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'range(4)', kind: 'num' },
            { id: 'b5', text: 'duvar_var()', kind: 'cond' },
            { id: 'b6', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'range(5)', s2: 'yildiz_var()', s3: 'yildiz_topla()' }
    };

    window.PythonAcademyLevels[6] = {
        gridSize: 6,
        variants: [{
            start: [0, 1], startDir: 0, goal: [3, 4],
            walls: [[4, 1], [2, 2], [2, 3], [2, 4], [4, 2], [4, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'duvar varsa' }] },
            { indent: 1, parts: [{ text: 'else', kind: 'kw' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'yoksa' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(7)', kind: 'num' },
            { id: 'b2', text: 'duvar_var()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'ileri_git()', kind: 'action' },
            { id: 'b5', text: 'range(6)', kind: 'num' },
            { id: 'b6', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(7)', s2: 'duvar_var()', s3: 'saga_don()', s4: 'ileri_git()' }
    };

    window.PythonAcademyLevels[7] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [4, 2],
            walls: [[3, 4], [1, 3], [2, 1], [3, 3]],
            purpleTiles: [[2, 4]],
            yellowTiles: [[2, 2]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'ilk renk' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { slot: 's4', kind: 'cond', placeholder: 'ikinci renk' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'sola_don()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' },
            { id: 'b5', text: 'range(5)', kind: 'num' },
            { id: 'b6', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(6)', s2: 'sari_karo()', s3: 'saga_don()', s4: 'mor_karo()' }
    };

    window.PythonAcademyLevels[8] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [3, 1],
            walls: [[2, 4], [3, 3], [4, 2], [0, 2], [1, 1]],
            stars: [[1, 3], [2, 2], [3, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'basamak' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'yukarı dön' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'yıldız' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'action', placeholder: 'sağa dön' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(3)', kind: 'num' },
            { id: 'b2', text: 'sola_don()', kind: 'action' },
            { id: 'b3', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'range(4)', kind: 'num' },
            { id: 'b6', text: 'ileri_git()', kind: 'action' }
        ],
        solution: { s1: 'range(3)', s2: 'sola_don()', s3: 'yildiz_topla()', s4: 'saga_don()' }
    };

    window.PythonAcademyLevels[9] = {
        gridSize: 6,
        variants: [{
            start: [0, 0], startDir: 0, goal: [3, 3],
            walls: [[4, 0], [3, 4], [2, 1], [2, 2], [4, 2]],
            stars: [[2, 0], [3, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'tekrar' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'engel' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'dönüş' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(6)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'duvar_var()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'range(5)', kind: 'num' },
            { id: 'b6', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'range(6)', s2: 'yildiz_var()', s3: 'duvar_var()', s4: 'saga_don()' }
    };

    window.PythonAcademyLevels[10] = {
        gridSize: 6,
        variants: [{
            start: [0, 4], startDir: 0, goal: [5, 1],
            walls: [[3, 4], [1, 3], [2, 1], [3, 3], [5, 2], [4, 0]],
            purpleTiles: [[2, 4], [4, 2]],
            yellowTiles: [[2, 2], [4, 1]],
            stars: [[1, 4], [2, 3], [3, 2], [5, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'for ', kind: 'kw' }, { text: 'i in ', kind: 'punct' }, { slot: 's1', kind: 'num', placeholder: 'adım' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 1, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'sarı' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's4', kind: 'action', placeholder: 'sağa' }] },
            { indent: 1, parts: [{ text: 'elif ', kind: 'kw' }, { text: 'mor_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 2, parts: [{ slot: 's5', kind: 'action', placeholder: 'sola' }] }
        ],
        bank: [
            { id: 'b1', text: 'range(8)', kind: 'num' },
            { id: 'b2', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' },
            { id: 'b6', text: 'range(7)', kind: 'num' },
            { id: 'b7', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'range(8)', s2: 'yildiz_var()', s3: 'sari_karo()', s4: 'saga_don()', s5: 'sola_don()' }
    };
})();
