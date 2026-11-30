# MedWards demo · by Zapwards

An interactive, clickable demo of **MedWards**, the medical sales management system by Zapwards. It covers two portals:

- **Sales rep portal**: GPS check-in, daily visit reports, weekly plan, territory and contacts, tasks, proposals, commissions, performance and notifications.
- **Sales coordinator portal**: unit dashboard, sales rep performance, reports with comments, weekly plans, territory assignment (governorate → area → hospital), hospitals database, proposal upload and task assignment.

Both portals work on laptop (sidebar layout) and phone (bottom navigation), in **English and Arabic** (Arabic switches the whole layout to right-to-left).

> All hospitals, people and figures are **fictional sample data**. Nothing is sent to a server. Each visitor's changes are saved only in their own browser, and the **Reset demo** button at the top restores the original data.

## What to try

1. Open the demo and choose **Sales rep**.
2. Tap **Check in with GPS**. Use the demo controls to try both outcomes: *At the hospital* and *Outside the zone*.
3. Once verified, write the visit report and submit it.
4. Click **Switch role** → **Sales coordinator**, open **Reports** and add a comment on that report.
5. Assign a task or upload a proposal, then switch back to the rep. The rep gets a notification, and the task or proposal appears in their lists.

## Run it on your computer

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Deploy on Vercel

1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New… → Project** and import this repository (`Medwards-ui`).
3. Vercel detects **Vite** automatically. Keep the defaults: build command `npm run build`, output directory `dist`.
4. Click **Deploy**. After about a minute you get a link like `medwards-ui.vercel.app` to share with customers.
5. Optional: under **Settings → Domains**, add your own address, for example `demo.zapwards.com`.

Every push to the main branch redeploys the demo automatically. `vercel.json` already routes every page address to the app, so links such as `/coordinator/reports` open directly.

## Project structure

```
src/
  data.js          Fictional sample data (hospitals, reps, reports, proposals, tasks, plans)
  store.jsx        Shared demo state, saved in the browser, with reset
  i18n.js          English and Arabic text
  styles.css       MedWards design tokens and layout (laptop + phone, LTR + RTL)
  components/      Layout shell (sidebar, bottom navigation) and UI building blocks
  pages/rep/       Sales rep portal screens
  pages/coord/     Sales coordinator portal screens
```

The two `.html` files in the root are earlier design exports and are not part of the demo build.

## Changing the sample data

Edit `src/data.js` to change hospitals, reps, numbers or names. After a change to the data, raise `version` in `seed()` and the matching check in `store.jsx` so visitors' browsers load the new data instead of their saved copy.
