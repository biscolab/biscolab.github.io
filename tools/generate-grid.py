"""Generates crossword layouts (grid.json) from the word lists below.

The generator places the forced "connection" pairs first so that every pair
crosses, then fits the remaining words greedily, keeping the most compact
result over many randomised attempts. Copy the output into src/data/puzzles.ts.

Usage: python3 tools/generate-grid.py [attempts]
"""
import json, random, sys

L1 = [
 ("VMIX","Where the director's cut happens, onsite and in the control room"),
 ("SRT","Two paths, one stream: if one fails, nobody notices"),
 ("MEDIALIVE","The cloud encoder that never sleeps during a congress"),
 ("HLS","Chopping live video into little pieces, on purpose"),
 ("VIDEOPLAYER","I built an open-source one, called EvePlayer, to watch video online"),
 ("TRANSCODING","Any format in, the right format out"),
 ("CLOUDFRONT","Brings the stream closer to every viewer"),
 ("REDUNDANCY","Plan B, running at the same time as Plan A"),
 ("AWS","Many accounts, one bill to keep under control"),
 ("DOCKER","“It works on my machine.” Now it works on yours too"),
 ("DEVOPS","Deploy on Friday? Only if the pipeline says yes"),
 ("CYBERSECURITY","Thinking like the attacker, before the attacker does"),
 ("FIREWALL","Says no, thousands of times per second"),
 ("REACT","Components today, a whole platform by Friday"),
 ("TYPESCRIPT","Catches tomorrow's bug before it's written"),
 ("NODEJS","JavaScript that escaped the browser"),
 ("POSTGRES","When the data model gets serious"),
 ("DRONES","Flying is easy. Flying by the rules is the hard part"),
 ("COMPLIANCE","The paperwork that keeps drones in the air"),
 ("LEADERSHIP","Knowing when to code and when to step back"),
]
P1 = [("VMIX","MEDIALIVE"),("MEDIALIVE","VIDEOPLAYER"),("SRT","REDUNDANCY"),("DRONES","COMPLIANCE"),("CYBERSECURITY","FIREWALL")]
L2 = [
 ("LLM","Turned my documents into something a model can actually read"),
 ("AGENTS","Software that doesn't wait to be told every step"),
 ("RAG","Teaching a model to answer from your data, not the internet"),
 ("MCP","The protocol that lets AI use real tools"),
 ("AUTOMATION","If a human does it twice, a machine does it the third time"),
 ("PYTHON","The language most AI is written in, and most of my scripts too"),
 ("API","How a model stops talking and starts doing"),
 ("OPENSOURCE","Built a tool to feed documents to LLMs, then gave it away"),
]
P2 = [("PYTHON","OPENSOURCE")]

def cells(w, r, c, d):
    return [(r + (i if d else 0), c + (0 if d else i)) for i in range(len(w))]

def try_place(g, dirs, w, r, c, d):
    dr, dc = (1, 0) if d else (0, 1)
    if (r - dr, c - dc) in g or (r + dr*len(w), c + dc*len(w)) in g: return -1
    cross = 0
    for i, ch in enumerate(w):
        rr, cc = r + dr*i, c + dc*i
        if (rr, cc) in g:
            if g[(rr, cc)] != ch or d in dirs[(rr, cc)]: return -1
            cross += 1
        else:
            for sr, sc in ((dc, dr), (-dc, -dr)):
                if (rr+sr, cc+sc) in g: return -1
    return cross

def bbox(g):
    rs = [p[0] for p in g]; cs = [p[1] for p in g]
    return min(rs), max(rs), min(cs), max(cs)

