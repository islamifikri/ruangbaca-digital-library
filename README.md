# RuangBaca - Digital Library

A modern, lightweight, responsive public digital library catalog where readers can discover, search, and explore books across multiple categories (fiction, education, technology, history, science, self-development). The project also includes a demonstration admin dashboard for managing the catalog and microblog.

RuangBaca is a **book discovery catalog**, not a borrowing or lending system. Books cannot be downloaded from this site.

---

## Project Description

RuangBaca is built with **vanilla JavaScript (ES6+), HTML5, and CSS3**, with **Three.js** loaded from a CDN for the hero animation. There are no frameworks, no build step, and no npm installation required. The project is fully static and deploys to any static host.

The public website lets visitors browse a curated catalog, search by title/author/category, filter by category, and open a detail modal for each book. A microblog section surfaces announcements, new-collection drops, recommendations, and short articles.

The admin dashboard (in `admin.html`) provides a demonstration login, a dashboard overview, full CRUD for books, full CRUD for microblog posts, and a read-only category overview. All data is stored in the browser `localStorage`, so changes made in the admin dashboard appear immediately on the public catalog after a refresh.

---

## Project Structure

```
RuangBaca-Digital-Library/
├── index.html              # Public website
├── admin.html              # Admin dashboard
├── css/
│   ├── style.css           # Public site styles
│   └── admin.css           # Admin dashboard styles
├── js/
│   ├── storage.js          # localStorage wrapper + sample data seeding
│   ├── books.js            # Public catalog rendering, search, filter, details
│   ├── microblog.js        # Public microblog feed rendering
│   ├── main.js             # Nav, scroll motion, Three.js hero animation
│   └── admin.js            # Login, dashboard, book CRUD, microblog CRUD
├── assets/
│   └── images/             # SVG book cover images for sample data
├── README.md               # This file
├── vercel.json             # Vercel static config
├── netlify.toml            # Netlify static config + security headers
└── .nojekyll               # Disables Jekyll on GitHub Pages
```

---

## Main Features

### Public Website (`index.html`)

- **Sticky header** with logo, navigation, and a primary CTA.
- **Hero section** with a headline, subheadline, primary CTA, and a Three.js powered floating-book animation that responds to scroll and pointer movement (with graceful fallback when WebGL is unavailable or `prefers-reduced-motion` is enabled).
- **Book Catalog** with responsive grid, search by title/author/category, category filter (select + chips), sort by year/title, and a friendly empty state.
- **Book details modal** showing cover, title, author, category, year, and description.
- **Features** three-column bento grid.
- **About Us** with mission statement and a quote panel.
- **Social Proof** with three sample testimonials, clearly labelled as demonstration content.
- **Latest Updates / Microblog** feed showing the most recent posts, with a "Read more" modal.
- **Footer** with brand, navigation, contact, and copyright.
- **Back-to-top** button and scroll-reveal animations.

### Admin Dashboard (`admin.html`)

- **Demonstration login** with username and password.
- **Dashboard overview** showing total books, total categories, total posts, and recently added books.
- **Book Management** with full Create / Read / Update / Delete operations and confirmation dialogs before deletion.
- **Microblog Management** with full CRUD operations and confirmation dialogs.
- **Categories** read-only overview with book counts per category.
- **Toast notifications** for save/delete actions.
- **Reset Demo Data** button to restore the original sample data.

### Cross-cutting

- Data persists in `localStorage` across page refreshes.
- Changes made in the admin dashboard appear on the public catalog after refresh.
- Mobile responsive at every breakpoint.
- Respects `prefers-reduced-motion`.
- Semantic HTML5, accessible labels, keyboard-navigable cards and modals.

---

## How to Run Locally

Because the site uses only static files plus a CDN script, you can open `index.html` directly in a browser. However, some browsers restrict `localStorage` and module loading on the `file://` protocol, so a local static server is recommended.

### Option 1 - Python (already installed on macOS/Linux)

```bash
cd RuangBaca-Digital-Library
python3 -m http.server 8080
```

Then open <http://localhost:8080/> in your browser.

### Option 2 - Node.js

```bash
cd RuangBaca-Digital-Library
npx serve .
# or
npx http-server -p 8080
```

### Option 3 - VS Code

