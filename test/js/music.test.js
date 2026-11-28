// Node tests for the background music (js/game/music.js, js/game/music_tracks.js): which bed and layers each
// situation asks for, the random choice of takes, how a cave and a building are told from the open air, the
// pieces on disk, and, with a stand-in for Web Audio, that a bed waits for a new situation to settle, rests
// in silence after a piece ends and that layers come and go. Run with: node --test test/js/music.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { STATIC, loadScripts } = require('./support/game.js');

function loadMusic() {
    const context = vm.createContext({ console, Math, JSON, window: {}, document: {} });
    context.window.localStorage = { getItem: () => null, setItem() {} };
    vm.runInContext('class Game {}', context);
    loadScripts(context, (file) => ['extensions.js', 'gameLang.js', 'game/music_tracks.js', 'game/music.js'].includes(file));
    vm.runInContext(`Object.assign(this, { MUSIC_TRACKS, MUSIC_SETTLE_SECONDS, MUSIC_REST_SECONDS, MUSIC_FIRST_SECONDS,
        MUSIC_DANGER_RANGE, MUSIC_UNDERWATER_CUTOFF, MUSIC_HUSH_SECONDS, musicBedFor, musicLayersFor, musicPickTake, musicPlaceAt,
        setGameLang, Game });`, context);
    return context;
}

const music = loadMusic();

test('the bed follows the time of day in the open and the place under a roof', () => {
    assert.equal(music.musicBedFor('open', 0), 'day');
    assert.equal(music.musicBedFor('open', 0.25), 'day');
    assert.equal(music.musicBedFor('open', 0.51), 'day');
    assert.equal(music.musicBedFor('open', 0.6), 'night');
    assert.equal(music.musicBedFor('open', 0.97), 'night');
    assert.equal(music.musicBedFor('open', 0.99), 'day');
    assert.equal(music.musicBedFor('cave', 0.25), 'cave');
    assert.equal(music.musicBedFor('indoor', 0.75), 'indoor');
});

test('layers: rain outside caves and water, a monster louder the nearer, water under water', () => {
    const far = Infinity;
    const at = (facts) => ({ ...music.musicLayersFor({ place: 'open', raining: false, underwater: false, dangerDistance: far, ...facts }) });
    assert.deepEqual(at({}), { rain: 0, danger: 0, water: 0 });
    assert.equal(at({ raining: true }).rain, 1);
    assert.equal(at({ raining: true, place: 'cave' }).rain, 0);
    assert.equal(at({ raining: true, place: 'indoor' }).rain, 1);
    assert.deepEqual(at({ raining: true, underwater: true }), { rain: 0, danger: 0, water: 1 });
    const range = music.MUSIC_DANGER_RANGE;
    assert.equal(at({ dangerDistance: range + 1 }).danger, 0);
    const halfway = at({ dangerDistance: range / 2 }).danger;
    assert.ok(halfway > 0 && halfway < 1, String(halfway));
    assert.equal(at({ dangerDistance: range / 4 }).danger, 1);
});

test('a take is chosen at random among all of a situation, never the last one twice', () => {
    const takes = [{ file: 'a' }, { file: 'b' }, { file: 'c' }];
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
        const take = music.musicPickTake(takes, 'b');
        assert.notEqual(take.file, 'b');
        seen.add(take.file);
    }
    assert.deepEqual([...seen].sort(), ['a', 'c']);
    assert.equal(music.musicPickTake(takes, null, () => 0.9999).file, 'c');
    assert.equal(music.musicPickTake([{ file: 'only' }], 'only').file, 'only');
    assert.ok(music.musicPickTake([], null) === null);
});

// A little world: what is not set is air.
function world(cells) {
    const blocks = new Map(cells.map(([x, y, z, type]) => [`${x},${y},${z}`, type]));
    return (x, y, z) => blocks.get(`${x},${y},${z}`) || 'air';
}

test('a thick roof of rock is a cave, a thin roof with walls a building, the rest the open air', () => {
    assert.equal(music.musicPlaceAt(world([]), 0, 10, 0), 'open');

    const rock = [];
    for (let y = 12; y < 20; y++) rock.push([0, y, 0, y === 15 ? 'iron_ore' : 'stone']);
    assert.equal(music.musicPlaceAt(world(rock), 0, 10, 0), 'cave');

    const house = [[0, 13, 0, 'oak_planks'], [4, 10, 0, 'cobblestone'], [-4, 10, 0, 'cobblestone']];
    assert.equal(music.musicPlaceAt(world(house), 0, 10, 0), 'open', 'a roof on two walls is a porch');
    house.push([0, 10, 3, 'glass']);
    assert.equal(music.musicPlaceAt(world(house), 0, 10, 0), 'indoor', 'a window is a wall');

    const palace = [];
    for (let y = 14; y < 24; y++) palace.push([0, y, 0, 'quartz_block']);
    palace.push([6, 10, 0, 'quartz_block'], [-6, 10, 0, 'quartz_block'], [0, 10, 6, 'quartz_block'], [0, 10, -6, 'quartz_block']);
    assert.equal(music.musicPlaceAt(world(palace), 0, 10, 0), 'indoor', 'many floors of a building are not rock');

    const canopy = [[0, 14, 0, 'oak_leaves'], [0, 15, 0, 'birch_leaves'], [3, 10, 0, 'wood'], [-3, 10, 0, 'wood'], [0, 10, 3, 'wood']];
    assert.equal(music.musicPlaceAt(world(canopy), 0, 10, 0), 'open', 'leaves are no roof');
    assert.equal(music.musicPlaceAt(world([[0, 11, 0, 'water'], [0, 12, 0, 'water']]), 0, 10, 0), 'open');
});

