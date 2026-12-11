# Vava's Boy — pre-publication checklist

This is a preparation checklist. No GitHub push, Netlify deployment, domain change, or public release has been performed by this batch.

## Owner decisions still required

- [x] Artist selected the intended temporary address: `https://vavasboy.netlify.app/`.
- [x] Netlify site name set to `vavasboy`; the artist confirmed `https://vavasboy.netlify.app/` opens (the deployed code is still the previous version).
- [ ] When a custom domain is purchased, replace the canonical URL and sitemap with that domain.
- [ ] Confirm the legal name/person responsible for the website privacy notice.
- [ ] Confirm the relevant country/jurisdiction and an appropriate retention period for form submissions.
- [ ] Review and approve the completed privacy notice before linking it publicly.
- [ ] Confirm that the current artist photos and all externally hosted media may be used on the official website.

## Netlify actions after approval

- [ ] Keep the connected GitHub repository and `main` branch as the deployment source.
- [ ] Confirm build command `npm run build` and publish directory `dist`.
- [ ] Configure required catalogue environment variables in Netlify; never commit secrets.
- [ ] Deploy the approved final batch.
- [ ] Confirm `booking` and `newsletter` are detected under Netlify Forms.
- [ ] Configure Booking email notification to `vavasboy111@gmail.com`.
- [ ] Submit a real Booking test and verify the Netlify dashboard record and email notification.
- [ ] Submit a Newsletter test and verify the separate dashboard record.
- [ ] Confirm spam protection and delete test submissions after verification where appropriate.
- [x] Configure canonical URL, Open Graph URL, Schema.org URL, sitemap and robots.txt for the selected Netlify address (verify the Netlify site name first).
- [ ] Test mobile, desktop, keyboard navigation, and screen-reader status messages on the deployed site.
- [ ] Run Lighthouse and review Core Web Vitals on the deployed domain.

## Explicit limitations

- Local automated tests do not prove live Netlify Forms delivery, notification email delivery, third-party API availability, or real-device rendering.
- Newsletter form capture is not a mailing-list subscription or campaign system.
- Do not announce the site as publicly launched until the owner approves the final domain, privacy notice, assets, and live tests.
