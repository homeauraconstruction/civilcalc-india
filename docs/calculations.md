# Calculation notes and hand checks

The examples below exercise estimating assumptions. The default rates, bulk density, dry factors, bend geometry, mixture and waste are illustrative. They are not a regional price schedule or a design specification. Check the [engine](../src/engine.ts) and [reference tests](../tests/engine.test.ts) together.

## Material thumb rules

Use this as a rough first pass for a low-rise reinforced concrete house with brick masonry. Input covered built-up area per floor in square feet, excluding open plot area. Count the ground floor once. The app multiplies area by floor count and applies the same factors across the building. It cannot distinguish the actual foundation, roof, stair or floor-by-floor quantities. Increasing the floor count scales the output linearly and does not size the structure.

The [Houseyog guide](https://www.houseyog.com/blog/construction-material-estimation-india-beginner-boq-guide/) supplies residential examples and ranges. We use its example values or midpoints. Shuttering is a rough contact area extrapolated from the example house. The [Aarna Constructions guide](https://aarnaconstructions.com/house-construction-cost-calculator-india/) supplies the two finishing allowances. The two sources differ substantially on some materials, including sand and brick counts. Replace these examples with observed rates from a comparable building when available.

| Material | Sample per 1,000 ft² | G+1 with 1,000 ft² per floor |
| --- | ---: | ---: |
| Cement, 50 kg | 450 bags | 900 bags |
| Reinforcing steel | 4,000 kg | 8,000 kg |
| Bricks | 5,250 pcs | 10,500 pcs |
| Sand | 900 ft³ | 1,800 ft³ |
| Coarse aggregate | 1,100 ft³ | 2,200 ft³ |
| Binding wire | 32 kg at the sample steel rate | 64 kg |
| Shuttering contact area | 1,300 ft² | 2,600 ft² |
| Tiling allowance | 1,300 ft² | 2,600 ft² |
| Paint | 180 L | 360 L |
| Water for mixing and curing | 32,500 L | 65,000 L |

Quantity = total ft² × allowance ÷ 1,000. Binding wire instead uses steel kg ÷ 1,000 × kg per tonne (default 8). For example, 8,000 kg of steel gives 8 × 8 = 64 kg of wire. Displayed metric equivalents use 0.3048 m per foot. The app adds no separate wastage and does not round up to packs. Tile area can include wall finishes. Check actual coverage, reuse of shuttering, losses and packaging against the project.

These figures have no code or design authority. Verify all quantities from drawings and specifications before procurement. Measure plumbing, wiring, fittings, joinery, waterproofing, putty and external works separately. The quick estimate has its own exports to prevent overlaps with the detailed BOQ.

### Pricing the ten allowances

Multiply each full quantity in the quoted unit by its rate, round each line to the nearest paise and sum the lines. Divide that total by the floor count or total built-up area for the two averages. Display rounding can make multiplying an average back out differ by a few paise.

For the 2,000 ft² example, the sample prices give the following check.

| Item | Quantity × illustrative rate | Amount (₹) |
| --- | --- | ---: |
| Cement | 900 bags × ₹420 | 3,78,000.00 |
| Steel | 8,000 kg × ₹70 | 5,60,000.00 |
| Bricks | 10,500 pieces × ₹9 | 94,500.00 |
| Sand | 1,800 ft³ × 0.028316846592 × ₹1,800/m³ | 91,746.58 |
| Coarse aggregate | 2,200 ft³ × 0.028316846592 × ₹1,550/m³ | 96,560.45 |
| Binding wire | 64 kg × ₹85 | 5,440.00 |
| Shuttering hire | 2,600 ft² of contact area × ₹25 | 65,000.00 |
| Tiles | 2,600 ft² × ₹50 | 1,30,000.00 |
| Paint | 360 L × ₹260 | 93,600.00 |
| Water | 65,000 L ÷ 1,000 × ₹150 | 9,750.00 |
| **Total** | **₹762.30/ft² on average** | **15,24,597.03** |

Replace the sample prices with local quotes. Multiply a sand or aggregate quote per ft³ by about 35.3147 to get ₹/m³. For water, divide a tanker price by its capacity in thousands of litres. Set a rate to zero to exclude its cost while retaining the quantity. A blank rate blocks the estimate.

This total covers only the ten lines above. It excludes labour, other work and any transport or taxes outside the quoted rates. Keep it separate from whole-building construction rates. For example, reducing cement to ₹400/bag saves 900 × ₹20 = ₹18,000, without repricing previously saved BOQ items.

## Wall openings in v1.3.0

One rectangle represents one wall face. Gross area = width × height. Subtract the sum of count × opening width × opening height for all groups. The app converts feet to metres before multiplying and uses 12 significant digits for the net area. The diagram compares proportions only.

For a 6 m × 3 m wall, deduct one 1 m × 2.1 m door and two 1.2 m × 1 m windows. The net area is 18 − 2.1 − 2.4 = 13.5 m². Two coats at 10 m²/L with 5% waste require 13.5 × 2 ÷ 10 × 1.05 = 2.835 L. At 12 mm, the wet plaster volume on that face is 0.162 m³. For brickwork, apply wall thickness once.

Each side must be between 1 mm and 10,000 m. Enter whole counts from 1 to 10,000 per group. Individual openings must fit the wall dimensions and at least 1 mm² must remain. No positions are recorded. Verify that all openings actually fit together without overlap. Full deductions exclude returns, reveals, soffits and any contract-specific exceptions for small openings. Use manual net area when different measurement rules apply.

[Review the calculation](../src/wall.ts) and [check the tests](../tests/wall.test.ts). The independent review is open.

## Basis

Distances are in metres, with small dimensions entered in millimetres. One foot equals 0.3048 m, an inch is 25.4 mm, a pound is 0.45359237 kg and a UK gallon is 4.54609 L. Area and volume conversions use the square and cube of the length factor. Imperial mode changes display and input units. Prices stay per labelled base unit. Calculations retain fractional quantities until the line amount is rounded to paise. Display quantities are rounded. Buy bags and packs according to actual supply sizes.

| Tool | Method | Hand check |
| --- | --- | --- |
| Cost | Floor area × identical floors × INR/ft² × (1 + contingency/100). BOQ prices the equivalent area including contingency. | 92.90304 m² = 1,000 ft². At ₹1,900/ft² plus 10%, one floor costs ₹20,90,000. |
| Concrete | Wet volume × 1.54 × waste multiplier, split by volume. Cement bags = cement m³ × 1,440 / 50. | 3 m³ wet × 1.54 / 5.5 = 0.84 m³ cement at zero waste. |
| Brickwork | Divide wall volume by module volume. Add joint thickness once on each brick axis. Subtract solid volume at unrounded count. Multiply residual by 1.33 and split into cement and sand. Apply waste, then round bricks up. | 1 m³ with 190 × 90 × 90 mm bricks and 10 mm joints gives 500 bricks and 0.2305 m³ wet mortar at zero waste. |
| Steel | Mass = π × (diameter in metres / 2)² × length × count × 7,850 kg/m³. | 1 m of 12 mm bar ≈ 0.887814 kg. |
| Bar schedule | Add straight lengths between tangencies to arc lengths. Arc = centreline radius × angle in radians. Use one common radius per mark. | 5 m straight and 180° total at 40 mm radius gives 5 + 0.04π ≈ 5.125664 m per bar. |
| Stirrup | Use the same arc method, including hook arcs in the total angle and tails in straight segments. | 1,200 mm straight plus 540° at 24 mm radius adds 72π mm, giving 1.426195 m in total. |
| Plaster | Area × thickness × 1.33 × waste multiplier. Split dry volume by ratio. | 100 m² at 12 mm gives 1.2 m³ wet. At 1 to 4 and zero waste, sand = 1.2768 m³. |
| Paint | Net area × coats / coverage per coat × waste multiplier. | 100 m² × 2 / 10 m² per litre with 5% extra yields 21 L. |
| Fall | Drop = horizontal run × grade / 100. Angle = arctan(grade / 100). | 10 m at 2% falls 200 mm. |

## Before relying on an estimate

### Multiple bend radii

In either bar calculator, enter the first radius and its angle. Use **Add bend** for subsequent pairs in drawing order, up to 50 groups per mark. When splitting an existing total angle, first reduce it to the share at the first radius. Including the full angle in the first field and again in extra rows counts the same arc twice. All radii are measured to the bar centreline.

For example, 1 m of straight segments, a 90° bend at 40 mm and a 180° bend at 60 mm give a cut of 1 + (20π + 60π) / 1,000 ≈ 1.251327 m per bar. [Try the worked example](https://homeauraconstruction.github.io/civilcalc-india/#examples/bbs).

### Checks on site

Version 1.2 separates composite area estimates from material amounts when both appear in one BOQ. A building rate can include concrete, paint or other individual items. Each group sums the original, paise-rounded line amounts. Measurements with no priced lines contribute nothing. The app cannot detect repeated quantities or overlapping work within a group.

- Deduct openings and measure the actual surfaces. Brick bonds, frogs, mortar compression, substrate condition, primer, stock lengths and cutting losses can affect quantities.
- Use qualified, approved details for bend radius, hooks, anchorage, laps, clear cover and bar shape. Do not enter outside dimensions as centreline lengths. The drawing in the interface is schematic. The app does not check bar geometry, minimum radii, member strength or drainage suitability.
- Review quotations for freight, labour, taxes and scope. Avoid counting a composite building rate alongside the same materials. A zero rate explicitly prices a line at zero.
- Check the current project standards with the [Bureau of Indian Standards](https://www.bis.gov.in/). The [IS 2502 preview](https://www.services.bis.gov.in/tmp/SR2502.pdf) illustrates why the scope of a detailing standard matters. This tool does not implement a code compliance check.
