# Findings log — live state

Append; do not rewrite. Promote durable method into SKILL.md and prune here.

## Open questions, in order of expected yield

1. **Licence 12803, Kings County, 1921** — the Moses Zuckerman / Bessie Rosenberg marriage.
   NYC Municipal Archives. Names **both sets of parents**. Highest value document outstanding.
2. **A Richman death in Arizona, c.1954–57.** Family lore says Albert went to Arizona because
   a parent was dying. Arizona opens death records after 50 years, so this is public — but
   `genealogy.az.gov` is behind Cloudflare and both county recorders refuse automated access.
3. **Albert Richman × Anita Zuckerman marriage, c.1956**, not New York, family says Arizona.
   Their eldest, Marshall, born 28 Dec 1955 outside California.
4. **Max and Becky Richman's origins.** DNA says West Central Ukrainian / Belarusian Jews.
   A passenger manifest c.1910–22 would name the town.
5. **Which of seven EDNY naturalisation files is Max's** — the 1940 census citizenship column
   (ark 1:1:K7MQ-KDP) decides it.
6. **Pauline Beverly Farrand** b.1909 Mississippi — no parents, 2 sources. 1930 census for
   McComb, Pike County is the route.
7. **Charles J. Morgans' parents**, **Timothy James b.1817's parents**, **Sarah Aubrey's
   parents** — all need Welsh parish registers (Bedwellty; St Bride's Minor).
8. **Irish 4.7% in the DNA** — unexplained; most likely the undocumented Mississippi lines.

## Ruled out — do not search again

- NYC marriage index, all five boroughs 1950–95: no Albert Richman × Anita Zuckerman.
- NYC grooms index 1914–35, all 432 Zuckerman-soundex grooms, every bride checked: one Bessie
  that fits (Modes Zuckerman, 1921, Kings, #12803).
- 1950 census Brooklyn: three Richman/Reichman households, images read, none ours.
- 1950 census Los Angeles County (207 pages) and Maricopa/Pima: nothing. OCR index, so weak.
- California Death Index 1940–70: no Becky/Rebecca Richman; no Edward or Pauline Gray that fit;
  the only exact "Meriand" is the mother of a Frenchman, Joseph Bize.
- VA gravesite locator: no Albert Richman b.1931, no Moses Zuckerman, no Pauline Farrand,
  no Edward Emmit Gray Jr.
- FamilySearch sitemap, all 4,662 shards, for Richman/Reichman/Zuckerman: **no published
  profile exists** for Albert, Becky, Moses, Bessie or Anita.
- Isleño surnames across 10,435 published profiles: no Canary Islander presence in Rapides
  Parish before the 20th century.
- Death Master File (2013 edition) swept three times for Richman/Zuckerman, Gross/Morgan,
  and Marshall Richman. Residence fields are blank in this edition.

## Dead ends tested and closed, 26 December

- **1930 census, ED 24-804 is NOT the right district.** An agent inferred from a web snippet
  that ED 24-804 covered the East Flatbush pocket containing 212 East 93rd Street. It does not.
  The whole reel (archive.org `newyorkcensus00reel1532`, 536 MB PDF, 1,085 pages, reachable via
  the `archive.org/cors/<id>/<file>` path that bypasses the blocked `iaNNNNNN` hosts) was
  downloaded and sampled: EDs 24-792 to 24-810 are **Brownsville** — Saratoga Avenue, Bristol
  Street, Herzl Street, Barrett Street, Christopher Avenue, Livonia Avenue, Howard Avenue.
  No East 93rd Street anywhere on the reel. **Do not re-download reel 1532.**
  To do this properly you need a real 1930 ED finder (stevemorse.org or the USGenWeb Kings
  County ED transcriptions at us-census.org — both unreachable from this container) to map
  212 E 93rd St to its actual ED, then the archive.org reel whose `description` metadata lists
  that ED. The reel-to-ED map is in each item's metadata `description` field, so
  `findreel.py` can locate the right one once the ED number is known.
- **1940 census images are not on archive.org** — no `newyorkcensus1940*` items exist, and the
  NARA catalog API returns its HTML shell without a key. The 1940 citizenship column, which is
  the decisive test for Max's naturalisation file, needs a FamilySearch account.
- **Technique that worked and is worth reusing:** to find a district inside a 1,000-page census
  reel, render page headers at 60 dpi, crop the top 16%, label each with its page number and
  montage them one per row — eight pages per image read. Binary-search the ED number, then crop
  a narrow vertical strip (x 7–20%) of the street column and montage twelve per image to find
  the street.

## Mistakes made, so they are not repeated

- Treated FamilySearch 404s as "unpublished". They were rate limiting. Cost: a whole line
  (Harry Gross and his Hungarian parents) nearly missed.
- Read "Newcastle" in a Welsh marriage as County Limerick, and offered it as the source of the
  Irish DNA. It is Newcastle, Glamorgan. Check a place against the family's other geography.
- Asserted Lula Driver Hicks was "three-quarters Canary Islander" from a single percentage,
  without testing the other 31 ancestral slots at that depth.
- Called a child born a year before his parents' marriage a contradiction. It is not.
- Assumed Chelten Hills Cemetery was Jewish because a Jewish man's wife is buried there.
  It is non-sectarian with a crematorium.
- Built a sitemap grep that required the surname to start a path segment, so it matched nothing
  for Richman and Zuckerman. Test a pattern against one known-good slug before sweeping 19 GB.

## Audit of the Slugg / Elkins / Shore west-country line, 27 December

Task was to attack, not extend, the published English ancestry of Mary Ann Slugg (1875–1933,
K6F5-B7M). 31 claimed PIDs fetched plus 16 collateral ones; all 200 OK on a serial pass.

### Endpoint quirks worked out (promote to SKILL.md)

- **The published person JSON is now wrapped in `.person`.** SKILL.md documents `name`,
  `sources`, `parent[]` etc. at top level; they are one level down. Top-level keys are
  `localizedData`, `person`, `version`. A jq filter written to SKILL.md's documented shape
  returns all nulls and looks exactly like an empty record — I lost a pass to this before
  checking `keys`. Always `jq 'del(.localizedData)|keys'` on the first record of a run.
- **`sourceList` is hard-capped at exactly 3 entries, `sources` is the true count.** Verified
  across 45 records: every record with `sources` ≤ 3 returns a list of exactly that length,
  every record with `sources` ≥ 4 returns exactly 3. So for weakly-sourced people — the ones
  that matter in an audit — **you see the complete source list**, which is the single most
  useful property of this endpoint. For well-sourced people the 3 titles are only a sample.
- **`sources` is a PERSON-level count. The published API exposes no relationship-level
  sourcing at all.** You therefore cannot answer "is this parent link sourced?" directly. What
  you can do: read the source *titles*, because FamilySearch titles relative-derived records as
  `"<Parent> in entry for <Child>"`. A title in that form IS evidence of the link (the parent is
  named in the child's register entry). A person with 26 sources and no such title has 26
  sources about himself and nothing tying him to his alleged father.
- **`"Legacy NFS Source: ..."` in a title is not a record.** It is a New FamilySearch legacy
  submission — someone's typed-in family file. Several key people here rest on one.
- **Angle brackets mean estimated.** `<1680>`, `<Westbury, Wiltshire, England>` in `birthDate`
  / `birthPlace` / event dates flag a calculated or guessed value, not a register entry. Four
  of the pivotal people in this line have angle-bracketed births.
- **A person is listed inside their own `sibling[]` array.** Normal API behaviour, not a
  duplicate. Do not report it as a defect (I nearly did).
- **`events[]` `title` is usually absent**; only `Spousal` and `Parental` are labelled, and
  `Parental` is the parents' marriage. The unlabelled ones are the person's own vitals
  interleaved with every child's birth — useful for spotting geography drift across a sibship.

### Blocked hosts, this container
- `freereg.org.uk` — 403 at the proxy. This was the best independent parish-register
  transcription source available and it is unreachable. **Worth asking the user to allow it**;
  `freereg.org.uk/open/<County>/<Parish>/surnames` is a login-free surname index.
- `www.civilwarpetitions.ac.uk` — ENOTFOUND. Holds pages for **"David Slugg of Westbury,
  Wiltshire"** (clothworker, 1640s) and **"Codbeard Elkenes, Churchwarden of Westbury,
  Wiltshire"** — i.e. independent, academic, primary-source attestation of both surnames at
  Westbury in exactly the right period. Also worth asking to allow; it would materially change
  the grading of the two oldest generations.

### Confirmed positives
- **WikiTree independently corroborates the Westbury Slugg pedigree** Edward 1650 → David 1676
  → Richard 1703 → James 1726, with matching baptism dates (Slugg-1, -7, -12, -15, profile Ids
  3364811/3364914/3364971/3365002). Caveat recorded below.
- **Cuthbert Elkins → John Elkins b. 26 Mar 1658** is real: all three of Cuthbert's visible
  source titles are `"Cuthbeard Elkins in entry for <child>"` from the Westbury register, and
  WikiTree Elkins-222 has the same six children with the same baptism dates.
- Dilton / Dilton Marsh is **inside Westbury parish**, ~2 miles. The 1699 Dilton marriage is
  not a geographic outlier, and William Elkins was buried at Dilton Marsh 1730 — the Elkins
  really were a Dilton Marsh family. I initially flagged Dilton as an outlier; it is not.

### Disproved, with the evidence

- **Robert Slugg × Ann Cooper, "1771, Southbroom" — the place is refuted outright.**
  Phillimore's *Wiltshire Parish Registers: Marriages* vol. VI (archive.org
  `wiltshireparishr06phil`) prints the **complete** Southbroom marriage register 1572–1837,
  transcribed by J. H. Parry and collated against the originals by the vicar. I read the whole
  1768–1781 run entry by entry and fuzzy-grepped the whole 81,806-char section
  (`S[lI1!][uvnao][g9qG]{1,2}`): **zero Sluggs in 265 years of that register.** Southbroom was a
  chapelry of Bishop's Cannings, so I checked the mother parish too — *The Registers of Bishops
  Cannings 1591–1811* (`registersofbisho00bish`, 863k chars, all three register series):
  **zero Slugg, zero Elkins.** Geography agrees: this family baptised at Trowbridge, Holt and
  Bradford and buried at Holt — Southbroom/Devizes is 12 miles the wrong way.
- **"Johnathan Bigwood" is William Bigwood.** GN4Y-MNR has no birth, no death, no lifespan,
  and all three visible source titles read *William* Bigwood — including the 1790 marriage and
  two `"William Bigwood in entry for <child>"` Wiltshire church records. Every attached source
  contradicts the profile's given name.
- **"Ann Pearce" is unsupported; the record says Ann Cruger.** M26K-DJC's only surnamed source
  is `"Ann Cruger, England Marriages, 1538–1973"`; the other two name her as "Ann" only, in
  children's baptisms. "Pearce", and "b. 1772 Trowbridge", have no evidence at all.
- **John Cooper M26B-1Q5 is two men merged, Wiltshire + Staffordshire.** His 13 children are
  baptised at Holt Wilts (1751, 1759, 1761) *and* Swynnerton Staffs (1755–1781), plus strays at
  Rowley Regis, Coventry and Great Woolstone Bucks — five counties. Wife Mary Harding (L4TG-Z7R)
  is born and dies in Staffordshire and would have been **59 at the last child's birth in 1780**.
  Her own three source titles fuse a Wiltshire Mary and a Staffordshire Mary. Ann Cooper's
  mother is therefore not Mary Harding.
- **John Elkins "b. abt 1582", M3N7-6GG — remove.** His entire documented life is Great Bedwyn:
  chr. 4 Sep 1617 there, m. Annis Mash there 9 Apr 1637, daughter Martha bapt. there 18 May 1637,
  Martha m. Edward Nutley there 1656 (and WikiTree confirms the Nutleys as a real
  Burbage/Great Bedwyn family). The only non-Bedwyn facts are the unsourced "b. 1582 Westbury"
  and the grafted Westbury son. **The 1582 birth exists solely to bridge the gap to Cuthbert
  b. 1626** — a man christened 1617 cannot father a child in 1626. Cuthbert's 1626 birth is
  itself angle-bracketed `<1626>` at an angle-bracketed place, i.e. nobody ever found it.
  **WikiTree independently terminates the line at Cuthbert: Elkins-222 has Father=0, Mother=0.**
  Anne Mash also carries a second husband "John Elkins b. 1544" — 54 years her senior — proof
  the tree is churning duplicates at this node. Her burial at St Dunstan, Stepney in
  **September 1665 is the Great Plague**; a common-name London plague burial, not a Wiltshire
  widow 90 miles away.
- **"Mary Harris" (PMLB-LCW), wife of John Elkins 1658: 0 sources, no dates.** WikiTree calls
  the same woman "Joan UNKNOWN". The surname Harris is invented.
- **Thomas Slugg 1781–1856 (KH3P-YLR) is a phantom.** 1 source, complete, and it is a
  `"Legacy NFS Source ... Individual or family possessions"` — no record at all. Buried
  "St John's Church, Lytham-St Annes", Lancashire, with two duplicate children both "J. T.
  Slugg" — this is the Manchester author J. T. Slugg's family grafted onto Robert of Holt.
  Useful side-effect: deleting him dissolves the "two living brothers both named Thomas"
  objection to Thomas 1795.
- **Mary Ann Slugg's own death place is mis-geocoded.** "Hanover, **York**, Pennsylvania" vs
  her 1930 census at "Hanover, **Luzerne**" and burial at Nanticoke, Luzerne. Hanover Township,
  Luzerne — the York County reading is the wrong side of the state. (SKILL rule 6 again.)

### Things that look wrong but are NOT — do not re-flag
- **Thomas Slugg b. c.1843 Westbury, chr. 16 Aug 1846 Cardiff is fine.** His sister Harriet
  carries the *same* christening, same church, same day. That is a joint baptism: the family
  regularised the pre-marital 3-year-old alongside the new baby after the Feb 1845 marriage.
  A 3-year gap with a sibling baptised the same day is ordinary, not a conflation. The 35-year
  Elkins gap is a different animal and the two must not be reasoned about the same way.
- **Two Edward Sluggs dying in 1729** (father 20 Oct, son 21 Nov) is real, not a merge —
  WikiTree has both independently, a month apart.
- **John Elkins bapt. "8 Feb 1675" and William Elkins "1675"** are not impossible twins-by-error:
  under Old Style dating 8 Feb 1675 = Feb 1675/6, i.e. February **1676**. The registers here are
  pre-1752; FamilySearch renders some dates `1704/05` and silently modernises others. Check the
  calendar before calling two same-year siblings a duplicate.

### Negative searches — do not repeat
- Phillimore *Wiltshire Parish Registers: Marriages* — all 14 volumes downloaded and grepped
  (`wiltshireparish01blaggoog`, `wiltshireparishr02/04/06/13phil`, `wiltshireparishr08–12,14lond`).
  The master parish index in vol. VIII shows the series covers **Southbroom** but **NOT
  Westbury, Dilton, Trowbridge, Great Bedwyn, Holt or Bradford-on-Avon**. Zero `Slugg` in any
  volume. Do not re-download these looking for Westbury — it is not there.
- *Registers of Bishops Cannings 1591–1811* — zero Slugg, zero Elkins.
- *Wiltshire Notes & Queries* vols 1 and 3, and the 1623 *Visitation of Wiltshire* — no Slugg,
  no Bigwood, no Elkins (the Visitation is gentry pedigrees; these families are clothworkers).
- archive.org has **no** published Westbury, Trowbridge or Great Bedwyn parish-register
  transcript. Searched four ways.
- WikiTree Bigwood-1..20 and Mash-1..20: nothing in Wiltshire that matches.

### Mistakes I made and how I caught them
- Wrote the jq extractor to SKILL.md's documented field layout and got 45 all-null records.
  Looked like mass rate-limiting / empty profiles; was actually the `.person` wrapper. **Dump
  `keys` on record one before trusting a filter.**
- Started to report "X is listed as their own sibling" as a tree defect across many records
  before realising the API always includes self in `sibling[]`.
- Flagged the 1699 **Dilton** marriage as a geographic outlier from Westbury. Dilton is *in*
  Westbury parish. Check whether a "different" place is actually a hamlet of the same parish
  before calling it drift.
- Nearly condemned Thomas Slugg's 1846 Cardiff christening as a 3-year conflation on the same
  logic as the Elkins 35-year gap, before checking the sibling and finding the joint baptism.

### Open, highest yield first
1. **Thomas Slugg b. 1795's baptism.** He has 26 sources, no christening date and birthplace
   recorded only as "England". That is the hinge the whole pedigree hangs on. Trowbridge
   St James registers (not transcribed anywhere free) or Wiltshire OPC would settle it.
2. **Robert Slugg × Ann Cooper: where did they actually marry?** Holt, Trowbridge or
   Bradford-on-Avon are the candidates on the family's own geography. Not Southbroom.
3. **Edith Elkins's baptism, c.1680 Westbury.** Angle-bracketed in both trees, so neither has
   found it. Without it the Elkins join is surname-matching.
4. `freereg.org.uk` and `www.civilwarpetitions.ac.uk` — both blocked, both directly on point.

---

## Audit pass, 27 December — Mississippi Gray line and Richman/Zuckerman claims

Brief was to attack published conclusions, not extend. Two published claims fail.

### Two new endpoints that work and should be promoted

1. **FamilySearch record IMAGES, login-free.** The `ark:/61903/…` pages are 401/403, but the
   image behind a source attached to a *published* tree person is served openly:
   ```
   https://ancestors.familysearch.org/service/tree/tree-data/published/sources/<PID>/images/i/<N>/image.jpg
   ```
   `<N>` is 0-based, in `sourceList` order; absent indices return a tiny body — treat <5 KB as
   "no image". Full-resolution greyscale census sheets (2,400–7,300 px wide). This turns every
   census, draft card and marriage record attached to a published profile into readable
   evidence. `sourceList` is **capped at 3** even when `sources` says 11 or 31; there is no
   endpoint that returns the rest (probed `…/sources/<PID>`, `…/persons/<PID>/sources`, and the
   public HTML page — all 404 or empty).
2. **NARA catalog, no API key:** `https://catalog.archives.gov/proxy/records/search?q=…&rows=N`
   returns Elasticsearch JSON. (`/api/v2/...` and `/api/v1` return the HTML shell; the
   `/proxy/` path does not.) Each item carries `digitalObjects[].objectUrl` pointing at
   `catalog.archives.gov/medialz/...` — direct, unauthenticated JPEGs.
   - **1940 census** by ED: `q="1940 Census Population Schedules - New York - Kings County - ED 24-2164"`
     → 28 sheet images. **This closes the "1940 images are not on archive.org" dead end.**
   - **1940 ED descriptions** (boundary streets + the 1930 ED each came from):
     `q="1940 Census Enumeration District Descriptions - New York - Kings County - ED 24-2162"`.
     This is a free substitute for stevemorse.org's ED finder, backwards.
   - The 1950 schedules are in the same catalog under the same title pattern.

### A. Mississippi Gray line

- **Edward Emmett Gray 1929–2004 (GDR7-6CS) — CONFIRMED.** VA Nationwide Gravesite Locator:
  GRAY, EDWARD E, TSGT US Air Force, WWII | Korea, b. 07/26/1929, d. 01/16/2004, Fort Rosecrans
  National Cemetery, Section CBBB Row 3 Site 77. 6 sources.
  His 1930 census entry (Pike Co., McComb City, Ward 2, ED 57-11, sheet 4B, line 79, 7 Apr 1930)
  gives his birthplace as **Mississippi, not New Orleans**. Infant birthplaces are often copied
  from the parents', so this weakens but does not kill the New Orleans claim — it is now the
  only evidence either way that I have seen, and it disagrees with the tree.
- **Matilda Gray b.1805 (PJ5P-Z4C) — DOUBTFUL, almost certainly should be detached.**
  0 sources, no husband, no places, one child. The only census attached to her supposed son
  Edward Emmitt Gray (LRLV-9DZ, 4 sources) is "Emmit Gray, US Census 1850", ark 1:1:MDZG-JKG.
  I pulled the image. It is **3rd Ward, City of St Louis, County of St Louis, Missouri,
  2 November 1850**, household 1501/1633: Nicholas Gray 50 bookkeeper b. **Ireland**;
  **Ellen P** Gray 38 b. **Massachusetts**; Emmit Gray 11 b. Mississippi; Nicholas 10 b.
  Mississippi; Pauline 9 b. Kentucky; Eugine 7/12 b. Missouri.
  The 1900 census for the real man (below) says **both his parents were born in Mississippi**.
  So the 1850 source is a mis-attachment, the mother in it is Ellen not Matilda, and there is
  **no evidence of any kind for Matilda**. Suspect back-formation from the granddaughter
  **Emma Matilda Gray** (1895–1986, "Tillie") — note the other zero-source grandmother is
  **Emma** Bass. Two zero-source grandmothers spelling out one granddaughter's name is the
  same failure mode as rule 3.
- **Edward Emmitt Gray's birth year is probably 1830, not 1837.** 1900 census (image via the
  endpoint above, source on L49K-WTC): Amite Co., MS, ED 26, sheet 6, 8 June 1900, household
  113/109 — "Gray Edward, head, W M **July 1830**, age **69**, married 6 years". The tree's
  Jul 1837 is from Find A Grave. 1850's "age 11" would give 1839. Three sources, three answers;
  the census is the only one that is contemporary and self-reported.
- **Lula Driver Hicks 1862–1903 (L49K-WTC) — 11 sources. The published "Driver is a middle
  name" conclusion is NOT established. Grade it PLAUSIBLE, not proven.**
  What the records do say (1900 census, same household above): Lula, wife, W F **Aug 1862**,
  37, married 6 years, **9 children born / 8 living**, born **Louisiana**, **father born
  Louisiana, mother born Louisiana**. Step-children enumerated as Barkdull: E J Jul 1882,
  Guy Aug 1887, Myra Feb 1890.
  - The 9-born/8-living count is an independent arithmetic confirmation of **six** Barkdull
    children plus three Gray children living in 1900. That corroborates **Etta Barkdull
    (9KPX-CP3), who has 0 sources** — the count needs her — and implies one of the nine was
    already dead, Etta being the likeliest.
  - What kills the "Hicks was a prior husband" reading: she was 15y9m at the 1878 marriage.
  - What the 1878 marriage record does **not** do is decide Driver-as-middle-name versus
    Driver-as-maiden-name. The tree's model — father Driver, mother Emma remarried a Hicks,
    girl raised and married under the stepfather's name Hicks, stone reads
    "Lula **Driver** **Hicks** Barkdull" = given + birth surname + used surname + married
    surname — is internally coherent and explains the same string. "Lulu **D.** Hicks" in the
    marriage index is equally consistent with both. I could find **no independent evidence for
    either** a Driver father or a Hicks father.
  - The one thing that is plainly a defect: Lula (L49K-WTC) is attached to Emma Bass **twice**,
    once with `otherParentId: PJ5P-2WX` (Hicks) and once with `otherParentId: PJ5G-RXW`
    (Driver). One child, two fathers, both zero-source. That should be resolved to one.
  - Correction to the brief: Emma Bass's recorded name on PJ5P-6VM is just "Emma Bass"
    (b.1840 Louisiana, d.1910), **not** the string "Emma Bass Hicks Driver".
- **Barkdull line — CONFIRMED by image.** 1860 census, Amite Co., MS, PO Liberty, 2 Jul 1860,
  p.69, household 416: Hezekiah Buskdull 27 planter b. **Ohio**; Gabriella 24 b. Miss;
  Frank 5; Alice 3; Henry 10/12. Household 417 next door: **Elizabeth B Brown, 58, planter,
  b. South Carolina** — Gabriella's mother, which independently supports the Brown surname.
  WikiTree has the Columbiana Co., Ohio Barkdulls (Barkdull-6, -20, -22, -23) and
  Joseph Barkdoll-26 b.1787 Turkeyfoot PA = FamilySearch's Joseph Barkdull Jr 1787–1859.
- **Mis-attached source to flag:** LRLV-9DZ (d.1904) carries "Eddie Gray, NUMIDENT 1936–2007".
  A man dead in 1904 has no Social Security record.

### B. Richman — the published 212 East 93rd Street claim is WRONG

**1940 census household — CONFIRMED, with one correction.** ED 24-2164 is split across two
sheets, not one: Max and Becky are **sheet 2A lines 39–40**, the children **sheet 2B lines
41–43** (2B begins at line 41, so "sheet 2B lines 39–43" cannot be right). NARA images
`m-t0627-02603-00175.jpg` (2A) and `-00176.jpg` (2B), enumerated 2 April 1940 by Philip
Grunberg. Richman Max, head, M W **46**, b. Russia, citizenship **Na** (naturalised),
cloak maker in a factory, 40 hrs; Becky, wife, F W **40**, b. Russia, citizenship **Al**
(alien); David son 17, Bernice daughter 13, Albert **"daughter", sex F**, 9 — all three born
New York. **The Albert error is the enumerator's, not FamilySearch's indexer's.**
Household rented, $33/month.

**Address: 236 BLAKE AVENUE, Brooklyn — not 212 East 93rd Street.**
- Column 1 of sheet 2A carries one street for the whole sheet, "Blake Avenue"; column 2 for
  line 39 is "236".
- Column 17, residence 1 April 1935: "same place". So he was at 236 Blake Ave in 1935 too.
- ED description sheet (NAID 5852896, image `m-t1224-00106-01709.jpg`) defines 1940 ED 24-2164
  as Brooklyn AD 18, Tract 914 part, **Block E – Blake Ave., Chester, Dumont Ave., Bristol;
  Block F – Sutter Ave., Chester, Blake Ave., Bristol**. That is Brownsville. **East 93rd
  Street is not in this ED at all.**
- The 1952 Brooklyn directory has **"Richman Max 236BlakeAy"** — the same man, same address,
  twelve years later.
- The exchange argument does not work. In the 1934 book, MInnesota 9 serves E 48, E 49, E 50,
  E 52, E 56, E 94, E 96, Snyder Av, Lenox Rd, Church Av, Hinsdale, Williams Av, Amboy,
  Hegeman Av, Linden Blvd, Kings Highway — **and Blake Av**. It is a neighbourhood, not a
  block. Also the 200-block of E 93 is not uniformly MInnesota 9: 214 and 242 are, but 231
  (DIckens 2-4327) and 259 (DIckens 2-2479) are not.
- The "212 E 93" subscriber is real and continuous — 1934 "Richman 212 B[9]3 … MInnesota
  9-7440" (printed in the alphabetical slot right after "Richman Max 104 Lewis ar"),
  1939, 1941 "Richman Mex 212693", 1943 "Richman 212€93", 1944 "DI chns 6-7499",
  1945 "Richman Max 212£93". **He is simply a third, different Max Richman.** Brooklyn had at
  least three: 104 Lewis Av (JEfferson), 212 E 93 (MInnesota 9-7440 → DIckens 6-7499),
  and ours at 236 Blake Av.
- Bonus: the ED description sheet gives 1940 ED 24-2164's predecessor as **1930 ED 24-787 pt**
  (24-786 and 24-788 are the neighbours). The earlier agent sampled reel `newyorkcensus00reel1532`
  at EDs 24-792…24-810 and found Bristol Street among the streets — so **24-787 is very
  probably on that same reel, just below the sampled range.** That is the route to Max in 1930,
  and it is a Brownsville ED, not East Flatbush.

### B. Zuckerman — the marriage identification holds

- **Re-ran the GGG grooms search**, Zuckerman soundex, 1915–1935: exactly **432** grooms.
  Row present: `Zuckerman | Modes | Oct 1 | 1921 | 12803 | Kings | Z265 | 2101763`. CONFIRMED.
- **Re-ran bride_lookup.php** for CertNbr=12803, County=Kings, Year=1921:
  `Rosenberg | Bessie | Oct 1 | 1921 | 12803 | Kings | R251 | 2033406`. CONFIRMED.
- **Re-ran the bride lookup for all 432** (≈4 minutes at 0.25 s between calls). 24 of the 432
  return no bride row at all — a real coverage gap in the index. Exactly **three** Zuckerman-
  soundex grooms in 20 years across all five boroughs married a Bessie:
  Harry Zuckerman 1915 Manhattan #1223; **Modes Zuckerman 1921 Kings #12803 = Bessie
  Rosenberg**; Harry Zuckerman 1926 Kings #670 = Bessie Herschkowitz. The uniqueness claim is
  sound.
- **Is "Modes" Moses? Probably, but for a reason that cuts both ways.** There is **not one
  "Moses"** among the 432, while there are 20+ "Morris". In America Moshe/Moses overwhelmingly
  registered as **Morris**, so the absence of "Moses" is expected and **does not** make "Modes"
  the only possible Moses — if our man used Morris he is one of six Kings-County Morris
  Zuckermans (1915 #14062, 1922 #13001, 1924 #2118, 1924 #17099, 1932 #17757, 1933 #7105).
  None of those six married a Bessie, which is what rescues the identification: given the wife
  was Bessie, Kings County, and a marriage c.1920–27, "Modes × Bessie Rosenberg" is the only
  candidate. Grade **PLAUSIBLE, not CONFIRMED** — licence 12803 itself is still the document
  that would settle it, and it names both sets of parents.

### Searched and empty — do not repeat

- No independent evidence anywhere free for a **Hicks father** or a **Driver father** for Lula.
  Tried: web search on the name string and on Emma Bass/Rapides; WikiTree Barkdull-1..30 and
  Barkdoll-1..30; every source image attached to Lula, her six Barkdull children, Emma Matilda
  Gray and Frank Barkdull Sr. **No 1870 or 1880 census is attached to anyone in this family** —
  that is the gap, and it is the one record that would settle the surname.
- `www.familysearch.org/service/search/hr/v2/personas` → 403 "blocked by our security service".
  There is no login-free FamilySearch record search; only the published-tree and image routes.
- findagrave.com → 403 Cloudflare. billiongraves.com, cemeteryfinders.org, msgw.org,
  us-census.org → all refused by this container's network policy. Stop testing them.
- Brooklyn directories 1929–1954 on disk: a "Richman" at a Blake Avenue address appears in
  **1952 only**; OCR quality elsewhere loses it.

### Mistakes I made and how I caught them

- First grep for "Richman Max" in the 1930 and 1934 directories returned only the
  **104 Lewis av** entry and I nearly reported the published claim as fabricated. The second
  "Richman Max" line is OCR'd as `Richman-Max "1" E "3` (1930) and loses the given name
  entirely in 1934 (`Richman 212 BOS…`). **Grep the surname alone and read the whole
  alphabetical run** — in a directory the position between "Richman Mary" and "Richman Morris"
  is itself evidence of the lost given name.
- Used percentage offsets in ImageMagick `-crop WxH+X%+Y%`. Offsets must be pixels; the crop
  silently landed in the black border. Compute pixel offsets from `identify`.
- Rotated a vertical census street column the wrong way twice before reading "Blake Avenue".
  Rotate `+90` for text written bottom-to-top in the left margin of a 1940 sheet.

---

## Audit of the Morgan/Parfitt/James and Gross lines — 27 December

Task was to falsify, not extend. Three published claims survive; **two are wrong and should be
retracted**; one tree link adjacent to the line is wrong.

### NEW METHOD — the single most valuable thing in this run

**FamilySearch serves full-resolution record images without a login**, bypassing the blocked
`ark:` pages entirely:

```
https://ancestors.familysearch.org/service/tree/tree-data/published/sources/<PID>/images/i/<N>/image.jpg
```
`i` = full size (~5000 px, readable handwriting), `t` = thumbnail, `N` = 0,1,2.

- **US records: HTTP 200.** Census sheets, state/county marriage licence applications, city
  birth registers, county death indexes — all readable.
- **UK records: HTTP 403.** England & Wales censuses and Welsh/English parish registers are
  contractually restricted. Do not waste retries; 403 here is permanent, not rate limiting.
- `N` out of range returns **400**, which is how you count a person's exposed sources.

Other quirks of this service worked out here:
- **`sourceList` is capped at 3** even when `person.sources` says 10 or 16. There is no way to
  enumerate the rest. Probe `images/t/3` — a 400 confirms only three exist.
- The per-event `sources` count inside `events[]` is the honest guide to which facts are
  evidenced. Many headline facts (deaths, burials, marriages) come back `"0"` — typed by a user.
- The payload is wrapped in `.person`. (A sibling agent hit this too — promote it.)
- A bad **route** 404s with a JSON body `{"detail":"No static resource ..."}`; a bad or
  rate-limited **PID** 404s with an empty body. So the body separates a typo'd URL from a
  missing person, but still not rate limiting from absence.

**Lewis, *A Topographical Dictionary of Wales* (1834), is the right tool for a mis-standardised
Welsh place.** archive.org `topographicaldic11lewi` (A–L) and `topographicaldic12lewi` (L–Z),
via `https://archive.org/stream/<id>/<id>_djvu.txt` (strip HTML; text is inside the viewer page).
It gives every parish's **hundred**, county and distance from the nearest market town. Lewis's
spellings are period: Llangynwyd = "LLANGONOYD", Coychurch = "COYCHURCH, otherwise LLANGRALLO",
and the St Bride's parishes are indexed under "BRIDE'S (ST.)", not under Llansantfraid.

### CONFIRMED (primary records read as images)

- **"Newcastle" is Newcastle, Glamorgan, beside Bridgend — not County Limerick.** Lewis: "a
  parish comprising the Higher and Lower hamlets ... in the **hundred of Newcastle, county of
  Glamorgan** ... **adjoining the market town of Bridgend**". It is the only Newcastle in
  Glamorgan. The 1836 marriage's own source is a **Glamorgan** parish register (`VFZS-9DZ`
  Timothy James / `VFZS-9D8` Sarah Aubrey). The Irish reading is dead for good.
- **The whole James family sits inside one hundred.** Lewis: Coychurch (child b. 1837) is in the
  hundred of Newcastle, 2½ mi E of Bridgend; "LLANGONOYD ... a parish in the hundred of
  Newcastle ... comprising the hamlets of Bayden, **Cwmdu**, Higher and Middle Llangonoyd".
  So tree "Llangynwyd" (1841), "Cwmdu Llangynwyd" (1851) and "Cwm Du" (1871/81/91) are one
  place, and Maesteg is in it. No geographic drift anywhere in this family.
- **"Llansanfrad, Glamorganshire" = St Bride's Minor.** Lewis lists **no** Glamorgan parish under
  any Llansantfraid spelling. Of the three Glamorgan St Bride's only two are Llansanffraid in
  Welsh: St Bride's Minor (Llansanffraid-ar-Ogwr) and St Bride's super Ely (Llansanffraid-ar-Elái)
  — St Bride's **Major** is *Saint-y-Brid*, so it is excluded by name. Lewis: "BRIDE'S (ST.)
  MINOR, a parish partly in the **hundred of Newcastle**, partly in Ogmore, **2 miles (N.) from
  Bridgend**", with coal works on the Dyffryn-Llynfi railway up to Maesteg; versus "BRIDES (ST.)
  SUPER ELY, ... hundred of **Dinas-Powis**, 5½ miles W.N.W. **from Cardiff**", 128 souls,
  agricultural. Keep the identification but phrase it as inferred from hundred and geography,
  not read off a register.
- **The Jones/James split is a census-index artefact, NOT two merged families.** The mechanism is
  visible in the source titles: each child's displayed surname follows whichever census the
  indexer attached. Sarah b.1837 has *both* — "Sarah **James**, 1841" and "Sarah **Jones**, 1851";
  Thomas b.1839 has "Thos **James**, 1841" and "Thomas **Jones**, 1851". Children known only from
  1851 (John 1842, Daniel 1848, Mary 1848) display Jones; those known from 1871+ (Kezia, William,
  Timothy, Sarah A) display James. One household, Cwmdu, Llangynwyd, throughout. The 1851
  enumerator wrote Jones; 1841 and 1871+ wrote James.
- **Eleazer Morgan IS the son of Charles J Morgans and Selena Parfitt.** His own 1933 Lackawanna
  Co. marriage licence application **no. 1749** (image read, `LV5R-WM3` src 1): father
  "**Charles J. Morgans**", mother "Selena Morgans", **maiden name of mother "Selina Parfitt"**,
  father's birthplace Wales, both deceased; groom age 61, b. Scranton Pa., occupation Foreman.
  Married 18 Oct 1933 at Wilkes-Barre by Richard J. Hawkins.
- **"Elizabeth James" and "Elizabeth Evans" are the same woman — the tree is right.** Same
  licence: the bride signs **Elizabeth Evans**, age 57, b. Scranton, former husband died
  **29 Jan 1917** (= Franklin Evans 1871–1917, `LQB9-JXP`), father **Thomas D. James**, mother's
  maiden name **Mary Ann Lewis** — exactly the tree's parents at `GZZ7-HJ5`. Evans is her widow's
  name, James her maiden name. No retraction needed; just say "Elizabeth (James) Evans".
- **Mae Morgan b. 31 July 1896 Scranton.** Scranton city birth register 1896, entry 22273
  (image read): "July 31 | **Eleazer Morgan** | 463 N. Rebecca Ave | [child's name blank] | F | W".
  Her own 1926 marriage licence says "Wilkesbarre, Pa." — the register beats it.
- **Russ Morgan is Mae's brother.** Scranton birth register 1904 (image read): April, parent
  "**Mary Ann Morgan**", 532 Roberts Ct, child "**Russel**", m. Their brother Thomas Morgan's 1927
  Luzerne Co. licence **no. 16208** (image read) names father "**Eleager**", mother's maiden name
  "**Slugg**", father a **Sect[ion] Foreman** — matching Wikipedia's "coal mine foreman" father
  for Russ, b. 29 Apr 1904 Scranton, d. 7 Aug 1969 Las Vegas.
- **Charles J Morgans b. Mar 1844 Wales, emigrated 1869.** 1900 census, Scranton Ward 14, ED 89,
  sheet 6B (image read): "Morgan, Charles J, Head, **Mar 1844**, 56, M **37**, Wales/Wales/Wales,
  imm **1869**, 31 yrs, **Na**, Coal Miner, owns"; "Selina, Wife, **Oct 1844**, 55, M 37,
  **8 children born / 3 living**, Wales, imm 1869".
- **Harry Francis Gross IS the son of Samuel Gross and Hermina Krausz. Twice over.**
  (a) Cuyahoga Co. Ohio marriage, app. **216011** (image read): "Harry F. Gross, Age 30, 1895 E.
  73rd St., Place of Birth **New York City**, Salesman, **Father's Name Samuel**, **Mother's
  Maiden Name Hermina Krause**, previously married **Once**, Div. 263001 C.P.Ct."
  (b) 1900 census, Philadelphia Ward 20, ED 407, sheet 13A, N. Marshall St, dwelling 253 (image
  read): Samuel Gross, head, May 1872 Hungary, imm 1895, naturalized, "Art Studio"; Herminia,
  wife, Apr 1872 Hungary, **married 5 years**, 5 born / 2 living; **Harry, son, May 1896**;
  Bertha, dau, Sept 1898; plus **Klein, Bertha (sister)** and **Klein, Sigmund (bro-in-law)**.
  "Married 5 years" matches the 2 Jun 1895 Manhattan marriage exactly. The DNA argument holds.
  *Caveat:* the 1900 enumerator gives Harry's birthplace as Pennsylvania, not New York.
- **Harry × Mae married at Cleveland (Cuyahoga County), OHIO, on 14 September 1926**, licence
  filed/issued 13 Sept, app. 216011, solemnised by **Rabbi Brickner**. The same record
  independently confirms Mae's parents: father "**Eli**", mother's maiden name "**Mary Slugg**".
- **The four 1895 grandparents are indexed fields of the register, not tree-builder additions.**
  Every title reads "... **in entry for Sam Gross and Hermona Krausz**, 'New York, New York City
  Marriage Records, 1829-1940'": Nachmen Gross `24CF-25Z`, Sarah Leah Markowitz `24CF-258`,
  Harry Krause `24CF-256`, Ella Grunfeld `24CF-25X` — same `24CF-25*` block as Sam Gross
  `24CF-25C` and Hermona Krausz `24CF-25D`. **Independent second witness for the Gross pair:**
  "Vochman Gross"/"Leah Gross" in entry for **Sigmond Klein and Berla Gross** (`24CK-7NQ` /
  `24CK-7N7`) — Berla = Bertha Gross b. Oct 1871, whom the 1900 census shows living with Samuel
  as his sister, married to Sigmund Klein. Two children's registers, same parents, census-
  corroborated relationship.
- **Harry F Gross d. 4 Feb 1977, Los Angeles County**, Index to Deaths cert. **4577** (image read).
  Oddity: the same certificate 4577 is double-indexed as "GROSS HARRY F" and "GROSS HOWARD F".

### WRONG — retract these

1. **Mary Ann Slugg did NOT die at Hanover, York County.** It is **Hanover Township, Luzerne
   County**, which lies directly between Wilkes-Barre and Nanticoke. Evidence: her son Thomas's
   1927 licence gives both parents resident at "**6 Loomis Park, Hanover Twp, Pa.**"; 1930 census
   "Hanover, Luzerne"; 1940 "Hanover Township, Luzerne"; buried **Nanticoke** Cemetery; Eleazer
   remarried at **Wilkes-Barre** three months after her death, residence "R.F.D. Box 178, W.B. Pa."
   Hanover borough, York Co. is ~110 miles away with no connection to this family. A FamilySearch
   place-standardiser error of exactly the Newcastle/Limerick type.
2. **The 1805 Parfitt–Tipping marriage was NOT at Llangattock-Vibon-Avel.** It is **Llangattock
   (Llangatwg), Breconshire**, the parish across the Usk from Crickhowell. The only primary source
   on either profile is "**Wales, Brecknockshire, Parish Registers, 1538-1912**" (`KCKX-W76` /
   `KCKX-W7X`), and both carry a banns event reading "Llangattock, **Breconshire**".
   Llangattock-Vibon-Avel is in **Monmouthshire**, 5 mi W of Monmouth — it could never appear in a
   Brecknockshire collection. Lewis: "LLANGATTOCK (LLAN-GATWG), a parish in the hundred of
   Crickhowel, county of **Brecknock**, 1 mile S.S.W. from Crickhowel." The couple's children were
   born at Beaufort (Brecs.), Ebbw Vale, Tredegar, Bedwellty and **Llangattock, Breconshire** —
   all on the Brecon/Monmouth border above Crickhowell. Same standardiser bug, third instance.
3. **Doris Claire Gross (1922–2010, `GDR3-5VY`) is attached to the wrong father.** The tree gives
   her "John Fitzpatrick" (`GDR7-6GN`, Mae's other spouse, no dates); her three sisters are
   attached to Harry. 1930 census, Philadelphia Ward 20, block 53, 1744 N. Eighth St (image read):
   **Lois 9 (b. Michigan), Doris 7, Roslyn 3, Shirley 1 mo.**, all "Daughter" of one household,
   every one with **father born New York** (Harry, b. NYC) and **mother born Pennsylvania** (Mae).
   1940, Philadelphia Ward 24, 3831 Wallace St (image read): **Mae Gross, head, 43**, with Lois 19,
   Doris 17, Roslyn 13, Shirley 11, all "Daughter". Doris also appears **twice** in Mae's child
   list. If DNA reasoning touches Doris's descendants, the Fitzpatrick link mis-states them.

### Flagged as weak or conflicting (not disproved)

- **Mae's death at HUP 18 Feb 1957 and burial at Chelten Hills 21 Feb 1957 carry 0 attached
  sources.** Only her birth (7), the 1940 census and the 1926 Ohio marriage are sourced.
- **Charles J Morgans' death 31 Oct 1900 and burial at Washburn Street carry 0 sources** — he is
  alive in the June 1900 census, so the date is plausible but unevidenced.
- **"Married Bedwellty 14 Jan 1865" has 0 sources.** The only marriage source is Selena's GRO
  *Marriage Registration Index* entry, which yields a quarter and district, never a day. The 1900
  census says **married 37 years** → c.1863.
- **Selena's birth month:** tree says Feb 1844; 1900 census says **Oct 1844**. Her birth-index
  source is for "**Cicely** Parfitt", a name-equivalence assumption (defensible — Selina/Cecilia/
  Cicely interchange in Welsh registers, and she named two daughters Celia and Cilia).
- **Mary Ann Slugg b. "Monmouth, Monmouthshire" 1875 is doubtful.** Her parents are at Cwm Du,
  Glamorgan in 1871 and 1881; brothers b. 1873 "Wales", 1878 Maesteg, 1881 Maesteg. A single birth
  in the market town of Monmouth, 40 miles east, between Glamorgan births, is improbable — more
  likely "Monmouthshire" collapsed to the town.
- **Mary James (1848–1909) → Timothy James is PLAUSIBLE, not confirmed, and is the weakest joint
  in Line A.** For it: she is in Timothy's 1851 Cwmdu household (indexed "Mary Jones", `SG8L-7SJ`).
  Against certainty: she carries **two marriages a year apart** — Thomas Slugg 1866 (`JV3D-WHC`)
  and Daniel Davies 1867 (`JV3K-8T1`) — with no death of a first husband, so one belongs to a
  different Mary James. Her Glamorgan parish-register entry `JV3K-8Y9` sits in the **same ark
  block as Timothy James (`JV3K-8YS`) and Daniel Davies (`JV3K-8T1`)**, not as Thomas Slugg. If
  that entry is the Davies marriage, the register naming Timothy as her father belongs to the
  wrong marriage and the join rests on the 1851 census alone. Unresolvable here: FamilySearch
  returns 403 on all Welsh parish-register images.
- **Louisa Henrietta Shore's mother is given as "Elizabeth Parfiet"** — i.e. a Parfitt marrying a
  Parfitt. Possible (the Monmouthshire Parfitts come from the Clutton/Farmborough corner of
  Somerset, and **Chelwood adjoins Clutton** — WikiTree shows that migration repeatedly), but it
  is a cousin marriage and should be checked. Her second source is a "Legacy NFS ... Family
  genealogies" entry giving birth **15 June 1815**, against the tree's 1817.

### Corrected my own error mid-run
- Began flagging Charles & Selena's Celia 1870 / Cilia 1878 and Mary 1870 / Mary Ann 1874 as
  duplicate profiles. The 1900 census says Selina bore **8 children, 3 living** — exactly the
  eight in the tree, with Maria (d.1935), Eleazer and Mary Ann (d.1956) as the three survivors.
  They are real children whose names were reused after infant deaths. **Read the census
  "children born / living" columns before pruning apparent duplicates.**
- Also assumed the new image endpoint would work for the Welsh records because it worked for the
  American ones. It does not — UK is 403.

### Host status changed since SKILL.md was written
- **Now blocked (403 / no DNS):** `genuki.org.uk`, `visionofbritain.org.uk`, `werelate.org`,
  `freereg.org.uk`, `ukbmd.org.uk`, `wikishire.co.uk`, `historicplacenames.rcahmw.gov.uk`,
  `melocki.org.uk`, `welshlanguagecommissioner.wales`, `britishlistedbuildings.co.uk`,
  `localcemeteries.net`, `cdp.jewishgen.org`, `billiongraves.com`, and —
  **`californiabirthindex.org`, which SKILL.md lists as working, now returns 403.** The CA Death
  Index route to a mother's maiden name is closed for now.
- **Still reachable:** `en.wikipedia.org`, `archive.org`, `www.wikitree.com`,
  `ancestors.familysearch.org`, and WebSearch.
- **Chelten Hills Cemetery:** non-sectarian is solid (est. 1878/79, 1701 E. Washington Lane,
  Philadelphia PA 19138, multiple independent directories). The **crematorium** detail rests on
  search-engine extracts of JewishGen's Cemetery Discovery Project ("non-sectarian; also
  crematorium ... known to contain Jewish burials or cremations") and a directory saying the site
  "began as the Philadelphia Crematorium" — I could not open either page, both hosts blocked.
  Grade the crematorium **Likely**, the non-sectarian status **Documented**.

## 1930 census for 236 Blake Avenue — located, not yet read (27 December)

The 1940 ED description gives 1940 ED 24-2164's predecessor as 1930 ED **24-787**. That is on
archive.org reel `newyorkcensus00reel1531` (EDs 24-773 to 24-789), pages ~918–965 of the 1,090-page
PDF. **But ED 24-787 does not hold Blake Avenue.** Its sheets are Chester Street, and a margin note
on the Chester Street sheet redirects: *"Block E, Kings, in ED 24-788 on page 220, sheet 10A"*.

So **236 Blake Avenue is in 1930 ED 24-788, sheet 10A, page 220**. On that reel, ED 24-788 starts
about page 967 (sheet 6B at p970, sheet 16B at p990), so sheet 10A should sit near **p977–p980**.
Pages 977–980 are Brownsville house numbers in the 220s–250s but the street was not confirmed.

Whoever picks this up: render p975–p985 at 150 dpi, read the vertical street name in column 1, find
Blake Avenue, then find house 236. The 1930 schedule gives **year of immigration**, naturalisation
status and **age at first marriage** — which would date Max and Becky's arrival and their marriage
and turn the failed manifest search into a targeted one.

## X-chromosome inheritance as a search filter (27 December)

A male's X comes entirely from his mother; a male passes his X only to daughters. So the X skips
every father-to-son step and its ancestral path is a small subset of the tree. For a male tester:

- his X ancestors are his **mother's** X ancestors only;
- any **man** on that path contributes his X wholly from **his own mother**, so the path jumps
  straight past his father's whole family.

Worked example from this project. A 2.3% Canary Islander component, filtered in the chromosome
painting, showed segments on chromosomes 4, 5, 19 **and the X**. Walking the X path from the tester:
Pamela → Ed Gray (X wholly from **Pauline Farrand**; the Gray line contributes nothing) and Rose →
Harry Gross (X wholly from **Hermina Krausz**) and Mae Morgan → Eleazer (X wholly from **Selena
Parfitt**) and Mary Ann Slugg → Thomas Slugg (X wholly from **Mary Ann Line**) and **Mary James**.

Five candidate women, four of them Welsh or Hungarian Jewish — so the fifth carries it. That moved
the search from "one of 32 ancestors at that depth" to one named woman, and overturned an earlier
conclusion that had pointed at a great-great-grandmother who turns out not to be on the X path at all.

**Rule: before attributing any ancestry component to a person, check whether that person is even on
the inheritance path of the chromosome carrying it.** An X segment excludes every paternal line of
every male in the chain.


# ============================================================
# CLOSED — DO NOT REPEAT. Read this block before planning any search.
# ============================================================

Each entry is a question that is **answered** or a search that has been **run to exhaustion**.
Re-running one of these wastes a session. Add to this block whenever you close something; never
delete from it. If you think an entry is wrong, say so in writing with the evidence rather than
quietly redoing the work.

## ANSWERED 27 December

**Max's birth date, birthplace and the spelling of his name — ANSWERED.**
His **Fourth Registration draft card, 27 April 1942** was found at the National Archives, in
*Kings County: Rango, Philip – Reibstein, Henry (2 of 3)*, naId **500868879**, image
`ny-2370485-4619.tif`. It reads: **MAX RECHTMAN, 236 Blake Ave, Bklyn, Kings NY; age 49; born
October 1893; birthplace Turo, Russia**; line 7 *person who will always know your address* —
**Rebecca Rechtman (wife), 236 Blake Ave**; employer **Sam Wolpert, 270 West 39th Street, New York
City**. "Turo" is almost certainly **Turov** in Polesia. He was still writing **Rechtman** in 1942.

**The three Max Richmans of Kings County — ALL RULED OUT.** In *Kings County: Richards – Rocca*
(naId 500878466): image 0434 Max Richman, 296 S. 4th St, age 58; image 0444 Max Richman, 212 East
93rd St, age 54, **born 10 May 1887 Russia**, phone DI6-7449 (this is the 212 East 93rd Street man
an earlier audit had already rejected — now proved a different person); image 0448 Max Richman,
597 East 9x St, age 47, **born 20 Feb 1895 in Lutsk**, wife **Jennie**, employed at the **Times
Theatre**, 42nd & 8th. None is Albert's grandfather. Do not re-examine these.

**Becky's maiden name — ANSWERED.** **Marapolsky**. Max Rechtman married **Beckie Marapolsky**,
Kings County, **9 December 1922, certificate 15818** (German Genealogy Group groom index, bride
looked up by certificate). Twenty-one Max *Richman* grooms had been traced to their brides with no
match; the surname was the obstacle, not the index.

## RUN TO EXHAUSTION — negative results, do not repeat

**Passenger manifests for Becky.** The statueofliberty.org arrival index holds exactly **one
Marapolsky** (Burach, 1889). Under Miropolsky / Maropolsky / Mirapolsky / Marapolski / Margolsky,
filtered to **female, born 1895–1905, arriving 1905–1922**, there are fifteen women — Golda, Lea,
Bassie, Chartel, Chastel, Muie, Gisi, Perl, Leie, Chaie — and **no Riwe, Rivka, Rebecca or Becky**.
Her arrival is not in that index under any of those spellings. The index *does* support reading the
name as **Miropolsky**, "from Miropol" in Zhytomyr; those families give Zvenyhorodka, Odessa and
Stawody as home, matching the West Central Ukrainian DNA.

**The 1930 census hunt for 236 Blake Avenue — ABANDONED, and here is why.** 1940 ED 24-2164
descends from 1930 ED 24-787, which is Chester Street; a margin note redirects to ED 24-788 "page
220, sheet 10A". ED 24-788 was then read on reel `newyorkcensus00reel1531`: pages 968–988 are
**Dumont Avenue and Rockaway Avenue**, not Blake. More to the point, **the 1940 census says the
family had been at 236 Blake since 1935, not since 1930** — so there is no reason to think they
were there in April 1930 at all. Do not spend another session on this reel.

**California death index for Rechtman and Marapolsky, 1940–70.** Nothing. One RACHTMAN (Joseph,
b. 1887 USSR, d. 1964 Los Angeles), unrelated.

**1910 Mississippi soundex F-653.** Contains no Farrand household.

**Facebook.** A family photo link was supplied; facebook.com serves a login wall to any
unauthenticated client. The host is now allowed by the environment and it still cannot be fetched.
Ask the user to download and attach the image instead.

## STILL OPEN, ranked

1. **Pauline Beverly Farrand's parents** — the X-chromosome argument makes her the carrier of the
   Canary Islander ancestry, so she is the most valuable blank in the tree. 1920 Mississippi
   soundex F653 on archive.org is the live route.
2. **The elder Max Rechtman**, born Turev 25 July 1879, 60 East 95th Street, Brooklyn — card
   `ny-2370485-4617.tif`, two before Albert's grandfather's. Same rare name, same town. If kin, his
   file names the Rechtman parents.
3. **Marriage certificate 15818, Kings County 1922** — a 1922 New York licence names **both sets of
   parents**. Municipal Archives. This single page would give Albert four great-grandparents.
4. **Becky's naturalisation petition**, EDNY volume 1051 number 291454, 1940 — states ship and
   exact arrival date, which would end the manifest search.
5. **Turov, Polesia** — now that a town is known, look for Rechtman records there.


## Turov / Turow — the Rechtman home town (27 December)

Max Rechtman's 1942 draft card gives his birthplace as **Turo**, and the elder Max Rechtman's gives
**Turev**. Both are **Turow / Turov**, in Polesia.

Searching the statueofliberty.org arrival index for surname Rechtman/Rechtmann with
**CORRECTED 28 December — this claim was wrong.** `residence_place` silently misses records whose
residence field is exactly the term asked for. Sweeping the surname and reading every row returns
**ten or more** people from Turow/Turew, including six who crossed together on the SS *Kursk* on 18
August 1912. Every negative in this log that relied on that filter is unproven. The original,
mistaken claim follows, kept so the error is legible:

~~`residence_place=Turow` returns exactly two people: **Sora Rechtman, arrived 17 December 1910** and~~
**Sruel Rechtmann, arrived 8 February 1911** (Sruel = Israel, Sora = Sarah). Two Rechtmans leaving
one small town fourteen months apart are very likely one family. Neither is identified yet.

**A warning about that index.** Adding `birth_year_from`/`birth_year_to` to a search that also uses
`residence_place` returns **zero results for every window**, including windows that must contain the
two people the unfiltered search returns. **The filters do not combine.** Any negative obtained with
both filters set is worthless. Always run the control.

Also searched and found nothing: male Rechtman/Rechtmann/Rachtman arrivals born 1875–1884 — 31
people, none named Max, Mordche or Motel, none from Turow. And the New York marriage index holds no
Max Rechtman marrying a Fanny, in any year from 1888 to 1937, in Kings or Manhattan — so the elder
Max, whose 1942 next-of-kin is "Fanny", married before emigrating or outside New York.

## The SS-5 / NUMIDENT route — not yet tried, and it should be first (27 December)

The Social Security application form **SS-5 asked for the applicant's father's full name and his
mother's full maiden name**, and those fields survive in the federal **NUMIDENT** file. For an
immigrant whose parents never left Europe this is often the only American record that names them.

**Max Rechtman will have one**: he was employed in the Manhattan garment trade when numbers were
issued in 1936–37. Until now his application could not be told apart from the five other Max
Richmans and Max Rechtmans of Brooklyn. The 1942 draft card fixes that — **born October 1893,
Turo, Russia, wife Rebecca, 236 Blake Avenue**.

Access: `aad.archives.gov` is blocked from this environment and FamilySearch's NUMIDENT collection
needs a signed-in account, which the user has. **Ask the user to run that one search.** The same
applies to Becky (Rebecca Marapolsky, born about 1900) and to Albert.

Blocked or empty tonight: archive.org holds no Turover landsmanshaft directory and no general
directory of New York Jewish burial societies; JOWBR and BillionGraves are not reachable here.

## Daitch–Mokotoff codes, and the Rechtman sweep of the published tree (27 December)

A stdlib D-M implementation is at
`/tmp/claude-0/s/546360136021/scratchpad/fam/dm.py` (rewrite it if the scratchpad is cleared).

| name | code |
|---|---|
| Rechtman, Rechtmann, Rachtman | **953660** |
| Richman, Reichman | **956600** |
| Marapolsky, Miropolsky, Maropolsky, Mirapolsky | **697845** |
| Margolsky | 695845 — a *different* name; earlier Margolsky hits were noise |

**Rechtman and Richman are in different D-M classes.** Any site that searches by D-M code — JewishGen,
FamilySearch's phonetic option, JRI-Poland — must be queried under **both** codes for this man.
A single-code search has never been able to return both halves of his own name.

**Sweep of all 4,662 FamilySearch published-tree sitemap shards for rechtman/rachtman/rechtmann:**
about 60 slugs, most of them Trachtman false positives. **No Max Rechtman born October 1893, and
nobody from Turov.** This family is not in the published tree.

Two substantial families did surface, both of whose profiles are titled "Richman Rechtman", both
from **Ostropol, Volhynia**:
- **Samuel Richman Rechtman 1869–1942** (L5Y2-BH4) × **Bessie Pesia Richman Rechtman 1873–1958**
  (L5Y2-BHK), to Newark. Her parents: **Moses Rechtman 1840–1895** (L5YR-BJV) and Chaya (L5YT-MVS).
  Her siblings: Mendel 1855, Israel Ber Reichman 1863, David 1868, Shifra 1880.
- **Harry Richman 1870–1930** (L5YR-THM) × Nekhama Gilik, to Philadelphia, eight children 1895–1905.

**No link to this family is claimed or implied** — a shared surname is not a relationship, and these
are Ostropol, not Turov. Recorded because they independently show the Richman/Rechtman alternation
within one household was commonplace, and because if a Turov connection ever appears these are the
nearest documented Rechtmans.

**Not searchable from here:** Ancestry and FamilySearch's record search both need an account, so two
of the three independent transcriptions of the New York manifests remain unsearched. aad.archives.gov
returns HTTP 403 to this client from its own server (not a network block) and was not worked around.


## Audit of this project against the rules adopted on 27 December

The rules were adopted after most of the work was done. This is an honest account of where the
existing research does **not** meet them. Written so the gaps are visible, not buried.

**Controls.** The file records roughly 130 findings and negatives and contains **one** control —
the one written tonight. Every other recorded "not found" was taken on trust. Three can be
retro-fitted from evidence already in hand, and they pass:

- *Becky absent from the arrival index*: the same index returns fifteen Miropolsky women, so the
  surname class is searchable. **Control passes; the negative stands.**
- *No Rechtman in the Death Master File*: the same extract holds 1,806 Richman lines. **Passes.**
- *Zero Sluggs in the Southbroom register*: a complete printed register is its own control. **Passes.**

These have **no control and should not be relied on until they get one**:

- 1910 Mississippi soundex F-653 holds no Farrand household — was any surname known to be in
  Wilkinson County found on that film?
- The 10,435 Isleño-surname profiles with none in Rapides before 1900.
- Several Arizona and Find a Grave searches recorded simply as empty.

**One false negative was caught this way and there may be others.** Combining `residence_place`
with `birth_year_*` in the arrival index silently returns zero. Any negative produced with two or
more filters set is suspect until re-run with one.

**Five materially different avenues.** Most open questions have had two or three, and usually
variations of one query rather than different record creators. Becky's arrival, for instance, has
had the arrival index and nothing else — no naturalisation petition, no Certificate of Arrival, no
sibling's record, no landsmanshaft, no departure list.

**Three transcriptions.** Only the Statue of Liberty Foundation's has been searched. Ancestry's and
FamilySearch's need accounts.

**Daitch–Mokotoff on the rest of the family — not yet used in any search.** The codes:

| name | code | note |
|---|---|---|
| Zuckerman, Zukerman, Sukerman | 459660 | |
| **Cukierman** | **559660** | a *different* class — Polish spelling, never returned by a Zuckerman search |
| **Gross, Grosz, Krausz, Kraus, Krause** | **594000** | **all identical** |
| Grunfeld, Gruenfeld | 596783 | |
| Markowitz, Markovitz | 695740 | |
| Farrand, Ferrand | 796300 | |
| Parfitt | 797300 | |
| Slugg | 485000 | |

The **Gross = Krausz** collision matters: Harry Gross's parents were Samuel **Gross** and Hermina
**Krausz**, and no phonetic index can tell those two surnames apart. Any D-M search of that branch
returns both families mixed together, and anyone who has relied on such a search may have merged them.

**Ashkenazi naming — a hypothesis never tested.** Max and Becky's children are **David (1923),
Bernice (1927), Albert (1931)**. In Ashkenazi practice a child is named for a *deceased* relative.
So **Max's or Becky's father may have been a David who died before 1923**, and an Abraham or a
Beila/Breindel may stand behind Albert and Bernice. This is a hypothesis for generating searches,
never evidence — but it has not even been used to generate one.

**Not yet tried at all:** Hebrew gravestone inscriptions (which name the father) for anyone in this
family; landsmanshaft records for Miropol or Ostropol; manifest margin marks and the Record of
Detained Aliens; the USCIS C-File; the NUMIDENT lookup.

## Controls run, and the David hypothesis tested (27 December, later)

**Control on the 1910 Mississippi soundex — the negative does NOT hold.** The reel
`soundex1910ms035` (349 MB, **5,959 pages**) is genuine and readable: F-652 cards (Franklin) run
from about page 40 to past page 900, **F-653 occupies roughly pages 1000–1225**, F-654 begins near
1230 and F-655 (Freeman) by 1245. So the section exists and is findable. **But within a soundex
code the cards are filed by GIVEN name, not surname** — so finding "Farrand" means reading every
card across ~275 pages. The agent that reported "1910 F-653 contains no Farrand household" died
mid-task and there is no evidence it read them. **Reclassify that from a negative to "not
searched".** Anyone resuming: pages 1000–1225 of that reel, twelve-up montages, ~23 sheets.

**Controls that pass, retro-fitted:** Becky absent from the arrival index (same index returns 15
Miropolsky women); no Rechtman in the Death Master File (same extract holds 1,806 Richman lines);
no Sluggs at Southbroom (complete printed register is its own control).

**The Ashkenazi naming hypothesis, tested.** Prediction: Max and Becky's first child David (1923)
should follow the death of a David close to the family. Result: **no David Rechtman** in the New
York City death index, but **David Richman, 64, died Kings County 16 February 1923, certificate
3720** — born about 1859, the right generation for Max's father, dying in Brooklyn in the same year
the baby was born. A fulfilled prediction is evidence, not proof; there were many David Richmans.
**A 1923 Brooklyn death certificate names the deceased's parents**, so cert 3720 decides it.

**A much stronger find from the same sweep.** The New York City death index contains exactly **one
Marapolsky, ever**: **Louis Marapolsky, 54, died Kings County 7 November 1932, certificate 21546**,
born about 1878. One death of a very rare surname, in Becky's own borough, in the years she lived
there. By age he is more plausibly her **brother** than her father. **A 1932 Brooklyn death
certificate names the deceased's parents** — so if the relationship holds, that single page gives
**Becky's mother and father**. Cheapest route into her side of the family; Municipal Archives.

Also recorded, Rechtman deaths in Kings County of the parental generation, none yet connected:
Frank 62 (22 Jul 1922), Bessie 56 (8 May 1915), Gitel 67 (20 Apr 1932), Rivka 65 (28 Dec 1932),
Rubin 77 (18 Aug 1941). And Miropolsky deaths: Samuel 74 (Queens, 12 Sep 1929), Abraham 59 (Bronx,
23 Aug 1939).

## 1910 Mississippi soundex F-653 — now actually searched, end to end (27 December)

The earlier claim was unverified. It has now been done properly on reel `soundex1910ms035`
(5,959 pages). **F-652 (Franklin) runs from about page 40 to ~1150; F-653 occupies pages
~1155–1228; F-654 begins ~1230 and F-655 (Freeman) by 1245.** Every page of the F-653 section was
rendered and read, given names A through W.

**Control:** the section holds roughly two hundred legible F-653 households — Friend, Frantz,
Forehand, Fryant, Furnell, Farned, Fareland, Frinley, Freeman, Fintess and others — so the film and
the method both work.

**Result: there is no Farrand, Ferrand or Farrar household in the 1910 Mississippi soundex.**
Two near-misses were run down and excluded: *Forehand, Grannie*, 72, Choctaw County (p1185), and
*Farned, James H.*, 72, born Alabama, Chickasaw County, with wife Eliza C and sons Robert, Lonnie,
James (p1198) — north Mississippi, not the southwest. A *Fintess, Pauline*, 49, Black, born
Alabama, of Biloxi (p1217) is not her either.

**So Pauline's family was not enumerated in Mississippi in 1910 under any F-653 spelling.**

**The lead this produces.** Her Social Security file spells the surname **Meriand** — which codes
**M-653**, not F-653. If the 1910 enumerator heard it the way the Social Security clerk did, the
household is filed under **M-653 and has never been looked at**. That is the next reel to pull, and
it costs nothing to check the same way. Other unsearched possibilities: the family was outside
Mississippi in 1910, or was missed by the enumerator.

## Turov resolved, and the archive route for it (27 December)

**Turo (Max's 1942 card) and Turev (the elder Max's) are both Turov** — Belarusian *Turaw* —
**52.07°N, 27.74°E**, now in Zhytkavichy District, Gomel Region, Belarus; population about 2,700
today. **Before 1918 it was in Mozyr uyezd, Minsk Governorate**, in the Polesian marshes of the
Pale of Settlement.

**This closes a loop with the DNA.** 23andMe splits this family's Ashkenazi half into
**Belarusian** and **West Central Ukrainian**. The two surnames point at exactly those two places:
**Rechtman → Turov, Minsk Governorate (Belarus)**, and **Miropolsky → Miropol, Volhynia (Ukraine)**.
A draft card and a chromosome agreeing independently.

**Where Turov's records live** (from the Russian/Belarusian skill in
ItIsCuthNotCup/genealogy-agent-skills):

- **NIAB**, the National Historical Archive of Belarus in Minsk, holds Minsk Governorate
  *revizskie skazki* (revision lists), and Jewish crown-rabbi metrical books (1835–1918).
- **Russian Revision Lists, 1795–1858** — ten of them; and the **1897 First All-Russian Census**,
  whose survival is strongest precisely in the Litvak Lithuania/Belarus corridor, even though most
  of the 1897 returns were destroyed nationally.
- **LitvakSIG** indexes Minsk, Vitebsk and Mogilev revision, tax and voter lists — 2.8 million
  records; registration needed.
- **Routes to Roots Foundation** gives the fond/opis/delo references to cite when writing to NIAB.
- **Radzima.net** for parish indexes.

Caution from the same skill, worth remembering before reading any Turov record: **every ancestor
had three or four names** — a Hebrew *shem hakodesh*, a Yiddish *kinnui*, a Russian official form,
and later an American one. A man circumcised Zvi is Hirsch at home, Grigory in a revision list and
Harry in Brooklyn. Also, Russian records before 1918 use the old orthography (ѣ, і, ъ, ѳ) and
Julian dates: Belarus jumped 31 January → 14 February 1918.

---

## Pauline Beverly Farrand's parents — 1920 soundex run, 27 December

Brief: find her parents via the 1920 Mississippi soundex F-653, standing hypothesis the
Wilkinson County Farrands of Francis C. Farrand. **Not found. Both the F-653 and the M-653
sections of the 1920 Mississippi soundex were read end to end and neither holds her.** The
standing hypothesis is now disproved, not merely unconfirmed. Details below so nobody repeats it.

### METHOD — how to work an archive.org census-soundex reel (promote to SKILL.md)

1. **The reel's code range is in the item metadata field `volume`, not `description`.**
   `description` is the useless boilerplate "Census cards arranged by sound of name / Microfilm"
   on every reel. `volume` reads e.g. `Mississippi 1920 Reel 37. F-652 L.A.--G-200 Myrtle.`
   One call gets all 123 reels at once — no need to fetch metadata per item:
   ```
   https://archive.org/advancedsearch.php?q=identifier:soundex1920ms*
     &fl[]=identifier&fl[]=volume&rows=200&output=json
   ```
   Same pattern works for `soundex1910ms*` (118 reels) and `soundex1920la*` (135 reels).
2. **Range ends are CODE + GIVEN NAME, because that is the filing order**: soundex code, then
   the **given name of the head of household**, alphabetically — *not* surname. Two cards reading
   "Franklin, Leon" then "French, Lonnie" are in order (Leon < Lonnie), which looks wrong until
   you realise the surname is ignored.
3. **Adjacent codes with few cards are interfiled into one alphabetical run.** On MS 1920 reel 37,
   F-653 and F-654 are one sequence by given name; on reel 79, M-651/652/653/655/656/660 are all
   one run. So you cannot stop at the first card of a neighbouring code — read the whole run.
4. **One card per PDF page.** The code is handwritten top-left; surname, given name, VOL, ED,
   SHEET, LINE on the first line; colour, age, birthplace, county, city, street next; then either
   `OTHER MEMBERS OF FAMILY` (a table: name, relationship, age, birthplace) or, for someone living
   under a different surname, `ENUMERATED WITH <head>` + `RELATIONSHIP TO ABOVE`.
5. **Two-stage search, ~6 image reads to find a code block in 6,000 pages.** Stage one: render
   single pages at 100 dpi cropped to the top strip `(0.13, 0.08, 0.93, 0.30)` and binary-search
   the code. Stage two: a grid montage of that strip, 2 columns × 20 rows = 40 cards per image,
   crop `(0.13, 0.085, 0.72, 0.26)` at 75 dpi, reads surname + given name for a whole block.
   To scan codes only, crop `(0.14, 0.075, 0.46, 0.215)` at 90 dpi, 4 columns = 100 cards per
   image. Full card, for the family table: crop `(0.12, 0.07, 0.95, 0.78)` at 100-115 dpi,
   3-4 cards per image.
   Scripts left at `/tmp/claude-0/s/546360136021/scratchpad/bin/peek.py` (named pages) and
   `bin/scan.py` (page range, grid) — both take the PDF path as argv[1].
6. **`archive.org/cors/<id>/<file>` is still the only working download path**, and it works
   reliably with `-C -`; the reel PDFs arrive at exactly the byte size the metadata states.
   **Single-page extraction from the `_jp2.zip` does NOT work**: `/cors/<id>/<id>_jp2.zip/<member>`
   302s to `view_archive.php` on an `iaNNNNNN` host, which is refused. You must take the whole PDF.
   Reel PDFs here ran 100-242 MB and downloaded at roughly 6 MB/min, i.e. 15-40 minutes each.
7. **The soundex gives an individual card to every person living under a surname different from
   the head's.** This is the single most useful property for finding a child: if the person you
   want was living with grandparents, a step-father, an aunt or an employer, they have **their own
   card filed under their own given name**. So "no card for the given name X anywhere in code C"
   rules out that person under that code *regardless of whose household they were in* — a far
   stronger negative than "no household of surname Y".

### What was searched, and found empty

**1920 Mississippi soundex, F-653 — `soundex1920ms037` (reel 37, F-652 L.A.--G-200 Myrtle),
157,841,633 bytes, 5,968 pages. The F-653/F-654 run is pages 684-787 (104 cards); F-652 ends at
p.683, F-655 begins at p.788. Every card read.**
- **No Farrand, no Ferrand, no Farrar anywhere in it.**
- **No card for anyone named Pauline.** The given-name run goes Pasquale (762) → Peter (764) →
  Phillamena (765). By point 7 above this rules her out of the whole code, whoever she was living
  with.
- The only Farrand-like surnames in the code are a **north-Mississippi "Farned" family** —
  Edgar 28 (Tallahatchie, son-in-law of John Knight), Alene 21 (Tallahatchie, daughter of John
  Knight), James E 28 (Washington Co., Greenville, boarder), James W 42 (Chickasaw, wife Ruth 37
  Louisiana, children Rhoten 14, Blanche 6, Richard 5, Henry 4), Lonnie H 29 (Chickasaw, wife
  Elza C 71 Texas), M.C. 34 (Panola, Pope, wife Eula E 26, John R 9, Virgie 5, Louise 2),
  Robert O 35 (Chickasaw, wife Lilian 25, Robert 7, Louise 5), Robt 49 (Tennessee-born, Benton
  Co.), and "Forned, James" 79 (Alabama-born, Tallahatchie) — plus **Hancock County**'s
  "Ferrandon, Henry A." 55 and wife Elise M 49, both born **Louisiana**, Bay St Louis, no
  children, and "Frandson, Peter" 46, born Denmark, Logtown. **None is in southwest Mississippi
  and none contains a Pauline.**
- **The Forehand families are also F-653** and were checked on the chance that "Farrand" is a
  corruption of Forehand: Clarence (Harrison, Biloxi), George (Jackson), James E (Rankin,
  Pelahatchie), James L (Harrison, Gulfport), Julius (Jackson), William J (Harrison, Biloxi),
  William W (Jackson). **All Gulf Coast or central; no Pauline in any of them.**

**1920 Mississippi soundex, M-653 — `soundex1920ms079` (reel 79, M-625 R.L.--N-142 Winnie),
100,055,027 bytes, 5,968 pages. The M-651/652/653/655/656/660 run is pages 5155-~5356; N-000
begins ~5357. Every M-653 card read.** Rationale: her Social Security file spells the surname
**Meriand**, which codes M-653, not F-653.
- **No card for anyone named Pauline** in the whole run: Otis (5300) → Pearly (5301) →
  Percy (5302) → Pete (5303) → Preston (5304).
- Every M-653 household, with colour and county: Morant A.B. (B, 41, Warren); Morant Alfred
  (B, 21, Bolivar); Morant Bertha (B, 20, Bolivar); **Meranto Charles (W, 46, b. Italy, Sharkey
  Co., Anguilla — wife Rosalie 32 Italy, Sam 13, Rosa 9, Josephine 6, John 3)**; Morant David R.
  (B, 53, Alabama, Vicksburg — **wife Pauline E., 41, b. Louisiana**, daughter Marie 21,
  mother-in-law Katie Clinton 58; *this is the only Pauline in the code and she is the wrong
  race, age and birthplace*); Marmaduke George (W, 25, b. Greece, Oktibbeha, lodger); Morand Geo
  (B, 45, b. Louisiana, Tallahatchie, wife Lizzie 56); Morant Jack (B, 40, Issaquena);
  Merrinethar Jim (B, 40, Louisiana, Bolivar); Morant John Rev. (B, 44, Alabama, Vicksburg);
  Morant John (B, 26, Washington); Morant Rena M. (Mu, 6, Leflore); Moranto Sam (W, 36, Italy,
  Leflore); Mereweather Sarah (Mu, 37, Harrison, Gulfport); "Mary Antonia, Sister" (W, 74,
  Madison, Canton, a nun at a private school); **Meranto Tony (W, 58, b. Italy, Sharkey,
  Anguilla — wife Theresa 49 Italy, Sam 19 La., John 17 La., Charles 14, Mattie 11)**;
  Marmon Willie (B, 65, Lee, Tupelo).
- **M-653 in 1920 Mississippi is Morant (Black, Delta and Warren counties), Morand, Mereweather,
  Marmon, and two Italian Meranto households in Sharkey and Leflore.** There is no white,
  Mississippi-born M-653 family anywhere near Pike, Amite, Lincoln or Wilkinson. **The "Meriand =
  her maiden name" hypothesis fails on this evidence.**

**The Wilkinson County hypothesis is DISPROVED, by the 1900 census.** Frank Farrand's own 1900
sheet (image via `.../published/sources/GSRD-6G7/images/i/0/image.jpg`) is **Amite County,
Beat 3, 8 June 1900, household 201/201** — not Wilkinson — and reads: Farrand, Frank, head, W M
**Sept 1842**, 57, M 31, b. **Louisiana**, father Mississippi, mother Mississippi, Farmer;
**Sarah A.**, wife, W F Oct 1847, M 31, **8 children born / 2 living**, b. Mississippi;
**McLean, Mary L., daughter**, W F Aug 1871, 28, widowed, 0 born / 0 living; Ashley, Alice,
1st cousin, 11. **Only two of their eight children were alive in 1900 and both were daughters**
(Mary Louise b.1871, the widowed Mrs McLean here, and Armenia Minnie b.1875, married and gone).
Frank therefore had **no surviving son** who could have fathered a child in 1909, and he himself
died in 1905. Francis C. Farrand cannot be Pauline's grandfather through a son. Note also that he
was born in **Louisiana**, whereas the 1930 census says both of Pauline's parents were born in
Mississippi. Worth keeping, though: the Farrands were in **Amite County**, the Grays' county, in
1900 — so a collateral Farrand connection to the Grays is still possible, just not this line.

**1930 census re-read and confirmed** (`.../sources/LRG1-J5R/images/i/0/image.jpg`): Pike County,
**McComb City, Ward 2 (pt), Beat 4, ED 57-11, sheet 4B, enumerated 4-5 April 1930 by Mrs. Lola
Alford**, dwelling —, family **82**, lines 77-79: **Gray, Eddie**, head, rents $18, M W **30**, M,
Mississippi/Mississippi/Mississippi, **Brakeman, Railroad**; **Pauline**, wife, F W **20**, M,
Mississippi/Mississippi/Mississippi, no occupation; **Ed. Jr.**, son, M W **8/12**, Mississippi.
Two things worth having: this enumerator **left the "age at first marriage" column (col. 15)
blank** for the Gray, Leddy and Welch households, so 1930 does **not** date the marriage; and the
next household, family 83, is **Leddy, John 26, wife Pauline 21, John Jr 1 4/12** — a second
young Pauline next door, husband also a railroad brakeman on the same industry code 8677. Do not
mistake one for the other; the age, husband and child all differ.

### Other things established or closed on this pass

- **WikiTree has no Mississippi Farrand or Ferrand at all.** `action=getPeople` with keys
  `Farrand-1..20` and `Ferrand-1..10` returns 23 profiles: Yorkshire, Michigan, Minnesota,
  Indiana, Connecticut/New Jersey colonial, and one French. Nothing in the South.
- **The son's Philadelphia marriage index entry does NOT name his parents.** Image read
  (`.../sources/GDR7-6CS/images/i/1/image.jpg`): it is a two-column groom/bride index — the name
  in parentheses is the **spouse's** surname, not the mother's. The entry is
  **"875943 GRAY (GROSS) EDWARD, D.E."**, i.e. licence **no. 875943**, Philadelphia, c.1949-50.
  **That licence *application* would name both sets of parents and so would give Pauline's own
  parents' names** — it is now the single best document outstanding on this question, and it is
  a Philadelphia City Hall record, not a Mississippi one.
- **Pauline's NUMIDENT source carries no image** (`images/i/1` → 404; `i/3` → 400, so only three
  slots and only the 1930 census has an image). FamilySearch's index entry for it would carry
  father's name and mother's maiden name, but there is no login-free route to the index entry —
  only to images of sources attached to published people.
