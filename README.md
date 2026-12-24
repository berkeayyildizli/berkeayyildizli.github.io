# berkeayyildizli.github.io

My personal site: https://berkeayyildizli.github.io

Plain HTML, CSS and JavaScript. No build step and no dependencies, so GitHub Pages serves the files as they are.

| File | What it holds |
| --- | --- |
| `index.html` | The English text: about, work, education, research, projects, contact |
| `js/lang.js` | The Turkish text and the TR/EN switch |
| `css/style.css` | Layout and the day and night colours (at the top, in `:root`) |
| `js/scene.js` | The landing scene: the gulls, the Bosphorus, the sun and the moon |
| `js/page.js` | Header, current section, line drawings |
| `assets/` | CV, font (Gabarito, SIL Open Font License), icon, share image |

## Changing something

- **Text:** edit the English in `index.html` and the Turkish in `js/lang.js`. Each pair shares a `data-t` name.
- **Link in Turkish:** https://berkeayyildizli.github.io/?lang=tr
- **CV:** replace `assets/berke-ayyildizli-cv.pdf`, keeping the file name.
- **Preview:** run `python3 -m http.server` in this folder and open http://localhost:8000.
