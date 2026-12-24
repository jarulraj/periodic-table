#!/usr/bin/env python3
"""Export current README definitions for future card generation.

Run after changing principle definitions; --check verifies the committed export.
Historical generation inputs and reviewer-data snapshots are not modified.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def definitions():
    readme = (ROOT / 'README.md').read_text()
    # Keep card-generation inputs stable across README-only teaching and label changes.
    readme = re.sub(r'^\*\*(?:Real-World Analogy|Compare):\*\* .*\n\n', '', readme, flags=re.MULTILINE)
    readme = readme.replace('**Illustrative Paper:**', '**Example:**')
    entries = re.findall(
        r'<a id="principle-([a-z]+)"></a>\n'
        r'(<img [^\n]+> \*\*.*?)'
        r'(?=\n<sub><a href="#user-content-principle-table">back to table</a></sub>)',
        readme, re.S)
    result = {symbol.capitalize(): body.strip() for symbol, body in entries}
    table = re.findall(r'<td[^>]*><a href="#user-content-principle-([a-z]+)"><img', readme)
    if len(result) != len(entries) or len(table) != len(set(table)):
        raise ValueError('Duplicate principle definition or table entry')
    if set(result) != {symbol.capitalize() for symbol in table}:
        raise ValueError('README definitions and table symbols disagree')
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    target = ROOT / 'assets/principle-definitions.json'
    data = definitions()
    output = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    if args.check:
        if not target.exists() or target.read_text() != output:
            raise SystemExit('Definition export is stale; run scripts/export-principle-definitions.py')
    else:
        target.write_text(output)
    print(f'{len(data)} current principle definitions verified' if args.check
          else f'Exported {len(data)} current principle definitions')
