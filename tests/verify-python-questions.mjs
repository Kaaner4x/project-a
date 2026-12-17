import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const PY_DIR = path.join(ROOT, 'src', 'ProjectA.Web', 'wwwroot', 'js', 'python-academy');
const { PYTHON_CH1_LEVELS } = require(path.join(PY_DIR, 'levels-ch1.js'));
const { PathForkEngine } = require(path.join(PY_DIR, 'path-fork-engine.js'));
const { serializeBridgeState } = require(path.join(PY_DIR, 'love-stage-bridge.js'));
const { PythonAstRunner, parsePythonLines, parseBooleanCondition } = require(path.join(PY_DIR, 'python-ast-runner.js'));

const REPO_CS_PATH = path.join(ROOT, 'src', 'ProjectA.Data', 'Repositories', 'InMemory', 'InMemoryPythonTaskRepository.cs');
const GUIDE_JS_PATH = path.join(PY_DIR, 'python-puskul-guide.js');
const CONTROLLER_JS_PATH = path.join(PY_DIR, 'python-academy-controller.js');
const SLOT_EDITOR_PATH = path.join(PY_DIR, 'python-slot-editor.js');
const PARSONS_EDITOR_PATH = path.join(PY_DIR, 'python-parsons-editor.js');
const TASK_CSHTML_PATH = path.join(ROOT, 'src', 'ProjectA.Web', 'Views', 'Academy', 'Task.cshtml');
const CATALOG_MD_PATH = path.join(ROOT, 'docs', 'ORNEK_SORULAR.md');

const FORBIDDEN_AND_OR = /\b(and|or)\b/;
const FORBIDDEN_ASSIGN = /(\+=|-=|\*=|\/=|:=)|(?<![=!<>])=(?!=)/;
const FORBIDDEN_COORD_TERMS = [
    /\bcoord\b/i,
    /\bx_git\b/i,
    /\by_git\b/i,
    /koordinat/i,
    /x\s*ekseni/i,
    /y\s*ekseni/i,
    /\(\s*x\s*,\s*y\s*\)/i,
    /coord-world-engine\.js/i
];

let passed = 0;
let failed = 0;

async function check(name, fn) {
    try {
        await fn();
        console.log(`[PASS] ${name}`);
        passed++;
    } catch (err) {
        console.error(`[FAIL] ${name}: ${err.message}`);
        failed++;
    }
}

function assertCleanPythonText(text, context) {
    assert(!FORBIDDEN_AND_OR.test(text), `${context} contains forbidden 'and'/'or': ${text}`);
    assert(!FORBIDDEN_ASSIGN.test(text), `${context} contains forbidden assignment '=': ${text}`);
    for (const rx of FORBIDDEN_COORD_TERMS) {
        assert(!rx.test(text), `${context} contains forbidden coordinate term (${rx}): ${text}`);
    }
}

function assertNoCoordTerms(text, context) {
    for (const rx of FORBIDDEN_COORD_TERMS) {
        assert(!rx.test(text), `${context} contains forbidden coordinate term (${rx}): ${text}`);
    }
}

function renderLinesFromParts(lines, slotValues = {}) {
    return (lines || []).map((line, idx) => {
        const text = (line.parts || [])
            .map((p) => (p.slot ? (slotValues[p.slot] ?? '') : (p.text || '')))
            .join('')
            .trim();
        return { lineIndex: idx, indent: line.indent || 0, text };
    });
}

function collectLevelStrings(level) {
    const out = [];
    const scanStage = (st, prefix) => {
        (st.lines || []).forEach((line, idx) => {
            const raw = (line.parts || []).map((p) => (p.slot ? `[${p.slot}]` : (p.text || ''))).join('');
            out.push({ ctx: `${prefix}.lines[${idx}]`, text: raw });
        });
        (st.bank || []).forEach((b, idx) => {
            out.push({ ctx: `${prefix}.bank[${idx}]`, text: b.text || '' });
        });
        for (const [k, v] of Object.entries(st.initialValues || {})) {
            out.push({ ctx: `${prefix}.initialValues.${k}`, text: String(v) });
        }
        for (const [k, v] of Object.entries(st.solution || {})) {
            out.push({ ctx: `${prefix}.solution.${k}`, text: String(v) });
        }
        (st.parsonsLines || []).forEach((l, idx) => {
            out.push({ ctx: `${prefix}.parsonsLines[${idx}]`, text: l.text || '' });
        });
        (st.parsonsSolution || []).forEach((l, idx) => {
            out.push({ ctx: `${prefix}.parsonsSolution[${idx}]`, text: l.text || '' });
        });
    };
    scanStage(level, 'root');
    (level.stages || []).forEach((st, i) => scanStage(st, `stages[${i}]`));
    return out;
}

