-- Puskul Python Academy - Standalone Desktop Level Presets (Tasks 1-10)
-- Aligned with the 10-task Predict + A-F corridor doors curriculum (levels-ch1.js).

local DOORS_1_TO_3 = {
    { id = "A", step = 1, side = "left" },
    { id = "B", step = 1, side = "right" },
    { id = "C", step = 2, side = "left" },
    { id = "D", step = 2, side = "right" },
    { id = "E", step = 3, side = "left" },
    { id = "F", step = 3, side = "right" }
}

local DOORS_2_TO_3 = {
    { id = "A", step = 2, side = "left" },
    { id = "B", step = 2, side = "right" },
    { id = "C", step = 3, side = "left" },
    { id = "D", step = 3, side = "right" }
}

local DOORS_2_TO_4 = {
    { id = "A", step = 2, side = "left" },
    { id = "B", step = 2, side = "right" },
    { id = "C", step = 3, side = "left" },
    { id = "D", step = 3, side = "right" },
    { id = "E", step = 4, side = "left" },
    { id = "F", step = 4, side = "right" }
}

return {
    [1] = { taskId = 1, stepsBeforeFork = 0, branches = { "left", "right" }, doors = {}, goalStep = 0, goalBranch = "left", stars = {}, predictMode = true },
    [2] = { taskId = 2, stepsBeforeFork = 0, branches = { "left", "right" }, doors = {}, goalStep = 0, goalBranch = "left", stars = {}, predictMode = true },
    [3] = { taskId = 3, stepsBeforeFork = 0, branches = { "left", "straight", "right" }, doors = {}, goalStep = 0, goalBranch = "straight", stars = {}, predictMode = true },
    [4] = { taskId = 4, stepsBeforeFork = 0, branches = { "left", "straight", "right" }, doors = {}, goalStep = 0, goalBranch = "left", stars = {}, predictMode = true },
    [5] = { taskId = 5, stepsBeforeFork = 3, branches = {}, doors = DOORS_1_TO_3, goalStep = 2, goalBranch = "C", stars = {}, predictMode = true },
    [6] = { taskId = 6, stepsBeforeFork = 3, branches = {}, doors = DOORS_2_TO_3, goalStep = 2, goalBranch = "A", stars = {}, predictMode = true },
    [7] = { taskId = 7, stepsBeforeFork = 4, branches = {}, doors = DOORS_2_TO_4, goalStep = 3, goalBranch = "C", stars = {}, predictMode = true },
    [8] = { taskId = 8, stepsBeforeFork = 3, branches = {}, doors = DOORS_1_TO_3, goalStep = 3, goalBranch = "E", stars = {}, predictMode = true },
    [9] = { taskId = 9, stepsBeforeFork = 3, branches = {}, doors = DOORS_1_TO_3, goalStep = 2, goalBranch = "D", stars = {}, predictMode = true },
    [10] = { taskId = 10, stepsBeforeFork = 4, branches = {}, doors = DOORS_2_TO_4, goalStep = 3, goalBranch = "D", stars = {}, predictMode = true }
}
