# Amit Roy Portfolio

A single-page developer portfolio: hero, featured projects, stack and experience, and a contact form. Plain HTML, CSS and JavaScript with no build step and no dependencies. Fonts (Inter, JetBrains Mono) load from Google Fonts.

## Structure

```
amit-roy-portfolio/
├── index.html    page markup (semantic sections: hero, projects, stack, contact)
├── styles.css    design tokens (light and dark), layout, components
├── script.js     theme toggle, hero network graph, spotlight and tilt on cards, copy-to-clipboard, scroll reveal, nav highlight, form validation
├── assets/       put images, a resume PDF, favicon here
└── README.md
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Edit your content

- **Projects:** each `<article class="card">` in `index.html`. Update the demo and source links. The "Source Code" buttons currently point to the GitHub profile; replace them with the repo URLs.
- **Colors and fonts:** the tokens at the top of `styles.css` (`:root`, plus the two dark blocks).
- **Resume download:** add `assets/Amit_Roy_Resume.pdf`, then change the "Contact / Resume" button in the hero, or add a link in the contact section.
- **Contact form:** the form has no backend, so it prepares a message to copy or open in the mail app. To receive messages directly, point it at a form service (Formspree, Netlify Forms, or your own API) inside the `submit` handler in `script.js`.

## Deploy

Any static host works: GitHub Pages, Netlify, Vercel or Cloudflare Pages. Publish the folder root with no build command.

For GitHub Pages: push the folder to a repository, then set Settings > Pages > Deploy from branch > `main` / root.

## Notes

- Demos are hosted on a free Render tier, so the first request can take about a minute while the service wakes up.
- Accessibility: skip link, visible keyboard focus, labelled form fields with live error messages, and `prefers-reduced-motion` support.
