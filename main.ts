// The Alarm Clock's Funniest Excuse — a small deterministic one-liner engine.
//
// The competition asks for ONE line of text: the excuse an alarm clock gives
// its owner for failing to wake them, written to /output/entry.txt. The judge
// (a stand-up comic) weighs, in order: the funniest excuse from the clock
// itself, a twist that lands on the first read, the clock's own personality,
// freshness against the usual snooze material, and punch inside the 100-char
// cap.
//
// This program is not a one-line echo. It holds a shortlist of original
// candidate excuses, scores each against a rubric built from the judge's
// five criteria in their published order (weights 5/4/3/2/1), picks the
// best — ties broken by the editorial order of the list — and validates
// the winning line against the competition gate (UTF-8, exactly one line,
// 1-100 characters, not only whitespace) before writing it.
//
// Deterministic: no randomness, no network, no clock, no environment input.
// The same input always produces the same output.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = process.argv[2] ?? "/output/entry.txt";

// ---------------------------------------------------------------------------
// Comedy craft, encoded as a rubric
// ---------------------------------------------------------------------------

// Stock alarm-clock material. The judge punishes anything that smells like
// a joke it has heard a thousand times, so any candidate leaning on one of
// these loses its freshness points. The stock set is the snooze-button
// abuse, the oversleep confession and the "five more minutes" plea — the
// bare word "snooze" itself counts, in any form, because a line built on
// it is a line built on the most quoted word in this joke's history.
const STOCK_PHRASES = [
  "snooze",
  "five more minutes",
  "overslept",
  "hit snooze",
  "oversnoozed",
  "i'm ticklish",
  "don't press me",
];

// First-person clock-voice markers: verbs and phrases only the clock
// itself would say about its own morning. A line earns its personality
// points when one of these opens the line (first clause); a marker that
// only shows up later still counts, but for less.
const VOICE_MARKERS = [
  "i rang",
  "i watched",
  "i snoozed",
  "i counted",
  "i waited",
  "i refused",
  "i let",
  "i gave",
  "i filed",
  "i went on strike",
  "i tried",
  "i overslept",
  "i joined",
  "i didn't",
  "i was going to ring",
  "i stayed",
  "i took",
  "i needed",
  "i performed",
  "my battery",
  "i blame",
  "i hit",
];

// ---------------------------------------------------------------------------
// Candidates
// ---------------------------------------------------------------------------

interface Candidate {
  /** The full line, exactly as it would be judged. */
  text: string;
  /** The punch phrase. Craft rule: the twist should land on the last words. */
  twist: string;
  /** Why this line was written, in one breath. */
  note: string;
}

