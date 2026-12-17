-- Puskul Python Academy - Automated Lua + LOVE2D Self-Test Suite
-- Executed via: lovec.exe game/love --selftest

local PathForkState = require("src.path_fork_state")
local Bridge = require("src.bridge")
local ParticleSystem = require("src.particle_system")
local PathForkRenderer = require("src.path_fork_renderer")
local Levels = require("src.levels_standalone")

local SelfTest = {}

function SelfTest.run()
    local passed = 0
    local failed = 0

    local function check(name, fn)
        local ok, err = pcall(fn)
        if ok then
            print("[PASS] " .. name)
            passed = passed + 1
        else
            print("[FAIL] " .. name .. ": " .. tostring(err))
            failed = failed + 1
        end
    end

    check("All 10 standalone tasks exist and load cleanly", function()
        local state = PathForkState.new()
        for id = 1, 10 do
            assert(Levels[id] ~= nil, "Missing level " .. tostring(id))
            state:loadVariant(Levels[id])
            assert(state.taskId == id, "TaskId mismatch")
        end
    end)

    check("Task 1: sola_git() wins and saga_git() fails with wrongBranch", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[1])
        local ok = state:executeAction("sola_git()")
        assert(ok == true and state:isWon() == true, "sola_git() should win Task 1")

        state:loadVariant(Levels[1])
        local ok2 = state:executeAction("saga_git()")
        assert(ok2 == true and state:isWon() == false, "saga_git() should not win Task 1")
        assert(state:getFailureReason() == "wrongBranch", "Expected wrongBranch failure")
    end)

    check("Task 4: 4x duz_git() wins straight path, 5th fails outOfBounds", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[4])
        for _ = 1, 4 do
            local ok = state:executeAction("duz_git()")
            assert(ok == true, "duz_git() should succeed")
        end
        assert(state:isWon() == true, "4 steps should win Task 4")
        local okExtra, reason = state:executeAction("duz_git()")
        assert(okExtra == false and reason == "outOfBounds", "5th step should fail outOfBounds")
    end)

    check("Task 5: stars at 1,2,3 collected with yildiz_topla() then saga_git() wins", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[5])
        assert(state:evaluateSensor("starHere") == false, "No star at step 0")
        for _ = 1, 3 do
            assert(state:executeAction("duz_git()") == true)
            assert(state:evaluateSensor("starHere") == true, "Star expected at step " .. tostring(state.step))
            assert(state:executeAction("yildiz_topla()") == true)
            assert(state:evaluateSensor("starHere") == false, "Star should be consumed")
        end
        assert(state:executeAction("saga_git()") == true)
        assert(state:isWon() == true, "Task 5 should be won")
    end)

    check("Task 10: earlyFork, missingStars, and full winning sequence", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[10])
        local okEarly, rEarly = state:executeAction("sola_git()")
        assert(okEarly == false and rEarly == "earlyFork", "Must reject early fork")

        for i = 1, 3 do
            assert(state:executeAction("duz_git()") == true)
            if i == 1 or i == 3 then
                assert(state:evaluateSensor("starHere") == true)
                assert(state:executeAction("yildiz_topla()") == true)
            else
                assert(state:evaluateSensor("starHere") == false)
                local okNoStar, rNoStar = state:executeAction("yildiz_topla()")
                assert(okNoStar == false and rNoStar == "noStar")
            end
        end
        assert(state:executeAction("sola_git()") == true)
        assert(state:isWon() == true, "Task 10 should be won")
    end)

    check("Bridge.parsePayload parses key=value state snapshot accurately", function()
        local payload = table.concat({
            "rev=42",
            "taskId=10",
            "stepsBeforeFork=3",
            "branches=left,straight,right",
            "goalStep=3",
            "goalBranch=left",
            "stars=1,3",
            "step=2",
            "chosenBranch=",
            "collectedStars=1",
            "predictMode=0",
            "predictedBranch=",
            "event=step"
        }, "\n")
        local parsed = Bridge.parsePayload(payload)
        assert(parsed ~= nil, "parsePayload returned nil")
        assert(parsed.rev == 42, "rev mismatch")
        assert(#parsed.branches == 3 and parsed.branches[2] == "straight", "branches mismatch")
        assert(#parsed.stars == 2 and parsed.stars[2] == 3, "stars mismatch")
        assert(parsed.step == 2, "step mismatch")

        local state = PathForkState.new()
        assert(state:applyBridgeSnapshot(parsed) == true)
        local collected, total = state:getStarCounts()
        assert(collected == 1 and total == 2, "star counts mismatch")
    end)

    check("PathForkRenderer layout and Predict hit-testing stay inside logical canvas", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[3])
        local layout = PathForkRenderer.computeLayout(state)
        assert(layout.branchTargets.straight.v > 40, "Straight pad must have top label clearance")
        local renderer = PathForkRenderer.new()
        renderer.scale = 1
        renderer.offsetH = 0
        renderer.offsetV = 0
        local hitLeft = renderer:hitTestBranch(state, layout.branchTargets.left.h, layout.branchTargets.left.v)
        local hitStraight = renderer:hitTestBranch(state, layout.branchTargets.straight.h, layout.branchTargets.straight.v)
        local hitRight = renderer:hitTestBranch(state, layout.branchTargets.right.h, layout.branchTargets.right.v)
        assert(hitLeft == "left", "Expected left hit")
        assert(hitStraight == "straight", "Expected straight hit")
        assert(hitRight == "right", "Expected right hit")
    end)

    check("PathForkRenderer:draw executes all 10 tasks without runtime graphics errors", function()
        local state = PathForkState.new()
        local renderer = PathForkRenderer.new()
        local particles = ParticleSystem.new()
        for id = 1, 10 do
            state:loadVariant(Levels[id])
            renderer:syncActorTarget(state, true, particles)
            particles:emitStepPuff(320, 320)
            particles:emitStarBurst(320, 240)
            particles:emitWinConfetti(320, 140)
            renderer:update(0.016, state)
            particles:update(0.016)
            renderer:draw(state, particles)
        end
    end)

    check("PathForkState & Renderer support A-F corridor doors mode", function()
        local state = PathForkState.new()
        state:loadVariant({
            taskId = 8,
            stepsBeforeFork = 3,
            branches = {},
            doors = {
                { id = "A", step = 1, side = "left" },
                { id = "B", step = 1, side = "right" },
                { id = "C", step = 2, side = "left" },
                { id = "D", step = 2, side = "right" },
                { id = "E", step = 3, side = "left" },
                { id = "F", step = 3, side = "right" }
            },
            goalStep = 2,
            goalBranch = "C",
            stars = {}
        })
        assert(#state.doors == 6, "Expected 6 doors A-F")
        state.predictMode = true
        assert(state:selectPrediction("C") == true, "selectPrediction('C') must succeed")
        assert(state:selectPrediction("Z") == false, "selectPrediction('Z') must be rejected")
        assert(state:executeAction("duz_git()") == true, "step 1 must succeed")
        assert(state:executeAction("duz_git()") == true, "step 2 must succeed")
        local ok = state:executeAction("sola_git()")
        assert(ok == true, "sola_git() at step 2 must succeed")
        assert(state.chosenBranch == "C", "Expected chosenBranch to resolve to door C, got " .. tostring(state.chosenBranch))
        assert(state:isWon() == true, "state:isWon() must be true at door C")

        local renderer = PathForkRenderer.new()
        local particles = ParticleSystem.new()
        renderer:syncActorTarget(state, true, particles)
        renderer:draw(state, particles)
    end)

    print("========================================")
    print(string.format("LUA LOVE2D SELFTEST: TOTAL=%d | PASSED=%d | FAILED=%d", passed + failed, passed, failed))
    print("========================================")
    if io and io.flush then
        io.flush()
    end
    return failed == 0
end

return SelfTest
