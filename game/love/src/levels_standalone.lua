-- Puskul Python Academy - Standalone Desktop Level Presets (Tasks 1-10)
-- Used when running directly in desktop LOVE2D (love.exe) without web bridge.

return {
    [1] = { taskId = 1, stepsBeforeFork = 0, branches = { "left", "right" }, goalStep = 0, goalBranch = "left", stars = {}, predictMode = false },
    [2] = { taskId = 2, stepsBeforeFork = 0, branches = { "left", "right" }, goalStep = 0, goalBranch = "right", stars = {}, predictMode = false },
    [3] = { taskId = 3, stepsBeforeFork = 0, branches = { "left", "straight", "right" }, goalStep = 0, goalBranch = "straight", stars = {}, predictMode = true },
    [4] = { taskId = 4, stepsBeforeFork = 4, branches = {}, goalStep = 4, goalBranch = nil, stars = {}, predictMode = false },
    [5] = { taskId = 5, stepsBeforeFork = 3, branches = { "left", "right" }, goalStep = 3, goalBranch = "right", stars = { 1, 2, 3 }, predictMode = false },
    [6] = { taskId = 6, stepsBeforeFork = 3, branches = { "left", "right" }, goalStep = 3, goalBranch = "left", stars = {}, predictMode = false },
    [7] = { taskId = 7, stepsBeforeFork = 2, branches = { "left", "right" }, goalStep = 2, goalBranch = "left", stars = {}, predictMode = false },
    [8] = { taskId = 8, stepsBeforeFork = 3, branches = { "left", "right" }, goalStep = 3, goalBranch = "left", stars = { 1, 3 }, predictMode = false },
    [9] = { taskId = 9, stepsBeforeFork = 2, branches = { "left", "straight", "right" }, goalStep = 2, goalBranch = "straight", stars = {}, predictMode = true },
    [10] = { taskId = 10, stepsBeforeFork = 3, branches = { "left", "straight", "right" }, goalStep = 3, goalBranch = "left", stars = { 1, 3 }, predictMode = false }
}
