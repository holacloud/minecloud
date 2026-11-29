// Node tests for the pause menu (index.html, js/game/menus.js, pauseMenuTab in js/extensions.js): its four tabs and
// what each holds, its words in both languages, the tab it remembers, and the quality slider's three stops
// (normal, RTX, ultra). Run with: node --test test/js/pause_menu.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { STATIC, readScript, loadScripts } = require('./support/game.js');

const html = fs.readFileSync(path.join(STATIC, 'index.html'), 'utf8');
const menu = html.slice(html.indexOf('<div id="pause-menu">'), html.indexOf('<div id="sign-reader">'));

// The markup of one tab's page: from its opening tag to the next page, or the end of the pages.
function page(name) {
    const start = menu.indexOf(`id="pause-tab-${name}"`);
    assert.ok(start > 0, `page ${name}`);
    const next = menu.slice(start + 1).search(/id="pause-tab-|<button id="settings-resume"/);
    return menu.slice(start, start + 1 + next);
}

function loadMenus() {
    const stored = new Map();
    const elements = [];
    const element = (attributes) => {
        const node = {
            ...attributes, textContent: '', classes: new Set(), attributes: {},
            classList: { toggle(name, on) { if (on) node.classes.add(name); else node.classes.delete(name); } },
            setAttribute(name, value) { node.attributes[name] = value; }
        };
        elements.push(node);
        return node;
    };
    const tabs = ['game', 'view', 'sound', 'player'].map((tab) => element({ dataset: { tab } }));
    const pages = Object.fromEntries(['game', 'view', 'sound', 'player'].map((tab) => [`pause-tab-${tab}`, element({ id: `pause-tab-${tab}` })]));
    const document = {
        getElementById: (id) => pages[id] || null,
        querySelectorAll: (selector) => (selector === '#pause-tabs [data-tab]' ? tabs : [])
    };
    const context = vm.createContext({
        console, Math, JSON, document,
        window: { localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) } }
    });
    vm.runInContext('class Game {}', context);
    loadScripts(context, (file) => ['extensions.js', 'gameLang.js', 'game/menus.js'].includes(file));
    vm.runInContext('Object.assign(this, { Game, PAUSE_TEXT, PAUSE_MENU_TABS, PAUSE_QUALITY_NAMES, pauseMenuTab });', context);
    return { context, stored, tabs, pages };
}

