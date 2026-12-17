-- Puskul Python Academy - Coordinate-Free Path-Fork State Model (Pure Lua, SRP)
-- Mirrors the PathForkEngine domain rules without any coordinate system concepts.

local PathForkState = {}
PathForkState.__index = PathForkState

local VALID_BRANCHES = {
    left = true,
    straight = true,
    right = true
}

local function listToSet(list)
    local set = {}
    if type(list) == "table" then
        for i = 1, #list do
            local v = tonumber(list[i])
            if v ~= nil then
                set[v] = true
            end
        end
    end
    return set
end

local function setSize(set)
    local count = 0
    for _ in pairs(set) do
        count = count + 1
    end
    return count
end

function PathForkState.new()
    local self = setmetatable({}, PathForkState)
    self:loadVariant({
        taskId = 1,
        stepsBeforeFork = 0,
        branches = { "left", "right" },
        goalStep = 0,
        goalBranch = "left",
        stars = {},
        predictMode = false
    })
    return self
end

function PathForkState:loadVariant(cfg)
    cfg = cfg or {}
    self.taskId = tonumber(cfg.taskId) or 1
    self.stepsBeforeFork = math.max(0, math.floor(tonumber(cfg.stepsBeforeFork) or 0))
    self.branches = {}
    self.doors = {}
    if type(cfg.doors) == "table" then
        for i = 1, #cfg.doors do
            local d = cfg.doors[i]
            if type(d) == "table" and type(d.id) == "string" and d.id ~= "" and tonumber(d.step) and (d.side == "left" or d.side == "right") then
                self.doors[#self.doors + 1] = { id = d.id, step = math.floor(tonumber(d.step)), side = d.side }
            end
        end
    end
    if type(cfg.branches) == "table" then
        for i = 1, #cfg.branches do
            local b = cfg.branches[i]
            if VALID_BRANCHES[b] then
                self.branches[#self.branches + 1] = b
            end
        end
    end

    if cfg.goalStep ~= nil then
        self.goalStep = math.max(0, math.floor(tonumber(cfg.goalStep) or 0))
    else
        self.goalStep = self.stepsBeforeFork
    end

    if cfg.goalBranch ~= nil and self:isValidChoice(cfg.goalBranch) then
        self.goalBranch = cfg.goalBranch
    else
        self.goalBranch = nil
    end

    self.stars = listToSet(cfg.stars)
    self.step = 0
    self.chosenBranch = nil
    self.collectedStars = {}
    self.predictMode = cfg.predictMode == true
    self.predictedBranch = nil
    self.lastEvent = "load"
end

function PathForkState:hasBranch(branch)
    for i = 1, #self.branches do
        if self.branches[i] == branch then
            return true
        end
    end
    return false
end

function PathForkState:hasDoor(doorId)
    for i = 1, #self.doors do
        if self.doors[i].id == doorId then
            return true
        end
    end
    return false
end

function PathForkState:isValidChoice(choice)
    if type(choice) ~= "string" or choice == "" then
        return false
    end
    if #self.doors > 0 then
        return self:hasDoor(choice)
    end
    return VALID_BRANCHES[choice] == true
end

function PathForkState:evaluateSensor(sensorName)
    return sensorName == "starHere"
        and self.stars[self.step] == true
        and self.collectedStars[self.step] ~= true
end

function PathForkState:executeAction(actionName)
    if actionName == "duz_git()" then
        if self.chosenBranch ~= nil then
            self.lastEvent = "error"
            return false, "alreadyForked"
        end
        if self.step < self.stepsBeforeFork then
            self.step = self.step + 1
            self.lastEvent = "step"
            return true
        end
        if self.step == self.stepsBeforeFork and self:hasBranch("straight") then
            self.chosenBranch = "straight"
            self.lastEvent = "fork"
            return true
        end
        self.lastEvent = "error"
        return false, "outOfBounds"
    end

    if actionName == "sola_git()" or actionName == "saga_git()" then
        local branch = (actionName == "sola_git()") and "left" or "right"
        if self.chosenBranch ~= nil then
            self.lastEvent = "error"
            return false, "alreadyForked"
        end
        if #self.doors > 0 then
            for i = 1, #self.doors do
                local d = self.doors[i]
                if d.step == self.step and d.side == branch then
                    self.chosenBranch = d.id
                    self.lastEvent = "fork"
                    return true
                end
            end
            self.lastEvent = "error"
            return false, (self.step == 0 and "earlyFork" or "invalidBranch")
        end
        if self.step < self.stepsBeforeFork then
            self.lastEvent = "error"
            return false, "earlyFork"
        end
        if not self:hasBranch(branch) then
            self.lastEvent = "error"
            return false, "invalidBranch"
        end
        self.chosenBranch = branch
        self.lastEvent = "fork"
        return true
    end

    if actionName == "yildiz_topla()" then
        if self.stars[self.step] == true and self.collectedStars[self.step] ~= true then
            self.collectedStars[self.step] = true
            self.lastEvent = "star"
            return true
        end
        self.lastEvent = "error"
        return false, "noStar"
    end

    self.lastEvent = "error"
    return false, "unknownAction"
end

function PathForkState:selectPrediction(branch)
    if not self.predictMode then
        return false
    end
    if #self.doors > 0 then
        if not self:hasDoor(branch) then
            return false
        end
    elseif not self:hasBranch(branch) then
        return false
    end
    self.predictedBranch = branch
    self.lastEvent = "predict"
    return true
end

function PathForkState:isWon()
    return self.step == self.goalStep
        and self.chosenBranch == self.goalBranch
        and setSize(self.collectedStars) >= setSize(self.stars)
end

function PathForkState:getFailureReason()
    if setSize(self.collectedStars) < setSize(self.stars) then
        return "missingStars"
    end
    if self.goalBranch ~= nil and self.chosenBranch ~= nil and self.chosenBranch ~= self.goalBranch then
        return "wrongBranch"
    end
    return "notAtGoal"
end

function PathForkState:getStarCounts()
    return setSize(self.collectedStars), setSize(self.stars)
end

function PathForkState:applyBridgeSnapshot(data)
    if type(data) ~= "table" then
        return false
    end

    local prevStep = self.step
    local prevBranch = self.chosenBranch
    local prevCollected = setSize(self.collectedStars)

    self.taskId = tonumber(data.taskId) or self.taskId
    self.stepsBeforeFork = math.max(0, math.floor(tonumber(data.stepsBeforeFork) or 0))
    self.branches = {}
    self.doors = {}
    if type(data.doors) == "table" then
        for i = 1, #data.doors do
            local d = data.doors[i]
            if type(d) == "table" and type(d.id) == "string" and d.id ~= "" and tonumber(d.step) and (d.side == "left" or d.side == "right") then
                self.doors[#self.doors + 1] = { id = d.id, step = math.floor(tonumber(d.step)), side = d.side }
            end
        end
    end
    if type(data.branches) == "table" then
        for i = 1, #data.branches do
            local b = data.branches[i]
            if VALID_BRANCHES[b] then
                self.branches[#self.branches + 1] = b
            end
        end
    end

    self.goalStep = math.max(0, math.floor(tonumber(data.goalStep) or self.stepsBeforeFork))
    self.goalBranch = self:isValidChoice(data.goalBranch) and data.goalBranch or nil
    self.stars = listToSet(data.stars)

    self.step = math.max(0, math.floor(tonumber(data.step) or 0))
    self.chosenBranch = self:isValidChoice(data.chosenBranch) and data.chosenBranch or nil
    self.collectedStars = listToSet(data.collectedStars)
    self.predictMode = data.predictMode == true
    self.predictedBranch = self:isValidChoice(data.predictedBranch) and data.predictedBranch or nil

    local evt = data.event
    if evt == nil or evt == "" then
        if setSize(self.collectedStars) > prevCollected then
            evt = "star"
        elseif self.chosenBranch ~= prevBranch and self.chosenBranch ~= nil then
            evt = "fork"
        elseif self.step ~= prevStep then
            evt = "step"
        else
            evt = "sync"
        end
    end

    self.lastEvent = evt
    return true
end

return PathForkState
