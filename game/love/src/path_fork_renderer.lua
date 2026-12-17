-- Puskul Python Academy - Coordinate-Free Path-Fork LOVE2D Renderer (SRP)
-- Draws roads, step stones, animated stars, waving goal flag, branch pads,
-- and animated Puskul mascot. Provides canvas hit-testing for Predict mode.

local PathForkRenderer = {}
PathForkRenderer.__index = PathForkRenderer

local BRANCH_LABELS = {
    left = "Sol Yol",
    straight = "Düz Yol",
    right = "Sağ Yol"
}

local LOGICAL_W = 640
local LOGICAL_H = 440

local function drawStarPolygon(cx, cy, outerR, innerR, rotation)
    local pts = {}
    for i = 0, 9 do
        local r = (i % 2 == 0) and outerR or innerR
        local angle = rotation + (i * math.pi / 5) - (math.pi / 2)
        pts[i + 1] = { cx + math.cos(angle) * r, cy + math.sin(angle) * r }
    end
    for i = 1, 10 do
        local p1 = pts[i]
        local p2 = pts[(i % 10) + 1]
        love.graphics.polygon("fill", cx, cy, p1[1], p1[2], p2[1], p2[2])
    end
end

local function drawCheckeredFlag(cx, cy, t)
    local wave = math.sin(t * 5.2) * 3.0
    love.graphics.setColor(0.24, 0.18, 0.34, 1)
    love.graphics.setLineWidth(3.5)
    love.graphics.line(cx - 10, cy + 14, cx - 10, cy - 18)
    love.graphics.setColor(0.96, 0.62, 0.04, 1)
    love.graphics.circle("fill", cx - 10, cy - 19, 3.5)

    local cellW = 7
    local cellH = 7
    for row = 0, 1 do
        for col = 0, 2 do
            local isDark = ((row + col) % 2 == 0)
            if isDark then
                love.graphics.setColor(0.06, 0.62, 0.46, 1)
            else
                love.graphics.setColor(1, 1, 1, 1)
            end
            local bx = cx - 8 + col * cellW
            local by = cy - 16 + row * cellH + math.sin(t * 5.2 + col * 0.9) * (1.2 + col * 0.6)
            love.graphics.rectangle("fill", bx, by, cellW, cellH)
        end
    end
    love.graphics.setColor(0.06, 0.62, 0.46, 0.85)
    love.graphics.setLineWidth(1.5)
    love.graphics.rectangle("line", cx - 8, cy - 16 + wave * 0.25, cellW * 3, cellH * 2, 2, 2)
end

local function drawArrowGlyph(cx, cy, branch, color)
    love.graphics.setColor(color[1], color[2], color[3], color[4] or 1)
    love.graphics.setLineWidth(4)
    love.graphics.setLineJoin("miter")
    if branch == "left" then
        love.graphics.line(cx + 10, cy, cx - 9, cy)
        love.graphics.line(cx - 2, cy - 8, cx - 10, cy, cx - 2, cy + 8)
    elseif branch == "right" then
        love.graphics.line(cx - 10, cy, cx + 9, cy)
        love.graphics.line(cx + 2, cy - 8, cx + 10, cy, cx + 2, cy + 8)
    else
        love.graphics.line(cx, cy + 10, cx, cy - 9)
        love.graphics.line(cx - 8, cy - 2, cx, cy - 10, cx + 8, cy - 2)
    end
end

function PathForkRenderer.new()
    local self = setmetatable({}, PathForkRenderer)
    self.time = 0
    self.actorPos = { h = 320, v = 372 }
    self.actorStart = { h = 320, v = 372 }
    self.actorTarget = { h = 320, v = 372 }
    self.moveProgress = 1
    self.hopHeight = 0
    self.shakeTimer = 0
    self.hoveredBranch = nil
    self.fontsLoaded = false
    self.fontLabel = nil
    self.fontStep = nil
    self.scale = 1
    self.offsetH = 0
    self.offsetV = 0
    return self
end

