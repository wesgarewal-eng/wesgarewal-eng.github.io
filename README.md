# WellFrame's personal website

A quiet, dark portfolio inspired by minimal interaction-design sites. Built with HTML, CSS, and vanilla JavaScript; hosted on GitHub Pages.

## Adding projects

**No code changes are needed for normal projects.** Create a public repository on your GitHub account and it will automatically appear in the website slider.

For the best result, give every repository:

- A clear name.
- A useful description on GitHub.
- A primary language (detected automatically from its files).

The website repository itself and forked repositories are excluded. If GitHub cannot be reached, the site displays the saved fallback project in `app.js`.

## Featuring a project first

Open `app.js` and edit:

```js
const PROJECT_ORDER = ['govee_mcp'];
```

Add exact repository names in your preferred order:

```js
const PROJECT_ORDER = ['govee_mcp', 'my-new-project'];
```

Repositories not listed here appear afterward, sorted by recent activity.

## Editing the site

- Text and links: `index.html`
- Colors and layout: `styles.css`
- Project loading and slider: `app.js`

## Local preview

Run this command in the project folder:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. A local server is recommended because the site requests your repository list from GitHub.

## Publishing

Commit and push changes to `main`. GitHub Pages will update the site automatically.
