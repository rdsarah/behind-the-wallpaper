# Behind the Wallpaper

A three-page ENG115 literary website inspired by Charlotte Perkins Gilman’s 1892 story, connecting confinement, autonomy and contemporary support in Bangladesh.

## Run in VS Code

1. Extract the ZIP and open the `Behind-The-Wallpaper` folder in VS Code (**File → Open Folder**).
2. Install Node.js 18 or newer if necessary (https://nodejs.org/).
3. Open **Terminal → New Terminal** in VS Code and run:

```sh
npm install
npm run dev
```

4. Visit **http://127.0.0.1:5173** in your browser. Press Ctrl+C in the terminal to stop the server.

If port 5173 is already in use, set `PORT` to another value (for example, `PORT=5174 npm run dev` on macOS/Linux or `$env:PORT=5174; npm run dev` in PowerShell). The server binds to the local machine only.

## Project structure

```text
Behind-The-Wallpaper/
  public/
    index.html             Immersive narrative and hidden journal sources
    helpline.html          Bangladesh services and sourced survivor accounts
    resources.html         Research, literature and attribution
    css/site.css           Shared and responsive visual styles
    js/home.js             Scroll, journal, falling letters, motion and audio logic
    js/palm-clock.js       Shared phase clock and smooth depth-dependent tempo
    js/fracture.js         Irregular glass fracture mesh
    assets/
      wallpaper.svg        Original repeating ornament
      hand-solid.webp      Supplied pressed-palm reference
      hand-faint.webp      Supplied faint-palm reference
      favicon.svg          Original site mark
      The-Yellow-Wall-Paper.pdf  Supplied primary literary text
  scripts/
    server.mjs             Local static development server
    build.mjs              Copies deployable site to dist/
    site.test.mjs          Local references and essential content checks
  package.json
  package-lock.json
  README.md
  TEST-RESULTS.md
  .gitignore
```

## Dependencies

Node.js 18+ and a modern browser. There are **zero npm package dependencies**, no framework, backend database, API key, remote asset dependency, or paid service. Wallpaper is coded SVG/CSS; the palm images are supplied references bundled locally. System fonts are not bundled. The website does not collect or send visitor data; the motion toggle stores a local preference. Sound defaults to on for a fresh visit. External links navigate to third-party websites.

## Features

- Muted antique-gold yellow wallpaper with a stronger, coordinated Victorian half-drop pattern and transparent text-only navigation. Both palms move in phase, using one continuously running clock whose tempo eases toward the current scroll-depth target (1.7 to 0.8 seconds per cycle). The approved palm geometry, impact keyframes and edge-shadow curves are unchanged. Heavy synthesized impact audio follows the same phase markers.
- Five verbatim journal excerpts from the supplied 1892 PDF, with page attribution, modal close button, Escape/backdrop dismissal, three-stage random falling-letter interaction; text resets only when a journal is closed and reopened.
- Skip link, normal navigation, independent sound toggle and reduced-motion preference handling. Sound starts on by default, with only Sound on/off in the navigation. The page attempts autoplay and retries automatically after a permitted click, tap or keyboard gesture if blocked. The redundant footer strip is removed on all pages. The separate visible reading edition was removed on request; all five journals remain accessible from their fragments.
- A central spiderweb fracture with irregular glass facets, a staggered fall and a crossfade revealing the real Helpline page; triggered only by the final support link. Normal navbar navigation remains independent.
- Calm support page with emergency, child protection, legal aid, counselling/referral and cyber support resources; six documented UNFPA Bangladesh accounts and a survey statistic.
- References and visual attribution page containing only sources used by the website. The supplied literary PDF is bundled for direct citation.

## Testing

```sh
npm test
npm run build
```

Read `TEST-RESULTS.md` for the checks actually performed and the remaining browser checks. No live support calls were placed. Check contact details again before public release. The palm animation uses supplied image references; their original licence has not been verified.

## Deploy publicly

Run `npm run build`. This creates the standalone `dist/` directory. Upload the **contents** of `dist/` (not the entire development folder) to any static web host, including GitHub Pages, Netlify or your university web hosting. Keep the relative folder structure intact. For a GitHub Pages project site, one option is to publish the contents of `dist/` at the root of a `gh-pages` branch and select that branch under repository Settings → Pages. On a static host with a build configuration, use `npm run build` as the build command and `dist` as the publish directory. No SPA routing rules are necessary. Verify every link and interaction on the deployed URL.

## Editing

The HTML files are ordinary editable documents. Journal text lives in the hidden `journal-source` element in `index.html` and is read by the journal script. Edit the matching fragment teaser separately. Service contacts and stories live in `helpline.html`; mirror source updates in `resources.html`. CSS variables and media queries live in `css/site.css`.

## Limitations

Hands use mirrored references and crossfaded images; pounding is transform animation rather than anatomical finger-by-finger rigging. The glass is a procedural visual simulation. A functional local Chromium binary remains unavailable during this revision, so actual in-browser visual and interaction verification is outstanding; see the test report. External sources were reviewed via web search and available source pages on 1 January 2027; phone line availability was not tested. Browser/device accessibility has not been independently audited.

Revision 9: restored Revision 7 title font and enlarged handwritten snippets and entries.

Revision 10: modern support/credits palette, six colour-coded services, four additional sourced accounts. Existing home source unchanged.

Revision 11: all pages share the homepage navigation typography and transparent appearance. Home-only controls retain their reserved spacing on the other pages; no inactive controls are shown. The Helpline now uses one fixed page-wide golden-to-sage gradient, with transparent section backgrounds and no section rules. The six service categories remain distinct.

Revision 12: reordered Home-only controls before the common navigation links; the navigation destination is labelled References. The reference list matches all 15 unique external URLs on the Helpline, plus the original supplied PDF and actual visual/technical assets. Unused alternative literary editions removed.

Revision 13: the One-Stop Crisis Centres card now displays the national helpline 109 using the same prominent, clickable number style as other service cards, with a guidance/referral label.

Final revision (Revision 14): all published support contacts and source links reviewed on 1 January 2027. The One-Stop Crisis Centres card distinguishes 109 as the national guidance/referral number and links the ministry’s dedicated page. Government sources confirm 16699. BLAST's helpline and email are now clickable alongside the other service numbers. The References page matches all 17 unique external links, the supplied PDF and actual project assets. Read SOURCE-AUDIT.md for details of direct versus indexed verification.
