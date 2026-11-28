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

// A game with only what the quality slider touches: the two modes, each as the real ones switch them.
function qualityGame(context, { ultraFails = false } = {}) {
    const game = new context.Game();
    const log = [];
    Object.assign(game, {
        rtxModeEnabled: false, ultraModeEnabled: false,
        stopMining() {}, resetMiningBlockVisual() {}, updateSettingsUI() { log.push('ui'); },
        applyRTXMode(enabled) {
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

test('the quality slider: normal, RTX and ultra, each step switching only what it has to', async () => {
    const { context } = loadMenus();
    assert.deepEqual([...context.PAUSE_QUALITY_NAMES], ['Normal', 'RTX', 'Ultra']);
    const { game, log } = qualityGame(context);
    assert.equal(game.pauseQualityLevel(), 0);
    await game.pauseSetQuality(1);
    assert.equal(game.pauseQualityLevel(), 1);
    await game.pauseSetQuality(2);
    assert.equal(game.pauseQualityLevel(), 2);
    await game.pauseSetQuality(1);
    assert.equal(game.pauseQualityLevel(), 1, 'down from ultra keeps RTX');
    await game.pauseSetQuality(0);
    assert.equal(game.pauseQualityLevel(), 0);
    await game.pauseSetQuality(2);
    assert.equal(game.pauseQualityLevel(), 2, 'straight from normal to ultra');
    await game.pauseSetQuality(0);
    assert.ok(!game.rtxModeEnabled && !game.ultraModeEnabled);
    assert.deepEqual(log.filter((line) => line !== 'ui'),
        ['rtx true', 'ultra true', 'ultra false', 'rtx false', 'ultra true', 'rtx true', 'ultra false', 'rtx false']);

    const failing = qualityGame(context, { ultraFails: true });
    await failing.game.pauseSetQuality(2);
    assert.equal(failing.game.pauseQualityLevel(), 0, 'Ultra could not download its code: nothing changed');
    assert.equal(failing.log.at(-1), 'ui', 'and the slider is put back where the game is');
});
