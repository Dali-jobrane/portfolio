# Mohamed Ali Jobrane, portfolio

Live at https://m-jobrane.site

One long street wall, drawn in WebGL. The name is painted on it with a brush, every project is a patch of rolled paint with posters pasted over it, and walking from one end to the other takes the light from morning to night.

No build step: edit the files and push to `main`, GitHub Pages serves them.

| File | What it holds |
| --- | --- |
| `js/data.js` | contacts, projects, services and every sentence in Arabic, French and English |
| `js/wall.js` | layout, camera, daylight, opening and tearing posters, painting |
| `js/gl.js` | the shaders: plaster, rolled paint, brush lettering, paper |
| `js/art.js` | titles, stickers, the flyer and the visitor's brand posters |
| `js/cat.js` | the cat |
| `js/main.js` | menu, languages, viewer buttons, plain version |
| `p/`, `p/s/` | posters, full size and small |
| `t/` | brush lettering and palm shadows |

To change a contact, edit `CONTACT` at the top of `js/data.js`. A filled value adds a strip to the flyer.

To add a poster: put the picture in `p/` (up to 1800 px) and a copy in `p/s/` (up to 760 px), add its width divided by height to `RATIO`, then name it in the project's `shots`. Add it to `wide.posters` and `tall.posters` to paste it on the wall too.

Browsers without WebGL, search engines and screen readers get the same content as a plain page. `?flat` shows it.

## The cat's tour

`js/tour.js` asks the visitor at the door (once per visit), then walks the cat along the wall. Add `?tour` to the address to see the question again.

- What it says is in `TOUR` at the end of `js/data.js`, with the length of each recording in seconds.
- The voice is in `v/` (`language-stop.mp3`). It is an AI voice, made with Supertonic 3 (natural male voice, no effects on the pitch). Changing a sentence changes the bubble only: the recording has to be made again.
