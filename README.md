# Common parts

Bolts, nuts, washers and aluminium profiles for the IIT Bombay Rocket Team. Pick one, look at it in 3D and download it as STEP or for SolidWorks.

**The page: https://master-worthy.github.io/Downloadable-Solidworks-Common-Parts/**

## What there is

| Part | Standard | Sizes |
| --- | --- | --- |
| Allen bolt | ISO 4762 | M1.6 to M20 |
| Hex bolt | ISO 4017 | M1.6 to M20 |
| Button head bolt | ISO 7380-1 | M3 to M16 |
| Regular nut | ISO 4032 | M1.6 to M20 |
| Hammer nut for T-slot rods of 20, 30, 40 and 45 mm | the usual sizes for slots of 6, 8 and 10 mm | M3 to M8 |
| Normal washer | ISO 7089 | M1.6 to M20 |
| Wide washer | ISO 7093-1 | M3 to M20 |
| Spring washer, drawn flat like when the bolt is tight | DIN 127 B | M2 to M20 |
| Aluminium profile, 37 different ones | Crystal Technology catalogue 2023-24 | 15x120 to 90x90, 5 to 6000 mm long |

Bolts can have any length. M8 and up also come with a fine thread. You can also just type what you need, like `allen m6x16` or
`profile 20x40 1500`, and the address of the page always leads back to the same part. Below the choices are the parts that go with the one you
picked, like the nut and the washers for a bolt.

## The two downloads

- **STEP** is made in the browser. It opens in any CAD program and has no thread.
- **SolidWorks** is a small `.cmd` file. Double-click it, and your own SolidWorks builds the part and saves the `.SLDPRT` in the same folder.
  It needs Windows and SolidWorks 2016 or newer, and nothing else. The thread can be left out, cosmetic or real.

If Windows says it protected your PC, click **More info**, then **Run anyway**. If Smart App Control is on, Windows doesn't open such files at
all. Use the STEP file then.

## Changing a size

All sizes are at the top of [`parts.js`](parts.js). Click the pencil on GitHub, change the number and commit. A minute later both downloads use
it. Hammer nuts have no ISO or DIN standard. Their numbers are the usual ones for slots of 6, 8 and 10 mm, and makers differ by a few tenths.

The profiles are in [`profiles.js`](profiles.js). Their outside size, slot, lip, hole and weight are from the catalogue. It doesn't say how wide
and deep the slots are inside, so those are the usual sizes for slots of 6, 8 and 10 mm, and the walls are set so that the weight per metre is
right within 4%. The small grooves and roundings inside are left out.

## The files

| File | What it does |
| --- | --- |
| `parts.js` | All sizes, and the steps that build every part. Both downloads follow the same steps. |
| `profiles.js` | The aluminium profiles, and how their shape follows from the numbers |
| `view.js` | The 3D view |
| `marks.js` | Which measurements are on the part in the 3D view |
| `shapes.js` | The small pictures of the sizes |
| `ruler.js` | The ruler for the length |
| `engine.js` | Follows the steps in the browser and makes the STEP file |
| `solidworks.txt` | The `.cmd` file. The page puts the steps of the chosen part into it. |
| `app.js`, `index.html`, `look/` | The page itself |
| `engine/` | The CAD engine for the browser, not written by the team |
