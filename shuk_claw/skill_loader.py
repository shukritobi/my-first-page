from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

from .skill_manifest import SkillManifest


class SkillLoader:
    def __init__(self, skills_dir: Path) -> None:
        self.skills_dir = skills_dir

    def list_skills(self) -> list[SkillManifest]:
        manifests: list[SkillManifest] = []
        if not self.skills_dir.exists():
            return manifests

        for manifest_path in sorted(self.skills_dir.glob("*/manifest.json")):
            manifests.append(SkillManifest.from_file(manifest_path))
        return manifests

    def load(self, skill_name: str) -> tuple[SkillManifest, ModuleType]:
        manifest_path = self.skills_dir / skill_name / "manifest.json"
        if not manifest_path.exists():
            raise FileNotFoundError(f"Skill not found: {skill_name}")

        manifest = SkillManifest.from_file(manifest_path)
        entrypoint_path = self.skills_dir / skill_name / manifest.entrypoint
        if not entrypoint_path.exists():
            raise FileNotFoundError(
                f"Entrypoint for skill '{skill_name}' not found: {entrypoint_path}"
            )

        spec = importlib.util.spec_from_file_location(
            f"shuk_claw_skill_{skill_name}",
            entrypoint_path,
        )
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Could not create import spec for skill '{skill_name}'")

        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return manifest, module
