/**
 * RhythmCode (Püskül) - Chapter 4: Karar Kalesi (If / Else Conditions, Tasks 31-38)
 * Dynamic multi-variant grid levels that require real sensor-based If / If-Else logic.
 */
(function () {
    window.BlockTaskLevels = window.BlockTaskLevels || {};

    window.BlockTaskLevels[31] = {
        gridSize: 6,
        maxBlocks: 5,
        allowedBlocks: ['forward', 'turnRight', 'repeatUntilGoal', 'if'],
        allowedSensors: ['wallAhead'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [3, 4],
                walls: [[4, 1], [0, 2], [1, 2], [2, 2], [4, 2], [4, 3], [4, 4]],
                stars: []
            },
            {
                start: [0, 1], startDir: 0, goal: [4, 4],
                walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [5, 2], [5, 3], [5, 4]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[32] = {
        gridSize: 6,
        maxBlocks: 5,
        allowedBlocks: ['forward', 'collect', 'repeatUntilGoal', 'if'],
        allowedSensors: ['starHere'],
        variants: [
            {
                start: [0, 2], startDir: 0, goal: [5, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: [[1, 2], [3, 2], [5, 2]]
            },
            {
                start: [0, 2], startDir: 0, goal: [5, 2],
                walls: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
                stars: [[2, 2], [4, 2]]
            }
        ]
    };

    window.BlockTaskLevels[33] = {
        gridSize: 6,
        maxBlocks: 5,
        allowedBlocks: ['forward', 'turnRight', 'repeatUntilGoal', 'if'],
        allowedSensors: ['tileYellow'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [3, 4],
                walls: [[0, 2], [1, 2], [2, 2]],
                yellowTiles: [[3, 1]],
                stars: []
            },
            {
                start: [0, 1], startDir: 0, goal: [4, 4],
                walls: [[0, 2], [1, 2], [2, 2], [3, 2]],
                yellowTiles: [[4, 1]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[34] = {
        gridSize: 6,
        maxBlocks: 7,
        allowedBlocks: ['forward', 'turnRight', 'turnLeft', 'repeatUntilGoal', 'if'],
        allowedSensors: ['tileYellow', 'tilePurple'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [5, 3],
                walls: [[0, 2], [1, 2], [3, 1], [3, 2]],
                yellowTiles: [[2, 1]],
                purpleTiles: [[2, 3]],
                stars: []
            },
            {
                start: [0, 1], startDir: 0, goal: [5, 4],
                walls: [[0, 2], [1, 2], [2, 2], [4, 1], [4, 2], [4, 3]],
                yellowTiles: [[3, 1]],
                purpleTiles: [[3, 4]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[35] = {
        gridSize: 6,
        maxBlocks: 5,
        allowedBlocks: ['forward', 'turnRight', 'repeatUntilGoal', 'ifElse'],
        allowedSensors: ['wallAhead'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [1, 4],
                walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 5]],
                stars: []
            },
            {
                start: [1, 1], startDir: 0, goal: [1, 4],
                walls: [[4, 1], [1, 2], [2, 2], [3, 5]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[36] = {
        gridSize: 6,
        maxBlocks: 6,
        allowedBlocks: ['forward', 'turnLeft', 'repeatUntilGoal', 'ifElse'],
        allowedSensors: ['tilePurple'],
        variants: [
            {
                start: [0, 4], startDir: 0, goal: [3, 1],
                walls: [[0, 3], [1, 3], [2, 3]],
                purpleTiles: [[3, 4]],
                stars: []
            },
            {
                start: [0, 4], startDir: 0, goal: [4, 1],
                walls: [[0, 3], [1, 3], [2, 3], [3, 3]],
                purpleTiles: [[4, 4]],
                stars: []
            }
        ]
    };

    window.BlockTaskLevels[37] = {
        gridSize: 6,
        maxBlocks: 7,
        allowedBlocks: ['forward', 'turnRight', 'collect', 'repeatUntilGoal', 'if', 'ifElse'],
        allowedSensors: ['wallAhead', 'starHere'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [4, 4],
                walls: [[5, 1], [0, 2], [1, 2], [2, 2], [3, 2]],
                stars: [[2, 1], [4, 2], [4, 3]]
            },
            {
                start: [0, 1], startDir: 0, goal: [3, 4],
                walls: [[4, 1], [0, 2], [1, 2], [2, 2]],
                stars: [[1, 1], [3, 2], [3, 3]]
            }
        ]
    };

    window.BlockTaskLevels[38] = {
        gridSize: 6,
        maxBlocks: 10,
        allowedBlocks: ['forward', 'turnRight', 'turnLeft', 'collect', 'repeatUntilGoal', 'if', 'ifElse'],
        allowedSensors: ['wallAhead', 'starHere', 'tileYellow', 'tilePurple'],
        variants: [
            {
                start: [0, 1], startDir: 0, goal: [5, 3],
                walls: [[0, 2], [1, 2], [3, 1], [3, 2]],
                yellowTiles: [[2, 1]],
                purpleTiles: [[2, 3]],
                stars: [[1, 1], [2, 2], [4, 3]]
            },
            {
                start: [0, 1], startDir: 0, goal: [5, 4],
                walls: [[0, 2], [1, 2], [2, 2], [4, 1], [4, 2], [4, 3]],
                yellowTiles: [[3, 1]],
                purpleTiles: [[3, 4]],
                stars: [[2, 1], [3, 2], [4, 4]]
            }
        ]
    };
})();
