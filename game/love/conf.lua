-- Puskul Python Academy - LOVE2D Configuration
-- Compatible with LOVE 11.4 (love.js WASM) and LOVE 11.5 (Desktop)

function love.conf(t)
    t.identity = "puskul_pathfork"
    t.version = "11.4"
    t.console = false

    t.window.title = "Puskul Yol Ayrimi - LOVE2D"
    t.window.width = 640
    t.window.height = 440
    t.window.resizable = false
    t.window.vsync = 1
    t.window.msaa = 0
end
