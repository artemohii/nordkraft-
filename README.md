# NORDKRAFT

Static recruiting website for NORDKRAFT.

GitHub Pages serves this project at `https://artemohii.github.io/nordkraft-/`. Paths are relative. An inline script sets the document base so CSS, scripts, images, and page links keep working under `/nordkraft-/`.

## Languages

Default language is Polish. German and Ukrainian switch without a page reload. The choice is written to the URL as `?lang=pl`, `?lang=de`, or `?lang=ua`, and it is also stored in the browser.

## Replace later

- Contact values and the form endpoint: `js/config.js`
- Vacancies: `js/vacancies-data.js` (keep `example: true` until a listing is a real opening)
- Copy: `js/i18n.js`

## Contact form

GitHub Pages cannot receive form posts. `formEndpoint` in `js/config.js` is empty, so a valid form shows that the application was not sent.

To accept applications, provide an HTTPS endpoint that:

- accepts a JSON `POST`
- allows this site's origin in CORS, or is served from the same origin
- returns a success status only after the application is stored or delivered

Put that URL in `formEndpoint`. Do not put API keys or other secrets in this repository. Until the endpoint returns success, the page must not say that the application was sent.

The phone `+48 XXX XXX XXX` and the Warsaw address are demonstration data. No legal registration number or data protection officer was provided.

## Local preview

Serve the repository root over HTTP, for example `python3 -m http.server 8080`, then open `http://localhost:8080/`.

## Photos

Industry photographs are licensed stock from Unsplash and Pexels. They are not photographs of a NORDKRAFT office.
