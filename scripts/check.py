"""Checks that the skill stays valid and portable. Standard library only."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL = ROOT / "skills" / "pick-ui"
MARKER = "<!-- ============ FILL IN BELOW ============ -->"
errors = []


def read(path):
    return path.read_text(encoding="utf-8")


def check(ok, message):
    if not ok:
        errors.append(message)


text = read(SKILL / "SKILL.md")
match = re.match(r"---\n(.*?)\n---\n", text, re.S)
check(match, "SKILL.md: missing frontmatter")
fields = dict(
    line.split(": ", 1) for line in (match.group(1) if match else "").splitlines() if ": " in line
)
name = fields.get("name", "")
check(name == SKILL.name, "SKILL.md: name must match the folder name")
check(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) and len(name) <= 64, "SKILL.md: invalid name")
check(0 < len(fields.get("description", "")) <= 1024, "SKILL.md: description must be 1 to 1024 characters")
check(": " not in fields.get("description", ""), "SKILL.md: unquoted ': ' in description breaks YAML")
check(fields.get("license") == "MIT", "SKILL.md: license must be MIT")
check(len(text.splitlines()) < 500, "SKILL.md: keep it under 500 lines")

for ref in re.findall(r"`((?:references|templates|scripts)/[\w.-]+)`", text):
    check((SKILL / ref).is_file(), f"SKILL.md: missing file {ref}")

check(read(ROOT / "LICENSE") == read(SKILL / "LICENSE"), "skill LICENSE differs from root LICENSE")

for path in (ROOT / ".claude-plugin").glob("*.json"):
    try:
        json.loads(read(path))
    except ValueError as error:
        errors.append(f"{path.name}: {error}")


def shell(path):
    """The page around the options: everything but the filled-in part and the title."""
    page = read(path)
    check(MARKER in page and "<script>\nconst TITLE" in page, f"{path.name}: markers missing")
    top = page.split(MARKER)[0]
    script = page[page.find("<script>\nconst TITLE"):]
    return top + re.sub(r"const TITLE = .*", "", script)


template = shell(SKILL / "templates" / "options.html")
for example in (ROOT / "examples").glob("*/options.html"):
    check(shell(example) == template, f"{example.parent.name}: page shell differs from the template")

for doc in ROOT.glob("*.md"):
    for link in re.findall(r"\]\((?!https?:|#)([^)]+)\)", read(doc)):
        check((ROOT / link).exists(), f"{doc.name}: broken link {link}")

print("\n".join(errors) or "All checks passed.")
sys.exit(1 if errors else 0)
