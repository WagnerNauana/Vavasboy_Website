# SEO and search visibility — Vava's Boy

## Configured Netlify address
The artist has selected `https://vavasboy.netlify.app/` as the intended website address until a custom domain is purchased. This address is now used for the canonical URL, Open Graph URL, Schema.org Person URL, sitemap and robots.txt.

## Important Netlify requirement
The source configuration does not reserve or rename the Netlify site. In the Netlify dashboard, the site name must be changed to `vavasboy` (Site configuration / General / Site details / Change site name; labels may vary). Netlify subdomain names must be unique and available. If `vavasboy` is unavailable, the requested URL cannot resolve until the name is released or an alternative is chosen. Do not treat the address as live until the dashboard confirms the site name and the URL loads over HTTPS.

## Included in this build
- Descriptive page title and meta description.
- `index, follow` robots directive.
- Canonical URL: `https://vavasboy.netlify.app/`.
- Open Graph URL set to the same homepage.
- Twitter large-image card metadata.
- Schema.org `Person` structured data with the official site URL and artist profiles.
- `robots.txt` referencing the sitemap.
- `sitemap.xml` containing the homepage.

## After the Netlify site name is confirmed
1. Confirm the site name is `vavasboy` and the homepage loads at `https://vavasboy.netlify.app/`.
2. Open `https://vavasboy.netlify.app/robots.txt` and `https://vavasboy.netlify.app/sitemap.xml` to verify both files are served.
3. Verify the canonical and `og:url` in the deployed page source.
4. Verify the hero image is publicly fetchable for social previews.
5. Add the site to Google Search Console and submit `/sitemap.xml` when ready.
6. Revisit the canonical URL and sitemap when a custom domain is purchased; use the custom domain as the canonical address at that time.

## Important limitations
- This code change does not rename the Netlify site, reserve the subdomain, deploy the site, or prove DNS/HTTPS availability.
- Search indexing is not guaranteed and may take time.
- Local tests do not measure real-world Core Web Vitals or validate live social preview fetches.
- The Open Graph image currently points to the shared Dropbox hero photo; verify public access after deployment.
