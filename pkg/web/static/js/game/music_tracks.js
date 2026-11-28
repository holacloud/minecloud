// The pieces of background music the game plays (js/game/music.js), by situation. Written by
// tools/music/build.py from tools/music/game_music.json: change that list and run it, never this file.
// Each piece is in pkg/web/static/music/ twice, <file>.webm (Opus) and <file>.m4a (AAC), and lasts
// `seconds`. Beds are the music of a place and time; rain, danger and water sound over them.
const MUSIC_TRACKS = {
    day: [
        { file: 'amb_day_s101.d6973946', seconds: 180.0 },
        { file: 'amb_day_s102.e8a90e5a', seconds: 180.0 },
        { file: 'amb_day_s103.3389cdff', seconds: 178.0 },
        { file: 'amb_day_harp_s101.cd8e3822', seconds: 171.2 },
        { file: 'amb_day_harp_s102.8a34e50c', seconds: 180.0 },
        { file: 'amb_day_harp_s103.6b2d150b', seconds: 179.3 },
    ],
    night: [
        { file: 'amb_night_s101.6530dd28', seconds: 180.0 },
        { file: 'amb_night_s102.a78d4de0', seconds: 180.0 },
        { file: 'amb_night_s103.384fb36a', seconds: 180.0 },
    ],
    cave: [
        { file: 'amb_cave_s101.442cd44d', seconds: 170.8 },
        { file: 'amb_cave_s102.68270c0b', seconds: 177.8 },
        { file: 'amb_cave_s103.86664cc4', seconds: 178.0 },
    ],
    indoor: [
        { file: 'amb_palace_s101.256d5205', seconds: 170.3 },
        { file: 'amb_palace_s102.53345716', seconds: 179.4 },
        { file: 'amb_palace_s103.481df4f5', seconds: 178.1 },
    ],
    rain: [
        { file: 'amb_rain_s101.6f661746', seconds: 109.6 },
        { file: 'amb_rain_s102.d4b173ec', seconds: 107.2 },
        { file: 'amb_rain_s103.3310f186', seconds: 116.4 },
    ],
    danger: [
        { file: 'amb_danger_s101.dcb03f1f', seconds: 89.8 },
        { file: 'amb_danger_s102.b07c79c2', seconds: 89.3 },
        { file: 'amb_danger_s103.4606480c', seconds: 90.0 },
    ],
    water: [
        { file: 'amb_water_s101.811dde5d', seconds: 119.4 },
        { file: 'amb_water_s102.e8ca1b26', seconds: 120.0 },
        { file: 'amb_water_s103.12fba2b8', seconds: 118.9 },
    ],
};