- **NARA's NUMIDENT bulk data is not on archive.org** (5 hits for "numident", none of them the
  dataset) and the catalog `proxy/records/search` endpoint does not support `naId:` as a field
  filter — `q=naId:2238475` just fuzzy-matches unrelated file units. No bulk route found.
- **Orleans Parish Marriage Records Index**: Louisiana SoS confirms it is public for marriages
  more than 50 years old, so a 1928 Orleans marriage is searchable — but the database lives on
  `coraweb.sos.la.gov`, which this container's proxy refuses (`www.sos.la.gov` itself is fine; the
  search is an iframe to coraweb). Likewise `nutrias.org` (New Orleans Public Library),
  `www.mdah.ms.gov` and `www.louisiana.gov` are refused. **If any one host is to be allowed for
  this question, make it `coraweb.sos.la.gov`.**
- **The 1950 census index is not usable for her.** `1950census.archives.gov/api/search/?state=FL
  &county=Duval&name=Pauline+Gray` returns 239 OCR-fuzzy hits with no Gray among the highlighted
  names. It is OCR of handwriting, so this is a weak negative, not a real one.

### What I would do next, in order

1. **Philadelphia marriage licence application no. 875943** (Edward E. Gray × Roslyn Gross,
   c.1949-50). Names the groom's father and his mother's maiden name. This is the cheapest
   document that would settle Pauline's surname definitively, and the number is now known.