test('four tabs, in the order of PAUSE_MENU_TABS, each with its page, and Resume outside them all', () => {
    const { context } = loadMenus();
    const order = [...menu.matchAll(/data-tab="(\w+)"/g)].map((match) => match[1]);
    assert.deepEqual(order, [...context.PAUSE_MENU_TABS]);
    for (const tab of order) assert.ok(menu.includes(`<div class="pause-tab" id="pause-tab-${tab}" role="tabpanel">`), tab);
    assert.ok(menu.indexOf('id="settings-resume"') > menu.lastIndexOf('id="identity-section"'), 'Resume after the last page');
    assert.ok(!/id="pause-tab-/.test(menu.slice(menu.indexOf('id="settings-resume"'))));
    assert.throws(() => context.pauseMenuTab('options'), /no tab/);
});

test('each control is in its tab: graphics, sound, the player; the game tab is filled by the features', () => {
    for (const id of ['settings-quality', 'settings-render-distance', 'settings-fov', 'settings-sensitivity', 'settings-fullscreen-toggle']) {
        assert.ok(page('view').includes(`id="${id}"`), id);
    }
    assert.ok(page('sound').includes('id="settings-volume"'));
    for (const id of ['settings-appearance', 'settings-language', 'identity-section']) assert.ok(page('player').includes(`id="${id}"`), id);
    assert.match(page('game'), /^id="pause-tab-game" role="tabpanel"><\/div>/);
    assert.ok(!menu.includes('settings-rtx-toggle') && !menu.includes('settings-ultra-toggle'), 'the slider took the place of both buttons');
    for (const file of ['guide', 'bestiary', 'claims', 'builder']) {
        assert.match(readScript(`game/${file}.js`), /pauseMenuTab\('game'\)/, file);
    }
    assert.match(readScript('game/music.js'), /pauseMenuTab\('sound'\)/);
});

test('every word of the menu is in both languages, and every one is used', () => {
    const { context } = loadMenus();
    const inPage = [...menu.matchAll(/data-pause-text="(\w+)"/g)].map((match) => match[1]);
    const inCode = [...readScript('game/menus.js').matchAll(/pauseSay\('(\w+)'/g)].map((match) => match[1]);
    for (const key of [...inPage, ...inCode]) {
        const text = context.PAUSE_TEXT[key];
        assert.ok(text && text.ES && text.EN, key);
    }
    for (const key of Object.keys(context.PAUSE_TEXT)) assert.ok(inPage.includes(key) || inCode.includes(key), `${key} is not used`);
    assert.ok(menu.includes('data-pause-text="fullscreenOn"') === false, 'the fullscreen button is written by updateSettingsUI');
});

test('a tab shows its page alone, and the menu remembers it', () => {
    const { context, stored, tabs, pages } = loadMenus();
    const game = new context.Game();
    game.pauseShowTab('sound');
    assert.deepEqual(tabs.filter((tab) => tab.classes.has('active')).map((tab) => tab.dataset.tab), ['sound']);
    assert.equal(tabs[2].attributes['aria-selected'], 'true');
    assert.equal(tabs[0].attributes['aria-selected'], 'false');
    assert.deepEqual(Object.keys(pages).filter((id) => pages[id].classes.has('active')), ['pause-tab-sound']);
    assert.equal(stored.get('minecloud-pause-tab'), 'sound');
    game.pauseShowTab('game', false);
    assert.equal(stored.get('minecloud-pause-tab'), 'sound', 'the first tab shown at start is not a choice');
});

// A game with only what the quality slider touches: the three modes, each as the real ones switch them
// (js/game/environment.js, js/game/ultra.js).
function qualityGame(context, { ultraFails = false } = {}) {
    const game = new context.Game();
    const log = [];
    Object.assign(game, {
        rtxModeEnabled: false, ultraModeEnabled: false, basicModeEnabled: false,
        stopMining() {}, resetMiningBlockVisual() {}, updateSettingsUI() { log.push('ui'); },
        applyBasicMode(enabled) {
            log.push(`basic ${enabled}`);
            if (enabled && this.rtxModeEnabled) this.applyRTXMode(false);
            this.basicModeEnabled = enabled;
        },
        applyRTXMode(enabled) {
            if (enabled && this.basicModeEnabled) this.applyBasicMode(false);
            log.push(`rtx ${enabled}`);
            if (!enabled && this.ultraModeEnabled) this.applyUltraMode(false);
            this.rtxModeEnabled = enabled;
        },
        async applyUltraMode(enabled) {
            if (enabled === this.ultraModeEnabled) return;
            if (enabled && ultraFails) return;
            log.push(`ultra ${enabled}`);
            if (enabled && !this.rtxModeEnabled) this.applyRTXMode(true);
            this.ultraModeEnabled = enabled;
        }
    });
    return { game, log };
}

test('the quality slider: basic, normal, RTX and ultra, each step switching only what it has to', async () => {
    const { context } = loadMenus();
    assert.deepEqual([...context.PAUSE_QUALITY_NAMES].map((key) => context.PAUSE_TEXT[key].ES), ['Básica', 'Normal', 'RTX', 'Ultra']);
    assert.match(menu, /id="settings-quality" type="range" min="0" max="3" step="1"/);
    const { game, log } = qualityGame(context);
    const steps = async (...levels) => {
        for (const level of levels) {
            await game.pauseSetQuality(level);
            assert.equal(game.pauseQualityLevel(), level);
        }
    };
    assert.equal(game.pauseQualityLevel(), 1, 'normal is where a new player starts');
    await steps(0, 1, 2, 3, 2, 1, 0);
    assert.deepEqual(log.filter((line) => line !== 'ui'),
        ['basic true', 'basic false', 'rtx true', 'ultra true', 'ultra false', 'rtx false', 'basic true']);
    log.length = 0;
    await steps(3);
    assert.deepEqual(log.filter((line) => line !== 'ui'), ['ultra true', 'basic false', 'rtx true'], 'straight from basic to ultra');
    log.length = 0;
    await steps(0);
    assert.deepEqual(log.filter((line) => line !== 'ui'), ['ultra false', 'rtx false', 'basic true'], 'and straight back');
    assert.ok(!game.rtxModeEnabled && !game.ultraModeEnabled && game.basicModeEnabled);

    const failing = qualityGame(context, { ultraFails: true });
    await failing.game.pauseSetQuality(3);
    assert.equal(failing.game.pauseQualityLevel(), 1, 'Ultra could not download its code: nothing changed');
    assert.equal(failing.log.at(-1), 'ui', 'and the slider is put back where the game is');
});

test('basic quality: fewer pixels than the screen, solid leaves, mirrors that only shine, and kept for next time', () => {
    const environment = readScript('game/environment.js');
    assert.match(environment, /const ENV_BASIC_PIXEL_RATIO = 0\.75;/);
    assert.match(environment, /if \(this\.basicModeEnabled && !this\.rtxModeEnabled\) return ENV_BASIC_PIXEL_RATIO;/);
    assert.match(environment, /applyRTXMode\(enabled\) \{\s+if \(enabled && this\.basicModeEnabled\) this\.applyBasicMode\(false\);/);
    assert.match(readScript('game/mirrors.js'), /const chosen = this\.basicModeEnabled \? \[\] :/);
    const game = readScript('game.js');
    assert.match(game, /basicModeEnabled: this\.basicPreferred/);
    assert.match(game, /else if \(this\.basicPreferred && !this\.rtxPreferred\) this\.applyBasicMode\(true\);/);
});

// js/world.js on its own, with a THREE that keeps what each material is made with.
function loadWorld() {
    class Material { constructor(params) { Object.assign(this, params); } }
    const THREE = new Proxy({ MeshLambertMaterial: Material, MeshStandardMaterial: Material, MeshBasicMaterial: Material, FrontSide: 'front', DoubleSide: 'double' },
        { get: (known, key) => (key in known ? known[key] : {}) });
    // A 2 by 1 canvas: one green pixel and one hole.
    const canvas = (pixels) => {
        const image = { data: Uint8ClampedArray.from(pixels) };
        return { width: 2, height: 1, getContext: () => ({ drawImage(source) { image.data.set(source.pixels); }, getImageData: () => image, putImageData() {} }), image, pixels };
    };
    const context = vm.createContext({ console, Math, Map, Set, THREE, document: { createElement: () => canvas([0, 0, 0, 0, 0, 0, 0, 0]) } });
    loadScripts(context, (file) => ['extensions.js', 'blockShapes.js', 'world.js'].includes(file));
    vm.runInContext('Object.assign(this, { WorldRenderer, worldSolidLeavesCanvas });', context);
    return { context, canvas };
}

test('solid leaves: the holes take the leaves\' own colour, darker, and the material cuts nothing out', () => {
    const { context, canvas } = loadWorld();
    const solid = context.worldSolidLeavesCanvas(canvas([100, 200, 60, 255, 0, 0, 0, 0]));
    assert.deepEqual([...solid.image.data], [100, 200, 60, 255, 55, 110, 33, 255]);

    const proto = context.WorldRenderer.prototype;
    const world = {
        blockTypes: { oak_leaves: { transparent: true }, tall_grass: { transparent: true, solid: false } },
        rtxModeEnabled: false, basicModeEnabled: false, textures: [],
        isAlphaCutoutType: proto.isAlphaCutoutType, isSolidLeaves: proto.isSolidLeaves,
        getTexture(faceSpec, kind, solidLeaves) { return { pattern: faceSpec.pattern, solid: Boolean(solidLeaves) }; }
    };
    const material = (type) => proto.createFaceMaterial.call(world, type, { pattern: type });
    const cut = material('oak_leaves');
    assert.deepEqual([cut.alphaTest, cut.side, cut.map.solid], [0.4, 'double', false], 'normal: leaves are cut out of their texture');
    world.basicModeEnabled = true;
    const leaves = material('oak_leaves');
    assert.deepEqual([leaves.alphaTest, leaves.transparent, leaves.side, leaves.map.solid], [0, false, 'front', true]);
    assert.equal(material('tall_grass').alphaTest, 0.4, 'only leaves: grass and flowers keep their shape');
    world.rtxModeEnabled = true;
    assert.equal(proto.isSolidLeaves.call(world, 'oak_leaves'), false, 'never with RTX');
});

test('basic quality brings a far render distance down to 3, and leaving it puts it back unless the player moved it', () => {
    const context = vm.createContext({ console, Math, JSON, window: { devicePixelRatio: 2 }, THREE: new Proxy({}, { get: () => function () {} }) });
    vm.runInContext('class Game {}', context);
    loadScripts(context, (file) => ['extensions.js', 'gameLang.js', 'game/environment.js'].includes(file));
    vm.runInContext('this.Game = Game;', context);
    const game = new context.Game();
    const saved = [];
    Object.assign(game, {
        rtxModeEnabled: false, basicModeEnabled: false, renderDistanceSetting: 5, camera: { position: {} },
        renderer: { setPixelRatio(ratio) { this.ratio = ratio; } },
        world: { setRenderDistance(distance) { this.distance = distance; }, setBasicMode(on) { this.basic = on; } },
        updateRTXStatus() {}, updateSettingsUI() {}, saveSettings() { saved.push(game.renderDistanceSetting); }
    });
    game.applyBasicMode(true);
    assert.deepEqual([game.renderDistanceSetting, game.world.distance, game.renderer.ratio, game.world.basic], [3, 3, 0.75, true]);
    assert.equal(saved.at(-1), 3, 'kept for next time');
    game.applyBasicMode(false);
    assert.deepEqual([game.renderDistanceSetting, game.world.distance, game.renderer.ratio], [5, 5, 1.25]);

    game.applyBasicMode(true);
    game.renderDistanceSetting = 4;
    game.applyBasicMode(false);
    assert.equal(game.renderDistanceSetting, 4, 'the player raised it in basic: left as it is');
    game.renderDistanceSetting = 2;
    game.applyBasicMode(true);
    assert.equal(game.renderDistanceSetting, 2, 'a nearer one is not raised');
    game.applyBasicMode(false);
    assert.equal(game.renderDistanceSetting, 2);
});
