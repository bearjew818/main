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