function PathForkRenderer:loadFonts()
    if self.fontsLoaded then
        return
    end
    local fontPath = "assets/fonts/DejaVuSans-Bold.ttf"
    if love.filesystem and love.filesystem.getInfo(fontPath) then
        self.fontLabel = love.graphics.newFont(fontPath, 17)
        self.fontStep = love.graphics.newFont(fontPath, 14)
    else
        self.fontLabel = love.graphics.newFont(16)
        self.fontStep = love.graphics.newFont(13)
    end
    self.fontsLoaded = true
end

function PathForkRenderer.computeLayout(state)
    local centerH = 320
    local hasDoors = type(state.doors) == "table" and #state.doors > 0
    local hasBranches = #state.branches > 0
    local forkV = hasDoors and 76 or (hasBranches and 216 or 110)
    local startV = hasDoors and 386 or 376
    local total = math.max(0, state.stepsBeforeFork)
    local stones = {}

    for i = 0, total do
        local ratio = (total == 0) and 1 or (i / total)
        stones[i] = {
            step = i,
            h = centerH,
            v = startV - ratio * (startV - forkV)
        }
    end

    local branchTargets = {
        left = { h = 132, v = 104, radius = 34 },
        straight = { h = centerH, v = 86, radius = 34 },
        right = { h = 508, v = 104, radius = 34 }
    }

    if hasDoors then
        for i = 1, #state.doors do
            local d = state.doors[i]
            local stPt = stones[math.min(d.step, total)] or { h = centerH, v = forkV }
            branchTargets[d.id] = {
                h = (d.side == "left") and 142 or 498,
                v = stPt.v,
                radius = 30,
                step = d.step,
                side = d.side,
                isDoor = true
            }
        end
    end

    return {
        width = LOGICAL_W,
        height = LOGICAL_H,
        centerH = centerH,
        forkV = forkV,
        startV = startV,
        stones = stones,
        hasDoors = hasDoors,
        branchTargets = branchTargets
    }
end

function PathForkRenderer:getActorTarget(state, layout)
    if state.chosenBranch and layout.branchTargets[state.chosenBranch] then
        local t = layout.branchTargets[state.chosenBranch]
        return { h = t.h, v = t.v }
    end
    local idx = math.min(state.step, state.stepsBeforeFork)
    local stone = layout.stones[idx] or { h = layout.centerH, v = layout.startV }
    return { h = stone.h, v = stone.v }
end

function PathForkRenderer:syncActorTarget(state, instant, particles)
    local layout = PathForkRenderer.computeLayout(state)
    local target = self:getActorTarget(state, layout)

    if instant then
        self.actorPos.h = target.h
        self.actorPos.v = target.v
        self.actorStart.h = target.h
        self.actorStart.v = target.v
        self.actorTarget.h = target.h
        self.actorTarget.v = target.v
        self.moveProgress = 1
        self.hopHeight = 0
        return
    end

    local moved = (math.abs(target.h - self.actorTarget.h) > 1) or (math.abs(target.v - self.actorTarget.v) > 1)
    if moved then
        self.actorStart.h = self.actorPos.h
        self.actorStart.v = self.actorPos.v
        self.actorTarget.h = target.h
        self.actorTarget.v = target.v
        self.moveProgress = 0
        if particles then
            particles:emitStepPuff(self.actorPos.h, self.actorPos.v + 12)
        end
    end

    if state.lastEvent == "error" then
        self.shakeTimer = 0.38
    elseif state.lastEvent == "star" and particles then
        particles:emitStarBurst(target.h + 36, target.v)
    elseif state.lastEvent == "win" and particles then
        particles:emitWinConfetti(target.h, target.v - 10)
    end
end

function PathForkRenderer:screenToLogical(sx, sy)
    local lh = (sx - self.offsetH) / self.scale
    local lv = (sy - self.offsetV) / self.scale
    return lh, lv
end

