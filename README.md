# shuk-claw

`shuk-claw` is a local-first, security-focused AI agent project for Windows PCs.

This repository now starts a fresh implementation focused on:

- Running fully local on a single machine
- Installing and running small "skills"
- Enforcing strict capability permissions per skill
- Keeping logs and deny-by-default behavior

## Project status

This is an initial scaffold with:

- A CLI entrypoint
- Skill manifest validation
- A safe local skill loader
- A sample `echo` skill

## Quick start

1. Install Python 3.11+
2. (Optional) create a virtual env
3. Run:

```bash
python -m shuk_claw.main --list-skills
python -m shuk_claw.main --run-skill echo --input "hello from shuk-claw"
```

## Security model (MVP)

- Skills are installed from local filesystem only
- Every skill must include a `manifest.json`
- Manifest permissions are validated and restricted to a known allowlist
- Dangerous capabilities are deny-by-default
- Unknown permissions are rejected at load time

## Next milestones

- Add signature verification for skill packages
- Add isolated skill execution sandbox (process/container)
- Add optional local LLM integration (Ollama/llama.cpp)
- Add audited action log with hash chaining

## Repository layout

- `shuk_claw/` core runtime code
- `skills/` local skills
- `pyproject.toml` project metadata
