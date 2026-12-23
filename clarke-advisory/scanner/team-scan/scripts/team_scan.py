#!/usr/bin/env python3
"""Team scan: merge work scan files into one ranked automation backlog.

  python3 team_scan.py check  <folder>
  python3 team_scan.py report <folder> --out <folder> [--date YYYY-MM-DD]

Standard library only. Reads every .md and .txt file in the folder that starts
with a "# Work scan" heading, plus groups.json if it's there.
"""
import argparse, csv, datetime, hashlib, html, json, math, os, re, sys

BRAND = "people.md"

# ---- Weights. The report explains these in words, so change both together. ----
FIT = {"routine": 1.0, "check": 0.6, "judgement": 0.0}
REACH = {"yes": 1.0, "partly": 0.7, "no": 0.4}
RISK = {"easy fix": 1.0, "awkward": 0.8, "serious": 0.5}

LABELS = {
    "how often": "often", "time each time": "time", "how it goes": "fit", "works from": "sources",
    "claude can reach it": "reach", "if it's wrong": "risk", "decision about a person": "decision",
    "sensitive details": "sensitive", "a good one": "good", "fiddly bit": "fiddly",
}
WORDS = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())}
WORDS.update({"a": 1, "an": 1, "once": 1, "twice": 2})
PER_WEEK = {"day": 5, "week": 1, "fortnight": 0.5, "month": 12 / 52, "quarter": 4 / 52, "year": 1 / 52}
SIMPLE = {"daily": 5, "weekly": 1, "fortnightly": 0.5, "monthly": 12 / 52, "quarterly": 4 / 52, "yearly": 1 / 52, "annually": 1 / 52}


def number(text):
    text = text.strip().lower()
    if text in WORDS:
        return float(WORDS[text])
    try:
        return float(text)
    except ValueError:
        return None


def times_a_week(text):
    """'daily', '3 times a week', 'twice a month', 'every 2 weeks' -> times per week, or None."""
    t = re.sub(r"\s+", " ", text.lower().strip(" ."))
    if t in SIMPLE:
        return SIMPLE[t]
    m = re.fullmatch(r"(?:about |around |roughly )?([\w.]+)(?: times?| x)? (?:a|an|per|each|every) (day|week|fortnight|month|quarter|year)", t)
    if m and number(m[1]) is not None:
        return number(m[1]) * PER_WEEK[m[2]]
    m = re.fullmatch(r"every (?:([\w.]+) )?(day|week|fortnight|month|quarter|year)s?", t)
    if m:
        n = number(m[1]) if m[1] else 1
        return PER_WEEK[m[2]] / n if n else None
    if re.fullmatch(r"every (mon|tues|wednes|thurs|fri)day", t):
        return 1
    return None


def hours(text):
    """'90 minutes', '1.5 hours', '1 hour 30 minutes', 'half an hour', '1-2 hours' -> hours, or None."""
    t = re.sub(r"\s+", " ", text.lower().strip(" ."))
    t = re.sub(r"^(about|around|roughly) ", "", t).replace("half an hour", "30 minutes").replace("an hour and a half", "90 minutes")
    m = re.fullmatch(r"([\d.]+) ?(?:-|–|to) ?([\d.]+) ?(h|hrs?|hours?|m|mins?|minutes?)", t)
    if m:
        mid = (float(m[1]) + float(m[2])) / 2
        return mid if m[3][0] == "h" else mid / 60
    m = re.fullmatch(r"(?:([\w.]+?) ?(?:h|hrs?|hours?))?(?:,? ?(?:and )?([\w.]+?) ?(?:m|mins?|minutes?))?", t)
    if not m or not (m[1] or m[2]):
        return None
    h, mins = number(m[1]) if m[1] else 0, number(m[2]) if m[2] else 0
    return None if h is None or mins is None else h + mins / 60


def pick(text, options):
    t = text.lower().strip(" .")
    return next((o for o in options if t.startswith(o)), None)


def key(name):
    return re.sub(r"[^a-z0-9]+", " ", name.lower()).strip()


