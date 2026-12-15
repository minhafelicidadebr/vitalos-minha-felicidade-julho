"""Verifica as skills de projeto sem login, inferência ou escrita no repositório."""
from pathlib import Path
import hashlib
import json
import os
import signal
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
skills = root / ".agents/skills"
manifest = json.loads((root / "docs/vitalos/ecc/manifest.json").read_text())
expected = set(manifest["skills"])
if len(expected) != 8:
    raise SystemExit("Manifesto ECC incompleto")
for name, refs in manifest["skills"].items():
    directory = skills / name
    for rel in ["SKILL.md", *refs]:
        path = directory / rel
        if path.resolve() != path or not path.is_file() or path.stat().st_mode & 0o111:
            raise SystemExit(f"Arquivo inválido ou executável em {path}")
        if rel in refs and hashlib.sha256(path.read_bytes()).hexdigest() != refs[rel]:
            raise SystemExit(f"Referência ECC alterada em {path}")
    files = {str(p.relative_to(directory)) for p in directory.rglob("*") if not p.is_dir()}
    if files != {"SKILL.md", *refs}:
        raise SystemExit(f"Conteúdo inesperado em {directory}")

tour = json.loads((root / ".tours/central-mete.tour").read_text())
for step in tour["steps"]:
    path = (root / step["file"]).resolve()
    if not path.is_relative_to(root / "src") or not 1 <= step["line"] <= len(path.read_text().splitlines()):
        raise SystemExit(f"Passo inválido em {path}")

# JSON-RPC local. Somente inicialização e leitura do catálogo.
with tempfile.TemporaryDirectory() as home:
    messages = [
        {"id": 1, "method": "initialize", "params": {"clientInfo": {"name": "vitalos-check", "version": "1.0.0"}}},
        {"method": "initialized", "params": {}},
        {"id": 2, "method": "skills/list", "params": {"cwds": [str(root)], "forceReload": True}},
    ]
    proc = subprocess.Popen(["codex", "app-server"], cwd=root,
                            env={**os.environ, "CODEX_HOME": home}, text=True,
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    def timeout(*_):
        raise TimeoutError("Sem resposta do Codex")
    signal.signal(signal.SIGALRM, timeout)
    signal.alarm(20)
    try:
        for msg in messages:
            print(json.dumps(msg), file=proc.stdin, flush=True)
            if "id" in msg:
                for line in proc.stdout:
                    reply = json.loads(line)
                    if reply.get("id") == msg["id"]:
                        break
                else:
                    raise SystemExit("Codex encerrou sem responder")
    finally:
        signal.alarm(0)
        proc.terminate()
        proc.wait(timeout=5)
    data = reply.get("result", {}).get("data", [])
    if len(data) != 1 or data[0].get("errors"):
        raise SystemExit("Falha na descoberta de skills do Codex")
    found = {s["name"] for s in data[0]["skills"] if s["scope"] == "repo" and s["enabled"]
             and Path(s["path"]) == skills / s["name"] / "SKILL.md"}
    if expected - found:
        raise SystemExit(f"Skills ausentes ou desabilitadas: {sorted(expected - found)}")
    print("Codex OK ·", ", ".join(sorted(expected)))
