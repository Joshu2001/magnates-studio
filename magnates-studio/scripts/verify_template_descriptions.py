"""Verification loop for all template descriptions (visible & hidden) and card display."""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_all_templates_via_node():
    node_script = r"""
const fs = require('fs');
const vm = require('vm');

const app = fs.readFileSync('public/js/app.js', 'utf8');
const s = app.indexOf('const EFFECT_TEMPLATES_DATA = [');
const e = app.indexOf('\n];', s) + 3;
const fs2 = app.indexOf('function formatBeginnerDescription');
const fe2 = app.indexOf('\nwindow.isOverlayTemplate', fs2);

const ctx = {};
vm.runInNewContext(
  app.slice(s, e).replace('const EFFECT_TEMPLATES_DATA', 'var EFFECT_TEMPLATES_DATA') +
  '\n' + app.slice(fs2, fe2),
  ctx
);

const tt = fs.readFileSync('public/js/tester-templates/tester-templates-data.js', 'utf8');
const ctx2 = { window: {}, console: { log: () => {} } };
vm.runInNewContext(tt, ctx2);

const all = [
  ...ctx.EFFECT_TEMPLATES_DATA.map(t => ({
    source: 'app.js',
    id: t.id,
    title: t.title,
    hidden: !!t.hidden,
    description: t.description || '',
    rendered: ctx.formatBeginnerDescription(t.description || ''),
  })),
  ...ctx2.window.NEW_TESTER_TEMPLATES.map(t => ({
    source: 'tester-templates-data.js',
    id: t.id,
    title: t.title,
    hidden: !!t.hidden,
    description: t.description || '',
    rendered: ctx.formatBeginnerDescription(t.description || ''),
  })),
];
console.log(JSON.stringify(all));
"""
    res = subprocess.run(
        ["node", "-e", node_script],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(res.stdout)


def check_descriptions():
    templates = load_all_templates_via_node()
    banned_patterns = [
        re.compile(r"\bScene effects:", re.I),
        re.compile(r"\bStandalone Scene\b", re.I),
        re.compile(r"\b4-stage documentary", re.I),
        re.compile(r"\b(PBR|CRT|NLE|Z-spaced|multiresolution|anamorphic)\b", re.I),
        re.compile(r"\.\.\.$"),
    ]

    failures = []
    visible_count = 0
    hidden_count = 0

    for tpl in templates:
        if tpl["hidden"]:
            hidden_count += 1
        else:
            visible_count += 1

        desc = tpl["description"].strip()
        rendered = tpl["rendered"].strip()

        if not desc or not desc.endswith("."):
            failures.append((tpl["source"], tpl["id"], "missing trailing period", desc))
        if rendered.endswith("..."):
            failures.append((tpl["source"], tpl["id"], "truncated by formatBeginnerDescription", rendered))
        if len(desc) > 130:
            failures.append((tpl["source"], tpl["id"], f"too long ({len(desc)} chars)", desc))
        for pat in banned_patterns:
            if pat.search(desc):
                failures.append((tpl["source"], tpl["id"], f"matched banned pattern {pat.pattern}", desc))

    # Check CSS rule so cards wrap to 2 lines instead of single-line ellipsis
    css = (ROOT / "public/css/regaarder-shell.css").read_text(encoding="utf-8")
    if ".home-tpl-desc{white-space:nowrap" in css:
        failures.append(("regaarder-shell.css", ".home-tpl-desc", "still uses white-space:nowrap", ""))
    if "-webkit-line-clamp:2" not in css:
        failures.append(("regaarder-shell.css", ".home-tpl-desc", "missing 2-line clamp", ""))

    # Check Combos tab in index.html & regaarder-shell.js
    html = (ROOT / "public/index.html").read_text(encoding="utf-8")
    shell = (ROOT / "public/js/regaarder-shell.js").read_text(encoding="utf-8")
    if 'id="rm-library-tab-combo"' not in html:
        failures.append(("index.html", "rm-library-tab-combo", "missing Combos tab", ""))
    if "combo:'Combos'" not in shell:
        failures.append(("regaarder-shell.js", "labels", "missing Combos label", ""))

    print(
        f"Checked {len(templates)} templates "
        f"({visible_count} visible, {hidden_count} hidden) + CSS + Combos tab."
    )
    if failures:
        for f in failures[:20]:
            print("FAIL:", f)
        raise SystemExit(1)
    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    check_descriptions()
