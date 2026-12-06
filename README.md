# Emergency ID Card Maker

A small offline page that turns your medical details into a wallet card and a lock-screen wallpaper. No installs, no accounts, no internet.

## Run it in VS Code

1. Install Visual Studio Code if you don't have it (code.visualstudio.com).
2. Unzip `emergency-card.zip`. On Windows: right-click > Extract All.
3. In VS Code choose **File > Open Folder** and pick the `emergency-card` folder.
4. Double-click `index.html` in your file manager to open it in Chrome or Edge. That's all.
5. Optional, for auto-refresh while editing: open Extensions (Ctrl+Shift+X), install **Live Server**, then right-click `index.html` > **Open with Live Server**. (Installing needs internet once.)

## Use it

1. Fill in the three steps. The preview updates as you type.
2. Read the yellow box. It points out missing or odd details.
3. **Print wallet card**: set scale to **100%** (not "Fit to page"). Cut around both halves, fold, and laminate.
4. **Save wallpaper**: send the PNG to your phone and set it as the lock screen. Check that the clock and notifications don't cover anything.

## Build it yourself, step by step

Create a folder, open it in VS Code, and add the files in this order. Save and refresh the browser after each one.

| Step | File | What it does | Check |
|---|---|---|---|
| 1 | `index.html` | The three-step form and preview canvases | Fields appear (unstyled) |
| 2 | `styles.css` | High-contrast screen design | Two columns on a wide screen |
| 3 | `card-renderer.js` | Draws the cards on HTML5 Canvas and shrinks text to fit | No change yet |
| 4 | `app.js` | Live preview, card check, saving, exports | Typing updates the cards |
| 5 | `print.css` | Prints only the card, at 85.6 x 54 mm | Ctrl+P shows just the card |

## Make it yours

- Colour: change `RED` in `card-renderer.js` and `#b00020` in `styles.css`.
- New language: add an entry to `LABELS` in `card-renderer.js` and an `<option>` in `index.html`.
- New allergy button: add a `<button type="button">` inside `.chips`.

## Please remember

- Only the **headings** are translated. What you type stays as typed, so write allergies in English (or the local language too) and use generic medicine names.
- Have a native speaker check the translated headings before you rely on them.
- Responders may not look at a card or wallpaper, and they test blood before a transfusion. For serious allergies, also consider a medical ID bracelet and your phone's built-in Medical ID / Emergency info.
- Anyone who picks up your phone or wallet can read this. Include only what you are happy to share.
