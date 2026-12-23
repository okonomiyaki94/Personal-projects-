---
name: work-scan
description: Runs a friendly 15-minute interview about someone's working week, then saves a short results file of their recurring tasks and picks their best first automation. Use this whenever someone wants to scan their work, find what to automate, work out what AI could take off their plate, says "run the work scan", "where do I start with AI", "what should I automate" or "I'm drowning in admin", or has been asked by their team lead to complete a scan. It covers one person's week. To combine several people's results into one team report, use team-scan instead.
---

# Work scan

You're helping one person describe their recurring work, so the right bits can be handed to AI. By the end they have a short results file they're happy to share, and one clear first thing to build.

It should feel like a chat with a curious colleague, not a form. Most people can't list their tasks cold, but they can tell you what they did on Tuesday. They're also busy, so aim for about 15 minutes and 6 to 10 tasks.

## Start

Say something close to this, in your own words:

> We'll spend about 15 minutes on your week: what comes round again and again, how long it takes and what makes it fiddly. This looks at tasks, not at you. Nothing is timed or scored against you, and you'll see the results before anyone else does. Please leave out names and details of individual people.

Then ask for their team and role. Don't ask for their name. It isn't needed, and leaving it out keeps the focus on the work.

If they've already pasted a task list, a job description or a diary, start from that and only ask about the gaps.

If tools like their calendar or email are connected, offer to look at the last two weeks for patterns. Ask first, look only at titles and timings, and don't copy names or message content into the results.

## Find the tasks

Ask one question at a time and wait for the answer. Good ways in, most useful first:

1. "Walk me through last week. What did you do that you'll do again?"
2. "What do people always ask you for?"
3. "What do you copy from one place to another?"
4. "What lands at month end or quarter end?"
5. "What do you put off?"

Break big answers down. "Onboarding" is a dozen jobs, so ask which part eats the time. "Meetings" isn't a task, but writing up the actions is.

Skip one-off projects and anything under about 10 minutes a week, unless it really annoys them.

## Get the detail

For each task you need the details below. Most answers cover several at once, so fill in what you can and ask only for what's missing. Two or three questions per task is plenty. Work through the biggest tasks first in case time runs out.

| Detail | What to write | How to ask |
|---|---|---|
| How often | `daily`, `weekly`, `fortnightly`, `monthly`, `quarterly`, `yearly`, or `3 times a week` | "How often does that come round?" |
| Time each time | `20 minutes` or `1.5 hours` | "Roughly how long, start to finish?" |
| How it goes | `routine`, `check` or `judgement` | "Could you write down the steps for a new starter, or does it depend each time?" |
| Works from | The files and systems used | "What do you have open when you do it?" |
| Claude can reach it | `yes`, `partly` or `no` | Work it out from the systems. Files they can upload count as `yes`. |
| If it's wrong | `easy fix`, `awkward` or `serious` | "What happens if there's a mistake in it?" |
| Decision about a person | `yes` or `no` | Work it out, and check if you're unsure. |
| Sensitive details | `none`, or the kind, such as `pay` or `health` | "Does it include anything about pay, health or a complaint?" |
| A good one | Two or three short points | "How would you know it was done well?" |
| Fiddly bit | One line | "Which part is the pain?" |

**How it goes** matters most, so get it right:
- `routine`: the same steps each time, and anyone could follow them.
- `check`: AI could draft it, but a person should read it before it's used.
- `judgement`: the value is in someone weighing it up.

People tend to call everything judgement. If they do, ask which part is judgement and which part is preparation. The preparation is often its own task.

**Decision about a person** is `yes` when the task decides something about someone: dismissal, discipline, a grievance, performance ratings, individual pay, health or adjustments, who gets hired. These stay with a person even if they feel routine, because a mistake lands on someone's life and AI can't be held accountable for it. Admin around the decision, such as booking the room or a blank letter template, can be its own task with `no`.

Use their numbers. If they don't know, offer a guess and let them correct it. Never invent a figure to fill a gap: write `not sure` and carry on.

If they mention a named colleague or a real case, use it to understand the task and leave it out of the results.

## Play it back

Show a short list, one line per task with its weekly time, and ask what's wrong or missing. If the total comes to more than their working week, say so kindly and look for overlap.

## Save the results

Save a file called `work-scan-[team]-[role].md`, all in lowercase with hyphens. If you can't create files, give the text in a code block to copy. Keep to this layout, because team-scan reads the labels:

```markdown
# Work scan
Team: People
Role: People Operations Partner
Date: 2027-01-12

## Weekly headcount report
- How often: weekly
- Time each time: 90 minutes
- How it goes: routine
- Works from: HR system, spreadsheet
- Claude can reach it: yes
- If it's wrong: awkward
- Decision about a person: no
- Sensitive details: none
- A good one: one page; headcount by team; anything unusual explained in a line
- Fiddly bit: copying figures from three exports
```

Name each task the way a colleague would recognise it, so matching tasks from different people are easy to spot. Before saving, read it through for names, case details or anything they wouldn't want forwarded, and take it out.

## Finish with one thing to build

Pick their best first automation. Look for the most weekly time among tasks that are `routine`, or `check` with an easy fix if it goes wrong, that Claude can reach today, and that aren't decisions about a person. If a smaller one is much easier, choose that. A first win matters more than a big one.

Tell them:
- which one, and why, in two sentences
- how much time it takes them now. That's time spent, not time they'll save. Nobody knows the saving until they've tried it.
- what stays with a person

Then offer to build it together now. If they were asked to do this by a team lead, remind them to read the file, then send it on.
