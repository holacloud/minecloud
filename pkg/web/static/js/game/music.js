// Background music (js/game/music.js): calm ambient pieces made with Stable Audio 3 from the prompts of
// tools/music/, listed in js/game/music_tracks.js (written by tools/music/build.py), played by situation.
//
// It follows the idea of ambient music: as easy to ignore as to listen to. A bed is the music of where and
// when the player is (day, night, a cave, indoors), one of that situation's takes chosen at random; after a
// bed ends there is a rest of silence before the next, so that it never becomes a wall of sound. Layers
// sound over the bed while their situation lasts: rain, a hostile mob near (louder the nearer), being under
// water (which also muffles everything else through a low-pass filter).
//
// The player's situation is looked at once a second, not every frame. A new one must last some seconds
// before the bed follows it (walking past a cave mouth does not change the music), and then the old bed
// fades into the new. Pieces stream from <audio> elements into the Web Audio context of js/game/audio.js:
// decoded whole, three minutes of stereo would take some 70 MB each, too much for a tablet. In the sound tab of
// the pause menu it can be turned off (then nothing more is downloaded) and has a volume of its own, times the
// master volume; it is silent while the tab is hidden.

const MUSIC_BASE_URL = 'music/';                 // pkg/web/static/music/; a CDN later, if it ever moves
const MUSIC_STORAGE_KEY = 'minecloud-music';
const MUSIC_DEFAULT_VOLUME = 0.6;
const MUSIC_CHECK_SECONDS = 1;
const MUSIC_SETTLE_SECONDS = 6;                  // how long a new situation lasts before the bed follows it
const MUSIC_BED_FADE_SECONDS = 10;
const MUSIC_HUSH_SECONDS = 1.5;                 // the fade when the player turns the music off
const MUSIC_FIRST_SECONDS = [4, 12];             // silence before the first bed of a session
const MUSIC_REST_SECONDS = [25, 100];            // silence after a bed has played to its end
const MUSIC_LAYER_FADE_SECONDS = { rain: 6, danger: 2.5, water: 1.2 };
const MUSIC_LAYERS = ['rain', 'danger', 'water'];
const MUSIC_DANGER_RANGE = 20;                   // blocks from which a hostile mob is heard in the music
const MUSIC_UNDERWATER_CUTOFF = 650;             // Hz of the low-pass under water
const MUSIC_OPEN_CUTOFF = 20000;
const MUSIC_ROOF_REACH = 32;                     // blocks looked at above the player's head
const MUSIC_WALL_REACH = 10;                     // and to each side
const MUSIC_CAVE_ROOF = 5;                       // solid blocks above, most of them natural, make a cave
const MUSIC_NATURAL_BLOCKS = new Set(['stone', 'dirt', 'grass', 'sand', 'gravel', 'clay', 'moss', 'bedrock', 'snow', 'ice', 'sandstone']);

// The bed for a place ('cave', 'indoor' or 'open') at a time of day (timeOfDay: 0 dawn, 0.5 dusk).
function musicBedFor(place, timeOfDay) {
    if (place === 'cave' || place === 'indoor') return place;
    const t = ((timeOfDay % 1) + 1) % 1;
    return t >= 0.52 && t < 0.98 ? 'night' : 'day';
}

// How loud each layer should be (0 to 1). Rain is not heard in a cave nor under water; a hostile mob is
// heard from MUSIC_DANGER_RANGE blocks and fully from a third of that.
function musicLayersFor({ place, raining, underwater, dangerDistance }) {
    const near = 1 - dangerDistance / MUSIC_DANGER_RANGE;
    return {
        rain: raining && place !== 'cave' && !underwater ? 1 : 0,
        danger: near > 0 ? Math.min(1, near * 1.5) : 0,
        water: underwater ? 1 : 0
    };
}

// One take of a situation at random, never the one played last when there is another.
function musicPickTake(takes, lastFile, random = Math.random) {
    if (!takes || takes.length === 0) return null;
    const choices = takes.length > 1 ? takes.filter((take) => take.file !== lastFile) : takes;
    return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
}

// Whether a block keeps the sky off: leaves, water and air do not.
function musicShelters(type) {
    return Boolean(type) && type !== 'air' && type !== 'water' && !type.includes('leaves');
}

function musicIsNatural(type) {
    return MUSIC_NATURAL_BLOCKS.has(type) || type.endsWith('_ore');
}

