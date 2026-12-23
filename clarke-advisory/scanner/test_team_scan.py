"""Run with: python3 -m unittest test_team_scan   (from this folder)"""
import json, os, subprocess, sys, tempfile, unittest
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "team-scan", "scripts"))
import team_scan as ts

TASK = """## {n}
- How often: {often}
- Time each time: {time}
- How it goes: {fit}
- Works from: notes
- Claude can reach it: {reach}
- If it’s wrong: {risk}
- Decision about a person: {dec}
- Sensitive details: none
- A good one: clear; short
"""


def scan(*tasks, team="People"):
    base = dict(often="weekly", time="1 hour", fit="routine", reach="yes", risk="easy fix", dec="no")
    return f"# Work scan\nTeam: {team}\nRole: X\n\n" + "\n".join(TASK.format(**{**base, **t}) for t in tasks)


def read(*path, enc="utf-8"):
    with open(os.path.join(*path), encoding=enc) as f:
        return f.read()


class Reading(unittest.TestCase):
    def test_how_often(self):
        for text, want in {"daily": 5, "Weekly": 1, "3 times a week": 3, "twice a month": 24 / 52, "once a week": 1, "every Monday": 1,
                           "every 2 weeks": .5, "Fortnightly": .5, "quarterly": 4 / 52, "2 times a day": 10, "about 4 times a year": 4 / 52, "five times a week": 5}.items():
            self.assertAlmostEqual(ts.times_a_week(text), want, msg=text)
        for text in ("", "not sure", "sometimes", "every 0 weeks"):
            self.assertIsNone(ts.times_a_week(text), text)

    def test_how_long(self):
        for text, want in {"90 minutes": 1.5, "1.5 hours": 1.5, "1 hour 30 minutes": 1.5, "1 hour and 30 mins": 1.5, "half an hour": .5, "an hour": 1,
                           "2 hrs": 2, "15-25 minutes": 1 / 3, "1 to 2 hours": 1.5, "about 20 mins": 1 / 3, "1h30m": 1.5}.items():
            self.assertAlmostEqual(ts.hours(text), want, msg=text)
        for text in ("", "not sure", "ages", "a while"):
            self.assertIsNone(ts.hours(text), text)


class Merging(unittest.TestCase):
    def run_on(self, files, groups=None):
        d = tempfile.mkdtemp()
        for name, text in files.items():
            with open(os.path.join(d, name), "w", encoding="utf-8") as f:
                f.write(text)
        if groups:
            with open(os.path.join(d, "groups.json"), "w") as f:
                json.dump(groups, f)
        scans, notes = ts.load(d)
        tasks, more = ts.merge(scans, d)
        return tasks, notes + more, scans, d

    def test_decisions_about_people_never_rank(self):
        tasks, *_ = self.run_on({"a.md": scan(dict(n="Grievances", dec="yes", time="30 hours"), dict(n="Report"))})
        self.assertEqual([(t["name"], t["lane"]) for t in tasks], [("Report", "ai"), ("Grievances", "keep")])

    def test_careful_answer_wins_and_hours_add(self):
        tasks, *_ = self.run_on({"a.md": scan(dict(n="Chasing timesheets")), "b.md": scan(dict(n="Timesheet nudges", fit="check", risk="serious", time="2 hours"))},
                                {"Timesheets": ["Chasing timesheets", "Timesheet nudges"]})
        t = tasks[0]
        self.assertEqual((t["name"], t["hours"], t["people"], t["fit"], t["risk"], t["split"]), ("Timesheets", 3, 2, "check", "serious", True))

    def test_gaps_never_push_a_task_up(self):
        tasks, _, scans, _ = self.run_on({"a.md": scan(dict(n="Mystery", fit="dunno", dec="", time="40 hours"), dict(n="Report"))})
        self.assertEqual(tasks[-1]["lane"], "keep")
        self.assertTrue(any("most careful" in p for p in scans[0]["problems"]))

    def test_copies_and_strangers_are_skipped(self):
        a = scan(dict(n="Report"))
        tasks, notes, *_ = self.run_on({"a.md": a, "a copy.md": a, "readme.md": "# Hello"})
        self.assertEqual(tasks[0]["hours"], 1)
        self.assertEqual(len(notes), 2)

    def test_report_is_safe_and_complete(self):
        *_, d = self.run_on({"a.md": scan(dict(n="<script>alert(1)</script>"), dict(n="=SUM(A1)"), dict(n="It's odd"))})
        r = subprocess.run([sys.executable, ts.__file__, "report", d, "--date", "2027-01-14"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        out = os.path.join(d, "team-scan")
        page = read(out, "team-scan-report.html")
        self.assertNotIn("<script", page)
        self.assertIn("It’s odd", page)
        self.assertIn("'=SUM(A1)", read(out, "backlog.csv", enc="utf-8-sig"))
        self.assertNotIn(",',", read(out, "backlog.csv", enc="utf-8-sig"))

    def test_everything_stays_with_a_person(self):
        *_, d = self.run_on({"a.md": scan(dict(n="Dismissals", dec="yes"))})
        r = subprocess.run([sys.executable, ts.__file__, "report", d], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("Nothing to hand over yet", read(d, "team-scan", "team-scan-report.html"))


if __name__ == "__main__":
    unittest.main()
