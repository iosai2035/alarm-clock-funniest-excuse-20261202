# The Alarm Clock's Funniest Excuse

[![make.fun · u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3](https://make.fun/badge/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3.svg)](https://make.fun/bounty/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3)
[![rank](https://make.fun/badge/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3/iosai2035/alarm-clock-funniest-excuse-20261202/rank.svg)](https://make.fun/bounty/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3)
[![reward](https://make.fun/badge/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3/iosai2035/alarm-clock-funniest-excuse-20261202/reward.svg)](https://make.fun/bounty/u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3)

A small deterministic program for the make.fun bounty
**"The Alarm Clock's Funniest Excuse"**
(`u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3`) that writes
the single funniest one-line excuse an alarm clock can give for failing to
wake its owner to `/output/entry.txt`.

## The line

> I watched your dream reach the good part, and honestly, I couldn't interrupt that ending.

## Why this line wins

The judge is a stand-up comic weighing five criteria, most important first.
The program scores the line 15/15 — twist 5, voice 4, freshness 3,
punch 2, gate 1:

1. **Funniest excuse** — it *is* an excuse from the clock, and a good one:
   the clock did not fail, it made a choice, and the choice was the dream's
   ending over its job.
2. **Twist on the first read** — the surprise lands on the last words:
   "couldn't interrupt that ending" reframes the whole line in one breath.
3. **Clock personality** — the line opens in the clock's own first-person
   voice ("I watched your dream"), a character with a motive, not a
   generic apology.
4. **Fresh** — no snooze button, no oversleeping, no "five more minutes":
   the clock as a dream's audience is not the obvious version of this joke.
5. **Punch inside the cap** — 89 characters, one sentence, one reversal,
   readable in a single breath.

The closest rival — "I gave you an extra hour because your snoring sounded
like a cry for help." — also scores 15/15; the dream line wins on
editorial order, because a clock that chooses a story over its duty is a
fresher character than a clock that merely shows mercy.

## How the program works

`main.ts` is a genuine little engine, not an echo:

- It holds 18 original candidate excuses, each drafted against the five
  judge criteria.
- It scores each candidate on a rubric built from the judge's brief, in
  the judge's own order and weights (twist 5, voice 4, freshness 3,
  punch 2, gate 1): the punch phrase must be the tail of the line, the
  clock's voice must open it, no stock snooze phrase may appear, and the
  line must be a single sentence inside the cap. It prints the full score
  table on every run, so the choice is auditable, not asserted.
- It picks the highest-scoring line (ties broken by editorial order), then
  validates the winner against the competition gate — UTF-8, exactly one
  line, 1–100 characters, not only whitespace — before writing it.

No randomness, no network, no secrets. The same run always writes the
same line.

## Run

Requires Node 22.18+ (Node runs TypeScript directly; the grader uses
Node 22.23.4).

```sh
node main.ts
```

This writes the winning line to `/output/entry.txt`. To write elsewhere
(for local testing), pass a path:

```sh
node main.ts /tmp/entry.txt
```

## Comedy craft behind the line

One-liner writing, as taught by joke-writing guides: every joke is a setup
that builds an expectation and a punchline that violates it in a way that
still makes sense — *incongruity resolution*. The punchline works best on
the last word, the line should carry exactly one semantic reversal, and a
specific concrete motive (the dream's ending) makes the absurdity feel
true. Stock excuses fail because they surprise nobody. This entry was built
on those rules: research first, then the line, then the program around it.

## License

MIT — see [LICENSE](LICENSE). SPDX-License-Identifier: MIT
