# Meghna & Sourabh — Wedding Invite

Mobile-first, one-page wedding invitation. Cream paper cards in 9:16, artwork cut from the reference PDF, photos from `reference/photos`.

## Run locally

```bash
npm start
```

Open the URL shown in the terminal (default `http://localhost:5173`) on your phone or with phone emulation.

## What’s interactive

- **Ganesh** — shloka fades in word by word
- **Scroll** — tap to unroll; petals fall; tap the date to add to Google Calendar
- **Celebrations** — swipe cards; tap to open full screen; colour-theme pills
- **Our Photos** — swipe gallery; tap to enlarge
- **Venue** — Open in Google Maps
- **Send your wishes** — name + message; opens WhatsApp with the wish ready to send
- **Share your photos** — tap zone opens the shared Google Photos album
- **Our families** — swipe gallery of family photos

## Fill in before sharing

These were left as clearly marked placeholders because they weren’t in the prompt:

- Grandparents’ names (blessings card)
- Final RSVP names & phone numbers
- Shared Google Photos album URL in `app.js` (`SHARE_PHOTOS_URL`)