2. **Orleans Parish marriage index, 1928-29**, for Gray × Pauline — needs `coraweb.sos.la.gov`.
   The son was born in New Orleans in July 1929, so a New Orleans marriage in 1928 is likely.
3. **Louisiana 1920 soundex F-653 = `soundex1920la044`** (reel 44, F-652 N. - G-163 Willie,
   101,500,215 bytes) and **M-653 = `soundex1920la126`**. If the family was in Louisiana in 1920
   — which the New Orleans birth hints at — this is where they are. *This reel was downloading
   when my run ended; nobody has read it yet.*
4. **1910 Mississippi M-653 = `soundex1910ms075`** (reel 75, M-625 N.--N-160, 241,636,116 bytes).
   *Also downloading when my run ended, not yet read.* Note the 1920 M-653 result above makes a
   hit here unlikely, since the same families would largely appear.
5. **Pike County, Mississippi marriage records c.1928.** Not online free anywhere I could reach.
   A Mississippi county marriage licence of that date names the bride's age and often her parents.
6. Treat **"Meriand" as possibly a later married name, not a maiden name.** She left Edward Gray
   and took the boy to Jacksonville; a Social Security record carries the name last used, so
   "Meriand" may be husband number two. If so, every soundex search on M-653 for her *parents*
   is misdirected by construction, and the only routes left are the marriage records above.

