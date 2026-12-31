# 2026.exe — Beyond the Code

An interactive personal archive documenting a year of building, learning, competing and growing. Created for the DEV New Year Challenge by Chetan Pandey, a B.Tech student at NIAT, Panipat, India.

## About the project

This is a digital time capsule of projects, open-source contributions, competitions and sport. The timeline follows the entry order in `data.json`, displays dates when supplied, and opens each chapter to show its story and available evidence.

## Why I built it

I wanted a place to look back at the experiences behind the year’s work, including team projects and contributions that did not merge. The archive also makes room for cricket and leadership beyond the classroom.

## Features

- Category filters and expandable archive entries
- Evidence links and optional local image galleries
- Keyboard accessible image viewer with Escape and focus return
- Responsive layouts and reduced-motion support
- Reflections and a letter to 2027

## Technologies used

HTML, CSS, JavaScript and JSON. The site uses browser features and has no framework, database or build step.

## Archive categories

- Projects
- Competitions
- Open source
- Sport & leadership

## Local development

Open a terminal in the repository directory, then start a local server.

```sh
python -m http.server 8000
```

On Windows, `py -m http.server 8000` can be used if the Python launcher is installed. On systems where Python 3 is named `python3`, use `python3 -m http.server 8000`.

Open [http://localhost:8000/](http://localhost:8000/). Stop the server with Ctrl+C. Opening `index.html` directly from the filesystem may prevent the browser from loading `data.json`.

## GitHub Pages deployment

When the repository is ready to publish, open **Settings → Pages** in GitHub. Under **Build and deployment**, choose **Deploy from a branch**, select the branch containing these files and the root folder, then save. GitHub will show the published URL when deployment finishes.

The HTML, stylesheet, script, JSON and media use relative paths so the site can run under a repository URL. No deployment has been performed as part of this work.

## Project structure

```text
index.html
style.css
script.js
data.json
README.md
assets/
  images/
  certificates/
```

Archive content lives in `data.json`. Each entry can contain an array of media objects with a relative `src`, descriptive `alt`, and `caption`. Planned files have `"available": false` and are not displayed or requested. After adding an original file, update its alt text and caption to match the actual image, then set `available` to `true`.

Crop or redact the email address in the original FormCraft screenshot before saving it in the repository. Keep certificate and trophy lettering intact in the other images. Do not enable media until the corresponding real file is ready.

## Author

Chetan Pandey · B.Tech student · NIAT, Panipat, India
