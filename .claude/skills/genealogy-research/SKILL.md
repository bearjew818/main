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

**The OCR index records about one name per household — the head — and drops wives and children.**
So never reject a candidate sheet because the spouse or child is missing from `names`: match on the
head's surname and given name, then open the image. Rejecting on the whole family cost this project
a night of district-walking for a sheet that was already in the search result.

`ed` and `name` combine: `?state=NY&county=Kings&ed=24-3578&name=Rechtman` tests one surname inside
one district and returns the `image` path and `scheduleId`. There is no endpoint that lists a
district's sheets (`/api/ed/`, `/api/sheets/` etc. all 405), and `name=*` is not a wildcard.

With no `name`, the same endpoint returns **enumeration-district descriptions** with their boundary
streets — 3,811 for Kings County at `size=200` a page. Two rules make them into a map:
**the boundary streets are listed clockwise from the north (N, E, S, W)**, so
`Bounded by <E-W st>; A; <E-W st>; B` means B is west of A — chain those pairs and you have the
street order of a whole borough; and **a district's sheets live in one folder, and folders run
consecutively with the district number** (within one run the offset is constant — e.g. folder =
ED + 50294 — but each run has its own offset, so verify by reading the ED number printed on
sheet 0003: crop `pct:0,3,34,12`). Read a district's addresses with `pct:4,12,16,78/420,` and
montage six sheets at a time; the street name is written vertically in column 1 and can be struck
out and corrected mid-sheet, so read the margin of the next sheet before trusting it.
**Fetch at most three crops at a time with a short pause between batches** — six concurrent
requests return empty bodies or 502.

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

## Reading a user-edited tree honestly

FamilySearch Family Tree is crowd-edited. These five facts decide how much any claim in it is worth,
and all five were learned by auditing published work and finding it wrong.

1. **`sources` is a PERSON-level count; there is no relationship-level sourcing.** A man with
   twenty-six sources can have a completely unevidenced father. What rescues this: FamilySearch
   titles relative-derived records `"<Parent> in entry for <Child>"`. **A title in that form is
   evidence of the link.** Many sources and no such title means many records about him and nothing
   tying him to his alleged parents.
2. **`sourceList` is hard-capped at 3**, however large `sources` is. So for weakly-sourced people —
   exactly the ones in doubt — the list you see is complete, and for well-sourced people it is a
   sample. No endpoint returns the rest.
3. **`"Legacy NFS Source: …"` is not a record.** It is a New FamilySearch legacy submission: someone's
   typed-in family file. Treat it as zero evidence.
4. **Angle brackets mean estimated.** `<1680>`, `<Westbury, Wiltshire>` flag a guess, not a register
   entry. A pivotal ancestor whose birth is bracketed has never had a baptism found.
5. **Place names are machine-standardised and the standardiser is wrong often.** Three instances in
   one family: Newcastle, Glamorgan became County Limerick, Ireland; Hanover Township, Luzerne became
   Hanover, York County; Llangattock, Breconshire became Llangattock-Vibon-Avel, Monmouthshire. A
   place that sits far outside a family's otherwise tight geography is more likely mis-mapped than
   true. Check it against the parish of the *source collection* — a Brecknockshire register cannot
   hold a Monmouthshire marriage.

**Grade links, not people.** Audit each parent-child join separately and give it
CONFIRMED / PLAUSIBLE / DOUBTFUL / WRONG with the evidence. Then state where the line stops being
safe. Cutting a generation is cheap; publishing a fiction is not.

**An independent tree declining a link is a real signal.** WikiTree showing `Father=0, Mother=0`
where FamilySearch asserts a parent means a second body of editors looked and didn't buy it. But
agreement between the two is weak evidence — both draw on the same IGI/NFS submissions.

**Read the census "children born / living" columns before pruning apparent duplicates.** A mother
recorded as having borne eight with three living explains two "Celia"s and two "Mary"s: names were
reused after infant deaths. Those are real children, not duplicate records.

## Reading page images without a login

- **FamilySearch record images, no account:** `ark:/61903/…` is 403, but the image behind any source
  on a *published* tree person is open:
  `https://ancestors.familysearch.org/service/tree/tree-data/published/sources/<PID>/images/i/<N>/image.jpg`
  with N = 0,1,2 in `sourceList` order. Full-resolution US census and county records. **UK records
  return 403.** A body under ~5 KB means no image.
