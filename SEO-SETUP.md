# SEO and search visibility — Vava's Boy

## Included in this build
- Descriptive page title and Portuguese (Portugal) meta description.
- `index, follow` robots directive.
- Open Graph metadata for link previews.
- Twitter large-image card metadata.
- Schema.org `Person` structured data for the artist, genres and official profiles.
- `robots.txt` allowing normal crawler access.

## Still required before production indexing
The final public domain has not yet been confirmed. Do not publish a guessed canonical URL or sitemap URL.

When the domain is confirmed:
1. Add `<link rel="canonical" href="https://YOUR-DOMAIN/" />` to `index.html`.
2. Add `og:url` with the same absolute homepage URL.
3. Replace `YOUR-DOMAIN` in a new `sitemap.xml` containing the homepage URL and update date.
4. Add `Sitemap: https://YOUR-DOMAIN/sitemap.xml` to `robots.txt`.
5. Update the `url` field in the Schema.org Person object to the official artist website URL.
6. Deploy the site over HTTPS and verify that the hero image is publicly fetchable for social previews.
7. Add the verified domain to Google Search Console and submit `/sitemap.xml`.

## Important
- Search indexing is not guaranteed and may take time after deployment.
- Meta tags and structured data describe the page; they do not guarantee a Google knowledge panel or rich result.
- The current Open Graph image points to the artist's shared Dropbox hero photo. Verify that public access and image delivery work after deployment; hosting an optimized, authorized image on the website is preferable for reliable previews.
- No canonical domain or sitemap was invented because `vavasboy.com` has not been confirmed as purchased or configured.
