/**
 * RhythmCode (Püskül) - Python Academy Chapter 1: if / elif / else (Tasks 1-15)
 * Spiral progression: each concept is introduced gently and reinforced in the very next task.
 */
(function () {
    window.PythonAcademyLevels = window.PythonAcademyLevels || {};

    // Görev 1: İlk koşulum (1 boşluk — duvar_var())
    window.PythonAcademyLevels[1] = {
        gridSize: 6,
        variants: [{
            start: [2, 1], startDir: 0, goal: [2, 3],
            walls: [[3, 1], [3, 2], [3, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'duvar_var()' }
    };

    // Görev 2: Pekiştirme — duvar varsa sola dön (2 boşluk)
    window.PythonAcademyLevels[2] = {
        gridSize: 6,
        variants: [{
            start: [2, 4], startDir: 0, goal: [2, 2],
            walls: [[3, 4], [3, 3], [3, 2]],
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
            { id: 'b2', text: 'sola_don()', kind: 'action' },
            { id: 'b3', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'duvar_var()', s2: 'sola_don()' }
    };

    // Görev 3: İlk yıldız sensörü (if yildiz_var(): yildiz_topla())
    window.PythonAcademyLevels[3] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [3, 2],
            walls: [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3], [3, 3]],
            stars: [[2, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()' }
    };

    // Görev 4: Pekiştirme — 2 adımda yıldız kontrolü
    window.PythonAcademyLevels[4] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [4, 2],
            walls: [[1, 1], [2, 1], [3, 1], [4, 1], [1, 3], [2, 3], [3, 3], [4, 3]],
            stars: [[2, 2], [3, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'yildiz_topla()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: 'yildiz_var()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()' }
    };

    // Görev 5: Sarı karoda sağa dön
    window.PythonAcademyLevels[5] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [3, 3],
            walls: [[1, 2], [2, 2]],
            yellowTiles: [[3, 1]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'anahtar' }, { text: ' ', kind: 'punct' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'if', kind: 'kw' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'if', s2: 'sari_karo()', s3: 'saga_don()' }
    };

    // Görev 6: Pekiştirme — Sarı karo + Yıldız birlikte
    window.PythonAcademyLevels[6] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [3, 3],
            walls: [[1, 2], [2, 2]],
            yellowTiles: [[3, 1]],
            stars: [[3, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'yıldız' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'topla' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()', s3: 'sari_karo()' }
    };

    // Görev 7: Mor karoda sola dön
    window.PythonAcademyLevels[7] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [3, 2],
            walls: [[1, 3], [2, 3]],
            purpleTiles: [[3, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'anahtar' }, { text: ' ', kind: 'punct' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'if', kind: 'kw' },
            { id: 'b2', text: 'mor_karo()', kind: 'cond' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'sari_karo()', kind: 'cond' }
        ],
        solution: { s1: 'if', s2: 'mor_karo()', s3: 'sola_don()' }
    };

    // Görev 8: Pekiştirme — Mor karo + Yıldız
    window.PythonAcademyLevels[8] = {
        gridSize: 6,
        variants: [{
            start: [1, 4], startDir: 0, goal: [3, 2],
            walls: [[1, 3], [2, 3]],
            purpleTiles: [[3, 4]],
            stars: [[3, 4]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: 'yildiz_var()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's1', kind: 'action', placeholder: 'komut 1' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's2', kind: 'cond', placeholder: 'renk' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'dönüş' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b2', text: 'mor_karo()', kind: 'cond' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'yildiz_topla()', s2: 'mor_karo()', s3: 'sola_don()' }
    };

    // Görev 9: if / else — duvar varsa sağa dön, yoksa ileri git
    window.PythonAcademyLevels[9] = {
        gridSize: 6,
        variants: [{
            start: [2, 1], startDir: 0, goal: [2, 3],
            walls: [[3, 1]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ slot: 's3', kind: 'kw', placeholder: 'değilse' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'duvar_var()', kind: 'cond' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'else', kind: 'kw' },
            { id: 'b4', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'duvar_var()', s2: 'saga_don()', s3: 'else' }
    };

    // Görev 10: Pekiştirme — if / else + yıldız
    window.PythonAcademyLevels[10] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [3, 2],
            walls: [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3], [3, 3]],
            stars: [[2, 2]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ slot: 's3', kind: 'kw', placeholder: 'değilse' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'else', kind: 'kw' },
            { id: 'b4', text: 'duvar_var()', kind: 'cond' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()', s3: 'else' }
    };

    // Görev 11: if / elif — sarıysa sağa, morsa sola
    window.PythonAcademyLevels[11] = {
        gridSize: 6,
        variants: [{
            start: [1, 3], startDir: 0, goal: [3, 1],
            walls: [[1, 2], [2, 2], [4, 3]],
            yellowTiles: [[1, 1]],
            purpleTiles: [[3, 3]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: 'sari_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'veya eğer' }, { text: ' ', kind: 'punct' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'elif', kind: 'kw' },
            { id: 'b2', text: 'mor_karo()', kind: 'cond' },
            { id: 'b3', text: 'sola_don()', kind: 'action' },
            { id: 'b4', text: 'else', kind: 'kw' }
        ],
        solution: { s1: 'elif', s2: 'mor_karo()', s3: 'sola_don()' }
    };

    // Görev 12: Pekiştirme — if mor_karo / elif sari_karo
    window.PythonAcademyLevels[12] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [3, 3],
            walls: [[1, 2], [2, 2], [4, 1]],
            yellowTiles: [[3, 1]],
            purpleTiles: [[1, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { text: 'mor_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'veya eğer' }, { text: ' ', kind: 'punct' }, { slot: 's2', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's3', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'elif', kind: 'kw' },
            { id: 'b2', text: 'sari_karo()', kind: 'cond' },
            { id: 'b3', text: 'saga_don()', kind: 'action' },
            { id: 'b4', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'elif', s2: 'sari_karo()', s3: 'saga_don()' }
    };

    // Görev 13: if / elif / else üçlü karar
    window.PythonAcademyLevels[13] = {
        gridSize: 6,
        variants: [{
            start: [1, 2], startDir: 0, goal: [3, 4],
            walls: [[1, 3], [2, 3]],
            yellowTiles: [[3, 2]],
            purpleTiles: [[1, 4]],
            stars: []
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's1', kind: 'kw', placeholder: 'anahtar' }, { text: ' ', kind: 'punct' }, { text: 'sari_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ slot: 's3', kind: 'kw', placeholder: 'veya eğer' }, { text: ' ', kind: 'punct' }, { text: 'mor_karo()', kind: 'cond' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'sola_don()', kind: 'action' }] },
            { indent: 0, parts: [{ slot: 's4', kind: 'kw', placeholder: 'değilse' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'if', kind: 'kw' },
            { id: 'b2', text: 'saga_don()', kind: 'action' },
            { id: 'b3', text: 'elif', kind: 'kw' },
            { id: 'b4', text: 'else', kind: 'kw' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'if', s2: 'saga_don()', s3: 'elif', s4: 'else' }
    };

    // Görev 14: Ardışık iki if (yıldız + duvar)
    window.PythonAcademyLevels[14] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [2, 3],
            walls: [[3, 1], [3, 2], [3, 3]],
            stars: [[2, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul 1' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut 1' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'koşul 2' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's4', kind: 'action', placeholder: 'komut 2' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'duvar_var()', kind: 'cond' },
            { id: 'b4', text: 'saga_don()', kind: 'action' },
            { id: 'b5', text: 'sola_don()', kind: 'action' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()', s3: 'duvar_var()', s4: 'saga_don()' }
    };

    // Görev 15: Bölüm 1 Final — Yıldız + Sarı + Mor kararları
    window.PythonAcademyLevels[15] = {
        gridSize: 6,
        variants: [{
            start: [1, 1], startDir: 0, goal: [4, 3],
            walls: [[1, 2], [3, 1], [3, 2]],
            yellowTiles: [[2, 1]],
            purpleTiles: [[2, 3]],
            stars: [[2, 1]]
        }],
        lines: [
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's1', kind: 'cond', placeholder: 'koşul' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's2', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's3', kind: 'cond', placeholder: 'renk 1' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ text: 'saga_don()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'if ', kind: 'kw' }, { slot: 's4', kind: 'cond', placeholder: 'renk 2' }, { text: ':', kind: 'punct' }] },
            { indent: 1, parts: [{ slot: 's5', kind: 'action', placeholder: 'komut' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] },
            { indent: 0, parts: [{ text: 'ileri_git()', kind: 'action' }] }
        ],
        bank: [
            { id: 'b1', text: 'yildiz_var()', kind: 'cond' },
            { id: 'b2', text: 'yildiz_topla()', kind: 'action' },
            { id: 'b3', text: 'sari_karo()', kind: 'cond' },
            { id: 'b4', text: 'mor_karo()', kind: 'cond' },
            { id: 'b5', text: 'sola_don()', kind: 'action' },
            { id: 'b6', text: 'saga_don()', kind: 'action' }
        ],
        solution: { s1: 'yildiz_var()', s2: 'yildiz_topla()', s3: 'sari_karo()', s4: 'mor_karo()', s5: 'sola_don()' }
    };
})();
