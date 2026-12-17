-- Puskul Python Academy - Emscripten MEMFS + stdout Web Bridge (SRP)
-- Reads state snapshots written by stage.html to /bridge/state.txt
-- and emits events to JS via stdout prefix "__LOVE_EVT__:".

local Bridge = {}
Bridge.__index = Bridge

local BRIDGE_FILE_PATH = "/bridge/state.txt"
local EVENT_PREFIX = "__LOVE_EVT__:"

local function splitCsv(str)
    local out = {}
    if not str or str == "" then
        return out
    end
    for token in string.gmatch(str, "([^,]+)") do
        local trimmed = token:match("^%s*(.-)%s*$")
        if trimmed ~= "" then
            out[#out + 1] = trimmed
        end
    end
    return out
end

local function splitCsvNumbers(str)
    local out = {}
    local raw = splitCsv(str)
    for i = 1, #raw do
        local n = tonumber(raw[i])
        if n ~= nil then
            out[#out + 1] = n
        end
    end
    return out
end

local function splitDoors(str)
    local out = {}
    local raw = splitCsv(str)
    for i = 1, #raw do
        local id, stepStr, side = raw[i]:match("^([^:]+):(%d+):([^:]+)$")
        local stepNum = tonumber(stepStr)
        if id and stepNum and (side == "left" or side == "right") then
            out[#out + 1] = { id = id, step = stepNum, side = side }
        end
    end
    return out
end

function Bridge.parsePayload(content)
    if type(content) ~= "string" or content == "" then
        return nil
    end

    local kv = {}
    for line in string.gmatch(content, "([^\r\n]+)") do
        local k, v = line:match("^([%w_]+)=(.*)$")
        if k ~= nil then
            kv[k] = v
        end
    end

    local rev = tonumber(kv.rev)
    if not rev then
        return nil
    end

    return {
        rev = rev,
        taskId = tonumber(kv.taskId) or 1,
        stepsBeforeFork = tonumber(kv.stepsBeforeFork) or 0,
        branches = splitCsv(kv.branches),
        doors = splitDoors(kv.doors),
        goalStep = tonumber(kv.goalStep) or 0,
        goalBranch = (kv.goalBranch ~= "" and kv.goalBranch) or nil,
        stars = splitCsvNumbers(kv.stars),
        step = tonumber(kv.step) or 0,
        chosenBranch = (kv.chosenBranch ~= "" and kv.chosenBranch) or nil,
        collectedStars = splitCsvNumbers(kv.collectedStars),
        predictMode = (kv.predictMode == "1" or kv.predictMode == "true"),
        predictedBranch = (kv.predictedBranch ~= "" and kv.predictedBranch) or nil,
        event = kv.event or ""
    }
end

function Bridge.new(filePath)
    local self = setmetatable({}, Bridge)
    self.filePath = filePath or BRIDGE_FILE_PATH
    self.lastRev = -1
    self.connected = false
    return self
end

function Bridge:poll()
    local ok, file = pcall(io.open, self.filePath, "r")
    if not ok or not file then
        return nil
    end

    local content = file:read("*a")
    file:close()

    local parsed = Bridge.parsePayload(content)
    if not parsed then
        return nil
    end

    self.connected = true
    if parsed.rev <= self.lastRev then
        return nil
    end

    self.lastRev = parsed.rev
    return parsed
end

function Bridge:emit(eventType, payload)
    local msg = EVENT_PREFIX .. tostring(eventType)
    if payload ~= nil and payload ~= "" then
        msg = msg .. ":" .. tostring(payload)
    end
    print(msg)
    if io and io.flush then
        io.flush()
    end
end

return Bridge
