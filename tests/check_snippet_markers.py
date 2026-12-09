#!/usr/bin/env python3
"""PR check: find code tabs that FilteredTextBlock would render blank or wrong.

FilteredTextBlock (src/components/Documentation/FilteredTextBlock.js) keeps the lines
between the first line containing `startMarker` and the next line containing
`endMarker`, matching by plain substring. A missing marker renders an empty tab and
the build stays green, so this script emulates the component over every page in
`docs/` and every MDX partial those pages import.

Errors (exit 1):
  - the `text={...}` variable does not resolve to an existing imported file
  - the start marker is not in the source file
  - the marked region has no non-blank line

Warnings (exit 0):
  - the start marker is a prefix of another marker line, so extra code is spliced in
  - the end marker is not in the source file (except `endMarker="END-OF-FILE"`)

Known errors are listed in tests/snippet_markers_allowlist.txt as `<file> <startMarker>`.
An allowlisted entry that no longer fails is an error, so the list can only shrink.

Usage:

    python3 tests/check_snippet_markers.py
"""
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWLIST = os.path.join(ROOT, "tests", "snippet_markers_allowlist.txt")
END_OF_FILE = "END-OF-FILE"

IMPORT_RE = re.compile(
    r"^[ \t]*import\s+([A-Za-z_$][\w$]*)\s+from\s+['\"]([^'\"]+)['\"]\s*;?\s*$", re.M
)
ATTR_RE = re.compile(r"([A-Za-z_][\w-]*)\s*=\s*(?:\"([^\"]*)\"|'([^']*)'|\{([^{}]*)\})")


