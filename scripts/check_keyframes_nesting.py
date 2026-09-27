import os
import re

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
issues = []
for dirpath, dirnames, filenames in os.walk(os.path.join(root, 'src')):
    for fname in filenames:
        if not fname.endswith('.css'):
            continue
        path = os.path.join(dirpath, fname)
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            lines = f.readlines()
        for i, line in enumerate(lines):
            if '@keyframes' in line:
                # scan backwards for a closing brace '}' between previous @keyframes or file start and this line
                j = i-1
                found_closing = False
                while j >= 0:
                    prev = lines[j].strip()
                    if prev == '':
                        j -= 1
                        continue
                    # if prev contains '}' then it's outside any open block
                    if '}' in prev:
                        found_closing = True
                        break
                    # if prev contains '{' we might be inside a block
                    if prev.endswith('{') or prev.endswith('){') or prev.endswith('){'):
                        # no closing found -> nested
                        break
                    j -= 1
                if not found_closing:
                    issues.append((path, i+1, line.strip()))

if issues:
    for p, ln, text in issues:
        print(f"NESTED: {p}:{ln}: {text}")
    raise SystemExit(1)
print('OK: No nested @keyframes found')
