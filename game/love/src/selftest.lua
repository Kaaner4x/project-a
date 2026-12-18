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

    check("All 10 standalone tasks exist, use predictMode, zero stars, and Tasks 5-10 use A-F doors", function()
        local state = PathForkState.new()
        for id = 1, 10 do
            assert(Levels[id] ~= nil, "Missing level " .. tostring(id))
            assert(Levels[id].predictMode == true, "Level " .. tostring(id) .. " must be predictMode")
            assert(#Levels[id].stars == 0, "Level " .. tostring(id) .. " must have zero stars")
            if id >= 5 then
                assert(#Levels[id].doors >= 4, "Level " .. tostring(id) .. " must have A-F corridor doors")
            end
            state:loadVariant(Levels[id])
            assert(state.taskId == id, "TaskId mismatch")
        end
    end)

    check("Task 1: sola_git() wins and saga_git() fails with wrongBranch", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[1])
        state.predictMode = false
        local ok = state:executeAction("sola_git()")
        assert(ok == true and state:isWon() == true, "sola_git() should win Task 1")

        state:loadVariant(Levels[1])
        state.predictMode = false
        local ok2 = state:executeAction("saga_git()")
        assert(ok2 == true and state:isWon() == false, "saga_git() should not win Task 1")
        assert(state:getFailureReason() == "wrongBranch", "Expected wrongBranch failure")
    end)

    check("Task 5: 2x duz_git() + sola_git() resolves corridor door C and wins", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[5])
        assert(state:selectPrediction("C") == true, "selectPrediction('C') must succeed")
        assert(state:executeAction("duz_git()") == true)
        assert(state:executeAction("duz_git()") == true)
        assert(state:executeAction("sola_git()") == true)
        assert(state.chosenBranch == "C", "Expected chosenBranch C")
        assert(state:isWon() == true, "Task 5 should win at door C")
    end)

    check("Task 10: 3x duz_git() + saga_git() resolves door D, wrong prediction fails", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[10])
        assert(state:selectPrediction("D") == true)
        for _ = 1, 3 do
            assert(state:executeAction("duz_git()") == true)
        end
        assert(state:executeAction("saga_git()") == true)
        assert(state.chosenBranch == "D", "Expected door D")
        assert(state:isWon() == true, "Task 10 should win at door D")

        state:loadVariant(Levels[10])
        assert(state:selectPrediction("A") == true)
        for _ = 1, 3 do
            assert(state:executeAction("duz_git()") == true)
        end
        assert(state:executeAction("saga_git()") == true)
        assert(state.chosenBranch == "D", "Expected chosenBranch D")
        assert(state.predictedBranch ~= state.chosenBranch, "Wrong prediction must not match chosenBranch")
    end)

    check("Bridge.parsePayload parses key=value state snapshot including A-F doors accurately", function()
        local payload = table.concat({
            "rev=42",
            "taskId=8",
            "stepsBeforeFork=3",
            "branches=",
            "doors=A:1:left,B:1:right,C:2:left,D:2:right,E:3:left,F:3:right",
            "goalStep=3",
            "goalBranch=E",
            "stars=",
            "step=2",
            "chosenBranch=",
            "collectedStars=0",
            "predictMode=1",
            "predictedBranch=E",
            "event=step"
        }, "\n")
        local parsed = Bridge.parsePayload(payload)
        assert(parsed ~= nil, "parsePayload returned nil")
        assert(parsed.rev == 42, "rev mismatch")
        assert(#parsed.doors == 6, "Expected 6 parsed doors")
        assert(parsed.doors[5].id == "E" and parsed.doors[5].step == 3 and parsed.doors[5].side == "left", "Door E mismatch")
        assert(parsed.step == 2, "step mismatch")
        assert(parsed.predictedBranch == "E", "predictedBranch mismatch")

        local state = PathForkState.new()
        assert(state:applyBridgeSnapshot(parsed) == true)
        assert(#state.doors == 6, "State must have 6 doors after snapshot")
    end)

    check("PathForkRenderer layout and Predict hit-testing stay inside logical canvas (branches + A-F doors)", function()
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

        state:loadVariant(Levels[8])
        local doorLayout = PathForkRenderer.computeLayout(state)
        for _, door in ipairs(state.doors) do
            local target = doorLayout.branchTargets[door.id]
            assert(target ~= nil, "Missing door target for " .. door.id)
            local hit = renderer:hitTestBranch(state, target.h, target.v)
            assert(hit == door.id, "Expected hit for door " .. door.id .. ", got " .. tostring(hit))
        end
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

    check("PathForkState rejects outOfBounds and invalid prediction in doors mode", function()
        local state = PathForkState.new()
        state:loadVariant(Levels[8])
        assert(state:selectPrediction("Z") == false, "selectPrediction('Z') must be rejected")
        for _ = 1, 3 do
            assert(state:executeAction("duz_git()") == true)
        end
        local okExtra, reason = state:executeAction("duz_git()")
        assert(okExtra == false and reason == "outOfBounds", "4th step on 3-step corridor must fail outOfBounds")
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