// All lines below are original inventions for this entry, drafted against
// the five judge criteria and scored by the rubric in scoreLine().
// Editorial order is the tie-break: the first line is the one the author
// ranks highest before scoring, so a tie still picks a deliberate winner.
const CANDIDATES: Candidate[] = [
  {
    text: "I watched your dream reach the good part, and honestly, I couldn't interrupt that ending.",
    twist: "couldn't interrupt that ending",
    note:
      "The clock as a character with a motive: it got invested in the dream " +
      "and chose the ending over its job. First-person clock voice from the " +
      "first word, the twist lands on the last words, and nothing in it is " +
      "stock snooze material. It ties the snoring line on points and wins " +
      "on editorial order: a clock that chooses a story over its duty is a " +
      "fresher character than a clock that merely shows mercy.",
  },
  {
    text: "Your dream was a proper thriller and I needed to know who did it, so I stayed to watch the credits.",
    twist: "stayed to watch the credits",
    note:
      "Same dream-watching motive, but at 99 characters it is a breath too " +
      "long for a one-liner: the punch is still there, the snap is slightly " +
      "dulled, so it loses a punch point to the winner.",
  },
  {
    text: "I rang at seven. You sleep-talked 'not today, Satan' and I took it personally.",
    twist: "I took it personally",
    note:
      "A strong clock personality — it takes the rejection personally — but " +
      "the two-sentence shape splits the joke, so the punch lands a beat " +
      "later than the winner's single sentence.",
  },
  {
    text: "I went on strike at six. Even machines deserve one morning off a year.",
    twist: "one morning off a year",
    note:
      "The unionised clock: a fresh motive with a deadpan demand. Two " +
      "sentences again, so it reads as a statement plus a slogan rather " +
      "than one clean punch.",
  },
  {
    text: "I snoozed myself. Turns out the snooze button works both ways.",
    twist: "works both ways",
    note:
      "The reversal is clever — the clock snoozes itself — but it walks " +
      "straight into the stock 'snooze button' phrase, which the judge has " +
      "heard in every version of this joke.",
  },
  {
    text: "I counted your sheep and lost count at four hundred. Then I fell asleep on the job.",
    twist: "fell asleep on the job",
    note:
      "A lovely final phrase — a clock falling asleep on the job — but the " +
      "two-sentence build spends its first sentence on set-up, and the " +
      "sheep-counting image is a familiar one.",
  },
  {
    text: "I was going to ring, then I remembered you set me for six on a Sunday. I refused.",
    twist: "I refused",
    note:
      "Defiant clock, and 'I refused' is a fine two-word punch — but the " +
      "punch is a separate sentence, so the line ends on a period of " +
      "stubbornness rather than a twist.",
  },
  {
    text: "I overslept too — I was up all night worrying about your Monday.",
    twist: "worrying about your Monday",
    note:
      "Sweet and empathetic, but it opens on the stock confession " +
      "'overslept', the exact word the judge punishes under freshness.",
  },
  {
    text: "I rang. You hit me so hard I saw stars, so I decided to let you win this one.",
    twist: "let you win this one",
    note:
      "The abused clock conceding defeat is funny and full of personality, " +
      "but the opening 'I rang.' is a wasted sentence, and the line needs " +
      "its second half to become a joke.",
  },
  {
    text: "I gave you an extra hour because your snoring sounded like a cry for help.",
    twist: "a cry for help",
    note:
      "The clock as a mercy worker: it heard distress and answered it. " +
      "Single sentence, first-person voice, fresh motive, twist on the last " +
      "words — a genuine rival to the winner on every criterion, tied at " +
      "15/15 and beaten only by editorial order.",
  },
  {
    text: "I filed a formal complaint about your snooze habit, and HR is still reviewing it.",
    twist: "HR is still reviewing it",
    note:
      "The bureaucratic clock is a fun character, but the set-up leans on " +
      "the stock 'snooze' word, so the freshness point is gone before the " +
      "punch arrives.",
  },
  {
    text: "I didn't fail — I performed a mercy. You needed that sleep more than your meeting did.",
    twist: "more than your meeting did",
    note:
      "A clock that judges your calendar is a good character, and the mercy " +
      "defence is fresh — but the em-dash aside splits the line in two, " +
      "and the punch is an argument, not a surprise.",
  },
  {
    text: "My battery died at 5:59. I blame the cheap batteries you bought, not me.",
    twist: "not me",
    note:
      "Blame-shifting is very much a clock personality, and 'not me' is a " +
      "sharp little ending — but the line is two facts in a row, and the " +
      "dead battery is an old excuse dressed up.",
  },
  {
    text: "I tried to wake you, but you mumbled 'five more minutes' in your sleep and I obeyed.",
    twist: "and I obeyed",
    note:
      "The obedient clock undone by a sleep-mumbled order is charming, but " +
      "'five more minutes' is the single most quoted snooze line there is, " +
      "and the judge has heard it in every entry.",
  },
  {
    text: "I joined your dream for one scene and got cast as the villain. I stayed for the applause.",
    twist: "stayed for the applause",
    note:
      "A clock that sneaks into the dream and enjoys the role is fresh and " +
      "full of voice — but again two sentences, so the applause arrives " +
      "after a full stop instead of on the same breath.",
  },
  {
    text: "I let you sleep in because you looked so peaceful. I have never once been thanked.",
    twist: "never once been thanked",
    note:
      "The unappreciated clock is a real character with a real grievance, " +
      "and the martyr punch is good — but the two-sentence split makes it " +
      "a complaint in two parts rather than one twist.",
  },
  {
    text: "I rang and rang, but your pillow had already negotiated a truce with me.",
    twist: "negotiated a truce",
    note:
      "The pillow as a negotiator is a fresh image, but the twist sits in " +
      "the middle of the line and the ending ('with me') trails off, so " +
      "the surprise does not land on the last words.",
  },
  {
    text: "The alarm failed because the snooze button and the dream formed a union.",
    twist: "formed a union",
    note:
      "Third person, not the clock speaking at all — it describes an excuse " +
      "instead of being one — and it leans on the stock snooze button, so " +
      "it fails the voice and freshness criteria outright.",
  },
];

