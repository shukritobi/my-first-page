from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

ALLOWED_PERMISSIONS = {
    "read_files",
    "write_files",
    "network",
    "exec",
}


@dataclass(frozen=True)
class SkillManifest:
    name: str
    version: str
    entrypoint: str
    permissions: tuple[str, ...]

    @staticmethod
    def from_file(path: Path) -> "SkillManifest":
        data = json.loads(path.read_text(encoding="utf-8"))

        required = {"name", "version", "entrypoint", "permissions"}
        missing = required.difference(data.keys())
        if missing:
            raise ValueError(f"Manifest missing required fields: {sorted(missing)}")

        perms = tuple(data["permissions"])
        unknown = [p for p in perms if p not in ALLOWED_PERMISSIONS]
        if unknown:
            raise ValueError(f"Manifest contains unknown permissions: {unknown}")

        return SkillManifest(
            name=str(data["name"]),
            version=str(data["version"]),
            entrypoint=str(data["entrypoint"]),
            permissions=perms,
        )
