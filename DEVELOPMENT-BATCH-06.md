# Development Batch 06 — Real Form Submission

## Included
- Retains the mobile/tablet refinements from Batch 05.
- Replaces Booking's `mailto:` draft with a real Netlify Forms POST submission.
- Replaces Newsletter's `mailto:` draft with a Netlify Forms POST submission.
- Adds honeypot anti-spam fields, asynchronous submission, disabled submit buttons while sending, success/error feedback, and form reset after successful submission.
- Keeps the event date minimum set to the user's local current date.
- Clarifies that Newsletter capture is only a request record; automated campaign delivery is not enabled.
- Adds `NETLIFY-FORMS-SETUP.md` with dashboard and email-notification setup instructions.

## Validation
- `npm run check`: passed.
- `npm test`: 27 tests passed.
- `npm run build`: passed as part of `npm test`.
- Netlify live submission has not been tested because the updated site has not been deployed. Netlify Forms capture and email notifications become active only after deployment and dashboard configuration.

## Required before public launch
1. Deploy the consolidated site to Netlify.
2. Confirm `booking` and `newsletter` appear under Netlify Forms.
3. Configure Booking email notifications to `vavasboy111@gmail.com`.
4. Prepare and link the site's privacy information.
5. If automated newsletters are required, connect a mailing-list provider and implement confirmed opt-in/unsubscribe handling.
