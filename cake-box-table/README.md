# Cake Box Konnakkad, concept two: the table

A second design, separate from `../cake-box`. Static pages, no build step: `python3 -m http.server -d cake-box-table`.

Everything is seen from directly above. The home page is one long table and scrolling moves a camera over it.
Cakes are cut-out overhead photos; a slice is the same photo clipped to a wedge (`cutInto` and `oneSlice` in `js/main.js`).
Each page has its own tablecloth colour (`--cloth` in `css/style.css`).
Orders are copied to the clipboard and sent in the Instagram chat.