test('every situation has takes, and every piece is on disk in both formats with nothing left over', () => {
    const tracks = JSON.parse(JSON.stringify(music.MUSIC_TRACKS));
    assert.deepEqual(Object.keys(tracks).sort(), ['cave', 'danger', 'day', 'indoor', 'night', 'rain', 'water']);
    const listed = new Set();
    for (const [situation, takes] of Object.entries(tracks)) {
        assert.ok(takes.length >= 2, `${situation}: ${takes.length} takes`);
        for (const take of takes) {
            assert.match(take.file, /^[a-z0-9_]+\.[0-9a-f]{8}$/, take.file);
            assert.ok(take.seconds > 30, `${take.file}: ${take.seconds} s`);
            for (const extension of ['webm', 'm4a']) listed.add(`${take.file}.${extension}`);
        }
    }
    const onDisk = new Set(fs.readdirSync(path.join(STATIC, 'music')));
    assert.deepEqual([...listed].filter((name) => !onDisk.has(name)), [], 'listed but missing');
    assert.deepEqual([...onDisk].filter((name) => !listed.has(name)), [], 'on disk but not listed');
});

// ---- Over time, with a stand-in for Web Audio and <audio> ----

function param(value = 0) {
    return {
        value,
        cancelScheduledValues() {}, setValueAtTime() {},
        linearRampToValueAtTime(level) { this.value = level; },
        setTargetAtTime(level) { this.value = level; }
    };
}
function node(extra = {}) {
    return { connect: (next) => next, disconnect() {}, ...extra };
}

function playingGame() {
    const started = [];
    const audio = {
        state: 'running', currentTime: 0, destination: node(),
        createGain: () => node({ gain: param(1) }),
        createBiquadFilter: () => node({ frequency: param(), Q: param() }),
        createMediaElementSource: (element) => node({ element })
    };
    music.Audio = class {
        constructor() { this.listeners = {}; started.push(this); }
        addEventListener(type, listener) { this.listeners[type] = listener; }
        play() { this.playing = true; return { catch() {} }; }
        pause() { this.playing = false; }
        removeAttribute() {} load() {}
        finish() { this.listeners.ended(); }
    };
    music.document = { hidden: false, createElement: () => ({ canPlayType: () => 'probably' }) };
    const game = new music.Game();
    Object.assign(game, { audioContext: audio, musicVolume: 0.5, musicEnabled: true, masterVolume: 1, camera: {}, world: {} });
    let facts = { place: 'open', timeOfDay: 0.1, raining: false, underwater: false, dangerDistance: Infinity };
    game.musicFacts = () => facts;
    const run = (seconds) => {
        for (let i = 0; i < seconds; i++) {
            audio.currentTime += 1;
            game.musicUpdate(1);
        }
    };
    const playing = () => started.filter((element) => element.playing).map((element) => element.src);
    return { game, audio, started, run, playing, set: (more) => { facts = { ...facts, ...more }; } };
}

test('the first bed comes after a short silence, from the takes of its situation, in Opus', () => {
    const { run, playing } = playingGame();
    run(Math.floor(music.MUSIC_FIRST_SECONDS[0]) - 1);
    assert.deepEqual(playing(), []);
    run(Math.ceil(music.MUSIC_FIRST_SECONDS[1]) + 1);
    const now = playing();
    assert.equal(now.length, 1);
    const dayFiles = music.MUSIC_TRACKS.day.map((take) => `music/${take.file}.webm`);
    assert.ok(dayFiles.includes(now[0]), now[0]);
});

test('a new place must settle before the bed follows it, and the old bed fades out', () => {
    const { game, run, playing, set } = playingGame();
    run(20);
    const dayBed = playing()[0];
    set({ place: 'cave' });
    run(music.MUSIC_SETTLE_SECONDS - 2);
    set({ place: 'open' });
    run(3);
    assert.deepEqual(playing(), [dayBed], 'a moment at a cave mouth changes nothing');
    set({ place: 'cave' });
    run(music.MUSIC_SETTLE_SECONDS + 1);
    const both = playing();
    assert.equal(both.length, 2, 'fading into each other');
    assert.ok(music.MUSIC_TRACKS.cave.some((take) => both.includes(`music/${take.file}.webm`)));
    run(15);
    assert.equal(playing().length, 1, 'the day bed has gone');
    assert.equal(game.musicBed.situation, 'cave');
});