function parseRepoTasks(csText) {
    const tasks = [];
    const rx = /Create\(\s*(\d+)\s*,\s*"([^"]*)"\s*,\s*(\d+)\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
    let m;
    while ((m = rx.exec(csText)) !== null) {
        tasks.push({
            id: Number(m[1]),
            slug: m[2],
            chapterId: Number(m[3]),
            chapterTitle: m[4],
            title: m[5],
            concept: m[6],
            icon: m[7],
            instruction: m[8],
            hint: m[9]
        });
    }
    return tasks;
}

async function runSingle(level, stageIdx, codeLines, opts = {}) {
    const world = new PathForkEngine(null);
    world.loadLevel(level, stageIdx);
    if (opts.predictMode) {
        world.enablePredictMode();
    }
    const runner = new PythonAstRunner(world, { stepDelayMs: 0 });
    const res = await runner.run(codeLines, { instant: true, ...opts.runOpts });
    return { world, res };
}

async function main() {
    console.log('========================================');
    console.log('🔍 VERIFYING PÜSKÜL PYTHON QUESTIONS (R1–R3)');
    console.log('========================================');

    const repoTasks = parseRepoTasks(fs.readFileSync(REPO_CS_PATH, 'utf8'));

    // 1. Structural & Mode Coverage
    await check('All 10 tasks exist (1..10), scene === "pathfork", all predict mode with stages, Tasks 9-10 glossaryLockedOff', () => {
        for (let id = 1; id <= 10; id++) {
            const lvl = PYTHON_CH1_LEVELS[id];
            assert(lvl, `Missing PYTHON_CH1_LEVELS[${id}]`);
            assert.equal(lvl.scene, 'pathfork', `Task ${id} scene must be 'pathfork'`);
            assert.equal(lvl.mode, 'predict', `Task ${id} mode must be 'predict'`);
            assert(Array.isArray(lvl.stages) && lvl.stages.length >= 2, `Task ${id} must have >= 2 predict stages`);
        }
        assert.equal(PYTHON_CH1_LEVELS[9].glossaryLockedOff, true, 'Task 9 must have glossaryLockedOff: true');
        assert.equal(PYTHON_CH1_LEVELS[10].glossaryLockedOff, true, 'Task 10 must have glossaryLockedOff: true');
    });

    // 2. Set-wide Python Construct & Comparison Operator Coverage
    await check('Set-wide coverage of if, elif, else, for, and comparisons (>, <, ==, !=, >=, <=)', () => {
        const allCode = [];
        for (let id = 1; id <= 10; id++) {
            collectLevelStrings(PYTHON_CH1_LEVELS[id]).forEach((x) => allCode.push(x.text));
        }
        const joined = allCode.join('\n');
        for (const kw of [/\bif\b/, /\belif\b/, /\belse\b/, /\bfor\s+i\s+in\s+range\(/]) {
            assert(kw.test(joined), `Curriculum missing construct ${kw}`);
        }
        for (const op of ['>', '<', '==', '!=', '>=', '<=']) {
            assert(joined.includes(op), `Curriculum missing comparison operator '${op}'`);
        }
    });

    // 3. Zero and / or / assignment across all 10 tasks + InMemoryPythonTaskRepository
    await check('Zero and, or, assignment (=, +=, -=, *=, /=, :=) in all 10 tasks & repository', () => {
        for (let id = 1; id <= 10; id++) {
            const items = collectLevelStrings(PYTHON_CH1_LEVELS[id]);
            assert(items.length > 0, `Task ${id} produced no inspectable strings`);
            for (const item of items) {
                assertCleanPythonText(item.text, `Task ${id} (${item.ctx})`);
            }
        }
        assert.equal(repoTasks.length, 10, `Expected 10 tasks in InMemoryPythonTaskRepository, got ${repoTasks.length}`);
        for (const t of repoTasks) {
            assertCleanPythonText(t.title, `Repo Task ${t.id} Title`);
            assertCleanPythonText(t.concept, `Repo Task ${t.id} Concept`);
            assertCleanPythonText(t.instruction, `Repo Task ${t.id} Instruction`);
        }
    });

    // 4. Zero coordinate system terms across curriculum, repository, guide, controller, Task.cshtml
    await check('Zero coordinate terms across tasks, repository, guide, controller, and Task.cshtml', () => {
        assertNoCoordTerms(fs.readFileSync(REPO_CS_PATH, 'utf8'), 'InMemoryPythonTaskRepository.cs');
        assertNoCoordTerms(fs.readFileSync(GUIDE_JS_PATH, 'utf8'), 'python-puskul-guide.js');
        assertNoCoordTerms(fs.readFileSync(CONTROLLER_JS_PATH, 'utf8'), 'python-academy-controller.js');
        assertNoCoordTerms(fs.readFileSync(TASK_CSHTML_PATH, 'utf8'), 'Task.cshtml');
    });

    // 5. Non-empty Turkish Instruction & Zero-Typing UI
    await check('Every task has non-empty Turkish Instruction; Task.cshtml renders @Model.Instruction; zero text inputs in editors', () => {
        for (let id = 1; id <= 10; id++) {
            const t = repoTasks.find((x) => x.id === id);
            assert(t, `Repo missing Task ${id}`);
            assert(t.instruction && t.instruction.trim().length >= 15, `Repo Task ${id} Instruction too short or empty`);
            assert.equal(t.hint, '', `Repo Task ${id} Hint must be empty (Pure Exam Mode)`);
        }
        const taskView = fs.readFileSync(TASK_CSHTML_PATH, 'utf8');
        assert(taskView.includes('@Model.Instruction'), 'Task.cshtml must render @Model.Instruction');
        assert(taskView.includes('id="pyTaskInstruction"'), 'Task.cshtml must include #pyTaskInstruction');

        for (const [label, filePath] of [
            ['Task.cshtml', TASK_CSHTML_PATH],
            ['python-slot-editor.js', SLOT_EDITOR_PATH],
            ['python-parsons-editor.js', PARSONS_EDITOR_PATH]
        ]) {
            const src = fs.readFileSync(filePath, 'utf8');
            assert(!/<input\b/i.test(src) && !/createElement\(['"]input['"]\)/i.test(src), `${label} must not contain <input>`);
            assert(!/<textarea\b/i.test(src) && !/createElement\(['"]textarea['"]\)/i.test(src), `${label} must not contain <textarea>`);
        }
    });

    // 6. Positive execution tests for ALL 10 tasks (all stages!)
    for (let id = 1; id <= 10; id++) {
        const level = PYTHON_CH1_LEVELS[id];
        await check(`Positive execution: Task ${id} (${level.mode}) expected solution wins all stages`, async () => {
            if (level.mode === 'fill' || level.mode === 'debug') {
                const codeLines = renderLinesFromParts(level.lines, level.solution);
                const { world, res } = await runSingle(level, 0, codeLines);
                assert.equal(res.status, 'won', `Task ${id} expected status 'won', got ${JSON.stringify(res)}`);
                assert.equal(world.isWon(), true, `Task ${id} world.isWon() must be true`);
            } else if (level.mode === 'parsons') {
                const codeLines = level.parsonsSolution.map((l, idx) => ({
                    lineIndex: idx,
                    indent: l.indent,
                    text: l.text.trim()
                }));
                const { world, res } = await runSingle(level, 0, codeLines);
                assert.equal(res.status, 'won', `Task ${id} expected status 'won', got ${JSON.stringify(res)}`);
                assert.equal(world.isWon(), true, `Task ${id} world.isWon() must be true`);
            } else if (level.mode === 'predict') {
                assert(Array.isArray(level.stages) && level.stages.length > 0, `Task ${id} missing stages`);
                for (let s = 0; s < level.stages.length; s++) {
                    const st = level.stages[s];
                    const codeLines = renderLinesFromParts(st.lines, st.solution || {});
                    const { world, res } = await runSingle(level, s, codeLines, {
                        predictMode: true,
                        runOpts: {
                            predictCheck: (w) => ({
                                status: w.matchesPrediction({ branch: st.expectedBranch }) ? 'won' : 'failed',
                                reason: 'wrongPrediction'
                            })
                        }
                    });
                    assert.equal(res.status, 'won', `Task ${id} stage ${s + 1} expected prediction '${st.expectedBranch}' to win, got ${JSON.stringify(res)}`);
                    assert.equal(world.isWon(), true, `Task ${id} stage ${s + 1} world.isWon() must be true`);
                    assert.equal(world.matchesPrediction({ branch: st.expectedBranch }), true, `Task ${id} stage ${s + 1} matchesPrediction(expected) must be true`);
                    const allChoices = (Array.isArray(st.variant.doors) && st.variant.doors.length > 0)
                        ? st.variant.doors.map((d) => d.id)
                        : st.variant.branches;
                    assert(allChoices.length >= 2, `Task ${id} stage ${s + 1} must expose at least 2 choices`);
                    for (const wrongChoice of allChoices.filter((b) => b !== st.expectedBranch)) {
                        assert.equal(world.matchesPrediction({ branch: wrongChoice }), false, `Task ${id} stage ${s + 1} matchesPrediction('${wrongChoice}') must be false`);
                    }
                }
            } else {
                assert.fail(`Unknown mode: ${level.mode}`);
            }
        });
    }

    // 7. Negative / Guardrail tests
    await check('Negative guardrails: PythonAstRunner rejects assignment, and, or, x_git, empty elif/else', async () => {
        const cases = [
            ['assignment', [{ lineIndex: 0, indent: 0, text: 'x = 5' }]],
            ['and keyword', [{ lineIndex: 0, indent: 0, text: 'if 5 > 2 and 3 > 1:' }, { lineIndex: 1, indent: 1, text: 'duz_git()' }]],
            ['or keyword', [{ lineIndex: 0, indent: 0, text: 'if 5 > 2 or 3 > 1:' }, { lineIndex: 1, indent: 1, text: 'duz_git()' }]],
            ['x_git coord', [{ lineIndex: 0, indent: 0, text: 'x_git(1)' }]],
            ['empty elif', [
                { lineIndex: 0, indent: 0, text: 'if 1 > 2:' },
                { lineIndex: 1, indent: 1, text: 'duz_git()' },
                { lineIndex: 2, indent: 0, text: 'elif 3 > 1:' },
                { lineIndex: 3, indent: 0, text: 'else:' },
                { lineIndex: 4, indent: 1, text: 'saga_git()' }
            ]],
            ['empty else', [
                { lineIndex: 0, indent: 0, text: 'if 1 > 2:' },
                { lineIndex: 1, indent: 1, text: 'duz_git()' },
                { lineIndex: 2, indent: 0, text: 'else:' }
            ]]
        ];

        for (const [label, codeLines] of cases) {
            const parsed = parsePythonLines(codeLines);
            assert(parsed.error, `parsePythonLines should reject ${label}`);
            const { res } = await runSingle({ stepsBeforeFork: 1, branches: ['left', 'right'], goalStep: 1, goalBranch: 'left', stars: [] }, 0, codeLines);
            assert.equal(res.status, 'syntax_error', `Runner should return syntax_error for ${label}`);
        }
        assert.equal(parseBooleanCondition('5 > 2 and 3 > 1'), null, 'parseBooleanCondition must reject and');
        assert.equal(parseBooleanCondition('5 > 2 or 3 > 1'), null, 'parseBooleanCondition must reject or');
    });

    await check('Negative guardrails: wrong branch predictions fail matchesPrediction across all 10 tasks', async () => {
        for (let id = 1; id <= 10; id++) {
            const lvl = PYTHON_CH1_LEVELS[id];
            for (let si = 0; si < lvl.stages.length; si++) {
                const st = lvl.stages[si];
                const { world } = await runSingle(lvl, si, renderLinesFromParts(st.lines, {}));
                const choices = (st.variant.doors && st.variant.doors.length > 0)
                    ? st.variant.doors.map((d) => d.id)
                    : st.variant.branches;
                const wrongBranches = choices.filter((b) => b !== st.expectedBranch);
                assert(wrongBranches.length > 0, `Task ${id} stage ${si + 1} must have at least one distractor branch`);
                for (const wrong of wrongBranches) {
                    assert.equal(world.matchesPrediction({ branch: wrong }), false,
                        `Task ${id} stage ${si + 1} wrong branch '${wrong}' must not match`);
                }
            }
        }
    });

    // 8. Regression tests: PathForkEngine SVG viewBox & Task 3 predict-mode #pyTokenBankArea preservation
    await check('Regression: PathForkEngine renders viewBox="0 -12 360 256" with positive top clearance for Düz Yol', () => {
        const makeSvgNode = (tag) => {
            const attrs = {};
            const children = [];
            return {
                tag,
                attrs,
                children,
                textContent: '',
                setAttribute(k, v) { attrs[k] = String(v); },
                appendChild(ch) { children.push(ch); return ch; }
            };
        };
        const prevDoc = globalThis.document;
        globalThis.document = {
            createElementNS: (_ns, tag) => makeSvgNode(tag)
        };
        try {
            const engine = new PathForkEngine(null);
            engine.loadLevel(PYTHON_CH1_LEVELS[3], 0);
            const svg = engine._renderSvgScene();
            assert.equal(svg.attrs.viewBox, '0 -12 360 256', `Expected viewBox "0 -12 360 256", got "${svg.attrs.viewBox}"`);
            const duzLabel = svg.children.find((c) => c.tag === 'text' && c.textContent === 'Düz Yol');
            assert(duzLabel, 'SVG scene must render "Düz Yol" label');
            assert(Number(duzLabel.attrs.y) > -12, `"Düz Yol" label y=${duzLabel.attrs.y} must stay inside viewTop=-12`);
        } finally {
            globalThis.document = prevDoc;
        }
    });

    await check('Regression: Predict mode hides empty .py-bank-wrap and keeps clean UI on #pyGlossaryBtn toggle', () => {
        const makeEl = (tag, id = null) => {
            const classes = new Set();
            const listeners = {};
            const attrs = {};
            const el = {
                tagName: tag.toUpperCase(),
                id,
                className: '',
                style: {},
                dataset: {},
                disabled: false,
                children: [],
                _text: '',
                get textContent() {
                    return this._text + this.children.map((c) => c.textContent).join('');
                },
                set textContent(v) {
                    this._text = String(v ?? '');
                    this.children = [];
                },
                classList: {
                    add: (...c) => c.forEach((x) => classes.add(x)),
                    remove: (...c) => c.forEach((x) => classes.delete(x)),
                    toggle: (c, force) => {
                        const next = force === undefined ? !classes.has(c) : !!force;
                        if (next) classes.add(c); else classes.delete(c);
                        return next;
                    },
                    contains: (c) => classes.has(c)
                },
                setAttribute: (k, v) => { attrs[k] = String(v); },
                getAttribute: (k) => attrs[k] ?? null,
                appendChild: (ch) => { el.children.push(ch); return ch; },
                append: (...kids) => { kids.forEach((k) => el.children.push(k)); },
                addEventListener: (type, fn) => {
                    if (!listeners[type]) listeners[type] = [];
                    listeners[type].push(fn);
                },
                trigger: (type) => {
                    (listeners[type] || []).forEach((fn) => fn({ type, preventDefault: () => {}, key: '' }));
                },
                querySelector: () => null,
                querySelectorAll: () => [],
                focus: () => {}
            };
            return el;
        };

        const ids = [
            'pyAcademyWorkspace', 'pyEditorDrawer', 'pyTaskStatus', 'pyRunBtn', 'pyDrawerRunBtn',
            'pyStopBtn', 'pyUndoBtn', 'pyClearBtn', 'pyGlossaryBtn', 'pyOpenDrawerBtn',
            'pyCloseDrawerBtn', 'pyDrawerBackdrop', 'pySlotCountPill', 'pyStageBadge',
            'pyOpenCountBadge', 'pyGridCanvas', 'pyMiniSceneArea', 'pyCodeEditorArea', 'pyTokenBankArea'
        ];
        const byId = Object.fromEntries(ids.map((id) => [id, makeEl('div', id)]));
        const bankTitle = makeEl('div');
        const bankWrap = makeEl('div');
        bankWrap.querySelector = (sel) => (sel === '.py-bank-title' ? bankTitle : null);

        const doc = {
            getElementById: (id) => byId[id] || null,
            querySelector: (sel) => (sel === '.py-bank-wrap' ? bankWrap : null),
            createElement: (tag) => makeEl(tag),
            createElementNS: (_ns, tag) => makeEl(tag),
            addEventListener: () => {}
        };
        const sandbox = {
            window: null,
            document: doc,
            addEventListener: () => {},
            removeEventListener: () => {},
            localStorage: { getItem: () => null, setItem: () => {} },
            console,
            setTimeout,
            clearTimeout,
            Math,
            Array,
            Object,
            Number,
            String,
            Boolean,
            Set,
            Map,
            Date,
            parseInt
        };
        sandbox.window = sandbox;
        vm.createContext(sandbox);

        for (const fileName of [
            'levels-ch1.js',
            'path-fork-engine.js',
            'python-ast-runner.js',
            'python-slot-editor.js',
            'python-academy-controller.js'
        ]) {
            vm.runInContext(fs.readFileSync(path.join(PY_DIR, fileName), 'utf8'), sandbox, { filename: fileName });
        }

        const ctrl = new sandbox.PythonAcademyController(3);
        assert(ctrl && ctrl.mode === 'predict', 'Task 3 controller must be in predict mode');
        assert(bankWrap.classList.contains('d-none'), '.py-bank-wrap must stay hidden in predict mode');
        assert(byId.pyUndoBtn.classList.contains('d-none'), '#pyUndoBtn must stay hidden in predict mode');
        assert(byId.pyClearBtn.classList.contains('d-none'), '#pyClearBtn must stay hidden in predict mode');

        byId.pyGlossaryBtn.trigger('click');
        assert(bankWrap.classList.contains('d-none'), '.py-bank-wrap must remain hidden after #pyGlossaryBtn toggle on');

        byId.pyGlossaryBtn.trigger('click');
        assert(bankWrap.classList.contains('d-none'), '.py-bank-wrap must remain hidden after #pyGlossaryBtn toggle off');
    });

    // 9. Catalog check: docs/ORNEK_SORULAR.md
    await check('docs/ORNEK_SORULAR.md exists, lists all 10 questions, and fenced Python blocks satisfy R1-R2', () => {
        assert(fs.existsSync(CATALOG_MD_PATH), `Missing ${CATALOG_MD_PATH}`);
        const md = fs.readFileSync(CATALOG_MD_PATH, 'utf8');
        for (let id = 1; id <= 10; id++) {
            const t = repoTasks.find((x) => x.id === id);
            assert(md.includes(t.title), `docs/ORNEK_SORULAR.md missing Task ${id} title '${t.title}'`);
        }
        const blocks = [...md.matchAll(/```python\s*\r?\n([\s\S]*?)```/g)].map((m) => m[1]);
        assert(blocks.length >= 10, `Expected at least 10 fenced python blocks in ORNEK_SORULAR.md, found ${blocks.length}`);
        blocks.forEach((code, idx) => {
            assertCleanPythonText(code, `ORNEK_SORULAR.md python block #${idx + 1}`);
        });
    });

    // 10. LÖVE2D + Lua Bridge Serialization & Coordinate-Free Guardrail
    await check('LoveStageBridge.serializeBridgeState produces valid Lua bridge payload and zero coordinate terms in Lua engine', () => {
        const payload = serializeBridgeState({
            taskId: 10,
            stepsBeforeFork: 3,
            branches: ['left', 'straight', 'right'],
            goalStep: 3,
            goalBranch: 'left',
            stars: [1, 3],
            step: 2,
            chosenBranch: null,
            collectedStars: [1],
            predictMode: false,
            predictedBranch: null
        }, 7, 'step');

        for (const expectedLine of [
            'rev=7',
            'taskId=10',
            'stepsBeforeFork=3',
            'branches=left,straight,right',
            'goalStep=3',
            'goalBranch=left',
            'stars=1,3',
            'step=2',
            'collectedStars=1',
            'predictMode=0',
            'event=step'
        ]) {
            assert(payload.includes(expectedLine), `Bridge payload missing '${expectedLine}'`);
        }

        const doorPayload = serializeBridgeState({
            taskId: 8,
            stepsBeforeFork: 3,
            branches: [],
            doors: [
                { id: 'A', step: 1, side: 'left' },
                { id: 'B', step: 1, side: 'right' },
                { id: 'C', step: 2, side: 'left' }
            ],
            goalStep: 2,
            goalBranch: 'C',
            stars: [],
            step: 2,
            chosenBranch: 'C',
            collectedStars: [],
            predictMode: true,
            predictedBranch: 'C'
        }, 8, 'win');
        assert(doorPayload.includes('doors=A:1:left,B:1:right,C:2:left'), 'Bridge payload missing serialized A-F doors');
        assert(doorPayload.includes('predictedBranch=C'), 'Bridge payload missing door predictedBranch=C');

        const luaStateSrc = fs.readFileSync(path.join(ROOT, 'game', 'love', 'src', 'path_fork_state.lua'), 'utf8');
        const bridgeJsSrc = fs.readFileSync(path.join(PY_DIR, 'love-stage-bridge.js'), 'utf8');
        assertNoCoordTerms(luaStateSrc, 'game/love/src/path_fork_state.lua');
        assertNoCoordTerms(bridgeJsSrc, 'love-stage-bridge.js');
    });

    // 11. Regression: stage-boot.js boots window.Love(Module) even when executed during document.readyState === 'loading'
    await check('Regression: stage-boot.js defers wiring until DOMContentLoaded and invokes window.Love(Module)', () => {
        const bootSrc = fs.readFileSync(path.join(ROOT, 'src', 'ProjectA.Web', 'wwwroot', 'love', 'stage-boot.js'), 'utf8');
        const stageHtml = fs.readFileSync(path.join(ROOT, 'src', 'ProjectA.Web', 'wwwroot', 'love', 'stage.html'), 'utf8');
        assert(!stageHtml.includes('async src="love.js"'), 'stage.html must not load love.js async ahead of game.js');

        const docListeners = {};
        let loveBootCount = 0;
        const fakeCanvas = { addEventListener() {} };
        const fakeLoveScript = {
            listeners: {},
            addEventListener(ev, fn) { this.listeners[ev] = fn; }
        };
        let domParsed = false;
        const fakeDoc = {
            readyState: 'loading',
            getElementById(id) {
                if (id === 'canvas') return fakeCanvas;
                if (id === 'loadingBadge') return { classList: { add() {} }, textContent: '' };
                if (id === 'loveEngineScript') return domParsed ? fakeLoveScript : null;
                return null;
            },
            addEventListener(ev, fn) { docListeners[ev] = fn; }
        };
        const fakeWin = {
            parent: null,
            location: { origin: 'http://localhost' },
            addEventListener() {}
        };
        fakeWin.parent = fakeWin;
        const sandbox = { window: fakeWin, document: fakeDoc, console, TextEncoder, Object };
        vm.createContext(sandbox);
        vm.runInContext(bootSrc, sandbox);

        assert(typeof fakeWin.Module === 'object', 'stage-boot.js must initialize window.Module');
        assert(typeof docListeners.DOMContentLoaded === 'function', 'stage-boot.js must listen for DOMContentLoaded');

        // Simulate HTML parsing completing and love.js defining window.Love
        domParsed = true;
        fakeDoc.readyState = 'interactive';
        fakeWin.Love = (mod) => {
            assert(mod === fakeWin.Module, 'window.Love must receive window.Module');
            loveBootCount++;
        };
        docListeners.DOMContentLoaded();
        assert(loveBootCount === 1, `Expected window.Love to be invoked once on DOMContentLoaded, got ${loveBootCount}`);
    });

    // 12. Regression: Task 1 PuskulGuide keeps Predict Mode intact and live demo selects 'left'
    await check('Regression: Task 1 PuskulGuide preserves predictMode across reset and live demo wins', async () => {
        const guideSrc = fs.readFileSync(path.join(PY_DIR, 'python-puskul-guide.js'), 'utf8');
        assert(!guideSrc.includes('#pyPredictArea'), 'python-puskul-guide.js must not reference non-existent #pyPredictArea');

        const makeEl = (tag) => {
            const el = {
                tagName: tag.toUpperCase(),
                id: '',
                className: '',
                textContent: '',
                children: [],
                parentNode: null,
                style: {},
                classList: {
                    add() {},
                    remove() {},
                    toggle() {},
                    contains() { return false; }
                },
                setAttribute() {},
                addEventListener() {},
                appendChild(child) {
                    child.parentNode = el;
                    el.children.push(child);
                    return child;
                },
                removeChild(child) {
                    const idx = el.children.indexOf(child);
                    if (idx >= 0) el.children.splice(idx, 1);
                    child.parentNode = null;
                }
            };
            return el;
        };

        const eng = new PathForkEngine('pyMiniSceneArea');
        eng.loadLevel(PYTHON_CH1_LEVELS[1], 0);
        eng.enablePredictMode(() => {});

        const fakeDoc = {
            body: makeEl('body'),
            querySelector() { return null; },
            querySelectorAll() { return []; },
            createElement(tag) { return makeEl(tag); }
        };
        const fakeWin = { innerWidth: 1280, setTimeout: (fn) => { fn(); return 1; } };
        const guideCtx = { window: fakeWin, document: fakeDoc, localStorage: { getItem: () => null, setItem() {} }, console };
        vm.createContext(guideCtx);
        vm.runInContext(guideSrc, guideCtx);

        let demoResult = null;
        const fakeController = {
            taskId: 1,
            mode: 'predict',
            world: eng,
            stageSnapshot: eng.getSnapshot(),
            editor: { clear() {} },
            stopProgram() {},
            _bindPredictMode() { eng.enablePredictMode(() => {}); },
            _updateStatus() {},
            _setDrawerOpen() {},
            async runProgram(opts) {
                const pred = eng.getPrediction();
                assert(opts && opts.isDemo === true, 'Guide must call runProgram({ isDemo: true })');
                assert(pred && pred.branch === 'left', `Expected guide demo to select 'left', got ${JSON.stringify(pred)}`);
                const codeLines = renderLinesFromParts(PYTHON_CH1_LEVELS[1].stages[0].lines);
                const runner = new PythonAstRunner(eng, { stepDelayMs: 0 });
                demoResult = await runner.run(codeLines, {
                    instant: true,
                    predictCheck: (w) => w.matchesPrediction(pred) ? { status: 'stage_won' } : { status: 'failed', reason: 'wrongPrediction' }
                });
                return demoResult;
            }
        };

        const guide = new fakeWin.PuskulGuide(fakeController);
        guide.start(true);
        assert(eng.predictMode === true, 'PuskulGuide.start() must preserve world.predictMode === true');

        const demoStep = guide.steps.find((s) => s.autoDemo);
        await guide._runLiveDemo(demoStep, null);
        assert(demoResult && demoResult.status === 'stage_won', `Expected guide live demo to win, got ${JSON.stringify(demoResult)}`);

        guide.close(true);
        assert(eng.predictMode === true, 'PuskulGuide.close(true) must preserve world.predictMode === true');
        assert(eng.getPrediction() === null, 'PuskulGuide.close(true) must clear demo prediction for student');
    });

    console.log('========================================');
    console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('========================================');

    if (failed > 0) {
        process.exit(1);
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
