---
name: genealogy-research
description: Research a family tree from free, login-free sources and keep a sourced, honestly-graded record. Use when asked to trace ancestors, find a birth, marriage, death or burial, identify someone in a census, test a family story against records, or interpret a DNA ancestry breakdown against a paper trail.
---

# Genealogy research without a subscription

Everything here was verified working. No login, no paid account.

## Endpoints that work

### FamilySearch public tree — the single best source
```
curl -s -H 'Accept: application/json' \
  https://ancestors.familysearch.org/service/tree/tree-data/published/persons/<PID>
```
JSON: `name, lifespan, birthDate, birthPlace, deathDate, deathPlace, burialPlace,
parent[], spouse[], sibling[], children[], events[], sourceList[], sources` (a count).
Each relative carries its own `identifier`, so you can walk the tree in either direction.

**A 404 is usually rate limiting, not absence.** Fetch serially, up to 5 attempts, 3-second
backoff. Records that 404 under parallel load return in full on a second pass. The
`published: false` flag inside a relative list is noise — ignore it and fetch anyway.

**Finding PIDs without a login:** `https://ancestors.familysearch.org/robots.txt` lists
`sitemapIndex_ancestor_0.xml`, which indexes ~4,662 shards of ~4 MB. Slugs are
`/en/<PID>/<given>-<surname>-<birth>-<death>`, so a grep over the shards is a surname search.
A full sweep takes under an hour at 24-way parallelism.
Write the fetcher as a **standalone executable script** used as the `xargs` target —
`export -f fn` with `bash -c` silently produces nothing when backgrounded in some harnesses.

### US veterans burials — gravelocator.cem.va.gov
```
POST https://gravelocator.cem.va.gov/ngl/result
nglUP=1&cemetery=&lastNameOpt=1&lastName=X&firstNameOpt=1&firstName=Y
&middleNameOpt=1&middleName=&p_birthMM=&p_birthYY=&p_deathMM=&p_deathYY=
```
Gives rank, branch, war, exact birth and death dates, cemetery, section and site. Spouses
appear as "WIFE OF ..." and often share the plot, which identifies a husband from a wife alone.
Leave `firstName` empty with `firstNameOpt=2` to list a whole surname.

### New York City vital indexes — germangenealogygroup.com
```
POST /records-search/grooms_searchresults.php
  Surname, GivenName, Surname_srchtype=exact|soundex, Year_start, Year_end, search=Search
POST /records-search/bride_lookup.php
  CertNbr, County, Year
```
Also `brides_`, `births_`, `deaths_`, `naturalizations_` and `NYC-marriage-licenses_`.
Coverage ends: births 1909, brides and grooms 1937, deaths 1948.

### 1950 US census — 1950census.archives.gov
```
https://1950census.archives.gov/api/search?state=NY&county=Kings&name=Smith&page=1
```
Index is **OCR of handwriting** and poor; `transcribe[]` holds the few human transcriptions.
Page images: take `iiifUrl`, drop `/info.json`, append
`/pct:<x>,<y>,<w>,<h>/1500,/0/default.jpg`. Crop `x` 19–57% to get name through birthplace.
Row positions in the OCR index are unreliable — crop the whole sheet in two halves and read.

### Social Security Death Master File
Archive.org item `DeathMasterFile`, three zips, ~1.7 GB, all US deaths reported from 1962.
Fixed-width, lines start with a **leading space**:
`^.(\d{9})(.{20})(.{4})(.{15})(.{15})(.)(\d{8})(\d{8})` = SSN, surname, suffix, given, middle,
icode, death MMDDYYYY, birth MMDDYYYY. The 2013 edition has **blank residence fields**, so you
cannot filter by state. Download from the item's own `iaNNNNNN.us.archive.org` host.

### Others
- `www.govinfo.gov` — Congressional Record tributes. Extract with `pypdf`, not a regex.
- `californiabirthindex.org` and the California Death Index 1940–97 — the death index carries
  **mother's maiden name**, which identifies siblings and confirms marriages.
- `archive.org/stream/<id>/<id>_djvu.txt` serves full book text where `/download/` redirects
  to a blocked host.
- `www.wikitree.com/api.php` (not `api.wikitree.com`): `action=getPeople` with enumerated keys
  `Surname-1 … Surname-N` works as a surname search; `action=getBio` returns cited sources.

## Reasoning rules

1. **A child born before the marriage is not a contradiction.** Ordinary sequence. Never treat
   it as conflicting evidence or let it undermine a well-attested date.
2. **Check the source count before believing a tree.** `sources: 0` means somebody typed it.
3. **A gravestone name string gets split into invented people.** "Lula Driver Hicks Barkdull"
   became a Driver father plus a Hicks stepfather with the daughter attached twice. Suspect this
   whenever a person has two surname-only spouses and a duplicated child.
4. **When a name search fails, invert it.** "Moses Zuckerman" is absent from the NYC index;
   "Zuckerman, Modes" is there. Pull every groom of that surname and look up every bride.
5. **Absence from an OCR index is weak; absence from a transcribed index is strong.** Say which.
6. **Trees carry geocoding errors.** A place that sits far outside a family's otherwise tight
   geography is more likely mis-mapped than true.
7. **DNA percentages are hard; subregion labels are soft.** Never attribute a small percentage
   to one named ancestor without testing the other slots at that depth — 2.3% at five
   generations could come from any of 32 people. Do the arithmetic explicitly:
   an ancestor n generations up contributes 1/2^n.
8. **Family memory is right about the gist and wrong about the detail.** Chase the gist.
9. **Negative results are results.** Record what was searched, its coverage dates, and that it
   came back empty, so nobody searches it twice.
10. **Grade every fact** — Documented, Likely, Possible, Told by family — and attach the source
    to the fact, not the person. A page that cannot show its working is worthless.

## The feedback loop — how agents learn from each other

This file is the shared memory. Every researcher reads it before starting and **writes back to
it before finishing**. That is what makes the next run faster than the last.

**Before you start:** read this file and `findings.md` beside it. `findings.md` holds the live
state — what is open, what has been ruled out, which hosts are blocked today, and which PIDs
are already fetched. Never re-run a search `findings.md` records as exhausted.

**Before you finish, append to `findings.md`:**
- every search you ran, its coverage dates, and whether it was empty — negatives are the most
  valuable thing you can leave behind, because they stop the next agent repeating you
- any endpoint, parameter or quirk you worked out, so it can be promoted into this file
- any mistake you made and how you caught it — if it cost you an hour, it will cost the next
  agent an hour too unless you write it down
- anything you asserted that later proved wrong, and what the evidence actually supports

**Promote, don't accumulate.** When a working endpoint or a reasoning rule proves itself twice,
move it out of `findings.md` and into this file. Keep `findings.md` current state; keep this
file durable method. A log nobody prunes is a log nobody reads.

**Running several researchers at once:** give each one a separate branch of the tree, not a
separate task on the same branch, or they will duplicate fetches and trip the rate limiter.
Tell each its PIDs, its surnames and its question. Have each report sourced facts with grades,
and say plainly what was blocked and why.

## Blocked, so do not waste time

Find a Grave, Ancestry, MyHeritage, FamilySearch record images and `ark:` pages (401/403),
`api.familysearch.org`, NARA AAD, Arizona genealogy and the Maricopa and Pima county recorders
(Cloudflare), `us-census.org`, rootsweb, usgwarchives, archive.org lending books.