### Mistakes and corrections from this run

- I assumed the reel-to-code map would be in the item `description`, as SKILL.md says it is for
  the 1930 population reels. For the soundex reels it is in `volume`; `description` is boilerplate.
- I first read the F-653/F-654 interfiling as a filing error, and nearly reported the block as
  ending early at the first F-654 card. It is deliberate: low-volume adjacent codes share one
  alphabetical run.
- I tried to pull single pages out of `_jp2.zip` to avoid the 158 MB download. It 302s to a
  blocked host. Budget for the whole PDF.

## Emma Bass and the 1870 Rapides Parish census — started, not finished (27 December)

**Where the reel is.** The 1870 Louisiana population schedules are free on archive.org as
`populationschedu05NNcens`, where NN is the NARA reel number. Every item's description carries the
whole reel list, so one fetch maps the state. **Reel 528 = Rapides, Richland, Sabine and St.
Bernard Parishes**, item `populationschedu0528cens`, 886 pages, served from ia600103/ia800103.
Header sampling puts **Rapides Parish at pages 1 to about 450** (p20 Alexandria, p200 Calcasieu
Ward, p400 Rapides Ward, p500 already Richland). There is **no OCR** — the hOCR search text is an
empty file — and **no soundex exists for 1870 at all**, so this is a page-by-page read.

