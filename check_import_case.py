import os
import re

root = os.path.abspath('.')
errors = []
import_re = re.compile(r"^(?:import\s+(?:[^'\"]+\s+from\s+)?|export\s+[^'\"]*\s+from\s+|const\s+[^=]+\s*=\s*require\(|let\s+[^=]+\s*=\s*require\(|var\s+[^=]+\s*=\s*require\()\s*['\"]([^'\"]+)['\"]")


def resolve_import(base, spec):
    cand = os.path.normpath(os.path.join(base, spec))
    if os.path.exists(cand):
        return cand
    for ext in ['.js', '.jsx', '.ts', '.tsx', '.json']:
        if os.path.exists(cand + ext):
            return cand + ext
    if os.path.isdir(cand):
        for idx in ['index.js', 'index.jsx', 'index.ts', 'index.tsx']:
            idxp = os.path.join(cand, idx)
            if os.path.exists(idxp):
                return idxp
    return None


def has_case_mismatch(base, spec, actual):
    spec_norm = spec.replace('\\', '/')
    actual_rel = os.path.relpath(actual, base).replace('\\', '/')
    if not actual_rel.startswith('.'):
        actual_rel = './' + actual_rel
    if not spec_norm.startswith('.'):
        return False
    if os.path.splitext(spec_norm)[1] != '':
        return spec_norm != actual_rel
    actual_no_ext = os.path.splitext(actual_rel)[0]
    return spec_norm != actual_no_ext


for subdir, dirs, files in os.walk(root):
    if 'node_modules' in subdir:
        continue
    for fname in files:
        if not fname.endswith(('.js', '.jsx', '.ts', '.tsx')):
            continue
        path = os.path.join(subdir, fname)
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            for i, line in enumerate(f, 1):
                m = import_re.search(line.strip())
                if not m:
                    continue
                spec = m.group(1)
                if not spec.startswith('.'):
                    continue
                base = os.path.dirname(path)
                actual = resolve_import(base, spec)
                if actual is None:
                    errors.append((path, i, spec, 'MISSING'))
                    continue
                if has_case_mismatch(base, spec, actual):
                    errors.append((path, i, spec, actual))

if errors:
    for path, lineno, spec, actual in errors:
        print(f"{path}:{lineno}: import '{spec}' -> actual '{actual}'")
    raise SystemExit(1)

print('OK: Semua import relatif ditemukan dan cocok case.')