def parse(path, text):
    """One results file -> dict with team, tasks and any problems found."""
    out = {"file": os.path.basename(path), "team": "", "tasks": [], "problems": []}
    task = None
    for raw in text.replace("’", "'").replace("\ufeff", "").splitlines():
        line = raw.strip().replace("**", "")
        if line.startswith("## "):
            task = {"name": line[3:].strip(), "file": out["file"], "raw": {}}
            out["tasks"].append(task)
            continue
        m = re.match(r"^(?:[-*•]\s*)?([^:]{2,40}):\s*(.*)$", line)
        if not m:
            continue
        label, value = m[1].strip().lower(), m[2].strip()
        if task is None:
            if label == "team":
                out["team"] = value
        elif label in LABELS:
            task["raw"][LABELS[label]] = value
    for t in out["tasks"]:
        r = t["raw"]
        say = lambda what: out["problems"].append(f"{t['name']}: {what}")
        per, each = times_a_week(r.get("often", "")), hours(r.get("time", ""))
        if per is None:
            say(f"couldn't read how often it happens ({r.get('often') or 'blank'})")
        if each is None:
            say(f"couldn't read how long it takes ({r.get('time') or 'blank'})")
        t["hours"] = per * each if per is not None and each is not None else None
        t["fit"], t["reach"], t["risk"] = pick(r.get("fit", ""), FIT), pick(r.get("reach", ""), REACH), pick(r.get("risk", ""), RISK)
        t["decision"] = pick(r.get("decision", ""), ("yes", "no"))
        # Anything missing gets the most careful answer, and is flagged, so a gap can never push a task up the list.
        for field, careful, words in (("fit", "judgement", "how it goes"), ("reach", "no", "whether Claude can reach it"),
                                      ("risk", "serious", "what happens if it's wrong"), ("decision", "yes", "whether it decides something about a person")):
            if t[field] is None:
                say(f"no clear answer on {words}, so the most careful one is used")
                t[field] = careful
        s = r.get("sensitive", "").strip(" .")
        t["sensitive"] = "" if s.lower() in ("", "none", "no", "not sure", "n/a") else s
        t["sources"] = [x.strip() for x in re.split(r"[;,]", r.get("sources", "")) if x.strip()]
        t["good"] = [x.strip(" .") for x in r.get("good", "").split(";") if x.strip(" .")]
        t["fiddly"] = r.get("fiddly", "").strip(" .")
    total = sum(t["hours"] or 0 for t in out["tasks"])
    if total > 45:
        out["problems"].append(f"adds up to {total:.0f} hours a week, so check for overlap or wrong timings")
    if not out["tasks"]:
        out["problems"].append("no tasks found")
    return out


def load(folder):
    scans, seen, notes = [], {}, []
    if not os.path.isdir(folder):
        sys.exit(f"Can't find the folder {folder}")
    for name in sorted(os.listdir(folder)):
        if not name.lower().endswith((".md", ".txt")):
            continue
        with open(os.path.join(folder, name), encoding="utf-8", errors="replace") as f:
            text = f.read()
        if not re.search(r"^#\s*work scan\s*$", text, re.I | re.M):
            notes.append(f"{name}: skipped, it doesn't start with a \"# Work scan\" heading")
            continue
        mark = hashlib.sha256(text.strip().encode()).hexdigest()
        if mark in seen:
            notes.append(f"{name}: skipped, it's an exact copy of {seen[mark]}")
            continue
        seen[mark] = name
        scans.append(parse(name, text))
    if not scans:
        sys.exit("No work scan files found. Each one should start with \"# Work scan\".")
    return scans, notes


def merge(scans, folder):
    """Apply groups.json, then join tasks that share a name."""
    notes, alias = [], {}
    path = os.path.join(folder, "groups.json")
    known = {key(t["name"]) for s in scans for t in s["tasks"]}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            groups = json.load(f)
        for title, members in groups.items():
            for m in [title, *members]:
                k = key(m)
                if alias.get(k, title) != title:
                    sys.exit(f"groups.json lists \"{m}\" in two groups. Put it in one.")
                alias[k] = title
                if m in members and k not in known:
                    notes.append(f"groups.json mentions \"{m}\", but no file has a task with that name")
    joined = {}
    for s in scans:
        for t in s["tasks"]:
            title = alias.get(key(t["name"]), t["name"])
            joined.setdefault(key(title), (title, []))[1].append(t)
    tasks = []
    for title, parts in joined.values():
        timed = [p["hours"] for p in parts if p["hours"] is not None]
        uniq = lambda field: list(dict.fromkeys(x for p in parts for x in p[field]))
        t = {
            "name": title, "people": len({p["file"] for p in parts}), "hours": sum(timed) if timed else None, "untimed": len(parts) - len(timed),
            "fit": min((p["fit"] for p in parts), key=FIT.get), "reach": min((p["reach"] for p in parts), key=REACH.get),
            "risk": min((p["risk"] for p in parts), key=RISK.get), "decision": any(p["decision"] == "yes" for p in parts),
            "split": len({p["fit"] for p in parts}) > 1, "sources": uniq("sources"), "good": uniq("good"),
            "sensitive": ", ".join(dict.fromkeys(p["sensitive"] for p in parts if p["sensitive"])),
            "fiddly": next((p["fiddly"] for p in sorted(parts, key=lambda p: -(p["hours"] or 0)) if p["fiddly"]), ""),
        }
        t["lane"] = "keep" if t["decision"] or t["fit"] == "judgement" else "ai" if t["fit"] == "routine" else "check"
        t["score"] = 0 if t["lane"] == "keep" else (t["hours"] or 0) * FIT[t["fit"]] * REACH[t["reach"]] * RISK[t["risk"]]
        tasks.append(t)
    tasks.sort(key=lambda t: (t["lane"] == "keep", t["hours"] is None, -t["score"], -(t["hours"] or 0), t["name"].lower()))
    return tasks, notes


