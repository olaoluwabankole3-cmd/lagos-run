# Lagos Run map and visual assets

The road and building-footprint database in `public/lagos-map.json` is © OpenStreetMap contributors and is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The browser serves the database at `/lagos-map.json`. See [OpenStreetMap copyright and licensing](https://www.openstreetmap.org/copyright).

The [Lagos Island OpenStreetMap XML extract](https://api.openstreetmap.org/api/0.6/map?bbox=3.3797,6.4480,3.3941,6.4609) can be reprocessed with `python tools/import_lagos.py /path/to/lagos.osm`. The converter projects coordinates into metres, selects ground-level streets and closed building footprints, and estimates road widths where width tags are missing. The renderer estimates heights where height and floor-count tags are missing.

To include the waterfront, install Shapely and pass the downloaded [Lagos Lagoon](https://api.openstreetmap.org/api/0.6/relation/2116203/full) and [Commodore Channel](https://api.openstreetmap.org/api/0.6/relation/17721809/full) relation extracts as additional arguments after the base extract.

The following [Poly Haven assets](https://polyhaven.com/license) are CC0.

- [Asphalt 02](https://polyhaven.com/a/asphalt_02) supplies the diffuse and normal textures used on the road surfaces.
- [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001) supplies the diffuse texture for the walkways.
- [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) supplies the sky panorama.

## Vehicle references

The playable car meshes are original prototype approximations. The [Toyota GR Supra specifications](https://www.toyota.com/content/dam/toyota/brochures/pdf/2025/grsupra_ebrochure.pdf#page=14) provide the Supra's automatic 0–60 mph benchmark and governed top speed. [Ford](https://www.ford.com/performance/mustang-gtd/faqs/) provides the Mustang GTD top speed. [Car and Driver](https://www.caranddriver.com/reviews/a66025712/2025-ford-mustang-gtd-test/) provides the tested Mustang GTD 0–60 mph benchmark.

## Blender city build

`public/models/lagos-island.glb` is the real-time export of the editable Lagos Island scene. The export retains the mapped geometry, uses the packed Poly Haven road textures, and converts Blender's procedural finishes into game materials. It omits DCC-only lights and cameras. To rebuild from the Lagos Island Blender file:

```sh
blender -b "../lagos-blender/Lagos Island.blend" --python-exit-code 2 --python tools/export_blender_city.py -- /tmp/lagos-game.glb
node tools/optimize_city.mjs /tmp/lagos-game.glb public/models/lagos-island.glb
```

## Tomi Adebayo

Tomi is an original Lagos Run character built on the [MakeHuman CC0 base mesh and deformation rig](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md). The CC0 [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) supply the initial skin atlas, casual suit, and shoes. The Blender production file includes the reshaped face, custom hair and stubble, recolored workwear, portrait lighting, and the original Idle, Walk, Run, Jump, and Ride animations.

## Tare Briggs

The original Tare Briggs model uses the [MakeHuman CC0 base topology and rig](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md) and selected [CC0 skin, eye, trouser and boot assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html). The in-game model uses the Blender sculpt, fitted clothing and authored animations from the character review. To refresh the browser asset from the portable export:

```sh
node tools/optimize_character.mjs "../lagos-tare/studio/Tare Game.glb" public/models/tare.glb
```

The upgraded Tare rig, groom, Blink morph and necklace are in `../lagos-tare/studio/Tare Studio.blend`. The Blender authoring scripts live in `tools/groom_tare.py` and `tools/bake_locomotion.py`. The latter accepts `--low` after the output path for the Crouch, Pivot and Sneak clips.

## Title screen

The sunset illustration was generated for Lagos Run. Anton is distributed under the SIL Open Font License. See `public/anton-license.txt`.

## Phase 12.12 audio

The dialogue in public/ambience/voices.mp3 was synthesized for Lagos Run with ElevenLabs v4 using seven Nigerian English library voices. The script and cue times are indexed in public/street-voices.js. The six ambient and thunder clips are original generated effects from OpenAI Sound, edited and compressed for the browser. These are simulations of the intended places. The separate review mix is docs/city-sound.mp3.

## Station interior photography

Poly Haven diffuse maps (CC0), recompressed for browser use.

- https://polyhaven.com/a/white_plaster_02
- https://polyhaven.com/a/wood_table_001
- https://polyhaven.com/a/brick_wall_005
- https://polyhaven.com/a/interior_tiles
- https://polyhaven.com/a/brown_floor_tiles