function PathForkRenderer:hitTestBranch(state, sx, sy)
    local hasDoors = type(state.doors) == "table" and #state.doors > 0
    if not state.predictMode or (not hasDoors and #state.branches == 0) then
        return nil
    end
    local lh, lv = self:screenToLogical(sx, sy)
    local layout = PathForkRenderer.computeLayout(state)
    local list = {}
    if hasDoors then
        for i = 1, #state.doors do
            list[i] = state.doors[i].id
        end
    else
        list = state.branches
    end
    for i = 1, #list do
        local branch = list[i]
        local target = layout.branchTargets[branch]
        if target then
            local dh = lh - target.h
            local dv = lv - target.v
            if (dh * dh + dv * dv) <= ((target.radius + 14) * (target.radius + 14)) then
                return branch
            end
        end
    end
    return nil
end

function PathForkRenderer:update(dt, state)
    self.time = self.time + dt
    if self.moveProgress < 1 then
        self.moveProgress = math.min(1, self.moveProgress + dt * 4.2)
        local ease = 1 - (1 - self.moveProgress) * (1 - self.moveProgress)
        self.actorPos.h = self.actorStart.h + (self.actorTarget.h - self.actorStart.h) * ease
        self.actorPos.v = self.actorStart.v + (self.actorTarget.v - self.actorStart.v) * ease
        self.hopHeight = math.sin(self.moveProgress * math.pi) * 20
    else
        self.hopHeight = 0
    end

    if self.shakeTimer > 0 then
        self.shakeTimer = math.max(0, self.shakeTimer - dt)
    end

    if love.mouse and state.predictMode then
        local mx, my = love.mouse.getPosition()
        self.hoveredBranch = self:hitTestBranch(state, mx, my)
    else
        self.hoveredBranch = nil
    end
end

local function drawRoadSegment(h1, v1, h2, v2, outerColor, innerColor, dashed)
    love.graphics.setLineJoin("miter")
    love.graphics.setLineWidth(34)
    love.graphics.setColor(outerColor[1], outerColor[2], outerColor[3], 1)
    love.graphics.line(h1, v1, h2, v2)
    love.graphics.circle("fill", h1, v1, 17)
    love.graphics.circle("fill", h2, v2, 17)

    love.graphics.setLineWidth(6)
    love.graphics.setColor(innerColor[1], innerColor[2], innerColor[3], 1)
    if not dashed then
        love.graphics.line(h1, v1, h2, v2)
        return
    end

    local dh = h2 - h1
    local dv = v2 - v1
    local dist = math.sqrt(dh * dh + dv * dv)
    if dist < 1 then
        return
    end
    local dashLen = 11
    local gapLen = 11
    local pos = 0
    while pos < dist do
        local segEnd = math.min(dist, pos + dashLen)
        local t1 = pos / dist
        local t2 = segEnd / dist
        love.graphics.line(h1 + dh * t1, v1 + dv * t1, h1 + dh * t2, v1 + dv * t2)
        pos = pos + dashLen + gapLen
    end
end

function PathForkRenderer:drawBackdrop()
    love.graphics.setColor(0.97, 0.96, 1.00, 1)
    love.graphics.rectangle("fill", 0, 0, LOGICAL_W, LOGICAL_H, 16, 16)

    love.graphics.setColor(0.93, 0.91, 0.99, 0.85)
    love.graphics.ellipse("fill", 120, 445, 220, 88)
    love.graphics.ellipse("fill", 520, 448, 240, 92)

    local drift = math.sin(self.time * 0.45) * 10
    love.graphics.setColor(1, 1, 1, 0.82)
    love.graphics.circle("fill", 72 + drift, 56, 16)
    love.graphics.circle("fill", 90 + drift, 52, 20)
    love.graphics.circle("fill", 110 + drift, 58, 15)

    love.graphics.circle("fill", 542 - drift, 50, 15)
    love.graphics.circle("fill", 560 - drift, 46, 19)
    love.graphics.circle("fill", 578 - drift, 52, 14)
end

function PathForkRenderer:drawPuskul(cx, cy, state)
    local idleBob = math.sin(self.time * 3.4) * 2.5
    local winBounce = (state.lastEvent == "win") and math.abs(math.sin(self.time * 8.5)) * 12 or 0
    local shake = (self.shakeTimer > 0) and (math.sin(self.time * 55) * 6 * (self.shakeTimer / 0.38)) or 0
    local drawH = cx + shake
    local drawV = cy - self.hopHeight - idleBob - winBounce

    local shadowScale = math.max(0.55, 1 - (self.hopHeight + winBounce) / 55)
    love.graphics.setColor(0.14, 0.10, 0.20, 0.18)
    love.graphics.ellipse("fill", cx, cy + 16, 20 * shadowScale, 7 * shadowScale)

    love.graphics.setColor(1.00, 0.10, 0.48, 1)
    love.graphics.polygon("fill", drawH - 10, drawV - 18, drawH, drawV - 34, drawH + 10, drawV - 18)

    love.graphics.setColor(0.14, 0.10, 0.20, 1)
    love.graphics.circle("fill", drawH, drawV, 24)
    love.graphics.setColor(0.42, 0.23, 0.60, 1)
    love.graphics.circle("fill", drawH, drawV, 20)

    local blink = (self.time % 4.2) > 4.05
    love.graphics.setColor(1, 1, 1, 1)
    if blink then
        love.graphics.setLineWidth(2.5)
        love.graphics.line(drawH - 10, drawV - 3, drawH - 4, drawV - 3)
        love.graphics.line(drawH + 4, drawV - 3, drawH + 10, drawV - 3)
    else
        love.graphics.circle("fill", drawH - 7, drawV - 3, 4.2)
        love.graphics.circle("fill", drawH + 7, drawV - 3, 4.2)
        love.graphics.setColor(0.14, 0.10, 0.20, 1)
        love.graphics.circle("fill", drawH - 6.5, drawV - 3, 2.0)
        love.graphics.circle("fill", drawH + 7.5, drawV - 3, 2.0)
    end

    love.graphics.setColor(1, 1, 1, 0.95)
    love.graphics.setLineWidth(2.2)
    love.graphics.arc("line", "open", drawH, drawV + 3, 6.5, 0.2 * math.pi, 0.8 * math.pi)
end

function PathForkRenderer:draw(state, particles)
    self:loadFonts()

    local winW, winH = love.graphics.getDimensions()
    self.scale = math.min(winW / LOGICAL_W, winH / LOGICAL_H)
    self.offsetH = (winW - LOGICAL_W * self.scale) * 0.5
    self.offsetV = (winH - LOGICAL_H * self.scale) * 0.5

    love.graphics.clear(0.97, 0.96, 1.00, 1)
    love.graphics.push()
    love.graphics.translate(self.offsetH, self.offsetV)
    love.graphics.scale(self.scale, self.scale)

    self:drawBackdrop()

    local layout = PathForkRenderer.computeLayout(state)

    -- Main straight road from start to fork
    drawRoadSegment(
        layout.centerH, layout.startV,
        layout.centerH, layout.forkV,
        { 0.87, 0.84, 0.92 },
        { 0.42, 0.23, 0.60 },
        true
    )

    -- Branch roads (either A-F corridor doors or Left/Straight/Right fork)
    if layout.hasDoors then
        for i = 1, #state.doors do
            local d = state.doors[i]
            local target = layout.branchTargets[d.id]
            local stPt = layout.stones[math.min(d.step, state.stepsBeforeFork)]
            if target and stPt then
                local isChosen = (state.chosenBranch == d.id)
                local isPred = state.predictMode and (state.predictedBranch == d.id)
                local isHover = state.predictMode and (self.hoveredBranch == d.id)
                local outer = isChosen and { 0.65, 0.95, 0.82 }
                    or ((isPred or isHover) and { 0.98, 0.81, 0.91 } or { 0.87, 0.84, 0.92 })
                local inner = isChosen and { 0.06, 0.62, 0.46 }
                    or ((isPred or isHover) and { 1.00, 0.10, 0.48 } or { 0.55, 0.36, 0.75 })
                drawRoadSegment(stPt.h, stPt.v, target.h, target.v, outer, inner, false)
            end
        end
    else
        for i = 1, #state.branches do
            local branch = state.branches[i]
            local target = layout.branchTargets[branch]
            if target then
                local isChosen = (state.chosenBranch == branch)
                local isPred = state.predictMode and (state.predictedBranch == branch)
                local isHover = state.predictMode and (self.hoveredBranch == branch)
                local outer = isChosen and { 0.65, 0.95, 0.82 }
                    or ((isPred or isHover) and { 0.98, 0.81, 0.91 } or { 0.87, 0.84, 0.92 })
                local inner = isChosen and { 0.06, 0.62, 0.46 }
                    or ((isPred or isHover) and { 1.00, 0.10, 0.48 } or { 0.55, 0.36, 0.75 })
                drawRoadSegment(layout.centerH, layout.forkV, target.h, target.v, outer, inner, false)
            end
        end
    end

    -- Step stones (0..stepsBeforeFork)
    for i = 0, state.stepsBeforeFork do
        local pt = layout.stones[i]
        local isFork = (i == state.stepsBeforeFork)
        local visited = (i <= state.step)
        local r = isFork and 21 or 16

        love.graphics.setColor(visited and 0.93 or 1.0, visited and 0.91 or 1.0, 1.0, 1)
        love.graphics.circle("fill", pt.h, pt.v, r)
        love.graphics.setLineWidth(isFork and 4.5 or 3)
        love.graphics.setColor(isFork and 0.42 or 0.55, isFork and 0.23 or 0.36, isFork and 0.60 or 0.75, 1)
        love.graphics.circle("line", pt.h, pt.v, r)

        if i > 0 then
            love.graphics.setFont(self.fontStep)
            love.graphics.setColor(0.29, 0.23, 0.36, 1)
            if layout.hasDoors then
                love.graphics.printf(tostring(i), pt.h - 18, pt.v - 8, 36, "center")
            else
                love.graphics.printf(tostring(i), pt.h - 68, pt.v - 8, 36, "right")
            end
        end

        if state.stars[i] then
            local collected = state.collectedStars[i] == true
            local starH = layout.hasDoors and (pt.h + 30) or (pt.h + 42)
            local starV = (layout.hasDoors and (pt.v - 26) or pt.v) + (collected and 0 or math.sin(self.time * 4.5 + i) * 3)
            if collected then
                love.graphics.setColor(0.06, 0.62, 0.46, 1)
                love.graphics.circle("fill", starH, starV, 12)
                love.graphics.setColor(1, 1, 1, 1)
                love.graphics.setLineWidth(3)
                love.graphics.line(starH - 5, starV, starH - 1, starV + 4, starH + 6, starV - 4)
            else
                love.graphics.setColor(0.96, 0.62, 0.04, 0.25)
                love.graphics.circle("fill", starH, starV, 18 + math.sin(self.time * 5 + i) * 2)
                love.graphics.setColor(0.98, 0.72, 0.08, 1)
                drawStarPolygon(starH, starV, 14, 6.5, math.sin(self.time * 2 + i) * 0.14)
            end
        end
    end

    -- Door pads (A-F) or Branch pads (Left / Straight / Right)
    if layout.hasDoors then
        for i = 1, #state.doors do
            local d = state.doors[i]
            local target = layout.branchTargets[d.id]
            if target then
                local isChosen = (state.chosenBranch == d.id)
                local isPred = state.predictMode and (state.predictedBranch == d.id)
                local isHover = state.predictMode and (self.hoveredBranch == d.id)
                local pulse = isPred and (math.sin(self.time * 5) * 2.5) or 0

                if isPred or isHover then
                    love.graphics.setColor(1.00, 0.10, 0.48, 0.16)
                    love.graphics.circle("fill", target.h, target.v, target.radius + 9 + pulse)
                elseif isChosen then
                    love.graphics.setColor(0.06, 0.62, 0.46, 0.16)
                    love.graphics.circle("fill", target.h, target.v, target.radius + 8)
                end

                if isChosen then
                    love.graphics.setColor(0.93, 0.99, 0.96, 1)
                elseif isPred then
                    love.graphics.setColor(1.00, 0.95, 0.97, 1)
                else
                    love.graphics.setColor(1, 1, 1, 1)
                end
                love.graphics.circle("fill", target.h, target.v, target.radius)

                love.graphics.setLineWidth(4.5)
                if isChosen then
                    love.graphics.setColor(0.06, 0.62, 0.46, 1)
                elseif isPred or isHover then
                    love.graphics.setColor(1.00, 0.10, 0.48, 1)
                else
                    love.graphics.setColor(0.42, 0.23, 0.60, 1)
                end
                love.graphics.circle("line", target.h, target.v, target.radius)

                love.graphics.setFont(self.fontLabel)
                if isChosen then
                    love.graphics.setColor(0.06, 0.62, 0.46, 1)
                elseif isPred then
                    love.graphics.setColor(1.00, 0.10, 0.48, 1)
                else
                    love.graphics.setColor(0.14, 0.10, 0.20, 1)
                end
                love.graphics.printf(d.id, target.h - 24, target.v - 11, 48, "center")
            end
        end
    else
        for i = 1, #state.branches do
            local branch = state.branches[i]
            local target = layout.branchTargets[branch]
            if target then
                local isGoal = (not state.predictMode) and (state.goalBranch == branch)
                local isPred = state.predictMode and (state.predictedBranch == branch)
                local isHover = state.predictMode and (self.hoveredBranch == branch)
                local pulse = (isPred or isGoal) and (math.sin(self.time * 5) * 2.5) or 0

                if isPred or isHover then
                    love.graphics.setColor(1.00, 0.10, 0.48, 0.16)
                    love.graphics.circle("fill", target.h, target.v, target.radius + 9 + pulse)
                elseif isGoal then
                    love.graphics.setColor(0.06, 0.62, 0.46, 0.15)
                    love.graphics.circle("fill", target.h, target.v, target.radius + 8 + pulse)
                end

                if isGoal then
                    love.graphics.setColor(0.93, 0.99, 0.96, 1)
                elseif isPred then
                    love.graphics.setColor(1.00, 0.95, 0.97, 1)
                else
                    love.graphics.setColor(1, 1, 1, 1)
                end
                love.graphics.circle("fill", target.h, target.v, target.radius)

                love.graphics.setLineWidth(4.5)
                if isGoal then
                    love.graphics.setColor(0.06, 0.62, 0.46, 1)
                elseif isPred or isHover then
                    love.graphics.setColor(1.00, 0.10, 0.48, 1)
                else
                    love.graphics.setColor(0.42, 0.23, 0.60, 1)
                end
                love.graphics.circle("line", target.h, target.v, target.radius)

                if isGoal then
                    drawCheckeredFlag(target.h, target.v + 2, self.time)
                else
                    drawArrowGlyph(target.h, target.v, branch, isPred and { 1.00, 0.10, 0.48 } or { 0.28, 0.18, 0.42 })
                end

                love.graphics.setFont(self.fontLabel)
                love.graphics.setColor(0.14, 0.10, 0.20, 1)
                love.graphics.printf(BRANCH_LABELS[branch] or branch, target.h - 70, target.v - target.radius - 26, 140, "center")
            end
        end
    end

    if (not layout.hasDoors) and #state.branches == 0 and (not state.predictMode) and state.goalStep > 0 then
        local goalPt = layout.stones[math.min(state.goalStep, state.stepsBeforeFork)]
        if goalPt then
            drawCheckeredFlag(goalPt.h, goalPt.v - 38, self.time)
        end
    end

    self:drawPuskul(self.actorPos.h, self.actorPos.v, state)

    if particles then
        particles:draw()
    end

    love.graphics.pop()
end

return PathForkRenderer