Install the **Live Server** extension, right-click `index.html`, and choose "Open with Live Server".

---

## How to Access the Admin Dashboard

1. Run the project locally (see above) or open the deployed site.
2. Navigate to `admin.html` (e.g. <http://localhost:8080/admin.html>).
3. Use the demonstration credentials below to sign in.

---

## Demonstration Login Credentials

```
Username: admin
Password: ruangbaca123
```

These credentials are hard-coded in `js/admin.js` and are visible to anyone who views the page source. **They are for demonstration only and are not secure.** Anyone can also open the browser console and read or modify the localStorage data directly.

---

## Deployment

The project is fully static. No build step is required. The same files deploy to Vercel, Netlify, and GitHub Pages without modification.

### Vercel

1. Push the project to a GitHub repository.
2. Go to <https://vercel.com> and click **Add New Project**.
3. Import the repository.
4. Vercel will detect the static config from `vercel.json`:
   - Framework Preset: **Other**
   - Build Command: (leave empty)
   - Output Directory: (leave empty, project root)
5. Click **Deploy**.

The included `vercel.json` enables `cleanUrls` so that `admin.html` is served at `/admin`.

### Netlify

1. Push the project to a GitHub repository.
2. Go to <https://app.netlify.com> and click **Add new site > Import an existing project**.
3. Choose the repository.
4. Netlify will read `netlify.toml`:
   - Build command: (none)
   - Publish directory: `.` (project root)
5. Click **Deploy site**.

The included `netlify.toml` adds basic security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

### GitHub Pages

1. Push the project to a GitHub repository. If you want the site at `https://username.github.io/repository-name/`, push to a repository named after your project (e.g. `RuangBaca-Digital-Library`).
2. In the repository, go to **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select the `main` (or `master`) branch and the `/ (root)` folder.
5. Click **Save**.
6. Wait a minute or two. Your site will be live at `https://<username>.github.io/<repository-name>/`.

The included `.nojekyll` file tells GitHub Pages to skip Jekyll processing so that files and folders starting with underscores (if any are added later) are served as-is. All asset paths in the HTML are relative (e.g. `css/style.css`, `js/main.js`), so the site works correctly under a repository subpath.

---

## Limitations of localStorage and Demo Authentication

This project uses the browser `localStorage` as its data store and a hard-coded username/password as its "authentication". Both are **demonstration features only** and have serious limitations:

- **localStorage is per-browser and per-device.** Data added in Chrome on your laptop does not appear in Firefox or on your phone. Clearing the browser data wipes everything.
- **localStorage is publicly readable.** Any JavaScript on the page (and anyone using the browser console) can read, modify, or delete the data. It is not suitable for sensitive information.
- **There is no server.** Without a backend, there is no way to share data between users, no audit trail, and no recovery if localStorage is cleared.
- **The login is not secure.** Credentials are hard-coded in client-side JavaScript, visible in the page source. Bypassing it is trivial. The 8-hour session expiry is a UX nicety, not a security control.
- **No HTTPS enforcement is done in code.** Use a host that enforces HTTPS (Vercel, Netlify, and GitHub Pages all do by default).

For any production deployment, replace `localStorage` with a real database, replace the demo login with a proper backend authentication system (hashed passwords, server-side sessions or signed tokens, CSRF protection), and serve everything over HTTPS.

---

## Tech Stack

- **Vanilla JavaScript (ES6+)** - no frameworks, no build step, no npm install.
- **HTML5** - semantic markup.
- **CSS3** - custom properties, grid, flexbox, container queries not required.
- **Three.js r128** - loaded from `cdnjs` via a single `<script>` tag in `index.html`.
- **Google Fonts** - Playfair Display (headings) and Inter (body).

---

## Browser Support

Tested in current versions of Chrome, Firefox, Safari, and Edge. The Three.js animation requires WebGL, which is available in all modern browsers. If WebGL is unavailable, the hero canvas is hidden and the static book mockup remains visible. The site is fully functional with JavaScript enabled; `prefers-reduced-motion` disables animations.

---

## License

This project is provided as-is for demonstration and educational purposes. Book titles and author names referenced in the sample data are factual references to published works; descriptions are original summaries written for this demo. Cover images are generated SVG placeholders, not the actual published covers.
