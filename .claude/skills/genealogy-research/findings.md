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
