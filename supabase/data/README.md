# Sourced property data batches

Each batch is a Python file that holds the values exactly as printed by their source, plus the SQL it
generates. The SQL is run by hand in the Supabase SQL Editor after the migrations and seed.

- `property_batch_001.py` → `property_batch_001.sql` (2026-12-08): 13 manufacturer grades
  (Ensinger stock shapes: PEEK, POM-C, POM-H, PA 6, PA 66, PET, PEI, PPS, PTFE, PP; LyondellBasell:
  Moplen HP500N PP, Lupolen 1800S LDPE, Hostalen GC 7260 HDPE) and generic literature Tg/Tm values
  (Sigma-Aldrich table). 184 values.
- `property_batch_002.py` → `property_batch_002.sql` (2026-12-09): PC (TECANAT natural), ABS (TECARAN ABS
  grey), PSU (TECASON S natural) from Ensinger product pages. 43 values. Run after batch 001.
- `property_batch_003` … `property_batch_007`: see the docstring of each file.
- `property_batch_008.py` → `property_batch_008.sql` (2026-12-21): LLDPE, PUR, epoxy and other common polymers that had
  no values (thermoplastics, thermosets, composites, rubbers). Adds generic Tg/Tm rows from batch 001's Sigma-Aldrich
  table, so re-running batch 001 removes them: run batch 008 again afterwards.
- `property_batch_009.py` → `property_batch_009.sql` (2026-12-28): specialist polymers that still had no values, plus a second
  grade for some thin common ones (GPPS, HIPS, SBS, LDPE, EVA, polyester resin). Uses the builder of batch 008; every source was
  read twice. Run after batch 008, and again after any re-run of batch 001.

Rules: grade values stay on their grade; generic values only from sources that describe the polymer family;
every value cites source URL and table; nothing is converted or rounded; ambiguous rows are listed as skipped
at the end of the batch file. All rows go in as `in_review`. An editor checks each against its source and
marks it verified in the admin panel (verification needs a signed-in editor, by database rule).

Regenerate: `python3 supabase/data/property_batch_001.py > supabase/data/property_batch_001.sql`.
Test locally: run `supabase/tests/run.sh`, then `psql -d polywa_test -f supabase/data/property_batch_001.sql`.
