import argparse
import json
import os
import sys

from faster_whisper import WhisperModel


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    if not (args.audio or args.check or args.download):
        parser.error("Provide --audio, --check or --download")
    model_name = os.environ.get("WHISPER_MODEL", "base")
    model = WhisperModel(
        model_name,
        device="cpu",
        compute_type="int8",
        cpu_threads=2,
        local_files_only=not args.download,
    )
    if args.check or args.download:
        print(json.dumps({"ready": True, "model": model_name}))
        return
    segments, info = model.transcribe(
        args.audio, language="en", beam_size=3, vad_filter=True
    )
    if info.duration > 130:
        raise ValueError("Audio must be at most 130 seconds.")
    text = " ".join(segment.text.strip() for segment in segments).strip()
    if not text:
        raise ValueError("No speech detected. Please record again in a quiet room.")
    print(json.dumps({"text": text}, ensure_ascii=True))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, RuntimeError, OSError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
