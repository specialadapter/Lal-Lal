# Lal Lal Photography Style Guide & AI Image Prompts

## Visual Style Analysis (from your `lal lal brick 2.png` logo)

Based on the "Lal Lal fire brick" name and industrial heritage theme, your logo likely features:

| Characteristic | Description |
|----------------|-------------|
| **Dominant Colors** | Terracotta brick (#C45D3A, #A04A35, #8B3A2B), mortar lines (#5D281A, #4A1F15), gold/ochre accents (#B8945C, #D4B585) |
| **Texture** | Rough fired clay surface, visible sand/grog particles, weathered edges, mortar joints |
| **Lighting** | Warm directional light (golden hour), deep shadows in mortar recesses, subtle surface highlights |
| **Mood** | Industrial heritage, permanence, warmth, earthiness, Australian bushland context |
| **Composition** | Close-up material studies, architectural details, textural abstracts |

---

## Master Prompt Template

```
[SUBJECT], photographed in the visual style of a Lal Lal fire brick — warm terracotta clay tones (#C45D3A, #A04A35, #8B3A2B), visible mortar joints (#5D281A), golden ochre accents (#B8945C), rough fired texture with sand/grog particles, weathered edges, golden hour directional lighting casting deep shadows in recesses, subtle surface highlights on raised edges, shallow depth of field, 85mm lens feel, high resolution, professional architectural photography —ar 4:3 --v 6.0 --style raw
```

---

## Location-Specific Prompts

### 1. Blast Furnace Ruins
```
Ruins of the Lal Lal blast furnace, 17-metre bluestone stack rising from eucalyptus bushland, warm terracotta brick infill visible in arched fireboxes, mortar joints weathered to dark umber, golden lichen on southern face, late afternoon sun raking across textured stone and brick, deep shadows in furnace openings glowing with reflected gold light, eucalyptus leaves framing top, Victorian goldfields heritage site atmosphere --ar 4:3 --v 6.0 --style raw
```

**Alternative detail shots:**
- `Close-up of blast furnace brickwork, header-stretcher bond pattern, mortar recessed 5mm, each brick unique — fired clay variations from deep terracotta to pale salmon, iron oxide staining, golden hour light --ar 4:3`
- `Blast furnace firebox arch, radial brick voussoirs, soot-stained interior glowing with reflected sunset gold, mortar joints deeply weathered --ar 4:3`

---

### 2. Lal Lal Falls (Poodlerer)
```
Lal Lal Falls cascading 30 metres over columnar basalt amphitheatre, winter peak flow, water white against dark volcanic rock columns, moss and fern in mortar-like crevices coloured sage-green and terracotta-gold, late afternoon light catching spray creating rainbow mist, basalt columns hexagonal like giant bricks, Wadawurrung country, Poodlerer traditional name, moody atmospheric --ar 4:3 --v 6.0 --style raw
```

**Alternative detail shots:**
- `Basalt column detail at Lal Lal Falls, hexagonal joints like brickwork, water tracing mortar lines, golden lichen on sun-facing edges, cool shadowed crevices --ar 4:3`
- `Upper lookout view, falls disappearing into gorge, basalt organ pipes, eucalyptus canopy fringe, golden hour --ar 4:3`

---

### 3. Lal Lal Reservoir
```
Lal Lal Reservoir at golden hour, 44-metre concrete dam wall faced with earth embankment, water mirror-still reflecting sky and ranges, submerged river gums as silhouettes, wedge-tailed eagle thermaling, earth tones — burnt sienna, raw umber, ochre — matching Lal Lal brick palette, 59,500 megalitres held by ranges, peaceful drinking water landscape --ar 4:3 --v 6.0 --style raw
```

**Alternative detail shots:**
- `Dam wall spillway detail, concrete texture like oversized bricks, water rushing through gates creating white foam, golden light on wet concrete --ar 4:3`
- `Reservoir shoreline, red-gum dead trees standing in water, bark textures echoing brick roughness, reflection perfect --ar 4:3`

---

### 4. Gold Rush Era Township
```
Historic Lal Lal township main street, 1850s coaching inn with verandah posts, weathered timber facade painted in faded ochre and terracotta tones, corrugated iron roof rusted to match brick palette, dirt road with bullock wagon ruts, general store awning, blacksmith forge glow visible through doorway, late afternoon dust motes dancing in golden light, living museum atmosphere --ar 4:3 --v 6.0 --style raw
```

**Alternative detail shots:**
- `Lal Lal Hotel 1856 facade, bluestone foundation, timber upper, verandah posts mortared like brick piers, faded sign gold lettering --ar 4:3`
- `Mechanics Institute hall, bluestone quoins at corners like brick dressings, arched windows, community heart --ar 4:3`

---

### 5. Railway Heritage
```
Lal Lal railway platform remains, bluestone platform face weathered to terracotta-grey, single rail line disappearing into bush, timber sleepers like bricks laid in ballast, signal lever frame rusted gold, station master's house foundation stones visible, 1886-1976 service memory, late light long shadows --ar 4:3 --v 6.0 --style raw
```

---

### 6. Living Community
```
Lal Lal Primary School 1874 bluestone building, children playing at recess, bell tower, mortar joints thick and proud, St John's Anglican 1868 bluestone spire beside it, Mechanics Institute hall dance night through windows, multi-generational families at spring festival, golden hour warmth on stone --ar 4:3 --v 6.0 --style raw
```

---

## Technical Specifications for Consistency

| Parameter | Value |
|-----------|-------|
| **Aspect Ratio** | 4:3 (matches story cards) |
| **Camera** | Full-frame, 85mm equivalent |
| **Aperture** | f/2.8–f/4 (shallow DoF, subject isolation) |
| **Time of Day** | Golden hour (1hr after sunrise / 1hr before sunset) |
| **White Balance** | 5200K–5600K (warm, not corrected) |
| **Color Profile** | Adobe RGB or ProPhoto RGB |
| **Output** | 2400×1800px minimum (for 2x displays) |

---

## Post-Processing Recipe (Lightroom/Capture One)

```yaml
Basic:
  Exposure: +0.15
  Contrast: +15
  Highlights: -25
  Shadows: +20
  Whites: +10
  Blacks: -15
  Texture: +20
  Clarity: +10
  Dehaze: +5
  Vibrance: +15
  Saturation: -5

Tone Curve:
  RGB: Medium contrast S-curve
  Red: Slight lift in shadows (terracotta warmth)
  Blue: Slight drop in highlights (reduce cool casts)

Color Grading:
  Shadows: Hue 30 (orange), Sat 15
  Midtones: Hue 45 (gold), Sat 10
  Highlights: Hue 50 (warm gold), Sat 5
  Blending: 50, Balance: 0

Calibration:
  Red Primary: Hue -5, Sat +10
  Green Primary: Hue -5, Sat -5
  Blue Primary: Hue +5, Sat -10

Detail:
  Sharpening: 50, Radius 1.0, Detail 25, Masking 50
  Noise Reduction: 15 (luminance), 25 (color)
```

---

## File Naming & Placement

Save generated images to `/version 1/` with these exact names:

| File | Location | Card |
|------|----------|------|
| `blast-furnace.jpg` | Story card 1 | Blast Furnace |
| `lal-lal-falls.jpg` | Story card 2 | Falls |
| `lal-lal-reservoir.jpg` | Story card 3 | Reservoir |
| `gold-rush.jpg` | Story card 4 | Gold Rush |
| `railway.jpg` | Story card 5 | Railway |
| `community.jpg` | Story card 6 | Community |

**The site auto-detects these files** — when present, they replace the brick-frame placeholders automatically (see script at bottom of `index.html`).

---

## Quick Test Prompts (for rapid iteration)

### Midjourney
```
/imagine prompt: Lal Lal blast furnace ruins, terracotta brick fireboxes, golden hour, architectural photography --ar 4:3 --v 6.0 --style raw --q 2
/imagine prompt: Lal Lal Falls basalt columns, winter flow, moss in joints, late afternoon light --ar 4:3 --v 6.0 --style raw --q 2
/imagine prompt: Lal Lal Reservoir dam wall, still water reflection, wedge-tailed eagle, earth tones --ar 4:3 --v 6.0 --style raw --q 2
```

### DALL-E 3
> "Professional architectural photograph of the Lal Lal blast furnace ruins in Victoria, Australia. Warm terracotta brick fireboxes with deep mortar joints, golden hour lighting casting long shadows, eucalyptus bushland surroundings, 85mm lens, shallow depth of field, 4:3 aspect ratio."

> "Lal Lal Falls cascading over columnar basalt formations, winter peak flow, moss-filled joints resembling brick mortar, late afternoon golden light catching water spray, moody atmospheric, professional landscape photography, 4:3."

> "Lal Lal Reservoir at sunset, concrete dam wall with earth embankment, mirror-still water reflecting sky and ranges, wedge-tailed eagle soaring, colour palette of burnt sienna, ochre, raw umber matching terracotta brick tones, 4:3."

---

## Quality Checklist

Before finalizing each image:
- [ ] Dominant hues fall in terracotta/brick/gold range
- [ ] Mortar/joint lines visible and dark (not blown out)
- [ ] Golden hour lighting direction clear (long shadows)
- [ ] Texture sharp — brick/stone/basalt detail visible
- [ ] No blown highlights in sky or water
- [ ] Shadows retain detail (not crushed to black)
- [ ] 4:3 aspect ratio exactly
- [ ] Minimum 2400px wide
- [ ] File size < 500KB (web optimized)
- [ ] Filename matches table above exactly

---

## Next Steps

1. **Generate 6 hero images** using prompts above
2. **Save as JPG** in `/version 1/` with exact filenames
3. **Refresh browser** — images auto-replace placeholders
4. **Fine-tune** any that need adjustment using the calibration recipe

The brick-frame CSS containers will frame each photo with the same mortar-joint border treatment as your logo, creating a cohesive visual language across the entire site.