test('after a bed plays to its end there is silence, then another take', () => {
    const { started, run, playing } = playingGame();
    run(20);
    const first = started.find((element) => element.playing);
    first.finish();
    run(2);
    assert.deepEqual(playing(), []);
    run(Math.ceil(music.MUSIC_REST_SECONDS[1]) + 1);
    assert.equal(playing().length, 1);
    assert.notEqual(playing()[0], first.src);
});

test('layers come with their situation and go with it; under water the rest is muffled', () => {
    const { game, run, playing, set } = playingGame();
    run(20);
    set({ raining: true, dangerDistance: 3 });
    run(1);
    const files = (situation) => music.MUSIC_TRACKS[situation].map((take) => `music/${take.file}.webm`);
    assert.ok(playing().some((src) => files('rain').includes(src)), 'rain');
    assert.ok(playing().some((src) => files('danger').includes(src)), 'danger');
    set({ raining: false, dangerDistance: Infinity, underwater: true });
    run(10);
    assert.ok(!playing().some((src) => files('rain').includes(src) || files('danger').includes(src)), 'gone');
    assert.ok(playing().some((src) => files('water').includes(src)), 'water');
    assert.equal(game.musicGraph.filter.frequency.value, music.MUSIC_UNDERWATER_CUTOFF);
    assert.equal(game.musicGraph.master.gain.value, 0.5);
    music.document.hidden = true;
    run(1);
    assert.equal(game.musicGraph.master.gain.value, 0, 'silent in a hidden tab');
});

test('turned off, everything playing fades out and is let go; turned on again, a short silence and then music', () => {
    const { game, started, run, playing, set } = playingGame();
    run(20);
    set({ raining: true });
    run(1);
    assert.equal(playing().length, 2, 'a bed and the rain');
    game.musicEnabled = false;
    run(Math.ceil(music.MUSIC_HUSH_SECONDS) + 2);
    assert.deepEqual(playing(), []);
    const before = started.length;
    run(60);
    assert.equal(started.length, before, 'nothing more is downloaded while it is off');
    game.musicEnabled = true;
    run(Math.floor(music.MUSIC_FIRST_SECONDS[0]) - 1);
    const rain = music.MUSIC_TRACKS.rain.map((take) => `music/${take.file}.webm`);
    assert.equal(playing().length, 1, 'the layer of what is happening comes back at once, the bed waits');
    assert.ok(rain.includes(playing()[0]));
    run(Math.ceil(music.MUSIC_FIRST_SECONDS[1]) + 1);
    assert.equal(playing().length, 2, 'the bed and the rain again');
});

// A page with the sound tab of the pause menu, for the music's controls.
function soundTab(saved) {
    const made = [];
    const element = (tag) => {
        const listeners = {};
        const node = {
            tag, children: [], classes: new Set(), textContent: '', disabled: false,
            classList: { toggle(name, on) { if (on) node.classes.add(name); else node.classes.delete(name); } },
            append(...children) { node.children.push(...children); },
            addEventListener(type, listener) { listeners[type] = listener; },
            fire(type) { listeners[type](); }
        };
        made.push(node);
        return node;
    };
    const tab = element('div');
    const stored = new Map(saved ? [['minecloud-music', JSON.stringify(saved)]] : []);
    music.window.localStorage = { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
    music.document = { getElementById: (id) => (id === 'pause-tab-sound' ? tab : null), createElement: element };
    const game = new music.Game();
    const settings = game.musicLoadSettings();
    Object.assign(game, { musicVolume: settings.volume, musicEnabled: settings.enabled });
    game.musicAddSetting();
    const byId = (id) => made.find((node) => node.id === id);
    return { game, tab, stored, toggle: byId('settings-music-toggle'), slider: byId('settings-music'), value: byId('settings-music-value') };
}

test('the sound tab turns the music on and off apart from its volume, in both languages, and the browser keeps both', () => {
    music.setGameLang('ES');
    const page = soundTab(null);
    assert.equal(page.tab.children[0], page.toggle, 'the button first, then the volume');
    assert.equal(page.toggle.textContent, 'Música: sí');
    assert.equal(page.value.textContent, '60%');
    page.toggle.fire('click');
    assert.equal(page.game.musicEnabled, false);
    assert.equal(page.toggle.textContent, 'Música: no');
    assert.ok(page.toggle.classes.has('off'));
    assert.equal(page.slider.disabled, true, 'its volume waits, untouched');
    assert.deepEqual(JSON.parse(page.stored.get('minecloud-music')), { volume: 0.6, enabled: false });

    const again = soundTab({ volume: 0.3, enabled: false });
    assert.equal(again.game.musicEnabled, false);
    assert.equal(again.value.textContent, '30%');
    again.toggle.fire('click');
    assert.equal(again.slider.disabled, false);
    assert.equal(again.game.musicVolume, 0.3, 'back on at the volume it had');
    music.setGameLang('EN');
    assert.equal(again.toggle.textContent, 'Music: on');
    music.setGameLang('ES');
});