# ---- Words used in the report and briefs ----
LANE = {"ai": "Hand to AI", "check": "AI drafts, you check", "keep": "Stays with a person"}


def hrs(h):
    if h is None:
        return "time not known"
    if h < 0.95:
        return f"{max(5, round(h * 12) * 5)} mins"
    n = round(h * 2) / 2
    return f"{n:g} hour" + ("" if n == 1 else "s")


def people(n):
    words = "no one two three four five six seven eight nine ten".split()
    return ("one person" if n == 1 else f"{words[n] if n <= 10 else n} people")


def listed(items):
    items = list(items)
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " and " + items[-1] if items else ""


def why(t):
    goes = {"routine": "It goes the same way each time", "check": "AI can write the first draft, and a person checks it"}[t["fit"]]
    reach = {"yes": "Claude can already get to what it needs", "partly": "Claude can get to some of what it needs", "no": "Claude can't get to what it needs yet"}[t["reach"]]
    risk = {"easy fix": "a mistake is an easy fix", "awkward": "a mistake would be awkward, so test it properly", "serious": "a mistake would be serious, so keep a person on every one"}[t["risk"]]
    spend = f"{people(t['people'])} spend{'s' if t['people'] == 1 else ''} {hrs(t['hours'])} a week on this" + (" between them" if t["people"] > 1 else "")
    return tidy(f"{spend}. {goes}. {reach}, and {risk}.")


def sort_first(tasks, top):
    out = []
    for t in top:
        if t["reach"] != "yes":
            out.append(f"{t['name']}: agree how Claude gets to {listed(t['sources']) or 'what it needs'}. An export may be enough to start.")
        if t["sensitive"]:
            out.append(f"{t['name']}: it includes {t['sensitive'].lower()} details. Check with whoever looks after data protection before you build.")
    for t in tasks:
        if t["split"]:
            out.append(f"{t['name']}: people described this differently. Agree how it should be done before anyone automates it.")
        if t["untimed"]:
            out.append(f"{t['name']}: " + ("nobody gave a time, so it isn't ranked." if t["hours"] is None else "at least one person gave no time, so the hours are on the low side."))
    return out


def tidy(s):
    return s[:1].upper() + s[1:]


def briefs(tasks, team):
    out = [f"# Build briefs{': ' + team if team else ''}", "", "Paste one of these into Claude and say \"help me build this\". Whoever does the job today should be the one to do it.", ""]
    for i, t in enumerate(tasks, 1):
        check = "Someone reads every one before it's used." if t["fit"] == "check" or t["risk"] == "serious" else "Someone checks the first five, then spot checks each month."
        out += [f"## {i}. {t['name']}", "", f"**The job:** {t['name']}. {tidy(people(t['people']))}, {hrs(t['hours'])} a week today.", "",
                f"**Works from:** {listed(t['sources']) or 'ask the person who does it'}", "", "**What a good one looks like**",
                *[f"- {tidy(g)}" for g in (t["good"] or ["Ask for one good recent example first"])], "",
                *([f"**The fiddly bit:** {t['fiddly']}", ""] if t["fiddly"] else []),
                f"**Who checks it:** {check}", "",
                "**Always hand to a person**", "- Anything that decides something about someone", "- Anything it isn't sure about",
                *([f"- Anything showing {t['sensitive'].lower()} details, until data protection has signed it off"] if t["sensitive"] else []), "",
                "**Before you rely on it:** run it on three real examples you already have good answers for. Time those three, and you'll know the real saving.", ""]
    return "\n".join(out)


