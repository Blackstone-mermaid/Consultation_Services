# Forma Consulting website

A single-page marketing site for a fictional business/management consulting firm,
built for a practical screening task. Tech: HTML5, CSS3, vanilla JavaScript.
No frameworks, no build step, no cost.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

then visit http://localhost:8000

## What's on the page

- Responsive hero with scroll animations
- About / services / case studies sections
- Client intake form with validation

## Client intake form

The built-in form validates input but does **not** send anything — submissions
are kept only in the browser tab's session storage. To receive real inquiries
for ₹0, embed a free Tally.so form:

1. Create a form at https://tally.so (fields: name, email, phone, area of
   interest, preferred date, budget, description) and publish it.
2. Open **Share → Embed** and copy the `https://tally.so/embed/...` URL.
3. Paste it in `js/script.js`:

   ```js
   const CONFIG = { tallyUrl: 'https://tally.so/embed/yourFormId' };
   ```

4. Reload — the Tally form replaces the demo form automatically.

## Publish on GitHub Pages (free)

1. Create a public repository on github.com (no README needed).
2. Upload everything in this folder, or:

   ```
   git init
   git add .
   git commit -m "Forma Consulting website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/REPO.git
   git push -u origin main
   ```

3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)`.
4. Site goes live at `https://YOUR-USERNAME.github.io/REPO/` in a minute or two.

## Editing

- Copy and headings: `index.html`
- Case study pop-ups: `PROJECTS` in `js/script.js`
- Colours: `:root` block in `css/style.css`
- Contact email and social links: footer in `index.html`
