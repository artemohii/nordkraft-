# NORDKRAFT

Static recruiting website for NORDKRAFT.

GitHub Pages for the project repository is served under `/nordkraft-/`. All page, stylesheet, script, font, and image paths are relative, and `js/base.js` sets the document base so those paths keep working on that project URL.

## Languages

Default language is Polish. German and Ukrainian switch without a page reload. The choice is stored in the browser.

## Replace later

- Contact values: `js/config.js`
- Vacancies: `js/vacancies-data.js` (keep `example: true` until a listing is a real opening)
- Copy: `js/i18n.js`

The contact form validates fields in the browser and does not send an application. The phone `+48 XXX XXX XXX` and the Warsaw address are demonstration data.

## Local preview

Open `index.html` through a static server so the scripts load from the same folder.

## Photos

Industry photographs are licensed stock from Unsplash and Pexels. They are not photographs of a NORDKRAFT office.