def read(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read()


def rel(path):
    return os.path.relpath(path, ROOT)


def blank_out(text):
    return re.sub(r"[^\n]", " ", text)


def mask_mdx(text):
    """Blank frontmatter, comments and fenced code, keeping offsets and line numbers."""
    m = re.match(r"---\n.*?\n---\n", text, re.S)
    if m:
        text = blank_out(m.group(0)) + text[m.end():]
    text = re.sub(r"\{/\*.*?\*/\}|<!--.*?-->", lambda m: blank_out(m.group(0)), text, flags=re.S)
    out, fence = [], None
    for line in text.split("\n"):
        s = line.strip()
        if fence is None:
            fm = re.match(r"(`{3,}|~{3,})", s)
            if fm:
                fence = fm.group(1)
            out.append(blank_out(line) if fm else line)
        else:
            out.append(blank_out(line))
            if s.startswith(fence) and s.strip("`~") == "":
                fence = None
    return "\n".join(out)


def resolve_import(spec, from_file):
    """Return (is_raw, absolute path or None) for an import specifier."""
    raw = spec.startswith("!!raw-loader!")
    spec = spec.replace("!!raw-loader!", "").replace("\\_", "_")
    if spec.startswith("@site/"):
        path = os.path.join(ROOT, spec[len("@site/"):])
    elif spec.startswith("/"):
        path = os.path.join(ROOT, spec.lstrip("/"))
    elif spec.startswith(("./", "../")):
        path = os.path.join(os.path.dirname(from_file), spec)
    else:
        return raw, None
    return raw, os.path.normpath(path)


def tag_end(text, start):
    """Index just past the `>` that closes the JSX tag opened at `start`."""
    depth, quote = 0, None
    for i in range(start, len(text)):
        c = text[i]
        if quote:
            if c == quote:
                quote = None
        elif c in "\"'`":
            quote = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
        elif c == ">" and depth <= 0:
            return i + 1
    return len(text)


def parse_attrs(tag):
    attrs = {}
    for m in ATTR_RE.finditer(tag):
        if m.group(2) is not None or m.group(3) is not None:
            attrs[m.group(1)] = m.group(2) if m.group(2) is not None else m.group(3)
        else:
            expr = m.group(4).strip()
            lit = re.fullmatch(r"([\"'`])(.*)\1", expr, re.S)
            attrs[m.group(1)] = lit.group(2) if lit else {"expr": expr}
    return attrs


def extract(source, start, end, include_start=False):
    """Emulate FilteredTextBlock: return the rendered lines and the start-marker hit count."""
    out, within, hits = [], False, 0
    for line in source.split("\n"):
        if start in line or "START-ANY" in line:
            hits += start in line
            within = True
            if include_start:
                out.append(line)
        elif end in line or "END-ANY" in line:
            within = False
        elif within:
            out.append(line)
    return out, hits


def check_block(path, line, attrs, imports, sources):
    """Return a list of (level, path, line, start marker, message) for one block."""
    var = attrs.get("text", {}).get("expr") if isinstance(attrs.get("text"), dict) else None
    start = attrs.get("startMarker") if isinstance(attrs.get("startMarker"), str) else "undefined"
    end = attrs.get("endMarker") if isinstance(attrs.get("endMarker"), str) else "undefined"

    def finding(level, msg):
        return (level, rel(path), line, start, msg)

    src = imports.get(var, (False, None))[1] if var else None
    if not src or not os.path.isfile(src):
        return [finding("error", f"text={{{var}}} does not resolve to an existing imported file")]
    if src not in sources:
        sources[src] = read(src)
    source = sources[src]
    out, hits = extract(source, start, end, attrs.get("includeStartMarker") == "true")
    if hits == 0 and "START-ANY" not in source:
        return [finding("error", f"start marker {start!r} not found in {rel(src)}, the tab renders empty")]
    if not any(l.strip() for l in out):
        return [finding("error", f"start marker {start!r} in {rel(src)} selects no code, the tab renders empty")]

    found = []
    exact = re.compile(re.escape(start) + r"(?![\w-])")
    longer = [i + 1 for i, l in enumerate(source.split("\n")) if start in l and not exact.search(l)]
    if longer and hits > 1:
        lines = ",".join(map(str, longer[:5]))
        found.append(finding("warning", f"start marker {start!r} is a prefix of other markers in {rel(src)} (lines {lines}), their code is spliced in"))
    if end != END_OF_FILE and end not in source and "END-ANY" not in source:
        found.append(finding("warning", f"end marker {end!r} not found in {rel(src)}, the tab renders to the end of the file"))
    return found


def check_file(path, sources):
    text = read(path)
    masked = mask_mdx(text)
    imports = {m.group(1): resolve_import(m.group(2), path) for m in IMPORT_RE.finditer(masked)}
    findings = []
    for m in re.finditer(r"<FilteredTextBlock\b", masked):
        attrs = parse_attrs(masked[m.start():tag_end(masked, m.start())])
        findings += check_block(path, text.count("\n", 0, m.start()) + 1, attrs, imports, sources)
    partials = [p for raw, p in imports.values() if not raw and p and re.search(r"\.mdx?$", p)]
    return findings, partials


def pages():
    for dirpath, dirnames, filenames in os.walk(os.path.join(ROOT, "docs")):
        dirnames[:] = sorted(d for d in dirnames if not d.startswith("_"))
        for f in sorted(filenames):
            if f.endswith((".md", ".mdx")) and not f.startswith("_"):
                yield os.path.join(dirpath, f)


def load_allowlist():
    """Map (file, start marker) to its line number in the allowlist."""
    entries = {}
    if os.path.isfile(ALLOWLIST):
        for n, line in enumerate(read(ALLOWLIST).splitlines(), 1):
            if line.strip() and not line.startswith("#"):
                path, marker = line.split(" ", 1)
                entries[(path, marker.strip())] = n
    return entries


def report(level, path, line, msg):
    if os.environ.get("GITHUB_ACTIONS") == "true":
        print(f"::{level} file={path},line={line}::{msg}")
    else:
        print(f"{path}:{line}: {level}: {msg}")


def main():
    t0 = time.monotonic()
    sources, seen, findings = {}, set(), []
    queue = list(pages())
    while queue:
        path = queue.pop()
        if path in seen or not os.path.isfile(path):
            continue
        seen.add(path)
        found, partials = check_file(path, sources)
        findings += found
        queue += partials

    allow = load_allowlist()
    errors = warnings = allowed = 0
    failing = set()
    for level, path, line, marker, msg in sorted(set(findings), key=lambda f: (f[1], f[2], f[4])):
        if level == "error" and (path, marker) in allow:
            failing.add((path, marker))
            allowed += 1
            continue
        report(level, path, line, msg)
        errors += level == "error"
        warnings += level == "warning"
    for path, marker in sorted(allow.keys() - failing):
        report("error", rel(ALLOWLIST), allow[(path, marker)], f"{path} {marker!r} no longer fails, remove it from the allowlist")
        errors += 1

    print(f"Checked {len(seen)} files and {len(sources)} snippet sources in {time.monotonic() - t0:.1f}s: "
          f"{errors} errors, {warnings} warnings, {allowed} allowlisted errors.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