def safe_cell(v):
    v = str(v)
    return "'" + v if v[:1] and v[:1] in "=+-@\t\r" else v  # stops a spreadsheet reading a task name as a formula


CSS = """
:root{--ice:#dff1f7;--ink:#06222e;--soft:#3b5a67;--hot:#ff2e7e;--line:#06222e2e}
*{box-sizing:border-box;min-width:0}body{margin:0;background:#fff;color:var(--ink);font:17px/1.55 "Funnel Sans",system-ui,sans-serif}
h1,h2,h3,.logo{font-family:"Funnel Display","Funnel Sans",system-ui,sans-serif;font-weight:500;letter-spacing:-.02em;line-height:1.08;margin:0;text-wrap:balance}
p,ul,ol{margin:0}ul,ol{padding:0;list-style:none}p{max-width:64ch;text-wrap:pretty}
.w{max-width:1080px;margin:auto;padding:0 max(4vw,16px)}header{background:var(--ice);padding:26px 0 0}section{padding:56px 0;border-top:1px solid var(--line)}section.first{border:0}
.logo{font-size:20px;display:flex;align-items:center;gap:10px}.logo svg{width:34px}.bar{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap}
h1{font-size:clamp(36px,6vw,68px);max-width:15ch;margin:56px 0 18px}h2{font-size:clamp(28px,3.6vw,40px);margin-bottom:10px}h3{font-size:23px}
.lead{font-size:19px}.soft{color:var(--soft)}.small{font-size:15px}
.map{display:grid;grid-template-columns:38% 1fr;margin-top:40px}.map svg{width:100%;height:100%;display:block;overflow:visible}
.map li{height:52px;display:grid;grid-template-columns:minmax(0,1fr) 96px 172px;gap:16px;align-items:center;line-height:1.2;padding-left:14px;border-bottom:1px solid var(--line)}.map li:first-child{font-weight:600}.map li span{font-size:15px;color:var(--soft);font-weight:400}.map .h{text-align:right;color:var(--ink)}
.top{display:grid;gap:30px;margin-top:30px}.top li{display:grid;grid-template-columns:1fr 1.7fr;gap:8px 48px;padding-top:22px;border-top:1px solid var(--line)}.top li:first-child{border-top:4px solid var(--hot)}.top div{display:grid;gap:8px}
.rows{margin-top:22px}.rows li{padding:12px 0;border-top:1px solid var(--line)}.pair{display:grid;grid-template-columns:1fr 1.7fr;gap:4px 48px}h2{break-after:avoid}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px 56px}
footer{background:var(--ink);color:#b4d0db;padding:26px 0;font-size:15px}
@media(max-width:720px){.map{--k:.6;grid-template-columns:72px 1fr;margin-left:-16px}.pair{grid-template-columns:minmax(0,1fr)}.map li{grid-template-columns:minmax(0,1fr) 74px;height:60px}.map li span:last-child{display:none}.top li,.two{grid-template-columns:minmax(0,1fr)}h1{margin-top:40px}}
@media print{@page{size:A4;margin:12mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-size:10.5pt}.w{padding:0 7mm}header{padding-top:6mm}h1{font-size:31pt;margin:8mm 0 4mm;max-width:20ch}.lead{font-size:12pt}header .gap{height:7mm!important}h2{font-size:20pt}h3{font-size:14pt}section{padding:5mm 0}.build{break-before:page;border:0}.how .two p{font-size:9.5pt}
.map{--k:.8;grid-template-columns:30% 1fr;margin:5mm 0 0}.map li{height:9.6mm;grid-template-columns:minmax(0,1fr) 66px 132px;gap:10px;font-size:10pt}.map li span{font-size:9pt}.map li span:last-child{display:block}.top,.rows{margin-top:4mm}.top{gap:3.5mm}.top li{grid-template-columns:1fr 1.9fr;padding-top:4mm}.pair{grid-template-columns:1fr 1.9fr}.two{grid-template-columns:1fr 1fr}.map,.top li,.rows li,.two,footer{break-inside:avoid}.how{break-inside:avoid}}
"""
LOGO = '<svg viewBox="0 0 38 28" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><path d="M0 .6 11.8 14 38 7.4M0 5.1 11.8 14 38 9.6M0 9.5 11.8 14 38 11.8M0 18.5 11.8 14 38 16.2M0 22.9 11.8 14 38 18.4M0 27.4 11.8 14 38 20.6"/><path d="M0 14H38" stroke="#ff2e7e" stroke-width="2.6"/></svg>'


