# CivilCalc India

Estimate materials on site, review the arithmetic and prepare a priced bill of quantities in Indian rupees. The app runs in the browser with no sign-in, paid API or remote calculation service.

[Open the calculator](https://homeauraconstruction.github.io/civilcalc-india/) · [Download a standalone copy](https://github.com/homeauraconstruction/civilcalc-india/releases/latest) · [Check the maths](docs/calculations.md) · [Contribute](CONTRIBUTING.md)

**Version 1.5.0** · [Compare a hand calculation](https://homeauraconstruction.github.io/civilcalc-india/#examples/bbs) · [Review a Hindi term](docs/review.md) · [Print a one-page classroom exercise](https://homeauraconstruction.github.io/civilcalc-india/field-check.html)

**Moving from the previous site?** Your browser keeps estimates separately for each address. In the original browser, open **Bill of quantities → Back up JSON** if the old app is still available. On the new site, choose **Restore backup** and check the preview before replacing any local data. Keep the JSON private. Reprint the classroom exercise to get the updated QR code.

## Estimate ten quantities and their cost from two inputs

[Open Material thumb rules](https://homeauraconstruction.github.io/civilcalc-india/#materials). Enter **built-up area per floor in sq ft** and **total floors including the ground floor**. For G+1 with 1,000 ft² on each floor, enter 1,000 and 2. For unequal floors, divide the total built-up area by the floor count. The per-floor column then represents an average.

The sample rates give **₹15,24,597.03** for this example, including shuttering hire and water. These are illustrative prices. Select **Edit material rates**, enter local quotes in the units shown and check the revised total. Choose **Save rates** to reuse them in this browser. Cement, steel, bricks, sand, aggregate and paint share prices with the other calculators. Existing BOQ items keep their original prices.

Adjust the [sample factors](docs/calculations.md#material-thumb-rules) for a comparable project and export the estimate using Excel or Print / PDF. Keep it separate from the measured BOQ to avoid counting materials twice. Project backups include saved prices. The area, floor count and factor edits are temporary.

![Residential material allowances for two floors of 1,000 square feet each](docs/materials.png)

## Try a wall with one door and two windows

[Open CivilCalc India](https://homeauraconstruction.github.io/civilcalc-india/) or [download the standalone app](https://github.com/homeauraconstruction/civilcalc-india/releases/latest). No account is needed to try this example.

1. Choose **Paint → Measure a wall and deduct openings**. Enter a 6 m wide, 3 m high wall.
2. Add a 1 m × 2.1 m door. Add a second opening for two windows, each 1.2 m × 1 m. Use two coats at 10 m²/L and 5% wastage.
3. Work out the net area and litres independently. Choose **Add to BOQ** and check the saved deductions. Compare with the [calculation notes](docs/calculations.md) and [share your hand check](https://github.com/homeauraconstruction/civilcalc-india/issues/new?template=calculation-check.yml). Include your units, rounding and assumptions. Keep private measurements and drawings off GitHub.

The wall helper is also available in Brickwork and Plaster. Check that openings fit together. Account for additional faces, reveals and local measurement rules separately. Returning to manual entry discards the wall dimensions and restores the previous manual area.

![Paint estimate with a door and two windows deducted from one wall](docs/wall.png)

## Help check one result

Pick [one of nine examples](docs/review.md). Enter your result in the displayed units before choosing **Reveal calculation**. The app shows the difference at six decimal places. Expand **Prepare a review note** and check the contents before copying. The note contains the fixed example and comparison. It excludes your project details. Sharing is optional and requires a separate action on GitHub.

**Independent reviewers wanted.** [Check one example](https://github.com/homeauraconstruction/civilcalc-india/issues/4) or [suggest a Hindi term](https://github.com/homeauraconstruction/civilcalc-india/issues/3). The Hindi labels are drafts. For a small TypeScript contribution, try [Devanagari input support](https://github.com/homeauraconstruction/civilcalc-india/issues/5). Please use synthetic data and keep project backups private.

**Upgrading from 1.1.0 or earlier?** Recheck estimates that mixed an area rate with material costs. Older versions added them together even when the area rate covered the same materials. Version 1.3.0 shows them separately. Back up your project, close all open tabs and reopen the site online to update an older cached copy.

![Concrete volume, ingredient quantities and estimate in rupees](docs/dashboard.png)

## Try a slab estimate

1. Open Concrete. A 5 m × 4 m × 150 mm slab has a wet volume of 3 m³. Expand **Formula & assumptions** to inspect the allowances.
2. Set wastage to zero. With the example 1 : 1.5 : 3 mixture, expect 24.192 bags of cement (50 kg each), 1.26 m³ of sand and 2.52 m³ of stone.
3. Replace the illustrative rates with your supplier quotes. Name the slab and choose **Add to BOQ**. Repeat for other work items. Each entry keeps the rates used when it was added. The BOQ combines material quantities and lists cuts, counts, diameters and weights by bar mark.
4. In **Bill of quantities**, name the project and select **Excel** for an XLSX workbook. For PDF, select **Print / PDF** and choose Save as PDF in the print dialogue.

## What you can estimate

| Work | Inputs and results |
| --- | --- |
| Construction | Built-up area, repeated floors, contingency and cost per square foot |
| Concrete, brickwork and plaster | Net dimensions, volume ratios, mortar and wastage |
| Steel | Nominal diameter, length, quantity and mass |
| Bar bending schedule and stirrups | One mark at a time, using checked straight lengths and centreline bend data. The BOQ collects marked rows, counts, cuts and totals. |
| Paint | Net area, coats, coverage and litres |
| Slope | Horizontal run, percentage, angle and fall |

Metric and imperial display, INR pricing, light and dark themes and mobile navigation are included. The BOQ and exports use fixed base units for comparison across entries.

When a BOQ contains both a whole-building area estimate and material items, the app shows separate totals on screen, in the backup preview and in PDF and Excel reports. Review the quote scope before adding costs. Previously saved entries retain their historical rates.

<details><summary>View the offline mobile layout</summary>

<img src="docs/mobile.png" width="330" alt="Dark theme and offline indicator on a phone">

</details>

## Offline use and privacy

### Move a BOQ to another device

1. Open **Bill of quantities → Back up JSON**. Keep the file private. It includes the project name, BOQ, each item's original rates, and the current rate list. It excludes unsaved edits and display settings.
2. On the destination device, save a backup of the existing project first. Choose **Restore backup** and select a CivilCalc JSON file (up to 4 MiB). Check the name, item count and total.
3. **Cancel** keeps your current project. **Replace current project** overwrites the BOQ, rates and unsaved inputs. The import checks the structure and line arithmetic locally. It cannot verify where a file came from or whether a measurement is correct.

### Working offline

Visit once online over HTTPS and let the service worker install before disconnecting. To work without a server, download **CivilCalc-India.html** from Releases and open it in a modern browser. Browser storage holds a single project, rates and preferences. Clearing that storage or moving the file may lose your data. Unsaved calculator inputs reset on reload. Export before closing or changing devices. Other apps on the same origin can share browser storage. Avoid entering confidential client details.

## Development

Use Node.js 24 and pnpm 11.25.0.

```sh
git clone https://github.com/homeauraconstruction/civilcalc-india.git
cd civilcalc-india
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

Run these checks from the project directory.

```sh
pnpm test
pnpm build
pnpm e2e
pnpm preview
```

Local browser tests use installed Google Chrome and regenerate the example, desktop and phone screenshots. CI uses Playwright Chromium. For a machine without Chrome, install Chromium with `pnpm exec playwright install chromium` and run the tests with the environment variable `CI=true`. The build creates the static site and single-file edition under `dist/`. GitHub Actions tests pull requests and deploys passing changes to main when Pages is configured for GitHub Actions.

React, TypeScript, Tailwind CSS and Vite power the app. [The calculation module](src/engine.ts) is independent of React. [Export code](src/export.ts) writes typed spreadsheet cells using fflate. Initial implementation and tests were produced with OpenAI Codex assistance. Independent engineering review is welcome.

## Limits

Use only for preliminary estimates. Have a qualified professional check quantities, project specifications, applicable standards, approved drawings and local rates before committing funds or work. The app does not design structures, certify concrete strength, specify reinforcement or verify regulatory compliance. Keep whole-building cost estimates separate from their component costs.

[Roadmap and comparison](docs/roadmap.md) · [MIT licence](LICENSE) · [Security](SECURITY.md) · [Changes](CHANGELOG.md)

