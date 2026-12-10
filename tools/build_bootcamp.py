"""Build data/bootcamp.json from tools/bootcamp_src.py. SQL expectations come from running each reference query on SQLite."""
import json, os, sys, sqlite3
sys.path.insert(0, os.path.dirname(__file__))
from bootcamp_src import C
import bootcamp_more  # noqa: F401 (appends more courses to C)
from bootcamp_more2 import TRACKS  # also appends focused courses and sets each course's track and level

def sql_rows(seed, ref):
    # autocommit, so scripts can BEGIN/COMMIT themselves
    db = sqlite3.connect(":memory:", isolation_level=None); db.executescript(seed); cur = db.cursor(); last = None
    for stmt in [x.strip() for x in ref.split(";") if x.strip()]:
        cur.execute(stmt)
        if cur.description: last = ([d[0] for d in cur.description], [list(r) for r in cur.fetchall()])
    return last

ids = set()
for c in C:
    for i, s in enumerate(c["steps"]):
        assert s["id"] not in ids, s["id"]; ids.add(s["id"])
        assert s["tests"], s["id"]
        if c["lang"] == "sql":
            cols, rows = sql_rows(c["seed"], s["ref"])
            for t in s["tests"]:
                if t.get("rows") is True:
                    t["rows"] = rows
                    if s.get("ordered"): t["ordered"] = True
            s.pop("ref"); s.pop("ordered", None)
# "Like you're five" explanations, one per step (tools/bootcamp_simple.tsv: step id, tab, text)
SIMPLE = dict(l.rstrip("\n").split("\t", 1) for l in open(os.path.join(os.path.dirname(__file__), "bootcamp_simple.tsv"), encoding="utf-8") if l.strip())
unknown = set(SIMPLE) - ids
assert not unknown, f"bootcamp_simple.tsv has unknown step ids: {sorted(unknown)}"
for c in C:
    for s in c["steps"]:
        assert s["id"] in SIMPLE, f"bootcamp_simple.tsv is missing step {s['id']}"
        assert 15 <= len(SIMPLE[s["id"]].split()) <= 80, f"simple text for {s['id']} should be 15-80 words"
        s["simple"] = SIMPLE[s["id"]]
# each step starts with only the earlier code it needs (tools/trim_context.py; proven by tools/check_bootcamp.mjs)
from trim_context import trim
totals = {"trimmed": 0, "full": 0, "fresh": 0}
for c in C:
    for k, v in trim(c).items(): totals[k] += v
print(f"starters: {totals['trimmed']} trimmed to the code they need, {totals['fresh']} start empty, {totals['full']} keep the whole program")
json.dump({"courses": C, "tracks": TRACKS}, open("data/bootcamp.json", "w"), separators=(",", ":"), ensure_ascii=False)
print(len(C), "courses,", sum(len(c["steps"]) for c in C), "steps,", os.path.getsize("data/bootcamp.json"), "bytes")