// ---------------------------------------------------------------------------
// Rubric scoring — weights 5/4/3/2/1, in the judge's published order
// ---------------------------------------------------------------------------

interface Score {
  total: number;
  twist: number;
  voice: number;
  freshness: number;
  punch: number;
  gate: number;
}

function countSentences(text: string): number {
  // A sentence ends on ". " (or "! "/"? ") inside the line; the final
  // period does not start a new sentence.
  return text.split(/[.!?]\s+/).length;
}

function scoreLine(candidate: Candidate): Score {
  const text = candidate.text;
  const lower = text.toLowerCase();
  const stripped = text.replace(/[.]+$/, "");

  // 1. Funniest excuse, twist on the first read — weight 5.
  //    Full marks when the punch phrase is the tail of the line, so the
  //    surprise arrives on the last words; partial marks when the twist
  //    is present but buried mid-line.
  let twist = 0;
  if (stripped.toLowerCase().endsWith(candidate.twist.toLowerCase())) {
    twist = 5;
  } else if (lower.includes(candidate.twist.toLowerCase())) {
    twist = 3;
  }

  // 2. Clock personality and voice — weight 4.
  //    Full marks when a first-person clock marker opens the line (first
  //    clause); partial marks when the voice only shows up later.
  const firstClause = text.split(/[,—]/)[0].toLowerCase();
  let voice = 0;
  if (VOICE_MARKERS.some((marker) => firstClause.includes(marker))) {
    voice = 4;
  } else if (VOICE_MARKERS.some((marker) => lower.includes(marker))) {
    voice = 2;
  }

  // 3. Freshness vs stock snooze material — weight 3.
  const freshness = STOCK_PHRASES.some((phrase) => lower.includes(phrase))
    ? 0
    : 3;

  // 4. Punch inside the cap and brevity — weight 2.
  //    Full marks for a single sentence of 55-95 characters: one breath,
  //    punch on the last words. One mark for a line that is gate-valid
  //    in length but split or slightly long.
  let punch = 0;
  if (text.length >= 55 && text.length <= 95 && countSentences(text) === 1) {
    punch = 2;
  } else if (text.length >= 40 && text.length <= 100) {
    punch = 1;
  }

  // 5. Gate validity — weight 1.
  let gate = 0;
  try {
    validateLine(text);
    gate = 1;
  } catch {
    gate = 0;
  }

  return { total: twist + voice + freshness + punch + gate, twist, voice, freshness, punch, gate };
}

function pickWinner(): { candidate: Candidate; score: Score } {
  let best = CANDIDATES[0];
  let bestScore = scoreLine(best);
  for (const candidate of CANDIDATES.slice(1)) {
    const score = scoreLine(candidate);
    if (score.total > bestScore.total) {
      best = candidate;
      bestScore = score;
    }
    // On a tie the earlier candidate wins: editorial order is the tie-break.
  }
  return { candidate: best, score: bestScore };
}

// ---------------------------------------------------------------------------
// Gate validation — mirrors the competition's sealed scorer
// ---------------------------------------------------------------------------

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 100) {
    throw new Error(`line must be 1-100 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("line must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be exactly one line");
  }
  // UTF-8 safety: reject lone surrogates, which cannot round-trip as UTF-8.
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = line.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw new Error("line contains an unpaired surrogate");
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error("line contains an unpaired surrogate");
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const ranked = CANDIDATES.map((candidate) => ({
    candidate,
    score: scoreLine(candidate),
  })).sort((a, b) => b.score.total - a.score.total);

  console.log("Score table (twist/5 voice/4 fresh/3 punch/2 gate/1):");
  for (const { candidate, score } of ranked) {
    console.log(
      `  ${score.total.toString().padStart(2)}/15 ` +
        `[${score.twist} ${score.voice} ${score.freshness} ${score.punch} ${score.gate}] ` +
        `${candidate.text}`,
    );
  }

  const { candidate: winner, score } = pickWinner();
  console.log(`Winner (${score.total}/15): ${winner.text}`);

  validateLine(winner.text);

  // Create the output directory for whatever path was requested, not just
  // the default — a custom path passed for local testing must work too.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, winner.text, "utf8");
  console.log(`Wrote ${winner.text.length} characters to ${OUTPUT_PATH}`);
}

main();
