# Customize an ÉTOILE invitation

Copy this `Source-Code/` folder for each couple, leaving out `node_modules`, `dist` and any Git metadata. All everyday changes are in `src/data/`, `src/locales/` and `public/`. Keep `src/utils/`, `src/components/` and `scripts/` as they are, because they are the shared invitation behavior. The full field list is in `DATA_STRUCTURE.md`.

Every text field has an English and an Arabic version: `{ "en": "…", "ar": "…" }`.

## 1. The couple, date and opening — `src/data/event.json`

| Field | What it controls | ÉTOILE example |
| --- | --- | --- |
| `id` | Stable lowercase ID, used for the saved language | `maya-adam` |
| `initials` | Monogram in the header | `M · A` |
| `name` | The large names in the opening and the page title | `Maya & Adam` |
| `hosts` | Signature under the story and in the footer | `Maya & Adam` |
| `type` | Event type in the page title | `Evening wedding` |
| `heading` | Small line above the names | `Together with their families` |
| `message` | Invitation sentence under the names | `invite you to celebrate…` |
| `cta` | Opening button text (links to RSVP) | `Kindly reply` |
| `localDateTime`, `timezone` | Start time at the venue, no offset | `2027-09-18T18:30`, `Asia/Beirut` |
| `pastMessage` | Shown instead of the countdown after the start | `The celebration has begun.` |
| `celebrationTitle`, `celebrationIntro` | The "Our story" heading and text | |
| `celebrationPhoto` | Story portrait (optional) | `/images/story.webp` |
| `personalPhoto` | Opening photograph; set to `null` to use `heroFallback` | `/images/couple-night.webp` |
| `heroFallback` | Required backup opening photo | `/images/venue-garden.webp` |
| `rsvpIntro`, `closing` | RSVP introduction and the footer's closing line | |
| `logo` | Optional monogram image instead of `initials` | `null` |

Images are objects with a path and bilingual alt text:

```json
"personalPhoto": { "src": "/images/couple-night.webp", "alt": { "en": "The couple at night by the water", "ar": "العروسان ليلاً قرب الماء" } }
```

Photo sizes:

| Photo | Size | Notes |
| --- | --- | --- |
| Opening | About 2000 × 1130 (landscape) | The names sit at the bottom left (bottom right in Arabic), so choose a photo with calm space there |
| Story | About 900 × 1125 (portrait) | |
| Venue | About 1600 × 980 | |
| Gallery | About 1100 × 1100 (square) | |

Save photos as WebP, around 100–200 KB each.

## 2. Schedule — `src/data/schedule.json`

```json
{ "id": "dinner", "time": "20:30", "title": { "en": "Dinner", "ar": "العشاء" },
  "description": { "en": "A seated dinner under the lights", "ar": "عشاء على الطاولات تحت الأضواء" },
  "icon": "dinner", "order": 3, "visible": true }
```

- **Times:** 24-hour `HH:MM`. Use `null` for an untimed item, which shows "Afterwards".
- **Icons:** optional, one of `rings`, `dinner` or `music`.
- **Order and visibility:** `order` sets the order, and `visible: false` hides an item without deleting it.

## 3. Venue and guest details — `src/data/venue.json`, `guestInfo.json`

The venue file holds `heading`, `name`, `location`, `description` and an optional `image`. `mapsUrl` takes an HTTPS Google Maps link, or an empty string to hide the directions button. `parking` and `accessibility` are optional. Put `dressCode`, `requirements` and `notes` in `guestInfo.json`. Guest details appear inside the venue card. Only publish verified venue information.

## 4. Gallery — `src/data/gallery.json`

```json
{ "id": "rings", "src": "/images/rings.webp", "alt": { "en": "Two gold rings", "ar": "خاتمان ذهبيان" } }
```

Add an optional bilingual `caption`. Set `sections.gallery` to `false` to hide the gallery.

## 5. RSVP and sections — `src/data/settings.json`

```json
{ "schemaVersion": 1, "defaultLanguage": "en", "demo": true, "whatsapp": "", "maxGuests": 2,
  "rsvpDeadline": "2027-08-31T23:59",
  "sections": { "countdown": true, "celebration": true, "venue": true, "guestInfo": true, "gallery": true, "rsvp": true } }
```

- **`maxGuests`:** the largest party, including the guest who fills in the form (1–50).
- **`rsvpDeadline`:** uses the event's timezone and must be at or before the start. An empty string disables it.
- **Demo mode:** keep `demo: true` and `whatsapp: ""` for portfolio demos.
- **Live invitation:** set `demo` to `false` and enter the hosts' verified WhatsApp number as international digits without `+`. Guests review their reply and choose whether to send it, and the site stores no replies.
- **Sections:** turn any section off with `false`. `celebration` controls both "Our story" and "The evening".

## 6. Colors and fonts — `src/data/theme.json`

| Key | ÉTOILE value | Used for |
| --- | --- | --- |
| `primary` | `#111318` midnight | Header, opening, countdown, schedule, RSVP and footer bands |
| `accent` | `#D5BD91` champagne | Hairlines, the star, times, labels and the RSVP button |
| `background` | `#F5F0E7` ivory | Story and venue sections |
| `coral` | `#876D68` muted rose | Small labels and the signature |
| `secondary` | `#35343A` charcoal | Button hover |
| `text` | `#35343A` charcoal | Body text on ivory |
| `surface`, `border` | | Gallery background and lines |

`headingFont`, `bodyFont` and `arabicFont` name the fonts declared in `public/fonts/site-fonts.css`. To change a font, add its `.woff2` and licence to `public/fonts/`, declare it in `site-fonts.css`, and update `theme.json`. `contentWidth` and `gutter` set the page width and side spacing. The master's optional `botanical` image is not used in this design.

## 7. Text, metadata and icon

- **Interface text:** labels such as "The evening", "Until we say 'I do'" and the RSVP labels are in `src/locales/en.json` and `ar.json`. Keep the same keys in both files.
- **Page metadata:** update the title, description and `og:image` in `index.html`.
- **Browser icon:** replace `public/images/event-favicon.svg`.

## 8. Check before sharing

Run `npm run validate`, `npm test`, `npm run lint` and `npm run build`. Then preview in both languages at phone and desktop sizes, and complete a test RSVP through the review dialog.
