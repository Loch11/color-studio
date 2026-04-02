# COLOUR STUDIO

A black-and-white colour harmony generator. Pick any colour via the interactive wheel, hex, RGB, or CMYK — and instantly see recommended palettes across seven harmony modes.

---

## STEP 1 — INSTALL PREREQUISITES

You need three things installed before you start:

### Node.js
1. Go to https://nodejs.org
2. Download the **LTS** version (e.g. 20.x)
3. Run the installer
4. Verify: open a terminal and run `node -v` — you should see a version number

### Git
1. Go to https://git-scm.com/downloads
2. Download for your OS and install
3. Verify: `git --version`

### Visual Studio Code
1. Go to https://code.visualstudio.com
2. Download and install
3. Open VS Code

---

## STEP 2 — OPEN THE PROJECT IN VS CODE

1. Unzip `colour-studio.zip` somewhere on your computer (e.g. your Desktop)
2. Open VS Code
3. Go to **File → Open Folder**
4. Select the `colour-studio` folder
5. Open the integrated terminal: **Terminal → New Terminal**

---

## STEP 3 — INSTALL DEPENDENCIES & RUN LOCALLY

In the VS Code terminal:

```bash
npm install
npm run dev
```

Open your browser to **http://localhost:5173** — you should see the app running.

To stop the dev server: press `Ctrl + C` in the terminal.

---

## STEP 4 — CREATE A GITHUB REPOSITORY

1. Go to https://github.com and sign in (or create a free account)
2. Click the **+** button (top right) → **New repository**
3. Name it: `colour-studio`
4. Keep it **Public** (required for free Vercel deploys) or Private
5. Do NOT check "Add README" — we already have one
6. Click **Create repository**
7. Copy the repository URL — it looks like:
   `https://github.com/YOUR_USERNAME/colour-studio.git`

---

## STEP 5 — PUSH YOUR CODE TO GITHUB

In the VS Code terminal (make sure you're in the `colour-studio` folder):

```bash
git init
git add .
git commit -m "Initial commit — Colour Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/colour-studio.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

You'll be prompted to log in to GitHub — follow the prompts.

After this, refresh your GitHub repo page — you should see all your files.

---

## STEP 6 — DEPLOY TO VERCEL

1. Go to https://vercel.com and click **Sign Up**
2. Choose **Continue with GitHub** and authorise Vercel
3. Click **Add New → Project**
4. Find `colour-studio` in the list and click **Import**
5. Vercel will auto-detect it as a **Vite** project — no config needed
6. Click **Deploy**

Your app will be live in about 30 seconds at a URL like:
`https://colour-studio-yourname.vercel.app`

---

## STEP 7 — AUTOMATIC DEPLOYS (BONUS)

Every time you push changes to GitHub, Vercel automatically redeploys:

```bash
# Make a change, then:
git add .
git commit -m "Your change description"
git push
```

Vercel picks it up within seconds.

---

## RECOMMENDED VS CODE EXTENSIONS

Install these for a better development experience:

- **ES7+ React/Redux/React-Native snippets** — React shortcuts
- **Prettier - Code formatter** — auto-format on save
- **GitLens** — see git history inline

Install via the Extensions panel (Ctrl+Shift+X / Cmd+Shift+X).

---

## PROJECT STRUCTURE

```
colour-studio/
├── public/
│   └── favicon.svg          ← colourful 4-square icon
├── src/
│   ├── App.jsx              ← main UI and layout
│   ├── ColorWheel.jsx       ← interactive canvas wheel
│   ├── SwatchCard.jsx       ← individual palette card
│   ├── colorUtils.js        ← HSL/RGB/HEX/CMYK conversions + harmony logic
│   ├── index.css            ← global reset and CSS variables
│   └── main.jsx             ← React entry point
├── index.html               ← HTML shell + Google Fonts
├── package.json             ← dependencies
├── vite.config.js           ← Vite config
└── README.md                ← this file
```

---

## BUILD FOR PRODUCTION MANUALLY

```bash
npm run build
```

Output goes to `dist/` — a folder of static files you can host anywhere.

---

## TROUBLESHOOTING

**`npm install` fails:** Make sure Node.js is installed. Run `node -v` to confirm.

**Port 5173 already in use:** Run `npm run dev -- --port 3000` to use port 3000.

**Git push asks for password:** GitHub no longer accepts passwords — use a Personal Access Token or install **GitHub CLI** (`gh auth login`).

**Vercel build fails:** Check that your repo has `package.json` and `vite.config.js` at the root level (not inside a subfolder).
