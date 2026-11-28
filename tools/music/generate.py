"""Generate candidates of one background-music track with Stable Audio 3 Medium.

The tracks and their prompts are in tools/music/tracks.json. Each run makes a few takes of the tracks it is given, each from
its own seed, to be listened to and chosen from before the next track is made. Candidates go to
data/music/candidates/<track>/ (data/ is never committed): a WAV to keep and an Opus copy to listen to anywhere.

It runs with the Python of a Stable Audio 3 checkout (https://github.com/Stability-AI/stable-audio-3), whose
licence (the Stability AI Community License) is accepted on Hugging Face by whoever downloads the weights:

    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generate.py day_1
    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generate.py day_1 --seeds 7 8 --seconds 120
    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generate.py night_1 rain_1    (or all)
    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generate.py day_1 --like data/music/candidates/day_1/day_1_s101.wav --change 0.6
    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generate.py all --catalogue tools/music/styles.json --seeds 101 102

The library's own loader reads the 9 GB checkpoint into memory twice before moving it to the GPU. This one builds
the model on the GPU and copies the weights in one tensor at a time, so it needs little more RAM than the text
encoder.
"""

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

import torch
import torchaudio
from safetensors import safe_open

from stable_audio_3 import StableAudioModel
from stable_audio_3.factory import create_diffusion_cond_from_config
from stable_audio_3.model_configs import all_models

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE = ROOT / "tools" / "music" / "tracks.json"
MUSIC = ROOT / "data" / "music"


def model_key(key, model_keys):
    """The name a checkpoint tensor has in the model (stable_audio_3/loading_utils.py, remap_state_dict_keys)."""
    if key in model_keys:
        return key
    parts = key.split(".")
    for i in range(1, len(parts)):
        candidate = ".".join(parts[:i]) + "." + ".".join(parts[i + 1:])
        if candidate in model_keys:
            return candidate
    return None


def load_medium():
    config_path, ckpt_path = all_models["medium"].resolve()
    with open(config_path) as f:
        config = json.load(f)
    with torch.device("cuda"):
        model = create_diffusion_cond_from_config(config)
    model.eval().requires_grad_(False).to(torch.float16)
    torch.cuda.empty_cache()

    state = model.state_dict()
    copied, skipped = 0, []
    with safe_open(ckpt_path, framework="pt", device="cuda") as f:
        for key in f.keys():
            target = model_key(key, state)
            tensor = f.get_tensor(key)
            if target is None or state[target].shape != tensor.shape:
                skipped.append(key)
            else:
                state[target].copy_(tensor)
                copied += 1
            del tensor
    missing = len(state) - copied
    print(f"weights: {copied} copied, {len(skipped)} skipped, {missing} of the model's left as built", flush=True)
    if skipped:
        print("  skipped:", ", ".join(skipped[:8]), "..." if len(skipped) > 8 else "", flush=True)
    model.use_lora = False
    model.lora_names = []
    return StableAudioModel(model, config, "cuda", True)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("tracks", nargs="+", help="ids of tracks in tools/music/tracks.json, or 'all'")
    parser.add_argument("--catalogue", default=str(CATALOGUE),
                        help="tracks.json (takes go to data/music/candidates/) or another, such as styles.json "
                             "(to data/music/<its name>/)")
    parser.add_argument("--seeds", type=int, nargs="+", default=[101, 102, 103])
    parser.add_argument("--seconds", type=float, help="length, instead of each track's own")
    parser.add_argument("--steps", type=int, default=8)
    parser.add_argument("--like", help="a chosen take (a .wav) to make variations of: same sound and mood, other notes")
    parser.add_argument("--change", type=float, default=0.7,
                        help="with --like, how much of it changes: 0.5 keeps its melody, 0.9 keeps little but its colour")
    args = parser.parse_args()

    path = Path(args.catalogue)
    catalogue = json.loads(path.read_text())
    args.out = MUSIC / ("candidates" if path.resolve() == CATALOGUE else path.stem)
    by_id = {t["id"]: t for t in catalogue["tracks"]}
    ids = list(by_id) if args.tracks == ["all"] else args.tracks
    unknown = [i for i in ids if i not in by_id]
    if unknown:
        sys.exit(f"no track {', '.join(unknown)}; there are: {', '.join(by_id)}")

    started = time.time()
    model = load_medium()
    print(f"model ready in {time.time() - started:.0f} s, {torch.cuda.memory_allocated() / 1e9:.1f} GB on the GPU", flush=True)
    for track_id in ids:
        make_takes(model, catalogue, by_id[track_id], args)


def make_takes(model, catalogue, track, args):
    prompt = f"{catalogue['common']} {track['prompt']}"
    seconds = args.seconds or track["seconds"]
    folder = args.out / track["id"]
    folder.mkdir(parents=True, exist_ok=True)
    rate = model.model.sample_rate
    like, prefix = {}, ""
    if args.like:
        waveform, like_rate = torchaudio.load(args.like)
        like = {"init_audio": (like_rate, waveform), "init_noise_level": args.change}
        seconds = args.seconds or waveform.shape[-1] / like_rate
        prefix = f"{Path(args.like).stem}_like{round(args.change * 100)}_"
    for seed in args.seeds:
        started = time.time()
        # sample_size is only a ceiling (120 s unless given), the length itself comes from duration.
        audio = model.generate(prompt=prompt, duration=seconds, steps=args.steps, seed=seed,
                               sample_size=int((seconds + 12) * rate), **like)
        audio = audio[0].float().cpu()
        peak = audio.abs().max().item()
        if peak > 0.98:
            audio = audio * (0.98 / peak)
        name = f"{prefix}{track['id']}_s{seed}" if not prefix else f"{prefix}s{seed}"
        wav = folder / f"{name}.wav"
        torchaudio.save(str(wav), audio, rate)
        (folder / f"{name}.txt").write_text(json.dumps({"track": track["id"], "seed": seed, "seconds": seconds,
                                                         "steps": args.steps, "prompt": prompt,
                                                         "like": args.like, "change": args.change if args.like else None}, indent=2) + "\n")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-c:a", "libopus", "-b:a", "128k",
                        str(folder / f"{name}.ogg")], check=True)
        print(f"{wav.relative_to(ROOT)}: {audio.shape[-1] / rate:.0f} s, peak {peak:.2f}, "
              f"made in {time.time() - started:.1f} s", flush=True)


if __name__ == "__main__":
    main()
