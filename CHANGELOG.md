# Changelog

## 1.5.0

- Price all ten thumb-rule quantities with editable local rates. See each amount, the total, cost per floor and cost per square foot. Excel and print exports include the rates and costs.
- Preview edits, save them on this device or cancel. Six prices are shared with existing calculators. BOQ items retain their saved prices.
- Restore earlier backups with sample prices for wire, shuttering hire, tiles and water. Use v1.5.0 or later to open backups containing these additional rates.

## 1.4.0

- Estimate ten residential quantities from built-up sq ft per floor and floor count. Compare per-floor and whole-building quantities, including metric equivalents.
- Edit the sample allowances and export a separate Excel or printable PDF estimate. The measured BOQ, backups and existing calculators are unchanged.
- Document reference examples, scope and exclusions. Use the estimate only for preliminary planning.

## 1.3.0

- Measure one rectangular wall face in Brickwork, Plaster or Paint. Deduct up to 20 groups of identical openings or enter the net area directly. Check fit, overlap, reveals and applicable measurement rules separately.
- Keep wall dimensions, counts and deductions with each BOQ line in print, Excel and version 1 backups.
- Fix a preview bug that retained unsaved wall measurements from the previous project after a restore. Cancelling the restore keeps the drafts. Anyone who used the preview should recheck lines added after switching projects.
- Add regression checks for restoring projects and 1,000 synthetic wall layouts using integer square millimetres. Independent field review remains open.

## 1.3.0-rc.1

- Enter a wall width and height in Brickwork, Paint or Plaster and deduct up to 20 groups of rectangular openings. The diagram shows area proportions. It does not place the openings.
- Save the measurement breakdown with each BOQ line and retain it in print, Excel and version 1 backups. Existing manual area entries still work.
- Check fit, overlap, reveals, applicable measurement rules and the number of faces separately. This preview is for testing with synthetic measurements.

## 1.2.1

- Update the calculator, repository links, review notes and issue templates for the move to homeauraconstruction.
- Refresh the classroom QR code and printable worksheet. Replace earlier printouts and standalone downloads to use the new links.
- Move saved estimates between addresses with a private JSON backup. The backup format and calculation formulas are unchanged.

## 1.2.0

- Compare hand calculations in nine examples and copy a local review note that excludes saved project data. Halfway values now round consistently at six decimal places.
- Separate area-based estimates from itemised materials in mixed bills of quantities, backup previews, print and Excel. Check earlier totals for costs that may have been counted twice.
- Cache the A4 worksheet and QR code along with the web app. Announce the comparison unit to screen readers.
- Retain version 1 JSON backups. Independent review of engineering assumptions and Hindi terms is still open. Use checked dimensions for preliminary estimates only.

## 1.2.0-rc.1

- Enter a hand result before revealing any of the nine worked examples. Compare in the displayed units and copy a local review note without project data.
- Separate material and area estimates in mixed BOQs, JSON restore previews, print and Excel. Older versions added both even when their scopes overlapped. Check previous budgets that combined the two.
- Keep the version 1 backup format. Test feedback and independent engineering review are welcome.

## 1.1.0

- Back up and restore a local BOQ and its rates using a versioned JSON file. Review a preview before replacing any project.
- Enter multiple centreline radii on one mark in bar schedules and stirrups. Check individual arc lengths in metric or imperial units.
- Try nine shareable examples without changing the active estimate. The optional Hindi glossary is a draft for native-speaker feedback. The main interface and exports remain in English.
- Added a classroom exercise, a reviewer guide and GitHub contribution forms. Independent engineering review is pending.

Existing 1.0 project data is retained in the same browser and origin. Close earlier tabs and reopen the app online to refresh a cached installation. For a local HTML file, browser storage may differ by path. Keep the old file and export its reports before changing file location.

## 1.0.0

- Added nine calculators, with visible assumptions, validated inputs, metric and imperial display and editable rupee rates.
- Added one local bill of quantities, bar marks, retained rates, Excel worksheets and print-to-PDF layouts.
- Added light and dark themes, offline caching and a standalone HTML build.
- Added reference tests, Chromium workflow tests and project documentation.

The initial release is for preliminary estimating. Independent engineering validation is outstanding.
