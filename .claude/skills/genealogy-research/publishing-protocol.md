# The publishing protocol: audit, then publish, every time

This is a standing rule for this project, not a suggestion. **A finding is not finished when it is
found. It is finished when it has been audited and every view of the work shows it.**

## The three steps, in order

**1. Find.** Get the record. Read the image, not the index line.

**2. Audit — before anything is written down.** Ask these, in writing if the claim is load-bearing:

- **Is this the right person?** A matching name is not a match. Require a second agreeing fact —
  spouse, parent, child, address, or age *and* place. Name who else it could be and rule them out.
  Kings County held six men called Max Richman or Max Rechtman; only age, street and wife's name
  separated them.
- **Does the record disagree with itself?** Edward Gray's 1900 card says born July 1830 and aged
  60. Both cannot be true. Record the conflict, do not silently pick one.
- **Does it contradict something already published here?** If so, the retraction is part of this
  finding and ships with it.
- **If it is a negative, was there a control?** Search the same source for something known to be in
  it. Without that, the negative is not a result.
- **What grade does it take?** Documented (the record says it), Likely (good evidence, a named
  gap), Possible (worth keeping, not proven). Grade the *link*, not the person.

**3. Publish — to every view, in the same pass.** Never leave a finding in chat only.

- the person's own record: narrative and facts, each fact with its grade and source
- **everyone else the finding touches** — a maiden name changes the husband and the children
- the chart, and **look at it afterwards** to confirm it renders differently
- the timeline, the map, the documents view with the image if there is one
- the open questions: delete what is answered, promote what this makes reachable
- the research log, including the method and the negatives
- the findings file beside this skill

## Retractions travel at the same speed as discoveries

When something published turns out to be wrong, correct **every** place it appears in the same
pass. Leave the mistake visible where it teaches — a wrong conclusion beside the evidence that
overturned it is worth more than a silent deletion — but never leave it standing as if still true.
Say plainly in the reply that it was wrong.

## What this costs if skipped

Three real failures on this project, all from publishing without auditing or auditing without
publishing: an address (212 East 93rd Street) that belonged to a different man; a birth year moved
from 1837 to 1830 on a misread card, which manufactured a sixty-seven-year gap and an imaginary
missing generation; and a naturalisation recorded as 1940 petition 291454 when it was 1944 petition
387774. Each took longer to undo than the audit would have taken.

## Give the family a way out of the page