def build(words, pairs, maxw, maxh, rng):
    partners = {}
    for a, b in pairs:
        partners.setdefault(a, set()).add(b); partners.setdefault(b, set()).add(a)
    groups = []
    for a, b in pairs:
        for gp in groups:
            if a in gp or b in gp:
                for x in (a, b):
                    if x not in gp: gp.append(x)
                break
        else: groups.append([a, b] if rng.random() < .5 else [b, a])
    rng.shuffle(groups)
    first = [x for gp in groups for x in gp]
    rest = sorted([w for w, _ in words if w not in first], key=lambda x: -len(x) + rng.random()*6)
    # interleave: a long free word first as backbone, then groups, then the rest
    seq = rest[:1] + first + rest[1:]
    clue = dict(words)
    order = [(w, clue[w]) for w in seq]
    g, dirs, placed = {}, {}, {}
    queue = [w for w, _ in order]; stall = 0; idx = -1
    while queue:
        w = queue.pop(0); idx += 1
        if idx == 0:
            d = rng.randint(0, 1)
            for p in cells(w, 0, 0, d): g[p] = w[cells(w,0,0,d).index(p)]; dirs.setdefault(p, set()).add(d)
            placed[w] = (0, 0, d); stall = 0; continue
        need = [p for p in partners.get(w, ()) if p in placed]
        cands = []
        for pw, (pr, pc, pd) in placed.items():
            if need and pw not in need: continue
            for j, pch in enumerate(pw):
                for i, ch in enumerate(w):
                    if ch != pch: continue
                    d = 1 - pd
                    cr, cc = (pr + j, pc) if pd else (pr, pc + j)
                    r, c = (cr - i, cc) if d else (cr, cc - i)
                    x = try_place(g, dirs, w, r, c, d)
                    if x < 1: continue
                    my = set(cells(w, r, c, d))
                    if any(not (my & set(cells(q, *placed[q]))) for q in need): continue
                    g2 = dict(g);
                    for k, p in enumerate(cells(w, r, c, d)): g2[p] = w[k]
                    r0, r1, c0, c1 = bbox(g2)
                    W, H = c1-c0+1, r1-r0+1
                    if W > maxw or H > maxh: continue
                    cands.append((x*6 - (W*H)/4 - abs(W-H)*0.8 + rng.random()*4, r, c, d))
        if not cands:
            queue.append(w); stall += 1
            if stall > len(queue): return None
            continue
        stall = 0
        cands.sort(reverse=True)
        _, r, c, d = cands[0]
        for k, p in enumerate(cells(w, r, c, d)): g[p] = w[k]; dirs.setdefault(p, set()).add(d)
        placed[w] = (r, c, d)
    # verify pairs
    for a, b in pairs:
        if not (set(cells(a, *placed[a])) & set(cells(b, *placed[b]))): return None
    return g, placed

def best(words, pairs, maxw, maxh, tries, seed):
    rng = random.Random(seed); top = None
    for _ in range(tries):
        res = build(words, pairs, maxw, maxh, rng)
        if not res: continue
        g, placed = res
        r0, r1, c0, c1 = bbox(g)
        W, H = c1-c0+1, r1-r0+1
        score = W*H
        if top is None or score < top[0]: top = (score, g, placed)
    return top

def export(words, pairs, top):
    _, g, placed = top
    r0, r1, c0, c1 = bbox(g)
    clue = dict(words)
    starts = sorted({(r-r0, c-c0) for (r, c, d) in placed.values()})
    num = {p: i+1 for i, p in enumerate(starts)}
    out = []
    for w, (r, c, d) in placed.items():
        out.append({"a": w, "q": clue[w], "r": r-r0, "c": c-c0, "d": "down" if d else "across", "n": num[(r-r0, c-c0)]})
    out.sort(key=lambda x: (x["d"], x["n"]))
    return {"rows": r1-r0+1, "cols": c1-c0+1, "words": out}

if __name__ == "__main__":
    tries = int(sys.argv[1]) if len(sys.argv) > 1 else 6000
    t1 = best(L1, P1, 17, 21, tries, 11)
    t2 = best(L2, P2, 10, 10, 3000, 3)
    if not t1 or not t2:
        sys.exit("No layout found: raise the attempts or the size limits.")
    data = {"l1": export(L1, P1, t1), "l2": export(L2, P2, t2)}
    for k in ("l1", "l2"):
        d = data[k]; grid = [["." for _ in range(d["cols"])] for _ in range(d["rows"])]
        for w in d["words"]:
            for i, ch in enumerate(w["a"]):
                r = w["r"] + (i if w["d"] == "down" else 0); c = w["c"] + (0 if w["d"] == "down" else i)
                grid[r][c] = ch
        print(k, d["rows"], "x", d["cols"]); print("\n".join(" ".join(x) for x in grid))
    json.dump(data, open("grid.json", "w"))
