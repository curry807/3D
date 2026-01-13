#!/usr/bin/env python3
import os, json, hashlib, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS = ROOT / 'models'
INDEX  = ROOT / 'index_models.json'

EXTS = {'.gltf':'gltf','.glb':'glb','.bin':'bin','.png':'image','.jpg':'image','.jpeg':'image','.webp':'image'}

def sha256(path):
    h = hashlib.sha256()
    with open(path,'rb') as f:
        for ch in iter(lambda: f.read(8192), b''):
            h.update(ch)
    return h.hexdigest()

items = []
for p in MODELS.rglob('*'):
    if p.is_file():
        typ = EXTS.get(p.suffix.lower()) or 'other'
        st = p.stat()
        items.append({
            'path': p.relative_to(ROOT).as_posix(),
            'name': p.name,
            'ext': p.suffix.lower(),
            'type': typ,
            'size': st.st_size,
            'sha256': sha256(p),
            'mtime': int(st.st_mtime),
            'category': p.parent.name
        })

items.sort(key=lambda x: x['path'])
INDEX.write_text(json.dumps({'generated_at': int(time.time()), 'count': len(items), 'items': items}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Wrote {INDEX} with {len(items)} items.')
