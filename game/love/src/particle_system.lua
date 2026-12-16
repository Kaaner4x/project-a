-- Puskul Python Academy - Lightweight LOVE2D Particle System (SRP)
-- Handles step dust puffs, star sparkles, and celebration confetti.

local ParticleSystem = {}
ParticleSystem.__index = ParticleSystem

local CONFETTI_COLORS = {
    { 0.42, 0.23, 0.60 },
    { 1.00, 0.10, 0.48 },
    { 0.06, 0.62, 0.46 },
    { 0.96, 0.62, 0.04 },
    { 0.23, 0.51, 0.96 }
}

function ParticleSystem.new()
    local self = setmetatable({}, ParticleSystem)
    self.particles = {}
    return self
end

function ParticleSystem:clear()
    self.particles = {}
end

function ParticleSystem:emitStepPuff(px, py)
    for i = 1, 8 do
        local angle = (i / 8) * math.pi * 2 + (math.random() * 0.4 - 0.2)
        local speed = 28 + math.random() * 34
        self.particles[#self.particles + 1] = {
            px = px,
            py = py,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            radius = 3 + math.random() * 3,
            life = 0,
            maxLife = 0.35 + math.random() * 0.2,
            color = { 0.78, 0.72, 0.94 },
            gravity = 15,
            shape = "circle"
        }
    end
end

function ParticleSystem:emitStarBurst(px, py)
    for i = 1, 16 do
        local angle = (i / 16) * math.pi * 2 + (math.random() * 0.25)
        local speed = 55 + math.random() * 75
        self.particles[#self.particles + 1] = {
            px = px,
            py = py,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed - 20,
            radius = 3.5 + math.random() * 3.5,
            life = 0,
            maxLife = 0.55 + math.random() * 0.25,
            color = (i % 2 == 0) and { 0.98, 0.75, 0.14 } or { 1.0, 0.92, 0.55 },
            gravity = 90,
            shape = "diamond"
        }
    end
end

function ParticleSystem:emitWinConfetti(px, py)
    for i = 1, 34 do
        local angle = -math.pi * 0.5 + (math.random() * 2.2 - 1.1)
        local speed = 90 + math.random() * 140
        local c = CONFETTI_COLORS[((i - 1) % #CONFETTI_COLORS) + 1]
        self.particles[#self.particles + 1] = {
            px = px + (math.random() * 24 - 12),
            py = py,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed - 40,
            radius = 4 + math.random() * 3,
            life = 0,
            maxLife = 0.9 + math.random() * 0.5,
            color = c,
            gravity = 210,
            shape = (i % 2 == 0) and "rect" or "circle"
        }
    end
end

function ParticleSystem:update(dt)
    local writeIdx = 1
    for i = 1, #self.particles do
        local p = self.particles[i]
        p.life = p.life + dt
        if p.life < p.maxLife then
            p.vy = p.vy + p.gravity * dt
            p.px = p.px + p.vx * dt
            p.py = p.py + p.vy * dt
            self.particles[writeIdx] = p
            writeIdx = writeIdx + 1
        end
    end
    for i = writeIdx, #self.particles do
        self.particles[i] = nil
    end
end

function ParticleSystem:draw()
    for i = 1, #self.particles do
        local p = self.particles[i]
        local alpha = 1 - (p.life / p.maxLife)
        love.graphics.setColor(p.color[1], p.color[2], p.color[3], alpha)
        if p.shape == "rect" then
            love.graphics.rectangle("fill", p.px - p.radius, p.py - p.radius * 0.6, p.radius * 2, p.radius * 1.2, 2, 2)
        elseif p.shape == "diamond" then
            love.graphics.polygon(
                "fill",
                p.px, p.py - p.radius,
                p.px + p.radius, p.py,
                p.px, p.py + p.radius,
                p.px - p.radius, p.py
            )
        else
            love.graphics.circle("fill", p.px, p.py, p.radius * (0.4 + 0.6 * alpha))
        end
    end
end

return ParticleSystem
