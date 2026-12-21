# Akhilesh Rawat’s desktop

A Next.js App Router portfolio with a macOS-inspired desktop, a phone home screen and a server-rendered [reading view](/app/portfolio/page.tsx) at `/portfolio`.

## Local setup

Use Node.js 22.13+ or 24 LTS with npm. From the project root run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The site works without credentials. On Windows with PowerShell script restrictions use `npm.cmd` in place of `npm`.

For a production preview run

```sh
npm run build
npm start
```

## Updating the site

- Edit `lib/profile.ts` for contact details, profile text, socials, skills, notes, achievements and public origin. The displayed profile and structured data share this file.
- Add a record in `lib/projects.ts`. Give each project a unique lowercase command slug. Order projects newest first. Optional `demo` and `screenshots` fields accept a public URL and an array of image paths. The explorer, Safari, Quick View, Spotlight and Terminal use this data.
- Replace `public/akhilesh.jpeg` or `public/Akhilesh_Rawat_Resume.pdf` when necessary. Preview renders the original one-page PDF using PDF.js. If you switch to a multi-page document, extend `components/Preview.tsx` to render the additional pages. Refresh `public/og.jpg` after changing the introduction or portrait.
- `lib/desktop.ts` owns app identifiers, window geometry, stacking order and persisted preferences. `components/Windows.tsx` connects React RND with Zustand and Framer Motion. `components/Desktop.tsx` owns menus and shortcuts. `app/globals.css` and `app/apps.css` contain the desktop and app styling alongside Tailwind utilities.
- Photos uses text entries for the three supplied achievements. No certificate scans or demo links for the three featured projects were found in the original portfolio. Add authentic material when available.

## Mail

Copy `.env.example` to `.env.local`. Set `RESEND_API_KEY` and `CONTACT_FROM` to a server-side Resend API key and a sender address on your verified domain. Restart the server. The recipient is fixed to the profile address. Visitor email is used for replies. Never expose these variables with a public prefix.

Without both settings the API returns a fallback response. Visitors can finish sending in their own email app. Only a successful provider response with a message ID produces the acceptance notification. Acceptance does not confirm inbox delivery.

The route validates inputs, checks browser origin, rejects honeypot submissions and throttles delivery attempts per IP per running instance. For shared limits across instances add a Vercel Firewall rate limit on POST /api/contact or a shared rate-limit store. Check the verified sender and do a controlled delivery test before enabling production mail.

## Deploy to Vercel

1. Push the project to a Git repository, excluding local environment files. Import it into Vercel using the Next.js preset and the repository root.
2. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin without a trailing slash. When omitted the site uses Vercel’s production domain if supplied, then the original portfolio URL.
3. Add mail settings to the production environment if desired. Deploy using the standard Next.js build. Redeploy after changing environment variables.
4. Verify `/portfolio`, `/sitemap.xml`, `/robots.txt`, `/og.jpg`, the PDF download and the contact workflow on the final domain.

## Navigation

The AR startup and three handwritten greetings run once per browser session. Click anywhere, tap or press a key to skip. To replay, open the AR menu and choose Restart Portfolio. This closes the current windows. To adjust the pacing, edit `powerOn` and `greetingTime` in `components/Startup.tsx` and the matching logo and gradient timing in `app/globals.css`.

Use Control Center or System Settings → Appearance to enable Reduce Motion. The portfolio also follows the device’s reduced-motion preference. The Dock Magnification switch controls icon enlargement separately. Mouse-wheel steps ease to a stop inside app windows. Touch scrolling and small trackpad movements use native browser scrolling.

Open applications from the dock, double-click desktop shortcuts or tap mobile icons. Drag title bars to the sides to tile windows on larger screens or to the top to maximize. Double-click a title bar to restore. Use the mobile home indicator or swipe up from the bottom to return home. Quick View provides the whole profile in one scroll.

| Command or Ctrl plus | Action              |
| -------------------- | ------------------- |
| K                    | Spotlight           |
| M                    | Minimize            |
| Enter                | Maximize or restore |
| Period               | Close               |
| Comma                | Settings            |
| /                    | Window overview     |

Escape dismisses menus and search. Type `help` in Terminal for supported commands. Terminal matches predefined actions locally. The simulated Trash cannot access local files.

## Tests

```sh
npm run typecheck
npm run build
npm test
```

The Playwright suite starts a production server on 127.0.0.1 port 3100. It uses installed Chrome by default. To use Playwright Chromium run `npx playwright install chromium` and set `PW_CHANNEL=chromium`. The suite covers desktop controls, PDF rendering, navigation, input, search, state persistence, responsive layouts and contact states. Mail responses are simulated by default to avoid sending email.

## Assets and provenance

The portrait and original PDF came from [Akhilesh’s existing portfolio](https://portfolio-sepia-eta-45.vercel.app/). Its published project links were checked against the GitHub repository list. Some links embedded in the older PDF differ from those on the site. The PDF has been retained as supplied. The two wallpapers are original generated artwork. See [wallpaper prompts](WALLPAPERS.md). The social preview is a capture of the Welcome design. The AR mark and app artwork use custom SVG. Interface symbols and brand marks use Lucide and React Icons. Inter, Kalam and JetBrains Mono are served locally via Fontsource. Brand marks belong to their respective owners.