- **NARA catalog without an API key:** `https://catalog.archives.gov/proxy/records/search?q=…&rows=N`
  returns Elasticsearch JSON with `digitalObjects[].objectUrl` pointing at direct JPEGs. The 1940
  enumeration-district *descriptions* are in there too, and each gives the district's boundary
  streets **and the 1930 district it came from** — a free, backwards ED finder.
- **archive.org without the blocked mirrors:** `https://archive.org/cors/<identifier>/<filename>`
  serves item files from the allowed host where `/download/` 302s to a refused `iaNNNNNN` node.
  Resume big files with `curl -C -` and verify before trusting: a truncated PDF opens and then
  throws "Stream has ended unexpectedly".

## Finding one household inside a 1,000-page census reel

The complete 1930 US census microfilm is free on archive.org as per-reel items, and each item's
`description` metadata **lists exactly which enumeration districts are on that reel** — so the ED
number maps to a reel in one metadata call. Then, in the reel PDF:

1. Render page headers at 60 dpi, crop the top 16%, label each with its page number and montage them
   one per row — eight pages per image. Binary-search the ED number printed top right.
2. Inside the district, crop a narrow vertical strip at x 7–20% (the street column) and montage
   twelve per image to find the street.
3. Then render that page in full.

Budget roughly four image reads to find a district and two or three more to find a street. **Confirm
the district actually covers your address before downloading half a gigabyte** — an inferred ED cost
a 536 MB download that turned out to be the wrong neighbourhood entirely.

## Working a census SOUNDEX reel on archive.org without downloading it

Soundex/Miracode index reels are per-reel archive.org items. **Do not download the PDF** — it is
100-370 MB and takes half an hour. Fetch single frames:

```
https://archive.org/download/<identifier>/page/n<N>_w1700.jpg    # N is 0-based; frame N+1
```
It is served by `archive.org` itself, with no `iaNNNNNN` redirect and no login, and the width hint
is ignored — you get the full ~2445x3046 greyscale frame, ~900 KB. 250 frames beats one reel PDF.

1. **The reel's code range is in the metadata field `volume`, not `description`.** One call lists
   every reel of a state at once:
   `https://archive.org/advancedsearch.php?q=identifier:soundex1920ny*&fl[]=identifier&fl[]=volume&rows=1000&output=json`
2. **Filing is by soundex code, then the HEAD's GIVEN NAME alphabetically — the surname is
   ignored.** Z-265 interfiles Zuckerman, Zukerman, Zagarino and Zogorin in one A-to-Z run.
   Adjacent codes with few cards are interfiled, so never stop at the first neighbouring code.
3. **Frames are not cards.** 1900 New York reels are one card per frame; 1920 New York reels are
   about three overlapping cards per frame. Check before you estimate the work.
4. Find the block by probing widely spaced frames with a narrow crop, then read it with a montage:
   crop x ∈ [0.17, 0.64], full height, 430 px wide, **6 across × 2 down = 12 frames per image**.
   That shows code, surname, given name, age, birthplace and the whole OTHER MEMBERS OF FAMILY
   table. More than 12 falls below the vision downscale limit and becomes unreadable.
5. **A person living under a surname different from the head's gets their own card.** So "no card
   for given name X anywhere in code C" rules that person out of the code whoever they lived with —
   and finding no card for them is positive evidence they lived under a head of the same surname.
6. Download to a temp name and `mv` into place. A reader that opens a file still being written
   dies with `OSError: image file is truncated`; also set `ImageFile.LOAD_TRUNCATED_IMAGES = True`.

Scripts: `zscan.py` (contiguous range) and `zlist.py` (arbitrary frame list) in the scratchpad.

## Welsh and English parish geography

Lewis's *Topographical Dictionary of Wales* (1834) is on archive.org — `topographicaldic11lewi` (A–L)
and `topographicaldic12lewi` (L–Z) — and gives every parish's **hundred**, which is what resolves
ambiguous place names. Welsh parishes are often indexed under their English name (Llansanffraid-ar-Ogwr
appears as "St Bride's Minor"), so search both. Phillimore's *Wiltshire Parish Registers: Marriages*
(14 volumes) is also there and prints complete registers — a surname absent from a complete printed
register across 265 years is a disproof, not a gap.

## Proving a negative, and three rules borrowed from paper-trail

