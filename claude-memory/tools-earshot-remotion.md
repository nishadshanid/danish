---
name: tools-earshot-remotion
description: earshot (audio "ears") + official Remotion plugin installed 2026-11-09; where they live, what was skipped
metadata:
  type: reference
---
Installed 2026-11-09 at user's request:
- Remotion plugin: `remotion@remotion` (marketplace remotion-dev/claude-code-plugin), user scope.
- earshot (Leonxlnx/earshot @4ac3d2a, MIT): venv `~/.local/share/earshot/venv` (CPU torch), source `~/.local/share/earshot/src`, wrapper `~/.local/bin/earshot` (puts project tools/ffmpeg on PATH), skill `~/.claude/skills/earshot`, models in `~/.cache/earshot/hf`. MCP server registered at user scope (`claude mcp add earshot ... -- ~/.local/bin/earshot mcp`, EARSHOT_THREADS=3); models stay loaded, prefer its tools over the CLI. Use it to check SFX sync/loudness instead of guessing how audio sounds.
- Reviewed and skipped: OneTake (non-commercial license, TTS, HTML engine), Claude Animation Base (p5.js/Clawd; guide worth borrowing ideas), HyperFrames, Lemo-Opuscar (AI footage).
