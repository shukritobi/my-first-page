from __future__ import annotations

import argparse
import json

from .config import RuntimeConfig
from .skill_loader import SkillLoader


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="shuk-claw")
    parser.add_argument("--list-skills", action="store_true", help="List installed skills")
    parser.add_argument("--run-skill", type=str, help="Run a specific skill by name")
    parser.add_argument("--input", type=str, default="", help="Input string for skill")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    loader = SkillLoader(RuntimeConfig().skills_dir)

    if args.list_skills:
        manifests = loader.list_skills()
        payload = [
            {
                "name": m.name,
                "version": m.version,
                "permissions": list(m.permissions),
            }
            for m in manifests
        ]
        print(json.dumps(payload, indent=2))
        return 0

    if args.run_skill:
        manifest, module = loader.load(args.run_skill)
        run = getattr(module, "run", None)
        if run is None:
            raise AttributeError(f"Skill '{manifest.name}' does not expose a run(input_text) function")

        result = run(args.input)
        print(json.dumps({"skill": manifest.name, "result": result}, indent=2))
        return 0

    print("No action selected. Use --list-skills or --run-skill.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