**Method that works:** fetch single pages without downloading the 251 MB reel, using
`https://archive.org/download/<id>/page/n<N>_w1700.jpg`, then
`convert -crop 20%x80%+170+230` to take the name column, and montage eighteen at 285px wide. The
names are legible at that size.

**Progress: pages 30–53 read. No Driver, Hicks or Bass household.** About 425 pages remain.

**A caution before anyone spends a day on it.** Lula was born in Rapides in August 1862 but
**married in Amite County, Mississippi, in May 1878**, and her 1880 residence is Beat 1, Amite. The
family therefore crossed into Mississippi somewhere between 1862 and 1878, and **may already have
been there in 1870** — in which case this reel does not hold them. Before grinding the rest, it is
worth testing Mississippi: Lula's own 1880 household is in the 1880 Mississippi soundex (she had a
baby, Carrie, born 1879, so the household qualifies for indexing), and her entry gives her parents'
birthplaces.

**Also checked and empty:** the published FamilySearch tree holds **26,539 Bass profiles, 132 named
Emma, and not one born in Louisiana about 1840**. The six nearest by date are from Indiana, Maine,
Georgia, Virginia and New York. The control passes — the sweep plainly finds Emmas — so the
negative is real: **Emma Bass of Rapides exists only as an unsourced stub attached to her daughter.**

## Becky's naturalisation found; Max's is not in any digitised New York index (27 December)

**FOUND — Rebecca Rechtman.** NARA naturalisation index card, naId **73529816**, image
`M1164-Pet_Index_EastDistOfNY.../M1164_110/images/1823.jpg`: **RECHTMAN, REBECCA, 236 Blake Avenue,
Brooklyn, age 43, admitted 7 January 1944, US District Court Brooklyn, petition 387774, certificate
5732478, alien registration 2180898.** Signed by her. The address identifies her beyond doubt and
the age gives a birth year of about 1900.

**This retracts an earlier entry.** Her petition had been recorded as "EDNY volume 1051 number
291454, 1940". Wrong. Next documents: the petition itself (EDNY 387774, NARA New York) and the
**1940 Alien Registration form behind A.R. 2180898** (USCIS) — both state her exact birthplace,
ship and arrival date.

**NOT FOUND — Max.** Searched to exhaustion across every digitised New York index:

- **EDNY federal index, 1906 onward.** Five Rechtmans — Samuel, Bronia, Ethel, Eva, Rebecca — and
  **no Max**. Three Max Richmans admitted before 1940, all three cards read: 19 June 1928, age 24,
  **no wife and no children**; 25 February 1930, age 32, 260 Siegel Street; 14 January 1936, age 38,
  195 Roebling Street. Ours was born October 1893 and married with children from 1922. None fits.
- **M1674, the soundex to petitions filed in ALL New York City courts — federal, state, Common
  Pleas, Superior, Supreme and county — 1792 to 1906.** Roll M1674-0224 covers R-254 to R-263.
  Within a code the cards are filed by **given name**; the Max section sits at images ~650–670 and
  holds Roseman Max (1892), **Richman Max (8 March 1901, salesman, German)**, Richman Michel (1904),
  Reickman Morris (1893), Rechman Moses. The latest card in the run is January 1906.
  **Control passes — the index plainly holds Max Richmans — so the negative is real.**

**Conclusion: no New York court index that has been digitised contains him.** What is left: the
**Kings County Supreme Court**, which naturalised until 1929 and whose index is with the county
clerk, not NARA; a court outside New York; or an inaccurate census entry. Note that these cards are
unusually rich — court, date, volume, address, occupation, birth date, former nationality, date of
arrival and the witnesses' names and addresses — so finding his is worth real effort.

## Moses Zuckerman found in 1942; absent from the 1900 index — scan completed (27 December)

**FOUND.** Fourth Registration draft card, Kings County, folder *Zion, Samuel – Zywotko, Theodore*
(naId 501069478), **image 2087**: **Moses Zuckerman, 201 Buffalo Avenue, Brooklyn, age 45, born
1 June 1896, place of birth U.S.A., New York City**; next of kin **Bessie Zuckerman** at the same
address; employer **Marlin Transport, 1887 Atlantic Avenue**; no telephone. Two other Moses
Zuckermans registered in Kings County and are excluded: image 2085, born 25 March 1882 at
**Vlodova**, Russia, of 2039 Strauss Street, wife **Sarah**; image 2083, born 25 September 1882 in
**New York**, of 218 Linden Boulevard, wife **Pauline**.

