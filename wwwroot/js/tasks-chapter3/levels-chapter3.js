/**
 * RhythmCode (Püskül) - Chapter 3: Döngü Labirenti (For / Loops, Tasks 23-30)
 * Pure data-driven grid levels with block budgets that encourage loop thinking.
 */
(function () {
    window.BlockTaskLevels = window.BlockTaskLevels || {};

    window.BlockTaskLevels[23] = {
        gridSize: 6,
        maxBlocks: 2,
        allowedBlocks: ['forward', 'repeat'],
        variants: [
            {
                start: [0, 2], startDir: 0, goal: [5, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[24] = {
        gridSize: 6,
        maxBlocks: 3,
        allowedBlocks: ['forward', 'collect', 'repeat'],
        variants: [
            {
                start: [0, 2], startDir: 0, goal: [4, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: [[1, 2], [2, 2], [3, 2], [4, 2]]
            }
        ]
    };

    window.BlockTaskLevels[25] = {
        gridSize: 6,
        maxBlocks: 7,
        allowedBlocks: ['forward', 'turnLeft', 'turnRight', 'collect', 'repeat'],
        variants: [
            {
                start: [1, 4], startDir: 0, goal: [4, 1],
                walls: [[1, 3], [2, 2], [3, 1], [3, 4], [4, 3], [5, 2]],
                stars: [[2, 3], [3, 2], [4, 1]]
            }
        ]
    };

    window.BlockTaskLevels[26] = {
        gridSize: 6,
        maxBlocks: 5,
        allowedBlocks: ['forward', 'turnLeft', 'turnRight', 'repeat'],
        variants: [
            {
                start: [0, 4], startDir: 0, goal: [4, 1],
                walls: [[0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [5, 4], [5, 3], [5, 2], [5, 1]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[27] = {
        gridSize: 6,
        maxBlocks: 6,
        allowedBlocks: ['forward', 'turnRight', 'collect', 'repeat'],
        variants: [
            {
                start: [1, 1], startDir: 0, goal: [1, 1],
                walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
                stars: [[4, 1], [4, 4], [1, 4], [1, 1]]
            }
        ]
    };

    window.BlockTaskLevels[28] = {
        gridSize: 6,
        maxBlocks: 7,
        allowedBlocks: ['forward', 'turnRight', 'collect', 'repeat'],
        variants: [
            {
                start: [1, 1], startDir: 0, goal: [4, 4],
                walls: [[1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]],
                stars: [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4]]
            }
        ]
    };

    window.BlockTaskLevels[29] = {
        gridSize: 6,
        maxBlocks: 2,
        allowedBlocks: ['forward', 'repeatUntilGoal'],
        variants: [
            {
                start: [0, 2], startDir: 0, goal: [3, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: []
            },
            {
                start: [0, 2], startDir: 0, goal: [5, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[30] = {
        gridSize: 6,
        maxBlocks: 6,
        allowedBlocks: ['forward', 'turnRight', 'collect', 'repeat'],
        variants: [
            {
                start: [1, 1], startDir: 0, goal: [1, 4],
                walls: [[2, 2], [3, 2], [2, 3], [3, 3]],
                stars: [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4]]
            }
        ]
    };
})();
