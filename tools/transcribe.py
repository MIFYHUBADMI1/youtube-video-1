"""Transcribe the voiceover MP3s into word-timed JSON for the visual timeline."""

import json
import pathlib
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "transcripts"


def decode(path: pathlib.Path) -> np.ndarray:
    """Decode to 16 kHz mono float32 via ffmpeg, sidestepping PyAV version drift."""
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(path),
         "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32)


def main() -> None:
    model = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)
    OUT.mkdir(parents=True, exist_ok=True)

    for audio in sorted(ROOT.glob("*.mp3")):
        print(f"--- {audio.name}", flush=True)
        segments, info = model.transcribe(
            decode(audio),
            language="en",
            word_timestamps=True,
            vad_filter=True,
            beam_size=5,
        )
        data = {"file": audio.name, "duration": info.duration, "segments": []}
        for seg in segments:
            data["segments"].append(
                {
                    "start": round(seg.start, 3),
                    "end": round(seg.end, 3),
                    "text": seg.text.strip(),
                    "words": [
                        {"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3)}
                        for w in (seg.words or [])
                    ],
                }
            )
            print(f"[{seg.start:7.2f}] {seg.text.strip()}", flush=True)

        dest = OUT / f"{audio.stem}.json"
        dest.write_text(json.dumps(data, indent=1))
        print(f"saved {dest.relative_to(ROOT)}", flush=True)


if __name__ == "__main__":
    sys.exit(main())