def threads(tasks):
    """One line per task: starts where it was mentioned, ends beside its place in the ranking."""
    n = len(tasks)
    start = sorted(range(n), key=lambda i: hashlib.md5(tasks[i]["name"].encode()).hexdigest())
    big = max([t["hours"] or 0 for t in tasks] + [0.1])
    out = []
    for rank in reversed(range(n)):  # draw the first pick last, so it sits on top
        t, at = tasks[rank], start.index(rank)
        y0, y1 = 14 + 72 * (at + 0.5) / n, (rank + 0.5) * 100 / n
        s = int(hashlib.md5(t["name"].encode()).hexdigest()[:6], 16)
        pts = []
        for q in range(61):
            u = q / 60
            k = min(1, max(0, (u - 0.34) / 0.5)); k = k * k * (3 - 2 * k)
            wild = y0 + (1 - k) * (8 * math.sin(u * 9 + s % 7) + 4 * math.sin(u * 17 + s % 11))
            pts.append(f"{u * 100:.1f} {wild + (y1 - wild) * k:.2f}")
        width = 1.2 + 6 * math.sqrt((t["hours"] or 0) / big)
        out.append(f'<path d="M{"L".join(pts)}" fill="none" vector-effect="non-scaling-stroke" stroke="{"#ff2e7e" if rank == 0 else "#06222e"}" stroke-opacity="{1 if rank == 0 else .55 if t["lane"] == "ai" else .3}" style="stroke-width:calc(var(--k,1)*{width:.1f}px)"/>')
    return f'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{"".join(out)}</svg>'


def report(tasks, scans, team, date):
    e = html.escape
    ranked = [t for t in tasks if t["lane"] != "keep" and t["hours"] is not None]
    keep, top = [t for t in tasks if t["lane"] == "keep"], ranked[:3]
    total, scope = sum(t["hours"] or 0 for t in tasks), sum(t["hours"] for t in ranked)
    first = sort_first(tasks, top)
    title = f"Team scan{': ' + team if team else ''}"
    head = f"Start with {top[0]['name'][0].lower() + top[0]['name'][1:] if top[0]['name'][1:2].islower() else top[0]['name']}" if top else "Nothing to hand over yet"
    lead = why(top[0]) if top else "Every task described needs a person's judgement or decides something about someone. That's a fair answer, and worth knowing before anyone buys a tool."
    body = [f'<header><div class="w"><div class="bar"><span class="logo">{LOGO}{e(BRAND)}</span><span class="small">{e(title)}, {e(date)}</span></div><h1>{e(head)}</h1><p class="lead">{e(lead)}</p><div class="gap" style="height:52px"></div></div></header><main class="w">']
    if ranked:
        rows = "".join(f'<li>{e(t["name"])}<span class="h">{hrs(t["hours"])}</span><span>{LANE[t["lane"]]}</span></li>' for t in ranked)
        body.append(f'<section class="first"><h2>What AI could take on, in order</h2><p>{tidy(people(len(scans)))} described {len(tasks)} different tasks, about {hrs(total)} a week in all. AI could help with {len(ranked)} of them, which take {hrs(scope)} a week today. That\'s time spent, not time saved.</p><div class="map">{threads(ranked)}<ol>{rows}</ol></div><p class="small soft" style="margin-top:14px">Hours are a week, across the team. Thicker lines take more time.</p></section>')
        items = "".join(f'<li><h3>{e(t["name"])}</h3><div><p>{e(why(t))}</p>' + (f'<p><b>The fiddly bit:</b> {e(t["fiddly"])}.</p>' if t["fiddly"] else "") + (f'<p><b>Works from:</b> {e(listed(t["sources"]))}.</p>' if t["sources"] else "") + "</div></li>" for t in top)
        n = {1: "Build this one", 2: "Build these two first"}.get(len(top), "Build these three first")
        body.append(f'<section class="build"><h2>{n}</h2><p>Each has a brief in build-briefs.md. Ask for a volunteer who does the job today.</p><ol class="top">{items}</ol></section>')
    if first:
        todo = "".join("<li>" + e(x) + "</li>" for x in first)
        body.append(f'<section><h2>Sort these out first</h2><ul class="rows">{todo}</ul></section>')
    if keep:
        lists = (("These decide something about a person", [t["name"] for t in keep if t["decision"]]), ("These need someone's judgement", [t["name"] for t in keep if not t["decision"]]))
        held = "".join(f'<li class="pair"><b>{head}</b><span>{"<br>".join(e(n) for n in names)}</span></li>' for head, names in lists if names)
        body.append(f'<section class="how"><h2>What stays with a person</h2><p>These aren\'t on the list, however long they take. AI can still help with the admin around them.</p><ul class="rows">{held}</ul></section>')
    body.append('<section class="how"><h2>How this was worked out</h2><div class="two"><p>Each person described their own week. Matching tasks were joined, and the hours added up. Tasks that go the same way each time count in full, and ones that need checking count for less. So do tasks Claude can\'t easily reach, or where a mistake would matter more.</p><p>Where people disagreed, the more careful answer was used. This looks at tasks, not at how anyone works, so it doesn\'t show who said what. The hours are people\'s own estimates.</p></div></section></main>')
    body.append(f'<footer><div class="w">{e(title)}, made with the {e(BRAND)} Scanner. Run it again in three months, or when the team\'s work changes.</div></footer>')
    page = "".join(body).replace("&#x27;", "’").replace("'", "’")  # curly apostrophes; the markup itself only uses double quotes
    return ('<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{e(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500&family=Funnel+Sans:wght@400;500;600&display=swap"><style>{CSS}</style></head><body>{page}</body></html>')


