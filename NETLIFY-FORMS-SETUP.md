# Booking and Newsletter Forms — Netlify setup

The Booking and Newsletter forms now submit to **Netlify Forms** instead of opening the visitor's email application.

## What happens to submissions

- **Booking:** the event enquiry is stored in the Netlify site dashboard under Forms → `booking`.
- **Newsletter:** the email address and consent field are stored under Forms → `newsletter`.
- Both forms include a honeypot field to reduce automated spam.
- The browser shows a success message only after Netlify returns a successful response; otherwise it shows an error and allows another attempt.

## Required deployment steps

1. Deploy this version to the Netlify site using the normal GitHub-connected deployment process.
2. In Netlify, open the site and go to **Forms**. Confirm that `booking` and `newsletter` are detected after deployment.
3. In **Site configuration → Notifications** (or the Forms notification settings shown in the current Netlify UI), add an email notification for new `booking` submissions and send it to `vavasboy111@gmail.com`.
4. Decide whether newsletter submissions should also trigger a notification. They are captured separately; this form does **not** send marketing campaigns or automated welcome emails.
5. Submit one test booking and one test newsletter registration from the deployed site, then verify both entries in Netlify Forms and verify the notification email.

## Important privacy and operational notes

- Form submissions are not sent directly to the booking inbox by the website code. Netlify stores them; the email notification must be enabled in the Netlify dashboard.
- Newsletter form capture is only a request record, not an active subscription or mailing-list campaign system. Automated newsletter delivery is not enabled. Before sending marketing updates, connect a mailing-list provider and configure a confirmed opt-in/unsubscribe process.
- Add or link a privacy notice explaining the data collected, purpose, retention, and how a person can request deletion. Do not publish the form until the site's privacy information is ready.
- Netlify Forms capture is only active after the updated site has been deployed on Netlify. Local tests can validate the HTML and JavaScript wiring but cannot prove a live submission.