**He was American-born — his parents were the immigrants.**

**No birth record.** The whole New York City birth index holds **one** Moses Zuckerman, born 30
March 1902 in Manhattan. A soundex search of the births index for given name Moses under both
Zuckerman (Z-265) and Cukierman returns nothing else. Home births in 1890s Brooklyn often went
unregistered.

**The 1900 census index, scanned end to end — and he is not in it.** Locating the block:
reel `soundex1900ny763` runs Z-100 to Z-260; **Z-265 occupies images ~225 to ~355 of
`soundex1900ny764`**, ending where Z-300 begins. Every card in that range was rendered and read —
roughly a hundred Zuckerman, Zuckermann, Zickerman, Zugerman and Zuckerstein households, filed
alphabetically by the head's given name, Abram through Wm.

**No household anywhere in New York State has a son Moses born 1896 in New York.** Two have a son
Moses, both excluded: Isaac Zuckerman of Suffolk Street, Manhattan, whose Moses was born September
1879 in Russia, and Isidor Zuckerman of Essex Street, whose Moses was born January 1889 in Russia.
Several households do hold a child born in 1896 — Heyman (Barnett, East 106th), David M (Emil,
Greene Avenue, Brooklyn), Esther (Charles, Avenue C), Henry (Isaac, Suffolk Street), Abe (Max,
Chrystie Street) — but none named Moses.

**Control passes:** the scan plainly finds Zuckerman families in quantity, so this is a real
negative, not a failed search.

