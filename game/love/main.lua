-- Puskul Python Academy - LOVE2D Main Entry Point
-- Runs both in Browser via love.js WebAssembly (bridged to PathForkEngine)
-- and natively on Desktop via LOVE 11.x (standalone preview + --selftest).

local PathForkState = require("src.path_fork_state")
local Bridge = require("src.bridge")
local ParticleSystem = require("src.particle_system")
local PathForkRenderer = require("src.path_fork_renderer")
local Levels = require("src.levels_standalone")
local SelfTest = require("src.selftest")

local state = nil
local bridge = nil
local particles = nil
local renderer = nil
local standaloneTaskId = 1
local bridgePollElapsed = 0
local BRIDGE_POLL_INTERVAL = 0.05

local function hasArg(args, flag)
    if type(args) ~= "table" then
        return false
    end
    for i = 1, #args do
        if args[i] == flag then
            return true
        end
    end
    return false
end

function love.load(args)
    if hasArg(args, "--selftest") then
        local ok = SelfTest.run()
        love.event.quit(ok and 0 or 1)
        return
    end

    math.randomseed(os.time())
    state = PathForkState.new()
    bridge = Bridge.new()
    particles = ParticleSystem.new()
    renderer = PathForkRenderer.new()

    state:loadVariant(Levels[standaloneTaskId])
    renderer:syncActorTarget(state, true, nil)

    -- Check if initial state is already present in Emscripten MEMFS
    local initial = bridge:poll()
    if initial then
        state:applyBridgeSnapshot(initial)
        renderer:syncActorTarget(state, true, nil)
    end

    bridge:emit("ready", "love11")
end

function love.update(dt)
    if not state then
        return
    end
    local safeDt = math.min(dt, 0.05)

    bridgePollElapsed = bridgePollElapsed + safeDt
    if bridgePollElapsed >= BRIDGE_POLL_INTERVAL then
        bridgePollElapsed = 0
        local incoming = bridge:poll()
        if incoming then
            local isInstant = (incoming.event == "load" or incoming.event == "reset")
            if isInstant then
                particles:clear()
            end
            state:applyBridgeSnapshot(incoming)
            renderer:syncActorTarget(state, isInstant, particles)
        end
    end

    renderer:update(safeDt, state)
    particles:update(safeDt)
end

function love.draw()
    if not state then
        return
    end
    renderer:draw(state, particles)
end

function love.mousepressed(mx, my, button, istouch)
    if istouch or button ~= 1 or not state then
        return
    end
    local branch = renderer:hitTestBranch(state, mx, my)
    if branch and state:selectPrediction(branch) then
        bridge:emit("predict", branch)
    end
end

function love.touchpressed(_, tx, ty)
    if not state then
        return
    end
    local branch = renderer:hitTestBranch(state, tx, ty)
    if branch and state:selectPrediction(branch) then
        bridge:emit("predict", branch)
    end
end

-- Desktop standalone preview controls (inactive when controlled by web bridge)
function love.keypressed(key)
    if not state or bridge.connected then
        return
    end
    if key == "up" then
        state:executeAction("duz_git()")
        renderer:syncActorTarget(state, false, particles)
    elseif key == "left" then
        state:executeAction("sola_git()")
        renderer:syncActorTarget(state, false, particles)
    elseif key == "right" then
        state:executeAction("saga_git()")
        renderer:syncActorTarget(state, false, particles)
    elseif key == "space" then
        state:executeAction("yildiz_topla()")
        renderer:syncActorTarget(state, false, particles)
    elseif key == "r" then
        state:loadVariant(Levels[standaloneTaskId])
        particles:clear()
        renderer:syncActorTarget(state, true, nil)
    else
        local num = tonumber(key)
        if num ~= nil then
            standaloneTaskId = (num == 0) and 10 or num
            if Levels[standaloneTaskId] then
                state:loadVariant(Levels[standaloneTaskId])
                particles:clear()
                renderer:syncActorTarget(state, true, nil)
            end
        end
    end
end
