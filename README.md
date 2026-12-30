# PackPrecision: Athena

Athena is a free, browser-based planner for spray-drone jobs. Draw a field, mark no-spray zones and obstacles, and
download a file for DJI, XAG, or EA Vision. It needs no account and no installation.

**[Open Athena](https://packprecision.nyc3.digitaloceanspaces.com/athena.html)** ·
**[User manual](https://packprecision.nyc3.digitaloceanspaces.com/athena-manual.html)**

> **Use with caution.** Athena is a planning aid. After importing a file, check every boundary, no-spray zone, and
> obstacle in your drone's own app before you fly. You are responsible for following the product label and all aviation
> and pesticide rules.

Athena is part of PackPrecision, a set of tools from NC State CALS and N.C. Cooperative Extension.

## Quick start

1. Open Athena and find your field on the map, or paste coordinates from Google Maps.
2. Use the toolbar on the map to draw the field boundary, then any no-spray zones and obstacles.
3. Open **Export** and download the file for your drone.
4. Open **Share** and build a link or QR code to reopen the plan later or send it to someone.

Athena does not save plans automatically. **Build a share link before you close the page** if you want to keep your work.

## Two views

Athena opens in **Simple view**, which has what you need for basic field planning. **Show all tools** adds the rest.
Switching views never deletes anything.

| Simple view | Added by Show all tools |
|---|---|
| Boundaries, no-spray zones, obstacles, flight routes | Import from GeoJSON, KML, or a share link |
| Measuring distance and area | Guide shapes |
| Several fields in one plan | Efficient boundaries and margin paths |
| Drone files and a PDF job sheet | Home bases, power and water lines, job time estimate |
| Share links and QR codes | Terrain, contours, trees, and side-trim routes |
| Your own WebODM orthomosaic under the map | Line-of-sight and radio coverage prediction |

## Files for your drone

| Drone | Button | What it holds |
|---|---|---|
| XAG | Zipped Shapefile | Every field's boundary, no-spray zones, and obstacles |
| DJI Agras | Zipped Shapefile (DJI) | The active field's boundary, with obstacles cut out as holes. **No-spray zones are not included.** |
| EA Vision | KML (EA Vision) | The active field's boundary, no-spray zones, and obstacles |

**The DJI file has not been confirmed on a DJI controller yet.** Unzip it, copy the files to `DJI/ShapeFile` on the
microSD card, and check that the obstacles show as cutouts after import.

Athena also exports a flight-route KML, a PDF job sheet, GeoJSON, and a Google Earth (.kmz) plan.

## Know the limits

- **Coverage predictions are estimates.** The radio model was fitted to signal logs from EAVision J150 jobs in North
  Carolina, and the J150 is the only built-in radio. For any other drone, choose Custom and enter your own numbers.
  Treat the edges of each zone as approximate.
- **Tree heights can be out of date.** Public lidar may be several years old. Where only bare-ground heights exist,
  predictions are optimistic.
- **Job time is a planning estimate.** It covers the whole field, less no-spray zones and obstacles. It is not reduced
  for areas out of sight or radio range.

## Privacy

- Your WebODM password is used only to sign in. It is never saved or put in a share link.
- On the PackPrecision site, building a share link uploads a copy of the plan to the PackPrecision share server, where it stays.
  Athena has no way to delete it. **Anyone with the link can
  see the field location, customer name, and notes.**
- Making a PDF job sheet or Coverage Report also builds a share link for its QR code.
- In your own copy, share links and PDFs upload nothing.
- Map imagery and elevation data come from outside services, which receive requests for the area you view.

## Offline use

After you open Athena once from its web address, the page also opens without a signal. Terrain you already loaded stays
on the device. Map imagery, orthomosaics, new terrain, and short share links still need internet.

## Run or host your own copy

Athena is a single HTML page with no build step. Put these files in the same folder on any web server:

| File | Purpose |
|---|---|
| `athena.html` | The app |
| `athena-sw.js` | Offline support |
| `athena-manual.html` | The user manual |
| `LICENSE.txt` | The GPL license |

To try it on your computer, run this in that folder and open <http://localhost:8000/athena.html>:

```sh
python3 -m http.server 8000
```

The page loads its libraries from public CDNs, so the first visit needs internet.

You can also open `athena.html` directly from the folder, but offline support won't work that way.

### Share links on your own copy

Share links work right away. Each one carries the whole plan inside the link, so nothing is uploaded. These links are
long, and a large plan may not fit in a QR code.

This copy can't import short `?share=` links from the PackPrecision site. Open those in your browser instead.

## Built with

[Leaflet](https://leafletjs.com/), [Turf.js](https://turfjs.org/), [jsPDF](https://github.com/parallax/jsPDF),
[JSZip](https://stuk.github.io/jszip/), [shp-write](https://github.com/mapbox/shp-write),
[GeoTIFF.js](https://geotiffjs.github.io/), [Proj4js](http://proj4js.org/), laz-perf, lz-string, and qrcodejs.

Elevation data comes from USGS 3DEP, NOAA Digital Coast, and NC OneMap. Base maps come from Esri, Google, Bing, and
OpenStreetMap.

## License

Copyright (C) 2026 Seth Nagy, N.C. Cooperative Extension.

Athena is free software under the [GNU General Public License](LICENSE.txt), version 3 or later. It comes with no
warranty. The license does not cover the NC State name and logo, third-party libraries, or third-party data.