// The place of a cell, from the blocks around it (typeAt(x, y, z) gives a block's name): 'cave' under a thick
// roof that is mostly rock and earth, 'indoor' under a roof with walls on three sides at least, else 'open'.
function musicPlaceAt(typeAt, x, y, z) {
    let roof = 0;
    let natural = 0;
    for (let dy = 1; dy <= MUSIC_ROOF_REACH; dy++) {
        const type = typeAt(x, y + dy, z);
        if (!musicShelters(type)) continue;
        roof++;
        if (musicIsNatural(type)) natural++;
    }
    if (roof === 0) return 'open';
    if (roof >= MUSIC_CAVE_ROOF && natural * 2 >= roof) return 'cave';
    let walls = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let step = 1; step <= MUSIC_WALL_REACH; step++) {
            if (musicShelters(typeAt(x + dx * step, y, z + dz * step))) {
                walls++;
                break;
            }
        }
    }
    return walls >= 3 ? 'indoor' : 'open';
}

function musicBetween([low, high], random = Math.random) {
    return low + random() * (high - low);
}

Object.assign(Game.prototype, {
    // { volume, enabled } as the player left them in this browser.
    musicLoadSettings() {
        const settings = { volume: MUSIC_DEFAULT_VOLUME, enabled: true };
        try {
            const saved = JSON.parse(window.localStorage.getItem(MUSIC_STORAGE_KEY) || 'null');
            if (saved && typeof saved.volume === 'number') settings.volume = Math.min(1, Math.max(0, saved.volume));
            if (saved && typeof saved.enabled === 'boolean') settings.enabled = saved.enabled;
        } catch (_error) {
            // Private mode or blocked storage: the defaults it is.
        }
        return settings;
    },

    musicSaveSettings() {
        try {
            window.localStorage.setItem(MUSIC_STORAGE_KEY, JSON.stringify({ volume: this.musicVolume, enabled: this.musicEnabled }));
        } catch (_error) {
            // Nothing to do: it lasts this session.
        }
    },

    // In the sound tab of the pause menu (pauseMenuTab, js/extensions.js), under the master volume: a button
    // that turns the music on and off, and its own volume, kept apart so that turning it back on finds it.
    musicAddSetting() {
        const tab = pauseMenuTab('sound');
        if (!tab) return;
        const toggle = document.createElement('button');
        toggle.id = 'settings-music-toggle';
        toggle.type = 'button';
        const row = document.createElement('div');
        row.className = 'pause-row';
        const label = document.createElement('label');
        label.htmlFor = 'settings-music';
        const name = document.createElement('span');
        const value = document.createElement('span');
        value.id = 'settings-music-value';
        label.append(name, ': ', value);
        const input = document.createElement('input');
        input.id = 'settings-music';
        input.type = 'range';
        input.min = '0';
        input.max = '1';
        input.step = '0.05';
        input.value = this.musicVolume.toFixed(2);
        row.append(label, input);
        tab.append(toggle, row);
        const show = () => {
            toggle.textContent = gameText(this.musicEnabled ? { ES: 'Música: sí', EN: 'Music: on' } : { ES: 'Música: no', EN: 'Music: off' });
            toggle.classList.toggle('off', !this.musicEnabled);
            name.textContent = gameText({ ES: 'Volumen de la música', EN: 'Music volume' });
            value.textContent = `${Math.round(this.musicVolume * 100)}%`;
            input.disabled = !this.musicEnabled;
        };
        toggle.addEventListener('click', () => {
            this.musicEnabled = !this.musicEnabled;
            show();
            this.musicSaveSettings();
        });
        input.addEventListener('input', () => {
            this.musicVolume = parseFloat(input.value);
            show();
            this.musicSaveSettings();
        });
        onGameLangChange(show);
        show();
    },

    // Opus where the browser plays it, AAC elsewhere (older Safari).
    musicFormat() {
        if (!this.musicExtension) {
            const probe = document.createElement('audio');
            const opus = probe && typeof probe.canPlayType === 'function' && probe.canPlayType('audio/webm; codecs="opus"');
            this.musicExtension = opus ? 'webm' : 'm4a';
        }
        return this.musicExtension;
    },

    // bus (beds, rain, danger) -> low-pass -> master -> speakers; the water layer goes straight to the master,
    // so that it is the one thing heard clearly under water.
    musicBuildGraph(audio) {
        const bus = audio.createGain();
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = MUSIC_OPEN_CUTOFF;
        filter.Q.value = 0.7;
        const master = audio.createGain();
        master.gain.value = 0;
        bus.connect(filter);
        filter.connect(master);
        master.connect(audio.destination);
        this.musicGraph = { bus, filter, master };
    },

    musicStartVoice(audio, take, level, fadeSeconds, destination) {
        const element = new Audio();
        element.crossOrigin = 'anonymous';
        element.preload = 'auto';
        element.src = `${MUSIC_BASE_URL}${take.file}.${this.musicFormat()}`;
        const source = audio.createMediaElementSource(element);
        const gain = audio.createGain();
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect(destination);
        const now = audio.currentTime;
        // `until`: if the piece never says it ended (it could not play, the tab slept), it is over anyway.
        const voice = { element, source, gain, file: take.file, ended: false, until: now + take.seconds + 30, level };
        const end = () => { voice.ended = true; };
        element.addEventListener('ended', end);
        element.addEventListener('error', end);
        const playing = element.play();
        if (playing && typeof playing.catch === 'function') playing.catch(end);
        this.musicFadeTo(voice, level, fadeSeconds, now);
        return voice;
    },

    musicFadeTo(voice, level, seconds, now) {
        const param = voice.gain.gain;
        param.cancelScheduledValues(now);
        param.setValueAtTime(param.value, now);
        param.linearRampToValueAtTime(level, now + Math.max(0.05, seconds));
        voice.level = level;
    },

    // Fades a voice out and lets it go once silent (musicReleaseFaded).
    musicFadeOut(voice, seconds, now) {
        this.musicFadeTo(voice, 0, seconds, now);
        voice.releaseAt = now + seconds + 0.2;
        this.musicFading.push(voice);
    },

    musicReleaseFaded(now) {
        if (this.musicFading.length === 0) return;
        this.musicFading = this.musicFading.filter((voice) => {
            if (now < voice.releaseAt) return true;
            this.musicRelease(voice);
            return false;
        });
    },

    musicRelease(voice) {
        voice.element.pause();
        voice.element.removeAttribute('src');
        voice.element.load();
        voice.source.disconnect();
        voice.gain.disconnect();
    },

    musicIsOver(voice, now) {
        return voice.ended || now > voice.until;
    },

    // Where and how the player is, for musicBedFor and musicLayersFor.
    musicFacts() {
        const position = this.camera.position;
        const x = Math.floor(position.x);
        const y = Math.floor(position.y);
        const z = Math.floor(position.z);
        const place = musicPlaceAt((bx, by, bz) => this.world.getBlockTypeAt(bx, by, bz), x, y, z);
        let nearest = Infinity;
        for (const mob of this.ambientMobs || []) {
            const data = mob.userData || {};
            if (!data.hostile || data.defeated || data.tamed) continue;
            const dx = mob.position.x - position.x;
            const dy = mob.position.y - position.y;
            const dz = mob.position.z - position.z;
            nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz);
        }
        return {
            place,
            timeOfDay: this.timeOfDay || 0,
            raining: this.weatherState === 'rain',
            underwater: typeof this.isCameraUnderwater === 'function' && this.isCameraUnderwater(),
            dangerDistance: Math.sqrt(nearest)
        };
    },

    musicUpdate(delta) {
        this.musicClock = (this.musicClock || 0) + delta;
        if (this.musicClock < MUSIC_CHECK_SECONDS) return;
        const elapsed = this.musicClock;
        this.musicClock = 0;
        const audio = this.audioContext;
        if (!audio || audio.state !== 'running' || !this.camera || !this.world) return;
        if (!this.musicGraph) {
            this.musicBuildGraph(audio);
            this.musicFading = [];
            this.musicLayerVoices = {};
            this.musicLast = {};
            this.musicRestUntil = audio.currentTime + musicBetween(MUSIC_FIRST_SECONDS);
        }
        if (!this.musicEnabled) {
            this.musicHush(audio.currentTime);
            return;
        }
        if (this.musicHushed) {
            // Back on: a short silence first, as at the start of a session.
            this.musicHushed = false;
            this.musicRestUntil = audio.currentTime + musicBetween(MUSIC_FIRST_SECONDS);
            this.musicRestFor = null;
        }
        this.musicTick(audio, this.musicFacts(), elapsed);
    },

    // Music turned off: whatever plays fades out in a moment and is let go, so nothing more is downloaded.
    musicHush(now) {
        this.musicHushed = true;
        if (this.musicBed) {
            this.musicFadeOut(this.musicBed.voice, MUSIC_HUSH_SECONDS, now);
            this.musicBed = null;
        }
        for (const name of MUSIC_LAYERS) {
            const voice = this.musicLayerVoices[name];
            if (voice) this.musicFadeOut(voice, MUSIC_HUSH_SECONDS, now);
            this.musicLayerVoices[name] = null;
        }
        this.musicReleaseFaded(now);
    },

    musicTick(audio, facts, elapsed) {
        const now = audio.currentTime;
        const hidden = typeof document === 'object' && document.hidden;
        const volume = hidden ? 0 : this.musicVolume * (this.masterVolume ?? 1);
        this.musicGraph.master.gain.setTargetAtTime(volume, now, 0.4);
        this.musicGraph.filter.frequency.setTargetAtTime(facts.underwater ? MUSIC_UNDERWATER_CUTOFF : MUSIC_OPEN_CUTOFF, now, 0.25);
        this.musicSteerBed(audio, musicBedFor(facts.place, facts.timeOfDay), elapsed, now);
        this.musicSteerLayers(audio, musicLayersFor(facts), now);
        this.musicReleaseFaded(now);
    },

    musicStartBed(audio, situation, now) {
        const take = musicPickTake(MUSIC_TRACKS[situation], this.musicLast[situation]);
        if (!take) return;
        this.musicLast[situation] = take.file;
        this.musicBed = { situation, voice: this.musicStartVoice(audio, take, 1, MUSIC_BED_FADE_SECONDS, this.musicGraph.bus) };
    },

    musicSteerBed(audio, wanted, elapsed, now) {
        if (wanted !== this.musicWanted) {
            this.musicWanted = wanted;
            this.musicWantedFor = 0;
        } else {
            this.musicWantedFor += elapsed;
        }
        const settled = this.musicWantedFor >= MUSIC_SETTLE_SECONDS;
        const bed = this.musicBed;
        if (bed && this.musicIsOver(bed.voice, now)) {
            this.musicRelease(bed.voice);
            this.musicBed = null;
            this.musicRestUntil = now + musicBetween(MUSIC_REST_SECONDS);
            this.musicRestFor = bed.situation;
            return;
        }
        if (bed) {
            if (bed.situation !== wanted && settled) {
                this.musicFadeOut(bed.voice, MUSIC_BED_FADE_SECONDS, now);
                this.musicStartBed(audio, wanted, now);
            }
            return;
        }
        // Resting: the silence is cut short only by a new place or time that has settled.
        const newSituation = this.musicRestFor && this.musicRestFor !== wanted && settled;
        if (now >= this.musicRestUntil || newSituation) this.musicStartBed(audio, wanted, now);
    },

    musicSteerLayers(audio, levels, now) {
        for (const name of MUSIC_LAYERS) {
            const level = levels[name];
            const fade = MUSIC_LAYER_FADE_SECONDS[name];
            let voice = this.musicLayerVoices[name];
            if (voice && this.musicIsOver(voice, now)) {
                // A layer's piece ended while its situation lasts: another one follows at once.
                this.musicRelease(voice);
                voice = null;
            }
            if (!voice && level > 0) {
                const take = musicPickTake(MUSIC_TRACKS[name], this.musicLast[name]);
                if (take) {
                    this.musicLast[name] = take.file;
                    const destination = name === 'water' ? this.musicGraph.master : this.musicGraph.bus;
                    voice = this.musicStartVoice(audio, take, level, fade, destination);
                }
            } else if (voice && level === 0) {
                this.musicFadeOut(voice, fade, now);
                voice = null;
            } else if (voice && Math.abs(voice.level - level) > 0.02) {
                this.musicFadeTo(voice, level, fade, now);
            }
            this.musicLayerVoices[name] = voice;
        }
    }
});

registerGameInit(function () {
    const settings = this.musicLoadSettings();
    this.musicVolume = settings.volume;
    this.musicEnabled = settings.enabled;
    this.musicAddSetting();
    // A browser lets sound start only after a click or a key: the first one wakes the audio of
    // js/game/audio.js even if nothing has made a sound yet.
    const wake = () => {
        if (typeof this.ensureAudio === 'function') this.ensureAudio();
        if (this.audioContext && this.audioContext.state === 'running') {
            document.removeEventListener('pointerdown', wake);
            document.removeEventListener('keydown', wake);
        }
    };
    document.addEventListener('pointerdown', wake, { passive: true });
    document.addEventListener('keydown', wake, { passive: true });
});

registerFrameUpdate(function (delta) {
    this.musicUpdate(delta);
});