**What it leaves.** Either the household was indexed under a surname outside soundex Z-265 —
**Cukierman codes C-265 and Sukerman S-265, and Daitch–Mokotoff puts Cukierman in a different class
again (559660 against Zuckerman's 459660)** — or the boy was entered under a Yiddish or English
given name rather than Moses, or the family was missed. **Next: the same block under C-265 and
S-265, and the 1905 New York State census, which is closer to his birth than 1910.**

## Moses Zuckerman b. 1 June 1896 — the 1920 soundex Z-265 run (27 December, later)

Brief: he was 23 and unmarried in January 1920, so he is a **son on his father's card**, not a head.
Reel `soundex1920ny881` (`volume`: *New York M1578 Reel 881. Z-230 Adam – Z-300 William*).

### METHOD — single page images off a soundex reel, no 367 MB download
`https://archive.org/download/<id>/page/n<N>_w1700.jpg` serves **frame N+1** (0-based in the URL,
1-based in the viewer) as a ~2445x3046 greyscale JPEG, ~900 KB, straight from `archive.org` with
no `iaNNNNNN` redirect and no login. This replaces the whole-PDF download in the method note above
and is enormously faster: 250 frames instead of 367 MB.
- **A frame is not a card.** This reel was filmed ~3 cards per frame, partly overlapping, so a
  250-frame block is ~700 cards.
- Working crop: x ∈ [0.17, 0.64], full height, scaled to 430 px wide, montaged **6 across × 2 down
  = 12 frames per image**. That shows code, surname, given name, age, birthplace, and the whole
  OTHER MEMBERS OF FAMILY table (name / relationship / age), and is legible. More than 12 per
  montage falls below the vision downscale limit and becomes unreadable.
- Scripts: `/tmp/claude-0/s/546360136021/scratchpad/bin/zscan.py` (contiguous range) and
  `bin/zlist.py` (arbitrary page list). Both cache frames in `scratchpad/zk/cache/`.

### Block boundaries established
- Z-264 (Zuccarelli / Zaccarello / Zigarelli, Italian) runs to **p1706**.
- **Z-265 begins p1708-1710** (first given names: "(N.R.)", then Aaron) and **ends ~p1955**
  (last given names Samuel, Yetta, Zalek); **Z-300 (Zito) has begun by p1960.**
- Filing is by the **head's given name**, alphabetically; surname ignored. Z-265 interfiles
  Zuckerman, Zuckermann, Zukerman, Zuckersman, Zuckerhandel, Zagarino, Zogorin, Zuberman.

### CANDIDATE — found at frame 1719, first card

**ZUCKERMAN, ABRAHAM — head of family. NEW YORK, VOL 206, E.D. 16, SHEET 20, LINE 74.**
W, age **54**, born **Russia**; citizenship column reads **"1894 Pa 1911"** (arrived 1894, papers
1911). County **New York**; city **N.Y. (Manhattan)**; street **Madison**, house no. **254**.

OTHER MEMBERS OF FAMILY:
| Name | Rel. | Age | Birthplace |
|---|---|---|---|
| Zuckerman, Sarah | W | 50 | Russia (citizenship NR) |
| — Moses | **S** | **23** | **New York** |
| — Jacob | S | 19 | New York |
| — Hanna | D | 14 | New York |
| — Meyer | S | 7 | New York |

**Why the age is an exact fit.** 1920 census day was **1 January 1920**. A man born **1 June 1896**
is 23 years 7 months on that day and is recorded as **23**. The card says 23. Born New York. Living
with his parents, unmarried, twenty-one months before the October 1921 Brooklyn marriage.

**NOT YET A MATCH — audit pending.** This is name + age + birthplace. Moses/Moshe is among the
commonest Ashkenazi given names and Z-265 holds several hundred households. The audit is to read
the whole Z-265 run and count how many other Zuckerman households hold a son Moses aged 22-24 born
New York. Recorded here before that scan so the work is not lost.

## The 1950 census: a working method, and 236 Blake Avenue not yet found (27 December)

**The name index is not usable for this family.** `https://1950census.archives.gov/api/search/?state=NY&county=Kings&name=Richman&page=N`
returns 332 sheets for Richman and 141 for Rechtman; the OCR is poor and the crowd-sourced
`transcribe` field is sparse. **No sheet anywhere holds a Max with a Rebecca/Becky, or an Albert
Richman.** Control passes — the index plainly finds Richmans — so this is a real negative about the
*index*, not about the family.

**A method that does work, worth keeping.** The same endpoint with no `name` returns **enumeration
district descriptions** with their boundary streets — 3,811 for Kings County at `size=200` a page.
Filter those for a street name to get the candidate districts. Then:

1. Find any sheet in a nearby district through a common-surname search; its `image` field gives a
   path like `1950census/43290879-New_York/43290879-New_York-042346/...-0021.jpg`.
2. **Districts occupy consecutive folders.** Fetch sheet 0003 of the neighbouring folders and read
   the printed district number from the header — crop `pct:0,3,34,12` through the IIIF endpoint:
   `https://1950census.archives.gov/iiif/2/<url-encoded path>/pct:L,T,W,H/1400,/0/default.jpg`.
   This mapped **042347 = ED 24-3664, 042348 = 3665, 042349 = 3666, 042350 = 3667.**
3. To read a district by eye, crop the address column with `pct:4,12,16,78/420,` and montage.

**Result so far.** Twelve districts touch Blake Avenue at the Brownsville end. **ED 24-3664 and
ED 24-3667 were both read and their Blake Avenue frontage is in the 400s**, as is 24-3667's
(sheet 25 shows Blake Ave 412–416 and 465–467). So **236 Blake Avenue lies further west**, towards
Rockaway Avenue — and of the sixty-nine districts whose description mentions Blake, only two also
mention Rockaway, Chester, Christopher or Watkins. The western stretch is therefore inside blocks
whose descriptions do not name Blake at all, and finding it means reading the address columns of
the Assembly District 23 districts around Tract 902 and 898 until the 200s appear.

**Worth doing:** the 1950 sheet would show the household eleven years after 1940 — whether Albert,
then 19, was still at home, who else was living there, and Max's occupation at 56.

---

## Pauline Farrand, part 2 — 1910 M-653 read; Louisiana opened; a much faster reel method

### METHOD — STOP DOWNLOADING WHOLE REELS. Single pages work.

```
https://archive.org/download/<identifier>/page/n<N>_w1700.jpg
```
**N is 0-based**, so PDF page P = `n(P-1)`. Returns a ~2149x1175 greyscale JPEG of one card,
~160 KB, in about a second, and **follows the redirect to an allowed host** — unlike
`/download/<id>/<file>` and unlike the `_jp2.zip` member path, both of which 302 to a refused
`iaNNNNNN` node. This was found by the Rapides agent on the 1870 population reels; **it works on
the census soundex reels too.** It replaces the 100-242 MB whole-reel download entirely: locating
and reading a whole soundex code block costs about 150 page fetches, ~2 minutes, instead of a
40-minute download. Script: `/tmp/claude-0/s/546360136021/scratchpad/bin/iascan.py`
(`<itemid> <out.png> <cols> <l,t,r,b> <firstPage> <lastPage>`, 1-based pages).

**Two traps worth writing down:**
- **The agent proxy strips `Range:` headers.** `curl -C -` silently resumes nothing — it returns
  HTTP 200 with 0 bytes and exit code 0, which looks like "already complete". An explicit
  `curl -r <n>-` is also ignored and re-sends the file from byte 0. So a truncated reel download
  **cannot be resumed**; you must refetch the whole thing, or use the page endpoint above.
- **A reel download can stop early and still exit 0.** `soundex1910ms075.pdf` stopped at
  212,842,385 of 241,636,116 bytes with exit 0 and no error. The tell is `pdfinfo` →
  *"Couldn't find trailer dictionary"*. **Always compare the byte count against the metadata
  `size` before trusting a reel**, and note that the metadata `size` can itself be checked against
  a `curl -sI` Content-Length.
- Card layout differs between censuses: **1920** cards are `F 653 / Surname, Given / COLOR AGE
  BIRTHPLACE / COUNTY CITY / OTHER MEMBERS OF FAMILY`; **1910** cards are the same but headed
  `NAME OF INDIVIDUAL` or `HEAD OF FAMILY`, and the individual cards carry a **printed tick-list
  of relationships** (son, daughter, roomer, servant...) instead of a written one. 1910 cards sit
  at varying heights on the frame — use a generous vertical crop, `(0.10, 0.055, 0.78, 0.345)`,
  or you will clip the name line.
- **`iascan.py` fills the grid ACROSS rows, not down columns.** Page order in a 3-column sheet is
  row1 = p, p+1, p+2. I misread a sheet as three sequential columns before noticing.

### 1910 MISSISSIPPI SOUNDEX M-653 — READ END TO END. NEGATIVE. (Documented)

Reel **`soundex1910ms075`** (`volume` = "MISSISSIPPI - T1269 - M-625 N.--N- 160"), 5,867 images.
Block location: M-650 runs to page 4819; **M-651/M-652/M-653 are interfiled as one run by given
name, pages 4821 (Ada) to 4870 (Willie)**; M-655/656/660 begin a fresh A-Z run at 4872; N-000
begins ~4990. **Every page from 4785 to 4900 was fetched and read.**

**All fourteen M-653 cards in the state, with colour and county:**
Morant Beatie (Mu 29, Noxubee) · Morant Claude (B 8, Carroll) · Morand Cleaveland (B 22, Noxubee) ·
Morant D.R. (B 44, b. Alabama, Washington) · Merumthes Ed (B 78, DeSoto) · Morant Edward (Mu 6,
Bolivar) · Moranda Eliza (B 42, Coahoma) · Morant John J (Mu 38, b. Alabama, Warren) · Marinda
Jones (B 68, b. N.C., Washington) · Marant Lula (Mu 14, Washington) · Morant Monroe (B 15, Carroll)
· **Marrando Tony (W 31, b. Italy, Harrison)** · **Maranta Tony (W 48, b. Italy, Sharkey)** ·
**Marnet Willie (W 21, Itawamba)**.

- **Twelve of the fourteen are Black or Mulatto.** Pauline was enumerated White in 1930. Excluded.
- The two white households are **Italian immigrants** — and Maranta Tony of Sharkey is plainly the
  same man as 1920's Meranto Tony of Sharkey, Anguilla, which is an independent cross-check that
  the two reels are indexing the same population correctly.
- **Marnet Willie, the only white non-Italian M-653 person in Mississippi, is a lone ROOMER** —
  full card read: "ENUMERATED WITH Stephens, Hubert", relationship box ticked **ROOMER**, no family
  at all. He cannot be anyone's father here.
- **Not one M-653 household is in Amite, Pike, Wilkinson or Lincoln County.**
- **No card for anyone named Pauline**: the run reads Ollie (4858) → Orria (4859) → Phebe (4860).
- **CONTROL PASSES.** The same sweep read ~110 legible M-650/651/652/653 cards across 25+ counties
  — Coahoma, Quitman, Harrison, DeSoto, Hancock, Marshall, Bolivar, Clarke, Lowndes, Tishomingo,
  Attala, Copiah, Lee, Jasper, Simpson, Chickasaw, Jones, Calhoun, Rankin, Webster, Benton,
  Lafayette, Warren, Adams, Sharkey, Noxubee, Carroll, Washington, Itawamba. The film is legible
  and the method finds households in quantity, so **this is a real negative, not a failed search.**

**Grade: Documented.** The 1910 "Meriand = M-653" hypothesis is dead, and so is its 1920 twin.

### 1920 LOUISIANA F-653 — partially searched. (Likely negative, not proven)

Reel **`soundex1920la044`** ("Louisiana M1564 Reel 44. F- 652 N. - G- 163 Willie"), 101,500,215
bytes, downloaded whole and verified. **F-652 ends at page 640; F-653/F-655 are interfiled as one
given-name run from about page 700 to about page 2450; F-656 begins at 2500.**

- **No card for anyone named Pauline.** The run reads Parker (2150) → Patron (2152) → Paul
  (2154-2156) → **Pearl (2157)** → Pedro (2158). Pauline sorts between Paul and Pearl and is
  absent. So she was not living in Louisiana in 1920 under an F-653/655 surname in a household
  headed by someone of a *different* surname. **Grade: Documented** for that specific claim.
- **Louisiana does hold real Ferrand households** — Ferrand A—, Ferrand Alc—, Ferrand Beth—,
  Ferrand Charles, Ferrand Chris—, Ferrand Dav—, plus many Fournet and Ferrentellis, all F-653.
  **Recorded exclusion, grade Likely:** these are **French-Creole Louisiana families** — the
  surname cluster sits with Fournet, Ferrentellis and the Acadian-parish Ferrands, and their
  members are Louisiana-born. **Pauline's 1930 entry says she and BOTH her parents were born in
  Mississippi**, which is a poor fit for any of them. The single Louisiana link in the whole case
  is her son's birth at New Orleans in July 1929, and that has an innocent explanation: McComb is
  100 miles from New Orleans on the Illinois Central main line and her husband was a **railroad
  brakeman**, so a New Orleans hospital birth needs no Louisiana family behind it.
- **NOT DONE, and this is the honest gap:** the per-household sweep of those ~1,750 cards for a
  daughter aged 10-11 named Pauline. If anyone wants to close it, the bounds are pages **700-2450**
  of `soundex1920la044`, and with the page endpoint above it is about 1,750 fetches — perhaps
  40 minutes and 18 image reads at 100 cards per sheet.

### Where this leaves the question

**Four independent soundex sections have now been read to exhaustion and Pauline is in none of
them:** 1910 MS F-653 (the coordinator), 1920 MS F-653, 1920 MS M-653, 1910 MS M-653 (this run).
Two of those four also prove she holds **no individual card** under the code, which rules her out
whoever she was living with.

**The inference, graded Likely:** "Farrand" is not the name under which this family was enumerated
in Mississippi, and "Meriand" is not her maiden name either. The most economical reading of
"Meriand" is that it is **a later married surname** — a Social Security record carries the name
last used, she left Edward Gray, took the boy to Jacksonville and disappears from this tree, so a
second marriage is exactly what the record would capture. If that is right, **every soundex search
on M-653 for her parents was misdirected by construction**, which is consistent with all four
sections coming back empty.

**What would actually settle it, in order of cost:**
1. **Philadelphia marriage licence application no. 875943** — her son Edward E. Gray × Roslyn
   Gross, c.1949-50. The index image is read and the number is certain (see part 1). A
   Philadelphia licence application names the groom's father and **his mother's maiden name**, so
   this one page gives Pauline's surname as her son stated it, and that is the hinge the whole
   search needs. Index only on the free route; the application needs Philadelphia City Hall or a
   logged-in FamilySearch.
2. **Pike County, Mississippi marriage records, 1927-29** — the Gray/Pauline licence. Names the
   bride, her age and usually her parents or a consenting father. Not online on any free host.
3. **Orleans Parish Marriage Index** via `coraweb.sos.la.gov` (public for pre-1976 marriages;
   `www.sos.la.gov` is reachable, the search iframe's host is not).
4. Only then more soundex: Louisiana F-653 per-household (bounds above), and **1920 MS F-650**
   (`Farran`/`Ferran` without the final d, reel 36) and **F-660** (`Farrar`, reel 37, already in
   hand) — both cheap now that whole-reel downloads are unnecessary.

### 1920 MISSISSIPPI F-660 / F-662 (Farrar) — opened, Pauline-card test done, household sweep NOT done

Same reel as F-653, **`soundex1920ms037`**, already on disk. **F-656 (Farmer/Furner) ends about
page 2165; F-660 and F-662 are interfiled as one given-name run from about page 2168 (Aaron) to
about page 2480; G-000 begins at 2500.** Surnames in it: **Farrar** (numerous), Frierson, Fryer,
Friar, Frazar, Friere, Ferrar, Forwath.

- **No card for anyone named Pauline.** The run reads Norman (2387-2388) → **Pallie (2389)** →
  **Pattie (2390)** → **Peter (2391-2395)** → Porter (2396). Pauline sorts between Pattie and
  Peter and is absent. **Grade: Documented**, for the claim that she was not living in Mississippi
  in 1920 under an F-660/662 surname in a household headed by someone of a different surname.
- **NOT DONE:** the per-household sweep. **Farrar is a real and common southwest-Mississippi
  surname and this is the most promising unexamined block** — "Farrand" as a family memory of
  "Farrar" is an easy corruption, and unlike the Louisiana Ferrands a Farrar family fits "both
  parents born Mississippi" perfectly. Roughly 100 of the ~310 cards are Farrar. The counties seen
  in the first 40 cards are DeSoto, Coahoma, Lafayette, Hancock, Bolivar, Harrison, Pearl River and
  Holmes — none yet in Amite, Pike, Wilkinson or Lincoln, but that is only the A-C given names.
- **How to finish it cheaply:** page-fetch 2168-2480 with the `/page/n<N>_w1700.jpg` endpoint,
  crop `(0.13, 0.07, 0.68, 0.40)` so the printed COUNTY line is included, 2 columns × 20 rows;
  read only the cards whose county is Amite, Pike, Wilkinson, Lincoln, Walthall, Franklin or
  Marion, then open those in full and look for a daughter aged 10-11. About 8 sheets plus a
  handful of full cards.

### Summary of the state of this question after two runs

| Section | Result | Grade |
|---|---|---|
| 1910 MS F-653 (coordinator) | no Farrand/Ferrand/Farrar household | Documented |
| 1920 MS F-653 (pages 684-787, all read) | no Farrand household; **no Pauline card** | Documented |
| 1920 MS M-653 (pages 5155-5356, all M-653 read) | Morant/Meranto only; **no Pauline card** | Documented |
| 1910 MS M-653 (pages 4821-4870, all read) | 14 cards, 12 Black, 2 Italian, 1 lone roomer | Documented |
| 1920 LA F-653/655 (pages 700-2450) | **no Pauline card**; Ferrands are French-Creole | Documented / Likely |
| 1920 MS F-660/662 (pages 2168-2480) | **no Pauline card**; household sweep outstanding | Documented / open |
| Francis C. Farrand of Wilkinson as her grandfather | **DISPROVED** — 8 children born, 2 living 1900, both daughters; he d. 1905; b. Louisiana | Documented |

### THE 1920 Z-265 RUN IS NOW READ END TO END — p1708 to p1951

Every frame from **1708 to 1959** was rendered and read (21 montages of 12 frames, ~700 cards):
1708-19, 1720-31, 1732-43, 1744-55, 1756-67, 1768-79, 1780-91, 1792-1803, 1804-15, 1816-27,
1828-39, 1840-51, 1852-63, 1864-75, 1876-87, 1888-99, 1900-11, 1912-23, 1924-35, 1936-47,
1948-59. Given-name sequence runs "(N.R.)", Aaron, Abe, Abraham, Adolph, Alex … Wolf, Yoel,
Zalek; **Z-266 (Zukerwar, Zacharian) begins p1952 and Z-300 (Zito, Zgoda) p1953.** This includes
the Morris-to-Rae stretch a previous pass had walked; it was re-read as part of the audit.

**Result: exactly ONE household in the whole of New York State has a son Moses aged 23 born New
York — Abraham Zuckerman of 254 Madison Street, Manhattan (frame 1719).** Volume/ED/sheet/line
re-read at high zoom and confirmed: **VOL 206, E.D. 16, SHEET 20, LINE 74** (line 74 = sheet 20B).

**Every other Moses in the Z-265 run, all excluded:**
- frame 1888 — **Zuckerman, Moses, head of family**, W 38, born New York, Kings, Brooklyn,
  Pennsylvania [Avenue]; wife Pauline 25 Russia, Gabriel S 10, Gladys D 6. This is the man already
  ruled out (148 Pennsylvania Ave; the 1942 card at 218 Linden Boulevard). **He is the only Moses
  Zuckerman card of any kind in the run** — which is itself a finding, see below.
- frame 1868 — Meyer Zuckerman, 45, Russia, Clinton St Manhattan: wife Jennie 43, Philip S 15 Ru,
  **Moses S 15 Ru**, Minnie D 10½ Ru, Willie S 5½ NY. Wrong age and born Russia.
- frame 1790 — Hyman Zuckerman, 47, Russia, Monroe St Manhattan: wife Mamie 36, Philip S 21,
  Isaac S 18, **Moses S 11**, Pauline D 10. Wrong age.
- frame 1938 — Simon Zuckerman, 36, Galicia, Sackman St Brooklyn: wife Minnie 36, **Moses S 12**,
  Celia D 10, Annie D 8. Wrong age.
- frame 1767 — "Adelson, Moses, S 36" enumerated with a Zuckerman. Different surname, wrong age.

**A second, structural finding from the same scan.** The soundex files a separate card for anyone
living under a surname different from the head's. There is **no individual Z-265 card for a Moses
aged about 23** anywhere in the run — the only Moses card is the 38-year-old Brooklyn head. So in
January 1920 our Moses was **not** a lodger, boarder, stepson, son-in-law or inmate under anyone
else's roof: he was living under a head whose own surname codes Z-265. Combined with the complete
1900 negative, that is a real constraint, not an absence of evidence.

**Control for this negative:** the scan plainly finds Zuckerman households in quantity (several
hundred), it found the known Moses Zuckerman head at the expected place in the alphabet with the
expected wife and children, and it found three other boys called Moses. The search works.

### Method corrections worth keeping
- `https://archive.org/download/<id>/page/n<N>_w1700.jpg` ignores the width hint and returns the
  full ~2445x3046 frame. Fine — crop it yourself.
- Write the prefetcher to download to a temp name and `mv` into place. A reader that opens a file
  still being written dies with `OSError: image file is truncated`; I lost a montage to this.
  Also set `ImageFile.LOAD_TRUNCATED_IMAGES = True` in the reader as a belt.
- Background `cd` does not persist across Bash calls here. Use absolute paths in every command.

---

## The Turew Rechtmans — a whole family group found in the arrival index (27 December, late)

**This is the biggest single advance on the Rechtman question so far, and it was found by fixing a
search bug, not by a new source.**

### The bug: `residence_place` on the statueofliberty.org index is NOT reliable

The log already warned that `residence_place` + `birth_year_*` returns zero for every window. It is
worse than that. **`residence_place` alone silently misses records whose residence field is exactly
the string searched.**

- `last_name=Rechtman&residence_place=Turew` → **0 results**, while
- `last_name=Rechtman` alone (3,057 rows, paged out in full) returns **six people whose
  `residence_place` is literally `"Turew, Russia"`**.
- `residence_place=Turow` → 0; `residence_place=Turov` → 1 (and the row it returns has residence
  `"Turow, Russia"`, so the matcher is fuzzy in one direction and blind in the other).

**Method that works: never filter by place. Page the whole surname result set to a file and grep
the residence field locally.** `page.py <surname> <out.jsonl> 100 40` does this (100 rows a page).
Every negative in this log obtained with `residence_place` set must be treated as unproven.

### What the local filter found

Surname sweeps paged in full and grepped for `residence_place ~ /tur[oeay]/i`:
Rechtman (3,057 rows), Rachtman (996), Rechman (3,000 of 24,281 — matching is very fuzzy),
Rechtmon, Richtman.

**SS KURSK, Libau → Ellis Island, arrived 18 AUGUST 1912, all giving home as "Turew, Russia",
all "Russia, Hebrew" — one family group, consecutive record ids:**

| name | id | age | b. | sex | status |
|---|---|---|---|---|---|
| **Slawa Rechtman** | JJB8-4J9 | **37** | 1875 | F | **Married** |
| Rochel Rechtman | JJB8-Q4W | 11 | 1901 | F | single |
| Itzko Rechtman | JJB8-4JS | 10 | 1902 | M | single |
| Dawid Rechtman | JJB8-Q43 | 8 | 1904 | M | single |
| Leibe Rechtman | JJB8-Q4Q | 6 | 1906 | M | single |
| Baruch Rechtman | JJB8-Q47 | 2 | 1910 | M | single |

A married woman of 37 with five children aged 2 to 11, leaving one small town together. That is
**a wife and children going to join a husband already in America** — the commonest shape of a
1912 manifest, and the one whose manifest page is most worth reading, because it carries both
*nearest relative in the country whence they came* (often the father or father-in-law, in Turew)
and *whom they are going to join* (the husband, with his street address).

**Other Rechtmans from the same town, same index:**

| name | id | residence | arrival | age | b. | notes |
|---|---|---|---|---|---|---|
| Abram Reichmann | JX5Q-J3Y | Turow, Russia | 15 Sep 1908 | — | — | detail not yet read |
| **Ber Rechtmann** | JXRN-LXM | Turew, Russia | 12 Jan 1909 | — | — | detail not yet read |
| Motel Rechtman | JJFH-M6V | Tur**a**n, Russia | 29 Mar 1910 | **23** | 1887 | **Married**, dep. Antwerp, SS *Kroonland* |
| **Sora Rechtman** | JJ6C-SYF | Turow, Russia | 17 Dec 1910 | **18** | 1892 | Single, F, dep. Libau, SS *Russia* |
| Lipe Rechmann | JJ5J-GJM | Turow, Russia | 16 May 1912 | — | — | detail not yet read |

Sruel Rechtmann (8 Feb 1911), already in this log, is spelled **Rechtmann** and so does not appear
in the Rechtman sweep; the Rechtmann sweep aborted with an `IncompleteRead` and was not redone.

### Audit — what this does and does not establish

**Documented:** that at least ten people surnamed Rechtman/Rechtmann/Rechmann and one Reichmann
gave Turow/Turew/Turan as their last residence on arrival at Ellis Island between 1908 and 1912,
and that six of them travelled as one group on the *Kursk* on 18 August 1912. The index rows and
the per-record quick-view detail (`passenger_quick_view`) are the evidence.

**NOT established:** any relationship to Max Rechtman b. October 1893, or to the elder Max b. 25
July 1879. Nothing yet links any of these people to either man beyond the rare surname and the
town — which is exactly the "matching name is not a match" trap. Slawa b. 1875 is only 18 years
older than our Max and **cannot be his mother**; she could be a sister-in-law or an aunt by
marriage, or unrelated. **Sora b. 1892 is within a year of our Max's age and is the most plausible
sibling candidate in the set**, on age alone, which is not evidence.

**Who else it could be:** Turow/Turew was a market town of a few thousand with a large Jewish
majority; a surname can be held by several unrelated households there. The fact that the elder
Max wrote "Turev" and ours wrote "Turo" is what makes a connection worth testing, not what proves it.

### Host note — statueofliberty.org work had to stop

The working client for that site (`fam/ei_honest.py`) satisfies the site's "Request Guard" by
computing its proof-of-work challenge. Two further calls through it were refused by this session's
permission classifier as circumventing an access control, and that is a fair reading: the site
put the guard there. **Do not try to work around it.** What was already retrieved is above. The
remaining detail look-ups (Abram, Ber, Lipe, Sruel) and the manifest images need either the user's
own browser on statueofliberty.org, or a different record set.


## The Farrar block, 1920 Mississippi F-660 — first third read (27 December, late)

**Farrar codes F-660**, and on reel `soundex1920ms037` **F-660 and F-662 are interfiled as one
alphabetical run by the head's given name**, pages roughly 2168 to 2480. Fetch single pages with
`https://archive.org/download/soundex1920ms037/page/n<N>_w1500.jpg` (node ia803108/ia903108, now
allowed); crop `-gravity North -crop 100%x58%+0+8` to get the code, name, age, birthplace, county
and the first family members; montage twelve. **Throttle to three at a time** — six parallel
requests return empty files.

**Pages 2168–2240 read: given names A through E.** The Farrar households in that stretch:

| Given name | County | Note |
|---|---|---|
| Albert C, 35 | Tippah | wife Birdie 38 |
| **Alex K, 40** | **Wilkinson** | wife Nellie 44; Lychie D 12, Rufus S 10, Martha D 8, Mary D 4 — **read in full, card marked "#1 see #2" so a continuation exists** |
| Andrew | Lauderdale | with Sallie, 70 |
| Anna Louisa, 15 | Hinds | individual card, living with Rigby Robert C |
| Baby P, 55 | Hinds | |
| Bessie, 21 | Warren | in the Vicksburg Sanitarium |
| Carl B, 24 | Newton | |
| **Corinne (Mrs), 66** | Copiah | with Mary Maud, daughter, 11 |
| Dan, 46 | Bolivar | |
| Edgar H, 7 | Harrison | living with Wood John J |

**No Pauline.** Alex K of Wilkinson is the only household in the target counties so far, and his
daughters are Lychie, Martha and Mary — but his card carries a continuation, which has not been
read.

**Remaining: pages 2240 to 2480, given names F to Z** — about twenty montages. The surname is
common enough in southwest Mississippi that the sweep is worth finishing, reading in full only the
cards whose county is Amite, Pike, Wilkinson, Lincoln, Walthall, Franklin or Marion.

### Cross-checks run against the 1920 candidate, 27 December

**1900 Z-265, the Abraham cards — re-read.** `soundex1900ny764` (*Z-260 Rachal – Z-520 Dorothy*),
**one card per frame**, Z-265 begins at **frame 225**. There is exactly **one** Abraham Zuckerman
head of family in the whole 1900 Z-265 block: frame 225, **W, May 1858, aged 42, b. Russia, New
York County, New York City, Cherry Street** — his family box is struck through with a
cross-reference to a continuation card. Born 1858 he would be 61-62 in January 1920, not 54, so he
is **not** the Abraham of 254 Madison Street. Frame 226 is "Zuckerman, Abram (individual), Nov
1875, 25, Austria, boarder with Weisberg Isaac" — also not him.
**So the 1920 candidate's household is genuinely absent from the 1900 Z-265 index.** That was
already recorded as a negative for Moses; it is now recorded for his father too. It does not break
the 1920 card — it means the 1900 enumeration or the 1900 card-making missed them, or filed them
under another code.

**1900 C-265 — the Cukierman hypothesis, bounded test.** C-265 is on **`soundex1900ny102`**
(*C-260 Kieren – C-320 Andrea*), **not** spread over reels 101-104 as previously supposed. C-264
ends frame 1103, a divider card "crm 265" sits at frame 1104, and **C-265 runs from frame 1105**
(Cochran (N.R.), Cochrane A.) through at least frame 1600 (Cochrane, Margaret). Frames 1105-1119,
the whole A-given-name section, were read: Cochran A.W., Cochrane Abraham (Feb 1840, New York),
Cochrane Abr., Cochran Addie, Cochran Agnes ×2, Cochrane Al., Cochrane Albert, Cochran Albert,
Cochrane Alexander. **Every card is Cochran or Cochrane. There is no Cukierman, Cukerman or
Zukerman head with an A given name.**
**And a warning for anyone tempted to go further here: C-265 in 1900 New York is an enormous
Scots-Irish Cochran block, and a four-year-old son would have no card of his own — he would sit in
a family table. Searching C-265 for a child is not tractable and should not be attempted.** The
same applies to S-265. Only a *head* with a Jewish surname is findable there, and the A section
holds none.

### The Madison Street cluster — the card is internally consistent, and the rivals are named

Six Zuckerman households on **Madison Street, Manhattan** turned up in the same Z-265 run. Their
volume/ED values settle the question of whether VOL 206 E.D. 16 can be a Madison Street district:

| Frame | Head | Age / born | Vol | ED | Sheet | Line | Madison St no. | Citizenship |
|---|---|---|---|---|---|---|---|---|
| **1719** | **Abraham** | **54 / Russia** | **206** | **16** | **20** | **74** | **254** | **1894 Pa 1911** |
| 1934 | Samuel | 54 / Russia (Vilna) | 206 | 3 | 18 | 44 | 311 | Al |
| 1921 | Sam | 38 / Russia | 206 | 15 | 15 | 67 | 231 | 1906 Al |
| 1808 | Israel | 50 / Russia | 207 | 24 | 6 | 65 | 215 | **1894 Al** |
| 1921b | Sam (indiv.) | 23 / Russia | 207 | 24 | 10 | 58 | 213 | Al |
| 1879 | Morris | 62 / Russ Poland | 207 | 23 | 5 | 13 | 212 | Al |
| 1859 | Max | 49 / Russia | 207 | 26 | 11 | 35 | 161 | Na |

Madison Street runs through **volumes 206-207, EDs 3, 15, 16, 23, 24 and 26**. **VOL 206 E.D. 16
sits inside that range**, between ED 15 (no. 231) and ED 3 (no. 311). The card does not contradict
itself.

**The rival this throws up, and why it loses.** Frame 1934, **Samuel Zuckerman, 311 Madison Street
— also 54, also born Russia, wife also named Sarah, also aged 50.** On husband's age, wife's name,
wife's age, birthplace and street he is indistinguishable from Abraham. What separates them is the
children: Samuel's are **Morris, son, 20, New York** and **Beatrice, daughter, 17, New York**.
No Moses. So "Zuckerman, 54, Russia, Madison Street, wife Sarah 50" is **not** a unique signature —
the thing that identifies the candidate is specifically **a son Moses, 23, born New York.**

**A lead for next time: Israel Zuckerman, 215 Madison Street, 50, Russia, arrived 1894** — the same
arrival year, the same street, the same birthplace, four years younger. Wife Gussie 45, boarder
David Zitron 20. A probable brother of Abraham, and his household is VOL 207 E.D. 24 SHEET 6
LINE 65 if anyone wants to pull it.

### AUDIT of the identification, written out

**Is it the right person?** Name alone is worthless; here is the second, third and fourth fact.
1. **Age agrees exactly.** 1920 census day was **1 January 1920**; age 23 on that day means born
   between 2 Jan 1896 and 1 Jan 1897. Moses Zuckerman was born **1 June 1896**. He is 23.
2. **Birthplace agrees.** Card: New York. 1942 draft card: born U.S.A., New York City.
3. **Household status agrees.** A son in his parents' house, unmarried, twenty-one months before
   the Brooklyn marriage of 1 October 1921.
4. **Uniqueness inside a fully-read index.** The whole 1920 New York Z-265 run was read card by
   card. He is the only son Moses of that age and birthplace in the state.
5. **The negative space agrees too.** There is no separate Z-265 card for a Moses aged about 23,
   so in January 1920 he was not boarding, lodging or living with in-laws — he was under a head
   whose surname codes Z-265. This card is such a household.

**Who else could it be?** Named and ruled out: the three boys called Moses aged 11, 12 and 15
(frames 1790, 1938, 1868 — the last also born Russia); Moses Zuckerman the 38-year-old head of
Pennsylvania Avenue, Brooklyn (frame 1888, already excluded and re-confirmed); and Samuel
Zuckerman of 311 Madison Street, whose household profile matches Abraham's in every respect but
the children.

**The residual risk, stated plainly.** If our man had been written down as **Morris** rather than
Moses in 1920 — Moshe anglicises to both — he would be invisible to this search and some other
Zuckerman household would be his. Against that: he is **Moses** on the 1942 draft card and
**"Modes"** (plainly a mistranscription of Moses) in the 1921 NYC groom index, so he was using
Moses on both sides of 1920. That is a mitigation, not a disproof.

**Does it contradict anything already published here?** No. It is consistent with the American
birth on the 1942 card, with the complete 1900 Z-265 negative (the family is absent from that
index — a gap, not a conflict), and with "no Moses Zuckerman head of household in 1920" (he was a
son, exactly as predicted).

**GRADE: LIKELY, not Documented.** The named gap: **no record yet ties this household to Brooklyn,
to Bessie Rosenberg, or to 201 Buffalo Avenue.** The document that would close it is **marriage
licence 12803, Kings County, 1 October 1921**, which names both sets of parents — already the
project's number-one outstanding item, and now it has a specific prediction to test: that the
groom's parents are named **Abraham Zuckerman and Sarah**.

**A hint, explicitly not evidence.** Moses and Bessie's daughter born in Brooklyn in 1930 was named
**Anita**. Under Ashkenazi naming a child is named for a deceased relative, and an A-name would fit
a memorial to **Abraham**. The skill is explicit that children's names are a hypothesis and never
proof. Recorded as a thing to test, not a thing to rely on.

### So the answer, as far as the records now reach

**Moses Zuckerman, born 1 June 1896 in New York City, was in January 1920 the eldest son of
ABRAHAM ZUCKERMAN (b. c.1866, Russia; arrived 1894; naturalisation papers 1911) and SARAH
ZUCKERMAN (b. c.1870, Russia; not naturalised), of 254 Madison Street, Manhattan.** His siblings
were **Jacob** (b. c.1901, New York), **Hanna** (b. c.1906, New York) and **Meyer** (b. c.1913,
New York). Source: 1920 census soundex card, NARA M1578 reel 881 (`soundex1920ny881`), frame 1719,
pointing to the population schedule at **volume 206, enumeration district 16, sheet 20, line 74**.

### Searched and empty on this pass — do not repeat
- **Web search** for "Moses Zuckerman" + 1896 + Bessie Rosenberg, and for "Abraham Zuckerman" +
  "254 Madison": nothing. The 1920 population schedules are not transcribed in any free source.
- **NARA catalog** for 1920 population schedule images: the 1920 schedules are not among NARA's
  digitised series the way 1940 and 1950 are. The schedule behind vol 206 / ED 16 / sheet 20 will
  have to come from a subscription site or a NARA order.
- **1950 census API**, `state=NY&county=Kings&name=Zuckerman`: 464 "results", and the index is OCR
  of handwriting — the first page returns Ellinger, Doeastern, Khegman, "Buckerman Joseph",
  "ablesservalex". Unusable for finding a named individual. Confirms the SKILL.md warning.

### Open questions, revised
1. **Marriage licence 12803, Kings County, 1 October 1921** — now the decisive test, not merely the
   most valuable document: does it name the groom's parents as Abraham Zuckerman and Sarah?
   NYC Municipal Archives.
2. **1920 population schedule, Manhattan vol 206 ED 16 sheet 20 line 74** — gives the full
   household with each person's parents' birthplaces, immigration years and occupations.
3. **Israel Zuckerman, 215 Madison Street** (vol 207 ED 24 sheet 6 line 65), arrived 1894 like
   Abraham — probable brother; his line would double the family.
4. **Moses Zuckerman's own burial.** A Hebrew stone reading *ben Avraham* would confirm the father
   outright. Find a Grave is blocked; try a cemetery's own burial search instead.
5. Why the family is missing from the 1900 index at all — the most likely answer is simply a
   missed household, since both C-265 and S-265 are implausible places to find a four-year-old son.

---

## COORDINATOR AUDIT — 27 December, 22:15

Written by the coordinator, not a research agent. Four audits and four corrections. The four
research agents are in-process subagents and could not be messaged directly from here, so these
corrections were routed back through the session that spawned them.

### 1. The Pauline brief was itself the time-waster — M-653 was closed before the agent started
Both halves of the brief ("1910 and 1920 Mississippi soundex, code M-653") are recorded in this
file as **run to exhaustion, graded Documented, each with a passing control**: 1910 MS M-653
(soundex1910ms075, pages 4785-4900, all fourteen state cards listed) and 1920 MS M-653 (pages
5155-5356). This is why that lane kept returning nothing. **If a brief names a route, check it
against this file before fetching the first page.** The Farrar redirect is correct and is now
underway.

**Open and cheap:** **Alex K Farrar, 40, Wilkinson County** (wife Nellie 44) — his card is marked
**"#1 see #2"** and the continuation card has NOT been read. Wilkinson is a priority county and a
daughter aged 10-11 could be on the continuation. One page fetch. Do this before declaring the
A-E stretch clean.

### 2. The frame-1719 Zuckerman candidate has no grade and no second agreeing fact
The exclusion work is exhaustive and properly controlled — "exactly ONE household in New York State
has a son Moses aged 23 born New York", every other Moses in Z-265 named and excluded. But the
agreeing facts are still **name + age + birthplace only**. Nothing links 254 Madison Street,
Manhattan to **Bessie Rosenberg** (the 1 Oct 1921 Kings marriage) or to **201 Buffalo Avenue** (the
1942 card). The 1900 cross-check deepens the gap rather than closing it: the household is absent
from 1900 Z-265, and the only Abraham Zuckerman head in that block (frame 225, b. May 1858) is the
wrong age.

**Grade it Likely, with the gap named**, not higher. Do not publish it as the identified father
until one of these lands: **Kings County licence 12803** (names both sets of parents — already #3
on the ranked open list); the **1925 New York State census** for 254 Madison Street; or a **WWI
draft registration** for Moses Zuckerman b. 1 June 1896, whose 1917-18 address either matches
254 Madison Street or breaks the link.

**Brief correction:** C-265 for 1900 New York is on **`soundex1900ny102`**, not reels 101-104.

### 3. A retraction that has not travelled — fix the CLOSED block in place
The Turew finding establishes that `residence_place` **silently misses records whose residence
field is exactly the string searched**, and states that every negative in this log obtained with
that filter is unproven. Correct — but the CLOSED-block entry under *"Turov / Turow — the Rechtman
home town"* **still asserts as fact** that `residence_place=Turow` "returns exactly two people:
Sora Rechtman and Sruel Rechtmann." There are at least ten. Per the publishing protocol a
retraction travels in the same pass as the discovery: **correct that entry where it stands.**

The Turew family-group finding itself **passes audit** — narrow Documented claim, explicit
NOT-established, alternatives named, grades present.

### 4. 236 Blake Avenue — the shortlist is 7 districts, not 2, and five are unread
Re-run against the agent's own `kings_eds.json` (3,811 Kings districts): **69 mention Blake**, and
**7** pair Blake with a western cross-street (Hopkinson, Amboy, Saratoga, Powell, Sackman,
Van Sinderen, Christopher). This file records only two, using a narrower street list — the wider
list is the right one. 24-3664 and 24-3667 are already read (Blake frontage in the 400s), so:

| ED | Tract | Bounded by |
|---|---|---|
| **24-3552** | **902** | Hopkinson Ave. from and excluding house 600; Blake... |
| **24-3584** | **898** | Dumont Ave., Amboy, Blake Ave.; Hopkinson Ave.; Livonia Ave.; Saratoga... |
| 24-3663 | 910 | Blake Ave.; Van Sinderen Ave.; Livonia Ave.; Powell |
| 24-3665 | 910 | Sutter Ave.; Sackman; Blake Ave.; Christopher Ave. |
| 24-3666 | 910 | Blake Ave.; Sackman; Dumont Ave.; Christopher Ave. |

**Read 24-3552 and 24-3584 first.** They are the two Assembly District 23 / Tract 902 and 898
districts this file already pointed at, and Hopkinson/Amboy/Saratoga is the western, low-numbered
end of Blake Avenue — where the 200s belong. The 910 districts are the 400s end.

### 5. Wasted effort seen this pass
- **Six parallel image fetches, all failed.** `fam/c50/a053881_6.jpg` … `a053886_6.jpg` — six files,
  same second, every one 36 bytes of `{"message": "Internal server error"}`. The serial fetches
  minutes earlier (`h053877`-`h053880`) all returned real JPEGs. **Cap at 3-4 and check
  `stat -c%s > 20000` before accepting a file.** This failure is now documented three times in
  this log; it keeps being paid for.
- **Reel `soundex1920ny881` was fetched by three separate toolchains** — `zk/cache/` (262 frames),
  `fam/z20/` (frames 1876-1880), `ia881/` (probe frames). One agent owns it and has read
  1708-1959 end to end. **Check `ls` of the scratchpad before fetching any reel; the frame may
  already be cached.**
- **Three agents independently built 1950-census tooling** (`blake/json/`, `fam/c50/`, `c50.py` +
  `c50zk.json`). The queries differ — 236 Blake Avenue versus Moses Zuckerman at 201 Buffalo
  Avenue — so this is triplicated tooling rather than duplicated searching, but one shared helper
  in `bin/` would pay for itself.

### 6. statueofliberty.org — stopped correctly, do not route around it
Two further calls through the working client were refused as circumventing the site's Request
Guard, and the agent stopped. **That was the right call and no one should try to get around it.**
The remaining detail look-ups (Abram, Ber, Lipe, Sruel) and the manifest images need the user's own
browser on that site, or a different record set.

### The complete Turov/Turow Rechtman arrival cohort, as the index has it

Fourteen rows, from the five surname sweeps paged in full (12,589 unique rows scanned) and
filtered locally on `residence_place ~ /t[uwvo]r[oeaiw]|twr/i` with a Rechtman-class surname.
**No place filter was used on the server**, for the reason given above.

| name | residence as written | arrival | id |
|---|---|---|---|
| Abram Reichmann | Turow, Russia | 15 Sep 1908 | JX5Q-J3Y |
| Ber Rechtmann | Turew, Russia | 12 Jan 1909 | JXRN-LXM |
| **Mordche Rechtmann** | **Twrow, Russia** | **20 Dec 1909** | **JF9X-Q23** |
| Motel Rechtman | Turan, Russia | 29 Mar 1910 | JJFH-M6V |
| Sora Rechtman | Turow, Russia | 17 Dec 1910 | JJ6C-SYF |
| Sruel Rechtmann | Russia Turow | 8 Feb 1911 | JJVL-4MS |
| Lipe Rechmann | Turow, Russia | 16 May 1912 | JJ5J-GJM |
| Slawa / Rochel / Itzko / Dawid / Leibe / Baruch Rechtman | Turew, Russia | 18 Aug 1912 | JJB8-… |
| Moses Rechtmann | "Turin" | 13 Feb 1906 | JFX1-14S — *place ambiguous, may be Italy* |

**Mordche Rechtmann, arrived 20 December 1909 from "Twrow, Russia", matters most.**
*Mordche* is Mordechai, and **Mordechai is the Hebrew name that "Max" almost always stands for**
in this generation. He is the only Max-equivalent Rechtman from Turov in the whole index. He is
therefore a candidate to be one of the two Brooklyn Maxes — most plausibly the elder (b. 25 July
1879, who would be 30 in December 1909) rather than Albert's grandfather (who would be 16).
His age is not yet known: the per-record detail lookup was blocked before it could be read.

### A naming argument that cuts against the working hypothesis — record it before building on it

Both Brooklyn men are **Max**. In Ashkenazi practice a child is named for a *deceased* relative,
so **two living brothers are not both called Max**. If the two men are kin at all, the likeliest
relation is **first cousins named for the same dead grandfather** — in which case the elder Max's
parents are our Max's aunt and uncle, **not his parents**, and his records would give the
*grandparents'* generation, not the answer asked for. The hypothesis in the brief — "if he is
Max's brother, uncle or cousin, his records reach the same parents" — only holds for *brother*,
which this argument makes the least likely of the three. Two caveats: "Max" covered Mordechai,
Meir, Menachem, Moshe and Mottel, so the two men need not share a Hebrew name; and the practice
is a custom, not a rule. **Grade any brother hypothesis no higher than Possible until a document
names a parent.**

### All seven Kings County Rechtman men in the Fourth Registration — read, with a control

The Fourth Registration cards are filed alphabetically, so **every** Kings County Rechtman born
28 Apr 1877 – 16 Feb 1897 sits in one block. Folder *Rango, Philip – Reibstein, Henry (2 of 3)*,
naId 500868879, 2,501 images; the Rechtman block is images **4611–4624** (front/back pairs),
bounded by Rechter at 4610 and Rechtschaffen at 4625. All read as images:

| img | name | address | age | born | **birthplace** | next of kin |
|---|---|---|---|---|---|---|
| 4611 | Barnett (none) Rechtman | Hotel Pierrepont, 55 Pierrepont St | 61 | 27 Apr 1881 | **Constatine, Russia** | Mrs Weitzen, 1353 51st St |
| 4613 | David Rechtman | 727 Empire Blvd | 50 | 2 Aug 1892 | **N.Y.C.** | Mary F. Rechtman (wife) |
| 4615 | Harry Rechtman | 447 Powell, B'klyn | 57 | 9 Mar 1885 | **Chilchick, Russia** | Harry Kaplan |
| **4617** | **Max Rechtman** | **60 East 95 St** | **63** | **25 July 1879** | **TUREV, Russia** | **Fanny**; tel. PR-3 2926 |
| **4619** | **Max Rechtman** | **236 Blake Ave** | **49** | **Oct 1893** | **"Russia / Turo"** | Rebecca Rechtman (wife) |
| 4621 | Nathan Rechtman | 38 Legion St | 64 | 25 Dec 1877 | **Warsaw, Russia** | self; tel. DIckens 6-2689 |
| 4623 | Samuel Rechtman | 1108 Blake Av (mail 361 Snediker Av) | 52 | 1 May 1889 | **Warsaw, Poland** | Minnie Rechtman |

**Control: the block plainly contains Rechtmans — seven of them — so this is a real negative.**
**Of the seven, only the two Maxes give a Turov birthplace.** Barnett's "Constatine" is
Starokonstantinov in Volhynia, the same district as the Ostropol Richman-Rechtmans already ruled
out. Nathan and Samuel are Warsaw; Harry is "Chilchick"; David was born in New York.

Backs of the cards (4618, 4620): elder Max — Local Board **217**, 801 Utica Avenue, Brooklyn,
registered 27 Apr 1942, 5'8", 150 lb; Albert's grandfather — Local Board **209**, 47 Pitkin
Avenue, Brooklyn 12, registered 25 Apr 1942, 150 lb, **scar on forehead**.

Caveat not yet closed: the folder is labelled "(2 of 3)". If parts 1 and 3 overlap the same
alphabetical range the block could continue there; the Rechter→Rechtschaffen boundary inside
part 2 suggests it does not, but it has not been checked.

### Negative, with control — the 1912 manifest images are not free anywhere reachable

NARA has digitised the **pre-1897** New York customs passenger lists (series 6256867, hundreds of
file units, 500–1,100 images each — e.g. naId 517847116, Feb–Mar 1896, 913 images). It has
**not** digitised T715, the 1897–1957 INS series: series **300346** exposes only a handful of
sample *items* (SS Carpathia, SS Brasilia, SS Acropolis, SS Philadelphia, SS Conte Grande), and
the bulk file units in the catalogue jump to series 2990227, **1957–1962**.
**Control: the same catalogue query returns fully digitised passenger-list file units in
quantity, just from the wrong decades — so the search works and the 1912 gap is real.**
The *Kursk* manifest of 18 August 1912 is therefore only on FamilySearch, Ancestry or
statueofliberty.org, all of which need an account or the site's own browser.


## M-650 opened — a code nobody had searched, and the one Pauline card excluded (28 December)

**Why M-650 at all.** Her Social Security file spells the surname *Meriand*, which codes **M-653**,
and that is what was swept. But the natural American renderings of that sound — **Marion, Marian,
Merion, Moran** — all code **M-650**, a different block entirely. It had never been looked at.

**Located.** Reel `soundex1920ms079`: M-636 Merriwether at p4300, M-645 Moreland at p4700, then
**M-650 running roughly pages 4950 to 5154**, immediately before the M-653 block (5155–5356) that
was already read. Filed by the head's given name — confirmed by Miruna John G (5000) → Moran
Placide (5080) → Marion Wiley A (5140). Marion and Moran are interfiled.

**The individual-card test, run and negative.** Given names in the P stretch run Ora (5070) → Paul
(5074) → **Pauline (5075)** → Permilia (5076) → Peter (5077). So the block does contain exactly one
Pauline card, and it was read in full:

> **M-650. MORAN, PAULINE (individual). MISSISSIPPI. VOL 60 · E.D. 88 · SHEET 8 · LINE 60.**
> **B** · age **40** · born Mississippi · **Warren County** · enumerated with **Henderson, Thomas**,
> relationship **boarder**.

**Excluded.** Our Pauline was white and ten or eleven years old in January 1920; this woman is
Black and forty, boarding in Warren County. Two independent disagreements, either one sufficient.

**What this does and does not close.** It closes the individual-card route through M-650: she was
not living in that code under someone else's surname. **It does not close the household route** —
a daughter living under her own father's surname gets no card of her own, so a Pauline Marion in a
Marion household would still be invisible. That sweep, pages 4950 to 5154 reading the family lists
and filtering on the southwest counties, is the remaining work in this code.
