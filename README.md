# ÉTOILE — Event & Invitation Website demo

ÉTOILE is Safhatech's second Digital Invitation design, for the fictional evening wedding of Maya & Adam. It uses the Event & Invitation master's data structure and behavior (the same engine as Lea & Elias) with a cinematic midnight-and-champagne identity. The couple, venue, dates and details are fictional demonstration content.

## Run locally

Use Node.js 22 LTS or newer from this folder.

```sh
npm ci
npm run dev
```

`npm run dev` validates the data first. Before handover, run `npm run validate`, `npm test` and `npm run lint`. `npm run build` validates the data and builds into `dist/`. Use `npm run preview` to review that build.

## What it includes

- **Opening:** the couple's names over their photograph, the family line, the invitation message, the date, time and venue, and a "Kindly reply" button.
- **Countdown:** a live countdown to the start time in the venue's timezone. After the start it shows the "celebration has begun" message.
- **Our story:** the celebration title, text and portrait from `event.json`.
- **The evening:** the schedule from `schedule.json`.
- **The venue:** a photo, description and guest details (dress code, parking, accessibility). A directions button appears when a Google Maps link is set.
- **Gallery:** photos with a full-screen viewer and arrow-key navigation.
- **RSVP:** name, attendance, number of guests (up to `maxGuests`) and a message. It validates the form and enforces the deadline. A review dialog prepares the WhatsApp message; in demo mode you can only copy it, and nothing is sent.
- **Language and layout:** English and Arabic with right-to-left layout, saved in the browser. The layout works at phone, tablet and desktop widths.

There is no RSVP inbox, database or payment. Replies only reach the hosts if a guest sends the WhatsApp draft on a live invitation.

## How it works

- **Content:** `src/data/` holds everything editable: event, schedule, venue, guest information, gallery, settings and theme. `src/locales/` holds the interface text. The schema is the master's and is documented in `DATA_STRUCTURE.md`.
- **Behavior:** `src/utils/`, `src/components/Rsvp.jsx`, `src/components/Dialogs.jsx`, `scripts/` and the tests are the master's.
- **ÉTOILE's own files:** the layout in `src/App.jsx`, the styles in `src/index.css`, the fonts in `public/fonts/` and the photos.
- **Story and schedule:** these are the master's "celebration" section shown as two parts. Both follow `sections.celebration`.
- **Browser storage:** only the language choice is saved, under `safhatech:event:maya-adam:language`.

## Design and motion

A night-sky invitation: a quiet CSS star field, champagne corner frames that draw in around the opening photograph, letter-tracked names and a header that stays transparent over the photo until the page scrolls. The schedule is a "constellation" whose line draws across on desktop, the venue photo settles into place, the gallery becomes an editorial mosaic, and the RSVP sits in a double-framed card. On phones the menu opens as a full-screen night panel. Every animation is switched off when the visitor prefers reduced motion; the content stays fully visible.

## Stack

React and React DOM, built with Vite, with Tailwind CSS as the base and Lucide React for icons. The fonts are self-hosted under the SIL Open Font License: Bodoni Moda (headings), Manrope (text) and Noto Naskh Arabic (Arabic). Their licence files are in `public/fonts/`.

## Deploy

When you're approved to deploy, use this folder as the project root: install with `npm ci`, build with `npm run build`, and publish `dist/`. It is a single page, so no route rewrites or environment variables are needed.

## Photography

The photos are from Unsplash under the [Unsplash License](https://unsplash.com/license). They were cropped and converted to WebP. The people shown are models, not the fictional couple. For a real invitation, use the couple's own photos.

| File in `public/images/` | Photographer | Photo |
| --- | --- | --- |
| `couple-night.webp` | Fotógrafo Samuel Cruz | [unsplash.com/photos/XblV1kdX1CI](https://unsplash.com/photos/XblV1kdX1CI) |
| `story.webp` | Brooke Balentine | [unsplash.com/photos/2wLx78wTU8I](https://unsplash.com/photos/2wLx78wTU8I) |
| `venue-garden.webp` | Jonathan Borba | [unsplash.com/photos/mDR8ji1pMKg](https://unsplash.com/photos/mDR8ji1pMKg) |
| `rings.webp` | Nima Izadi | [unsplash.com/photos/2lQQkvY9G5k](https://unsplash.com/photos/2lQQkvY9G5k) |
| `champagne.webp` | Claudio Schwarz | [unsplash.com/photos/rhx8QkVSvKI](https://unsplash.com/photos/rhx8QkVSvKI) |
| `candlelit-table.webp` | Nahima Aparicio | [unsplash.com/photos/7mJtN0xtCYo](https://unsplash.com/photos/7mJtN0xtCYo) |
| `first-dance.webp` | Alvin Mahmudov | [unsplash.com/photos/NSVJAAXOYHs](https://unsplash.com/photos/NSVJAAXOYHs) |
