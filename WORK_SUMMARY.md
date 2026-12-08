# Work Summary: KK Singh Portfolio Website

**Website:** https://kksir-portfolio.vercel.app (portfolio of Dr. Koushlendra Kumar Singh, CSE, NIT Jamshedpur)
**Main repository:** [paladarsh280/kksir-portfolio](https://github.com/paladarsh280/kksir-portfolio), maintained by Adarsh (paladarsh280)
**Contributor:** LEVELUPCODER, working from the fork [LEVELUPCODER/kksir-portfolio-fork](https://github.com/LEVELUPCODER/kksir-portfolio-fork)
**Period:** 7–8 December 2026
**Status:** 11 pull requests open, none merged yet

---

## 1. Overview

The site is built with Next.js 15, React 19, Tailwind CSS, MongoDB, NextAuth (admin login) and Cloudflare R2 (uploads), and is hosted on Vercel.

Every change was made in a fork and sent to the main repository as a **pull request (PR)**, one PR per topic, so the maintainer can review, test and merge each one separately. Nothing reaches the live site until the maintainer merges it.

The work falls into three groups:

| Group | What | PRs |
|---|---|---|
| **New features** | Rich text editor for the bio, login page redesign with "Remember me", MVI LAB link, favicon | #1, #5, #6, #11 |
| **Bug fixes** | Publications page showing no papers, autosave losing edits, page titles and sitemap, footer and text fixes | #2, #8, #9, #10, #11 |
| **Security** | Unprotected admin APIs, private meeting requests, unsafe HTML, unused code | #3, #4, #7 |

---

## 2. Setup work

- **Dependencies installed** and the dev server run locally (`npm run dev`, http://localhost:3000).
- **Git workflow set up:**
  - `origin` is the fork (LEVELUPCODER/kksir-portfolio-fork), where branches are pushed.
  - `upstream` is the main repository (paladarsh280/kksir-portfolio), where PRs are opened.
  - Each change gets its own branch from `upstream/main`.
  - A private copy of the repository was made early on, then deleted once the fork workflow was in place.
- **`.env.local` created** for local development (git-ignored, never committed):
  - set: `ADMIN_USER`, `ADMIN_PASS`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_BASE_URL`;
  - still empty: `MONGODB_URI` and the R2 keys. Until the database connection string is added, the local site can't show real data or log in to the admin panel.

---

## 3. All pull requests at a glance

| PR | Title | Type | Notes |
|---|---|---|---|
| [#1](https://github.com/paladarsh280/kksir-portfolio/pull/1) | Rich text editor for the home page bio + paragraph fix | Feature + fix | |
| [#2](https://github.com/paladarsh280/kksir-portfolio/pull/2) | Fix admin profile autosave losing edits | Fix | |
| [#3](https://github.com/paladarsh280/kksir-portfolio/pull/3) | Sanitize HTML from the NIT JSR API before rendering | Security | Depends on #1 |
| [#4](https://github.com/paladarsh280/kksir-portfolio/pull/4) | Remove unused `src/utils/security.js` | Cleanup | |
| [#5](https://github.com/paladarsh280/kksir-portfolio/pull/5) | Redesign admin login (glassmorphism), show/hide password, Remember me | Feature | Changes login sessions; review carefully |
| [#6](https://github.com/paladarsh280/kksir-portfolio/pull/6) | Link MVI LAB in the header to mvilab.in | Feature | |
| [#7](https://github.com/paladarsh280/kksir-portfolio/pull/7) | Require admin login for all content writes; fix meeting request access | **Security (urgent)** | |
| [#8](https://github.com/paladarsh280/kksir-portfolio/pull/8) | Fix publication page titles and the localhost sitemap | Fix (SEO) | |
| [#9](https://github.com/paladarsh280/kksir-portfolio/pull/9) | Footer: real phone number, remove fake links; small text fixes | Fix | |
| [#10](https://github.com/paladarsh280/kksir-portfolio/pull/10) | Fix Publications showing no papers, and 4 other empty pages | **Fix (urgent)** | Small conflict with #3 |
| [#11](https://github.com/paladarsh280/kksir-portfolio/pull/11) | Add a favicon; remove placeholder text from the header | Feature + fix | Depends on #6 |

---

## 4. Details of each pull request

### PR #1: Rich text editor for the bio + paragraph fix

**Problems:**
- The home page bio was shown as one block of text. The blank lines between its paragraphs disappeared because the whole bio sat inside a single `<p>` tag.
- The admin could only type plain text into the bio.

**What changed:**
- **Paragraphs:** the bio now shows its 5 separate paragraphs.
- **New editor** (Admin → Personal Information → Bio), with a toolbar for:
  - bold, italic, underline (Ctrl+B / Ctrl+I / Ctrl+U) and highlight;
  - four text sizes: Small, Normal, Large, Extra large;
  - 10 fonts: Merriweather, Lora, Playfair Display, Crimson Text, Georgia, Open Sans, Roboto, Montserrat, Poppins, Dancing Script;
  - alignment: left, centre, right and justify. **Ctrl+J** justifies the text, as in WordPad;
  - clear formatting, undo and redo.
- It autosaves 2 seconds after typing stops, like the other fields.
- **Safety:** the bio is saved as a small, fixed set of HTML tags. The home page cleans it with DOMPurify before showing it, so scripts and other harmful code can never run.
- **No data migration needed:** the existing plain-text bio keeps working and only becomes formatted once the admin edits it.
- **New libraries:** TipTap (the editor) and DOMPurify (the HTML cleaner). One type package was pinned to fix an `npm install` error (ERESOLVE).

**Files:**
- new: `BioEditor.jsx`, `bioEditorExtensions.js`, `richText.js`;
- changed: `BasicDetails.jsx`, `page.jsx`, `globals.css`, `package.json`, lockfile.

**Testing:**
- The production build passes.
- 66 automated checks ran the real editor against the live bio: every format, size, font and alignment, Ctrl+J, saved text reopening unchanged, and 13 kinds of harmful markup being removed.

### PR #2: Admin autosave losing edits

**Problems:**
- All profile fields shared one autosave timer. Editing a second field within 2 seconds cancelled the first field's save, and the admin wasn't told.
- After each save, the form reloaded every field from the server, which wiped text in other fields that hadn't saved yet.

**What changed:**
- Each field has its own autosave timer.
- Fields with unsaved edits keep what the admin typed.

**Files:** `BasicDetails.jsx`.

**Testing:** the same 10 checks ran in a simulated browser against both the old code and the new code. The old code lost or wiped edits in 3 of them; the new code passes all 10.

### PR #3: Unsafe HTML from the NIT JSR website (security)

**Problem:** publication abstracts and the responsibilities list come from the NIT Jamshedpur website's API, and were inserted into the page as raw HTML. If that API were ever compromised, harmful scripts would run on this site (cross-site scripting, XSS).

**What changed:**
- A new cleaner, `sanitizeExternalHtml`, is used in all 5 places.
- It keeps normal formatting: paragraphs, bold, lists, tables, and `http(s)`/`mailto` links.
- It removes scripts, event handlers, iframes, forms, dangerous links and copied inline styles.

**Files:** new `src/utils/sanitizeHtml.js`, plus 5 page components.

**Testing:**
- The live NIT JSR data looks the same after cleaning.
- 14 attack examples were all blocked.

**Note:** built on #1, because both add the DOMPurify library. **Merge #1 first.**

### PR #4: Remove unused `security.js`

**What changed:** deleted `src/utils/security.js`. No file imported it.

### PR #5: Admin login page redesign

**What changed:**
- **New look:**
  - a "glassmorphism" design, with a frosted-glass card on a blue-to-purple background;
  - soft colour glows that drift slowly, and stay still for visitors whose system asks for reduced motion;
  - labels in light cyan (#67E8F9).
- **Show/hide password:** an eye button in the password field.
- **Wrong password:**
  - a large red error message that shakes on every failed attempt;
  - both fields are outlined in red;
  - screen readers announce the error.
- **"Signing in…":** a spinner, and the button is disabled so the form can't be sent twice.
- **"Remember me":**
  - unticked, a login lasts 1 day, as before;
  - ticked, it lasts 30 days.
- **Also:**
  - a "Back to website" link;
  - browser autofill no longer turns the fields yellow;
  - password managers fill the fields correctly.

**Files:**
- `login/page.jsx`;
- new `login/login.css`;
- `api/auth/[...nextauth]/route.js`, which gives each login its own lifetime.

**Testing:**
- 19 end-to-end checks of login lifetimes, including expired logins being refused.
- 31 checks of the page's behaviour in a simulated browser.

### PR #6: MVI LAB link in the header

**What changed:** wherever a header designation mentions "MVI LAB" (in any capitalisation or spacing), those words link to https://mvilab.in/. The link opens in a new tab and has a small external-link icon.

**Files:** `components/Header.jsx`.

**Testing:** checked with the live profile and 8 variations of the text.

### PR #7: Unprotected admin APIs and meeting requests (security, urgent)

These problems came from a check of the whole site.

**Problems:**
1. **Content could be changed without logging in.** Funded projects, photo events and video events, plus one font-migration route, accepted changes from anyone. The login check matched route names by prefix, so `/api/photos` didn't cover `/api/photo-events`, and funded projects were missing from the list.
2. **Meeting requests were public.** Anyone could read every visitor's meeting request, including names, emails and messages.
3. **The "Request a Meeting" form never worked for visitors.** Submitting required the admin login, so it always failed.

**What changed:**
- All content changes now require the admin login.
- Meeting requests can be submitted by anyone, but only the admin can read, change or delete them.
- Submissions are checked: required fields, length limits, email format, a valid date and clean data.
- The Contact page shows the reason when a submission is rejected.

**Files:** `middleware.js`, `api/meeting-requests/route.js`, `pages/Contact/page.jsx`.

**Testing:**
- 82 route checks, logged out and logged in.
- 6 tests of invalid meeting submissions, including an injection attempt.

### PR #8: Page titles and sitemap (SEO)

**Problems:**
- All 91 publication pages had the same title, "Research Paper". That is the title Google and link previews show.
- `sitemap.xml` listed `http://localhost:3000` addresses and no papers.

**Cause:** both fetched the site's own API through an address that isn't set on Vercel, so the request went to "localhost" and failed.

**What changed:**
- Publication pages read the paper straight from the database, so each page gets its real title and description.
- The sitemap lists every paper at the real site address.
- The sitemap updates daily.
- The sitemap now includes Funded Projects instead of the always-empty Projects page.

**Files:**
- new `src/utils/siteUrl.js`;
- `ResearchPublications/[id]/layout.jsx`;
- `sitemap.js`.

**Testing:** a production build set up like Vercel. Real titles appeared, and the sitemap listed real addresses.

### PR #9: Footer and text fixes

**Problems:**
- The footer phone showed the placeholder "(+91) XXX-XXXX-XXXX".
- The Twitter and GitHub buttons linked to fake accounts (`twitter.com/professor`, `github.com/professor`).
- The footer read "KK singh" instead of "KK Singh".
- On the home page, the phone was shown with no space ("(+91)9102197734").
- A home page fallback text said "Your Name Here" where a designation belongs.
- 67 lines of old, commented-out code were left in the students API.

**What changed:**
- **Footer:**
  - shows the real phone number (hidden if none is set);
  - the fake Twitter and GitHub buttons are removed, and LinkedIn only shows when a link is set;
  - icon buttons have labels for screen readers;
  - the name reads "KK Singh".
- **Home page:** the phone reads "(+91) 9102197734", and the fallback reads "Your Designation Here".
- **Students API:** the old commented-out code is removed.
- **Phone formatting:** the new helper handles numbers typed with or without "+91". His number itself starts with "91", and an early version wrongly removed those digits; the tests caught this and it was fixed.

**Files:** new `src/utils/phone.js`, `Footer.jsx`, `page.jsx`, `api/students/[id]/route.js`.

**Testing:** 24 checks, using the live profile and 12 phone formats.

### PR #10: Publications page showing no papers (urgent)

**Problem:**
- On the live site, the Publications page says "No Publications Found" and shows **none of the 91 uploaded papers**.
- Four more pages are also empty:

  | Page | Message shown |
  |---|---|
  | Teachings | "No Courses Found" |
  | Responsibilities | "No Responsibilities Found" |
  | Research Area | "No research areas found" |
  | Contact | "Contact Information Not Available" |

**Cause:**
- These pages load data from the NIT Jamshedpur website straight from the visitor's browser. NIT JSR's server doesn't give other websites permission to read its data (no CORS header), so browsers block the request.
- The Publications page only checked whether the NIT JSR list was empty. So when that request failed, it also hid all the uploaded papers, which had loaded fine.

**What changed:**
- **New server route `/api/nitjsr/...`:** the site's own server fetches the NIT JSR data, because the browser block doesn't apply to servers.
  - Only 6 specific kinds of data can be fetched through it.
  - Results are kept for an hour.
  - Publication details are fetched on the server too, so the browser makes 1 request instead of 38.
- **The 5 pages** use the new route.
- **Publications page:**
  - "No Publications Found" now shows only if both lists are empty.
  - **Duplicates removed:**
    - 34 of the 37 NIT JSR papers were also uploaded. For those, only the uploaded copy shows, because it has a "Read Full Details" page.
    - NIT JSR's own repeated entries are removed too.
  - **Book Chapters tab:** added back, but shown only when NIT JSR has chapters that aren't already uploaded.

**Files:**
- new `api/nitjsr/[resource]/route.js`;
- the 5 page files;
- 4 publication list components.

**Testing** (in a real browser, Edge, with a test database holding all 91 live papers):
- **Normal case:** the Publications tabs show 39 journal papers, 48 conference papers and 7 books (4 uploaded + 3 only on NIT JSR), with no duplicates. All 91 papers have a details link.
- **Uploaded papers failing to load:** the NIT JSR papers still show, with their abstracts.
- **The other 4 pages:** they show their data, with no errors.

### PR #11: Favicon and header placeholders

**Problems:**
- The site had no favicon, so browser tabs showed a blank icon.
- Empty header lines showed "Your Designation Here".
- If the profile failed to load, the site showed a made-up profile: "Professor Name" with professor@university.edu.

**What changed:**
- **New favicon:** "KK" in white on the header's teal gradient, as an SVG for modern browsers plus a `favicon.ico` at 16, 32 and 48 px.
- **Header:** empty designation lines are hidden.
- **Fallback profile:** if the profile can't be loaded, the site now shows his real name, "Computer Science & Engineering, NIT Jamshedpur" and his NIT JSR email.

**Files:**
- new `src/app/icon.svg`, `src/app/favicon.ico` and `src/utils/defaultProfile.js`;
- changed `Header.jsx`, `Provider.jsx` and `api/getAllData/route.js`.

**Testing:**
- 13 header checks.
- A browser check with no database: his real name showed, with no placeholder text.

**Note:** built on #6. **Merge #6 first.**

---

## 5. Merge order

Most PRs are independent and can be merged in any order. The exceptions:

| Rule | Why |
|---|---|
| **#1 before #3** | #3 is built on #1 (both add DOMPurify) |
| **#6 before #11** | #11 is built on #6 (both change the header) |
| **#3 and #10** | One small conflict in `BookChapters.jsx`. Whichever is merged second will be updated so it merges cleanly. |

**Suggested priority:**
1. **#10**: the Publications page and 4 other pages are empty on the live site.
2. **#7**: some site content can currently be changed by anyone.
3. **#1, then #3**: the bio editor, then the HTML safety fix.
4. The rest, in any order.

**Vercel previews:** each PR has a Vercel comment asking a member of the maintainer's team to authorise a preview deployment. Approving it gives a test link for each PR before merging.

---

## 6. Problems found in the site check, and where each is fixed

| # | Problem | Fixed in |
|---|---|---|
| 1 | Funded projects, photo/video events and font migration could be changed without login | #7 |
| 2 | Visitors' meeting requests publicly readable | #7 |
| 3 | Visitors could not submit meeting requests | #7 |
| 4 | All publication pages titled "Research Paper"; sitemap pointed to localhost | #8 |
| 5 | Footer phone placeholder "XXX-XXXX-XXXX" | #9 |
| 6 | Fake Twitter and GitHub links in the footer | #9 |
| 7 | "(+91)" with no space before the number | #9 |
| 8 | "Your Name Here" used as a designation placeholder | #9 |
| 9 | "KK singh" capitalisation | #9 |
| 10 | Empty Projects page in the sitemap; Funded Projects missing | #8 |
| 11 | Dead commented-out code in the students API | #9 |
| 12 | Publications page showing no papers; 4 other pages empty | #10 |
| 13 | No favicon | #11 |
| 14 | Placeholder text in the header | #11 |

---

## 7. Not done yet / open items

- **Placeholders in the home page info card:** "Your Designation Here", "contact@example.com" and "XXXXXXXXXX" appear there if the profile fails to load. This is best fixed after #9 is merged, since it changes the same lines.
- **Admin dashboard not tested end to end:** the bio editor (#1) and autosave fix (#2) need the production database and login. Please save a formatted bio from the real dashboard once after merging.
- **Local database:** `MONGODB_URI` in `.env.local` is still empty.
- **Local build limits:**
  - The project is on drive E:, which uses the exFAT file system, and `next build` fails there. Production builds were tested on a copy on drive C: instead. This doesn't affect Vercel.
  - The computer has little free memory, so a full production build can crash. Some later changes (#10, #11) were tested on the dev server with a real browser instead.

---

## 8. After merging: quick checks on the live site

- [ ] **Publications:** papers are listed on all tabs, and "Read Full Details" opens a paper (#10)
- [ ] **Teachings, Responsibilities, Research Area, Contact:** each shows its content (#10)
- [ ] **Contact:** "Request a Meeting" can be submitted while logged out (#7)
- [ ] **Bio:** the home page bio shows separate paragraphs, and the dashboard editor saves formatting (#1)
- [ ] **Admin login:** the new design, the eye button, the red error on a wrong password, and Remember me (#5)
- [ ] **Header:** "MVI LAB" links to mvilab.in (#6), and the "KK" icon shows in the browser tab (#11)
- [ ] **Footer:** shows the real phone number, with no Twitter/GitHub buttons (#9)
- [ ] **Search and previews:** a publication's browser tab shows its real title, and `/sitemap.xml` lists the real site address (#8)
