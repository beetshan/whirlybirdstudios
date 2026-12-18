# Whirly Bird Studios: temporary site

A single coming-soon page for whirlybirdstudios.com. Plain HTML and CSS, no build step.

- `index.html`: the page. Lines marked `GUESS` are placeholder copy to replace.
- `styles.css`: styling.
- `favicon.svg`: tab icon.
- `CNAME`: tells GitHub Pages which domain to serve.

Preview locally by opening `index.html` in a browser.

## Hosting on GitHub Pages (free)

1. Create a repository on GitHub, for example `hanexperience/whirlybirdstudios` (public, or private on a paid plan).
2. Push this folder:
   ```
   git remote add origin https://github.com/hanexperience/whirlybirdstudios.git
   git push -u origin main
   ```
3. In the repository: Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Under Custom domain enter `whirlybirdstudios.com` and save.
5. Add the DNS records below at your domain registrar.
6. Once the DNS check passes, tick "Enforce HTTPS".

Optional but recommended: verify the domain under your GitHub account (Settings > Pages > Verified domains) so nobody else can claim it.

## DNS records

| Type  | Host / Name | Value                    |
|-------|-------------|--------------------------|
| A     | @           | 185.199.108.153          |
| A     | @           | 185.199.109.153          |
| A     | @           | 185.199.110.153          |
| A     | @           | 185.199.111.153          |
| AAAA  | @           | 2606:50c0:8000::153      |
| AAAA  | @           | 2606:50c0:8001::153      |
| AAAA  | @           | 2606:50c0:8002::153      |
| AAAA  | @           | 2606:50c0:8003::153      |
| CNAME | www         | hanexperience.github.io  |

Remove any other A, AAAA or ALIAS records on `@` and any other CNAME on `www` (for example a registrar "parked" page), or HTTPS will not be issued. DNS can take up to 24 hours to spread.

Source: [GitHub Docs, Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Updating the site

Edit the files, then:
```
git add -A
git commit -m "Update copy"
git push
```
GitHub Pages republishes within a minute or two.
