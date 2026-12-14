"""Check relative Markdown links and compact skill contracts; not semantic QA."""
from pathlib import Path
from urllib.parse import unquote
import re

root = Path(__file__).resolve().parents[1]
failures = []
for path in root.rglob("*.md"):
    if ".git" in path.parts:
        continue
    text = path.read_text(encoding="utf-8")
    for target in re.findall(r"\]\(([^\s)]+)\)", text):
        target = unquote(target.split("#")[0])
        if not target or re.match(r"^[a-z]+:", target, re.I):
            continue
        if "OWNER" in target or "PROJECT" in target:
            continue
        if not (path.parent / target).exists():
            failures.append(str(path.relative_to(root)) + " -> " + target)
for path in (root / "agent-skills").glob("*/SKILL.md"):
    text = path.read_text(encoding="utf-8")
    if len(text.splitlines()) >= 300:
        failures.append(str(path) + " exceeds compact skill limit")
    if not re.match(r"---\s*\nname: .+\ndescription: .+\n", text):
        failures.append(str(path) + " missing skill frontmatter")
if failures:
    raise SystemExit("\n".join(failures))
print("Relative documentation links and skill entry contracts checked")