These come from the **paper-trail** skill by nachoiacovino
(https://github.com/nachoiacovino/skills/tree/main/skills/paper-trail), which is worth reading in
full. They fix failures this project has actually committed.

**A "not found" needs a control.** Before recording that someone is absent from a source, search
that same source for something you *know* is in it. If the control also fails, the source is not
searchable the way you are searching it and **you have learned nothing** — you have not proved
absence, you have only proved your query doesn't work. This catches silent filter bugs: in this
project, a passenger-index search by surname *and* birth-year *and* residence returned zero for
every birth-year window, while the same search without the year filter returned two people. The
filters do not combine. Without a control that would have been written down as "no Rechtmans from
Turow", which is the opposite of the truth. **Record the control alongside every negative.**

**Opened is not read.** A page you downloaded and did not describe counts as unread. Write one line
per page in the page's own words, including the pages that held nothing — otherwise the next agent
downloads the same 500 MB reel and renders the same images.

**A matching name is not a match.** Link two records only when a second fact agrees — spouse,
parent, child, or age *and* place. Before building on a match, ask who else it could be. Kings
County held at least six men named Max Richman or Max Rechtman; five of them are strangers, and the
only thing that separated them was age, street and wife's name.

Also worth keeping from that skill:

- **Never reject on a date alone.** Indexes and online trees get dates wrong; open the page.
- **Every copy can say something different.** The same event copied into two registers may name a
  parent in only one. Open each copy.
- **Grade the link, not the person.** Someone can have ten sound documents and still not be your
  ancestor. A line is only as strong as its weakest link — say which link that is.
- **Hire a sceptic.** Give one agent the single job of breaking the matches you like best. Every
  audit run on this project has overturned something.
- **Go sideways.** When a line stops, follow siblings, witnesses and neighbours, and the next town.

## Jewish families: three routes most searches miss

Adapted from the **genealogy-research** skill by anihakutin
(https://github.com/anihakutin/genealogy-research-skill), whose Jewish-genealogy reference is worth
reading whole.

**A Hebrew gravestone usually names the father.** The formula בן (ben, son of) or בת (bat, daughter
of) gives the deceased's father's Hebrew given name — often the only record of a parent who never
left Europe. Transcribe the whole stone, Hebrew and Latin lines both, before interpreting, and do
not mistake an honorific or a Kohen/Levi designation for a surname. The stone may have been cut
years later by an informant who was wrong, so check the father against other records. For an
immigrant whose parents stayed behind and died abroad, **the gravestone is frequently the only
route to the previous generation.**

**Landsmanshaftn — hometown societies.** Immigrants from one town formed burial and benefit
societies, and those societies bought **cemetery plots in a block**. So the people buried around an
immigrant are often from his town, sometimes his kin. Society records — membership lists, minutes,
burial sections, lot cards — survive in archives and are an under-used route from a town name to a
family. **When a record finally gives a town, look for that town's society.**

**Ashkenazi naming.** A child is commonly named for a deceased relative. The given names of the
children are therefore a hypothesis — never proof — about the grandparents' names. Several children
may share a name when an earlier one died.

Also: keep every form of a name (Yiddish, Hebrew, Russian, Polish, German, anglicised), search both
name orders, and remember that a person's secular and religious names may be unrelated. Where a
religious marriage was not registered civilly, children can appear under the **mother's** surname.

**Before declaring a dead end, try five materially different avenues** — and "different" means a
different *record creator*, not five spellings of one query. Vary across: name and script variants;
original civil and religious registers, including the neighbouring jurisdiction; the records of
siblings, parents, spouses and witnesses; a different class of record altogether (school, work,
burial, military, directory); and later sources such as immigration files, testimony, probate and
land. Record the routes that were blocked, with the reason. If five genuinely applicable avenues
do not exist, say so rather than claiming the search was exhaustive.

## Immigrant name changes, and reading a manifest properly

Adapted from **immigrant-name-change-forensics** and the Ashkenazi skill in
ItIsCuthNotCup/genealogy-agent-skills — sixty-odd regional genealogy skills, several of which fit
this family.

**The Ellis Island renaming story is a myth.** No clerk at the port renamed anybody; the manifest
was copied from the departure list written at the ticket office abroad. Names shifted at that
ticket office, through transliteration between alphabets, by informal adoption after arrival
(usually **within five years**), by formal petition, or by a modern volunteer mistranscribing
damaged microfilm. So **do not expect the arrival record to show the American name**, and do not
treat a different spelling as a different person.

**Build a dated name timeline** and separate the informal drift from any formal legal change. For
this family: married as **Rechtman** in December 1922, declared intent as **Richman** about 1925,
Richman in the 1940 census and the 1952 directory, but **Rechtman again on the 1942 draft card**.
That is informal drift, not a court order — and it means records exist under both names for the
same man across the same years.

**Search phonetically, with the right algorithm.** For Slavic and Yiddish surnames use
**Daitch–Mokotoff soundex** or Beider–Morse phonetics, not the English soundex that indexes like
the German Genealogy Group's use. And search **all three independent transcriptions** of the New
York manifests — the Statue of Liberty Foundation's, Ancestry's and FamilySearch's are separately
keyed from the same film and disagree. Searching one and calling it exhausted is a mistake this
project has already made.

**Read the whole manifest image, not the index line.** The margin marks matter:

- `X` or `D` — the passenger went to the **Record of Detained Aliens** at the end of the ship's
  list, which **names the relative who came to collect them, and their address**. For an immigrant
  joining family, this is often the single most valuable line in the record.
- `SI` or `BSI` — held for Special Inquiry; a hearing record with much fuller detail.
- A later annotation in different ink, such as `C/A` or a district file number, is a
  **naturalisation Certificate of Arrival check** — it points straight at a naturalisation file.
- A crossed-out name with another written above is an official amendment. Record both.

**The strongest single route for a post-1906 immigrant** is the naturalisation **C-File** held by
USCIS (27 Sep 1906 – 31 Mar 1956), because the petition had to state how the person arrived and was
verified against the manifest by a Certificate of Arrival. It is a paid request the user must make.
Note the pre-1922 trap: before the Cable Act, a married woman derived citizenship through her
husband and may not appear under her own name at all.

## Running several agents

- **Split the work, not the site.** One agent per website; different agents on different websites.
  Several agents hammering one host get the host closed to everybody.
- **Download once, share the file.** Any number of agents can read a saved page without touching
  the source again. Say in the brief where the file is.
- **Give each agent a different question**, and say in the brief what the others are doing, so two
  agents never research the same person.
- **When a site refuses** — 403, 429, a captcha, "unusual traffic" — stop and write it in the log at
  once, so the others don't walk into it. Do not switch identity, address or user-agent to get back
  in: a site saying no is asking for a different route — its own bulk download, an API, or a person.

## The standing rule: audit, then publish, every time

**Every new fact is audited for accuracy and then written into the artifact — all of it, every
view — before moving on.** Not at the end of the session, not when asked: as part of finding it.
The full protocol, including what the audit consists of and what it costs when skipped, is in
[publishing-protocol.md](publishing-protocol.md). Read it before publishing anything.

## Before you search anything: read the log

`findings.md` beside this file is the project's memory. **Read it in full before planning a single
search**, and read its "CLOSED — DO NOT REPEAT" block before every new line of enquiry, not just at
the start of a session. It records three things, and all three save time:

- **what is answered**, with the document that answered it;
- **what has been run to exhaustion**, with the exact spellings, filters and date ranges tried, so a
  negative is not re-earned;
- **what is still open**, ranked, with the route that looks most likely.

A search that duplicates a closed entry is wasted work even when it succeeds, because someone has
already paid for that answer. If a closed entry looks wrong to you, **write down why, with the
evidence, and then redo it** — that is a correction, not a repetition.

**Close the loop when you stop.** Append to `findings.md`: every question you answered and the
document that did it; every search you ran that found nothing, with enough detail that the next
person can see it was thorough (index, surname variants, year range, filters); and what you would
do next. A negative recorded in detail is worth nearly as much as a find, and an undocumented
negative is worth nothing, because the next agent will simply run it again.

## Publishing: every finding lands everywhere, every time

A find is not finished when you have verified it. It is finished when **every view of the work shows
it**. Research that lives only in a chat reply is lost; research that lives in one tab is misleading,
because a reader looking at another tab sees the old answer still standing.

**After each confirmed finding — and after each retraction — update all of these before moving on:**

1. **The person's own record**: the narrative, and the facts list with its grade and source.
2. **Every other person the finding touches.** A maiden name changes the husband's record and the
   children's. A corrected address changes everyone in the household. A disproved link changes the
   ancestor *and* the descendant.
3. **The chart or tree view.** Check it actually renders differently. A chart that shows only a given
   name and a surname will look identical after a discovery about someone's origins — if the finding
   belongs on the chart, put it in the displayed name or the subtitle, or it is invisible.
4. **The timeline**, if the finding has a date. Correct dates that are now known to be wrong rather
   than leaving both.
5. **The map or places view**, if it has a place.
6. **The documents or artifacts view**, if a record image or index entry carries the finding — and
   show the reasoning, not just the conclusion.
7. **The open-questions list.** Remove what is answered; promote what the finding makes reachable.
   A stale open-questions list is the fastest way to waste the next session.
8. **The research log**, including the negatives and the method that worked.
9. **The findings file beside this skill**, so the next researcher starts ahead of you.

**Retractions get the same treatment as discoveries, and are more urgent.** When something published
turns out to be wrong, correct every place it appears in the same pass. Leave the mistake visible
where it is instructive — a wrong conclusion with the evidence that overturned it teaches more than
a silent deletion — but never leave it standing as though it were still true.

**Check your own output.** Render the page, read the labels, confirm the count changed. Do not
report a view as updated without looking at it.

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
(Cloudflare), `us-census.org`, rootsweb, usgwarchives, archive.org lending books, `stevemorse.org`
(403 — so the Unified 1950 ED Finder by street address is not available; walk the ED descriptions).

## Fetching images without breaking the source

Every archive here serves page images, and the failure modes repeat. These cost real time tonight.

- **Throttle.** The 1950 census IIIF server returned empty files and HTTP 502 for six parallel
  requests, silently: `convert` then fails with "insufficient image data". **Two or three at a
  time, with a pause between batches**, and retry an empty file once before believing it.
- **Check the bytes, not the status.** A 200 with a tiny body is a failed fetch. Verify the file
  opens before drawing any conclusion from its absence.
- **archive.org scatters files across `iaNNNNNN` hosts.** `https://archive.org/metadata/<id>`
  gives the item's `d1` and `d2` hosts; collect several items' hosts and allow them in one call
  rather than one at a time. `https://archive.org/cors/<id>/<file>` serves from the allowed host
  where `/download/` would redirect to a blocked node.
- **Fetch single pages, not whole reels.** `https://archive.org/download/<id>/page/n<N>_w<WIDTH>.jpg`
  gives one page of a book or film without pulling a 250 MB PDF. This turned a half-hour download
  into a two-second request, repeatedly.
- **...but if the reel PDF is ALREADY on disk, render from it instead — it is ~100x cheaper again
  and needs no network.** `pdftoppm -f P -l P -r 300 -gray -png reel.pdf out`, then crop and
  `montage`. Twelve soundex cards render in about four seconds. First run `pdfimages -list -f P -l P`
  to learn the native pixel size: a census soundex page is a 2047x1275 JBIG2 **smask** over a nearly
  empty greyscale layer, so **300 dpi is native and a higher -r only upsamples**. `pdfimages -png`
  pulls that bilevel mask out on its own (`-negate` it); it is crisper than the composite render and
  is the best you can do on a faint word. Check the downloaded byte count against the metadata
  `size`, and `pdfinfo` for "Couldn't find trailer dictionary", before trusting a reel.
- **archive.org node hosts are allowed piecemeal, and they differ per item.** The `/page/` endpoint
  and `/cors/` both 302 to the item's own `d1`/`d2` node; if that node is not allowed the item is
  simply unreachable, however well a neighbouring reel worked. Get the node from
  `https://archive.org/metadata/<id>` (`d1`, `d2`) and ask for it by name rather than probing.
- **Crop before you look.** Render at a useful width, crop to the column that matters — a card's
  header, a schedule's address column — and montage six to eighteen at a time. Reading a full page
  when a 16% strip carries the answer wastes the budget that finding the next record needs.

## Agents get upgraded, not merely restarted

An agent's brief is written before the work is done, so it is the most out-of-date thing in the
project the moment it starts. **Never resume an agent on its original brief.** Every resume, and
every new agent on a lane someone has already worked, carries the corrections earned since.

This is a standing rule, not a courtesy. Tonight each of these changed what an agent did next:

- **A disproof is worth more than a find, and it must travel.** When the Wilkinson County
  hypothesis died, every agent that might have chased Francis C. Farrand needed to know *why* —
  eight children born, two living, both daughters — so none of them re-derived it.
- **A structural insight reshapes the search.** "In January 1920 he was 23 and unmarried, so he is
  a son on his father's card, not a head" turned a failed hunt into a found family in one montage.
  That belonged in the brief, not in a report afterwards.
- **A tool's bug invalidates work already filed.** The arrival index's residence filter silently
  misses exact matches. The moment that was known, every negative taken with it became unproven —
  including ones already written into the log as closed.
- **A narrowed target saves a sweep.** Reading one district down to "Blake Avenue 170 to 194" cut
  a seven-district shortlist to one.
- **A cost lesson repeats until it is written down.** Six parallel image fetches return error JSON
  that reads as a truncated file. That cost time three separate times before it became a rule.

**How a resume message should be built.** Name what changed since the brief and why it matters;
name what is now closed so it is not redone; name the single best next step rather than the whole
lane; and restate the audit standard. Keep the agent's own good work visible to it — an agent told
only what it got wrong will discard the method that was working.

**Corrections flow through the log, not between agents.** In-process agents cannot message each
other. A coordinator that tries will fail; a coordinator that writes its audit into `findings.md`
and has every agent re-read that file on resume will not. So: audits are appended to the log, and
**re-reading the log is the first instruction in every resume.**

**Retractions travel at the same speed as findings.** When an audit kills something already
published, correct it in the artifact *and* strike it through in the log where it stands, leaving
the error legible with its correction attached. A claim silently deleted is a claim that will be
rediscovered and believed again.

## Keeping a coordinator alive

A coordinator is the only agent whose loss is silent. A research agent that dies stops producing
files and the gap is obvious; a coordinator that dies leaves everyone believing the work is still
being watched. Tonight one was lost to a rate limit and another to a container restart, and in
both cases the main session carried on assuming audits were happening.

Three things make one durable:

- **Its state lives in the log, not in its head.** The coordinator keeps one section,
  `## COORDINATOR STATE — <timestamp>`, and **rewrites it at the start of every pass**, before it
  does any checking: which lanes are live, each lane's last activity, every open audit question,
  and what the next coordinator should look at first. Written at the end of a pass, it is lost
  exactly when it is needed.
- **A watchdog outside the agent.** Schedule a message back into the session — `send_later` — that
  checks the timestamp on COORDINATOR STATE and respawns the coordinator if it has gone stale, then
  schedules the next check so the chain does not break. The agent cannot monitor its own death;
  something outside it must.
- **A brief that assumes a stranger will read it.** The replacement has none of the original's
  context, so the brief must carry the lanes, the closed work, the known time-wasters and the
  audit standard in full. If a coordinator can only be resumed by the session that spawned it,
  it is not durable.

The same logic applies to research agents, which is why every brief says **append to the log as you
go, not at the end**. Tonight four agents died and lost nothing, because they had been writing as
they went; the two that reported only at the end would have lost everything.

## Two kinds of 403, and the decision about honest access

**A 403 is not one thing, and treating it as one retired a whole corpus for an afternoon.**

- **A 403 from our own proxy** is an allowlist question with a one-step fix: `update_environment`.
  `tile.loc.gov` — the image server behind Chronicling America — was written into the log as
  "closed, 403" when it had simply never been allowed. That one wrong line silently took page
  images away from every later lane until a coordinator measured it again and got HTTP 200.
- **A 403 from the origin** — Akamai, Cloudflare, a site's own edge — is a refusal, and we accept
  it. `a860-historicalvitalrecords.nyc.gov` is this: the tunnel opens, the origin says no.

**So: run `get_environment` before writing any host down as closed**, and record which of the two
it was. "Blocked" without that distinction is worse than no note at all.

### The settled position on honest, unauthenticated access

A lane asked whether to keep reading `www.loc.gov` with a plain, generic user-agent while the
toolkit's own rule says to wait for an approved allowlist string. **The decision: keep reading, and
write nothing into `LOC_USER_AGENT`.**

The line is between *identity* and *evasion*:

- **Allowed:** an honest generic client name carrying no personal details, paced inside the
  publisher's own published rate limit, taking the answer the server gives. That is ordinary use of
  a public API, and the clean 200s with no challenge are the server agreeing.
- **Not allowed:** inventing an approval string we do not hold, or dressing the client as a browser
  or a person to get past a refusal. Writing a fabricated value into an "approved user-agent" field
  is two wrongs at once — spoofing, and a false claim of permission.

The agent that refused to invent that string, and said so instead of quietly filling it in, made
the right call. **A refusal recorded with the one human step that would lift it is a result, not a
failure** — and four lanes reaching hard blocks and logging all four as refusals is the system
working.
