"""Verify frozen PRD provenance, clause coverage and template references.
This does not grade AI decisions or certify the running product.
"""
from pathlib import Path
import hashlib
import json
import re

root=Path(__file__).resolve().parent.parent
data=json.loads((root/'examples/pig-ong-prd-replay.json').read_text(encoding='utf-8'))
source=root/data['source']['path']
raw=source.read_bytes()
assert hashlib.sha256(raw).hexdigest()==data['source']['sha256'], 'Source digest mismatch'
assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==data['source']['git_blob'], 'Git source mismatch'
lines=raw.decode('utf-8').splitlines()
headers={'| 环节 | 玩家操作 | 系统反馈 |','| 项目 | 初值 / 效果 |','| 内容 | 本次可试玩 | 正式版 |'}
expected=set()
for i,line in enumerate(lines,1):
    # Complete scope: paragraphs, semantic table rows, bullets and original acceptance items.
    if not line or line.startswith('#') or line.startswith('版本 ') or line in headers: continue
    if re.fullmatch(r'\|[\s:|\-]+',line): continue
    expected.add(i)
items=data['items']
assert len(items)==len({x['id'] for x in items})==len({x['line'] for x in items}), 'Duplicate clause'
assert {x['line'] for x in items}==expected, 'Missing or invented PRD clauses'
for item in items:
    assert item['quote']==lines[item['line']-1], 'Quote does not match original'
    assert item['scope'] in {'current','future','mixed','optional','parameter'}
    assert item['decision'] and item['acceptance'] and item['signal']
    assert item['product_verdict']=='not_run_in_this_replay', 'Do not invent product execution'
    assert item['routes'] and all((root/p).is_file() for p in item['routes']), 'Missing template'
print(f'PASS provenance, {len(items)}/{len(expected)} original clauses, stages and template references; product tests NOT run')