A research page is a dead end if the data can only live there. **Build a GEDCOM export**: one
button that turns the tree into the interchange format every genealogy program reads — Ancestry,
MyHeritage, Gramps, and local apps such as [kin](https://github.com/thaske/kin), which keeps a
tree in SQLite and exposes it over MCP so an agent can work on it directly.

On a Claude artifact a plain download link does nothing for viewers. Declare the `downloads`
capability, then `const d = await claude.use('downloads')` and `await d.save({filename, data})`.
`use()` resolves `null` when the viewer cannot save, so hide the button until it resolves.

Mapping the ahnentafel to GEDCOM is mechanical: person *n* is `@I<n>@`, their parents are 2n and
2n+1, and every person with a known parent gets a `FAM` record with `HUSB` 2n, `WIFE` 2n+1 and
`CHIL` n. Carry each fact across as a `NOTE` with its grade in brackets, so the evidence travels
with the name instead of being left behind.

## When more than one writer publishes the same page

This project publishes from a build of several files, and both the main session and its agents
write to them. That makes a whole class of error possible, and it has now happened:

**The main session rebuilt `index.html` from its local sources and tried to publish. The live page
was fourteen lines longer** — three Artifacts cards an agent had added and the local copy had never
seen. Publishing would have deleted them silently, and nothing in the build would have complained.

The rules that follow:

- **Before publishing, compare against what is live.** `get_artifact` gives the live version id; if
  it is not the one your last publish returned, somebody else has published since.
- **When the live page has changed, do not overwrite it.** Use `edit_version` with targeted
  replacements: it applies your change to the live document and keeps everything you have not seen.
  Rebuilding from local sources is only safe when you are certain you are the only writer.
- **A publish refused with a conflict is the system working.** Read the live document, find what is
  different, then decide. The refusal that stopped this overwrite is the only reason those cards
  still exist.
- **After an `edit_version`, the local copy is stale.** Treat it as stale until it is rebuilt from
  the live document, or the next local publish will undo the edit.

The same discipline that applies to evidence applies here: **do not overwrite what you have not
read.**

## The pre-publish check — run it, every time

`scripts/prepublish.js <site-dir>` exits non-zero and nothing ships. **Every rule in it exists
because the error it catches was published once and had to be corrected in front of the user.**

1. **Record type.** Kings 12803 and 15818 are Health Department *certificates*. They were called
   licences four separate times, in briefs and on the page, which sends a person to the wrong
   window at the archive.
2. **Certainty rendering.** A grade that is neither `Documented` nor matched by the soft pattern
   renders with the *confident* chip. "Plausible" shipped looking like a proven fact — the exact
   opposite of what this page is for.
3. **Every fact cites a real source key.** A fact whose key is missing renders with a broken
   citation and cannot be checked.
4. **Image files are images.** A Wikimedia rate-limit page sat in the publishing folder named
   `russ_test.jpg`. Had the build globbed `*.jpg`, an HTML error page would have been published
   inside the fan chart as a photograph of a man.
5. **Factless people** are flagged: a card with a name and no evidence looks finished and is not.
6. **Date intervals are counted and surfaced** for a human to re-check, because "three weeks before
   her twenty-first birthday" shipped when the answer was one week — arithmetic no tool had checked.

The check is cheap and it is not optional. It runs before the publish, not after the complaint.

## A service saying it did something is not evidence that it did

DPLA's key endpoint returns `200` and the sentence *"Your API key has been sent to <address>."*
That sentence was relayed to the user as a delivered result. **The mail never arrived** — a search
of the account found nothing in the inbox, in spam or in trash, and a second request returned the
same confident sentence.

The rule, which is the same one this project applies to records: **a claim is not a fact until
something independent agrees.** A `200` means the request was accepted, not that the work happened.

- When a service reports an action it took somewhere else — sent an email, queued a job, filed a
  request — **say what it claimed, not what it did**, until there is confirmation.
- Where the result is checkable, check it before reporting. Here the check took one search.
- This is the same failure as trusting an index instead of opening the record, and it has the same
  fix: **open the record.**

## How my own mistakes get reported

A standing instruction from the user, after I wrote "while we were arguing" about a stretch in
which the only thing that happened was me making errors and the user catching them.

- **My mistakes are mine, stated in the first person singular.** Not "we", not "this got
  confused", not the passive voice. *I told you the key was in your inbox. It wasn't.*
- **No sharing the fault with circumstances.** A rate limit, a broken mail server, a blocked host
  — those are facts to report, never a frame that softens what I did with them. I chased a 12 GB
  corpus that holds no vital records; that DPLA's mail was also broken is a separate fact and not
  a mitigation.
- **No pre-emptive credit.** "The checker now catches this" is repair, not achievement, and it
  does not belong in the same breath as the admission.
- **Name the error specifically enough to be checkable** — the claim, where it was published, and
  what the truth is. A vague apology cannot be verified and is worth nothing.
- **Then continue.** Accountability is a sentence, not a performance; the work is the apology.

## One writer. This is the structural fix, not a warning.

The page is built from local source files and published as one document. For most of today **two
parties published it** — the main session from its local build, and agents directly. That makes
silent loss inevitable: whoever publishes last wins, and the other's work disappears with no error.
It nearly cost three Artifacts cards; only the server's conflict check caught it.

Warning about it is not a fix. The fix is that **there is one writer.**

- **Agents never publish.** They write findings to `findings.md` and, where a change to the page is
  theirs to make, they edit the **local source files** — `f_body.html`, `data.js`, `f_tail.js` —
  and say so in their report. Every agent brief must say this.
- **The main session is the only thing that publishes**, and it publishes the whole built page.
- **Where the live page has moved anyway** — a human edit, an older agent, a conflict the server
  reports — reconcile *first*: find what live has that local does not, re-apply it to the local
  sources, rebuild, and only then publish. Never resolve a conflict by overwriting.
- `scripts/prepublish.js` runs before every publish. A `scripts/stale.json` file, if one exists,
  means a reconciliation is owed and the checker will refuse; delete it only once local and live
  genuinely match.

Local and live were reconciled by hand at 18:20 on 28 December and the marker cleared.