def main():
    a = argparse.ArgumentParser(description="Merge work scans into one ranked backlog.")
    a.add_argument("action", choices=("check", "report")); a.add_argument("folder"); a.add_argument("--out"); a.add_argument("--date")
    a = a.parse_args()
    scans, notes = load(a.folder)
    tasks, more = merge(scans, a.folder)
    if a.action == "check":
        for s in scans:
            print(f"\n{s['file']}: {len(s['tasks'])} tasks, {sum(t['hours'] or 0 for t in s['tasks']):.1f} hours a week")
            for t in s["tasks"]:
                print(f"  {'?' if t['hours'] is None else format(t['hours'], '.1f'):>5}  {t['name']}")
            for p in s["problems"]:
                print(f"  CHECK  {p}")
        for n in notes + more:
            print(f"NOTE  {n}")
        print(f"\n{len(scans)} files, {len(tasks)} tasks after matching. Look for the same job under two names, then save groups.json.")
        return
    out = a.out or os.path.join(a.folder, "team-scan")
    os.makedirs(out, exist_ok=True)
    names = list(dict.fromkeys(s["team"] for s in scans if s["team"]))
    team, day = names[0] if len(names) == 1 else "", datetime.date.fromisoformat(a.date) if a.date else datetime.date.today()
    def put(name, text):
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write(text)
    put("team-scan-report.html", report(tasks, scans, team, f"{day.day} {day:%B %Y}"))
    ready = [t for t in tasks if t["lane"] != "keep" and t["hours"] is not None]
    put("build-briefs.md", briefs(ready[:3], team))
    with open(os.path.join(out, "backlog.csv"), "w", newline="", encoding="utf-8-sig") as f:
        c = csv.writer(f)
        c.writerow(["Order", "Task", "Stage", "Owner", "Hours a week", "People", "Lane", "Works from", "If it's wrong", "Last checked"])
        for i, t in enumerate(tasks, 1):
            keep = t["lane"] == "keep"
            c.writerow([safe_cell(v) for v in ("" if keep or t["hours"] is None else i, t["name"], "Not for AI" if keep else "Idea", "", "" if t["hours"] is None else round(t["hours"], 1), t["people"], LANE[t["lane"]], "; ".join(t["sources"]), t["risk"], "")])
    for i, t in enumerate(ready[:3], 1):
        print(f"{i}. {t['name']}: {hrs(t['hours'])} a week, {people(t['people'])}, score {t['score']:.2f}")
    gaps = sum(len(s["problems"]) for s in scans)
    for n in notes + more:
        print(f"NOTE  {n}")
    print(f"{len(ready)} ranked, {sum(t['lane'] == 'keep' for t in tasks)} stay with a person" + (f", {gaps} thing{'' if gaps == 1 else 's'} to check (run check)" if gaps else "") + f". Saved in {out}")


if __name__ == "__main__":
    main()
