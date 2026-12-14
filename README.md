# Nexo Blocks

Drag-and-drop block coding for Python, Lua, JavaScript, Ruby, PHP and HTML/CSS/JS.

## Run it
1. Install Node.js (nodejs.org, LTS).
2. In this folder: `npm install`
3. `npm start`

## Build the installer
`npm run dist:win` (or `dist:mac`, `dist:linux`). The installer appears in `dist/`. Build on the OS you are targeting.

## Real execution, nothing else to install
- JavaScript runs on the Node built into the app.
- Lua runs on a built-in Lua 5.3, or on your installed `lua` if there is one.
- Python runs on a built-in Python 3.14 (slower to start, about 3 seconds), or on your installed Python 3 if there is one.
- Ruby and PHP run on the `ruby` / `php` you have installed (ruby-lang.org, php.net). The tab shows when one is missing.
- If a program fails, the block that caused it is highlighted.

## Tips
- Right-click a block: duplicate, move, disable (Ctrl+/).
- The little triangle on a block folds it.
- "My blocks" lists your variables and functions, ready to drag.
- Drag the gaps between panels to resize them (double-click resets).
- Web tab: Phone/Tablet/Full preview, Browser, Save files (index.html, style.css, script.js).

## New in 4.8
- **Recent** chip in the palette: the blocks you used last, one click away.
- **Shortcuts list**: press `?` (or the ? button). **Fold all / unfold all**: Ctrl+[ and Ctrl+].
- **20 challenges** now (10 new: countdown, average, Fibonacci, secret-free palindrome, powers of two...).
- 11 more blocks in all five languages: cubed, average of two, divisible by, round to nearest, first/last word, secret code (Caesar shift), sum of squares, only evens, doubled, second biggest.
- New examples: Temperature window, Pong (mouse).

## New in 4.7
- **Challenges** (toolbar): 10 beginner puzzles (Hello, count to 5, FizzBuzz, factorial, prime check...). Build with blocks, press Run, and the app checks your output and ticks it off. Works in every language; progress is remembered.

## New in 4.6
- 15 more blocks in all five languages: leap year, days in month, BMI, squared, digits backwards, number of digits, percent change, remove vowels, is ALL CAPS, anagram, number of lines, smallest position, is in order, all the same, count bigger than.

## New in 4.5
- 20 new web blocks: top bar, card, footer, lists, embed page, form, big emoji; font family, hover lift, round corners, spacing, border; send JSON, random text, dark mode, on scroll, draw line, download drawing as PNG, print, full screen, vibrate, countdown.
- New example: Landing page.

## New in 4.4
- 18 more blocks in all five languages: even/odd, between, LCM, add up 1 to n, gap, °C/°F, first/last letters, remove spaces, initials, web-friendly text, has a digit, first/last items, rotate list, position of biggest.
- New examples: Snake game (code), Notes pad, Color palette and Quiz (web).

## New in 4.3
- ~40 new blocks in all languages: median, Fibonacci, digit sum, palindrome, vowel count, swap case, flatten, shuffle, tally, merge dictionaries, "or else" defaults and more.
- Game input (Drawing category): mouse position/click and "key is held down" blocks.
- New web blocks: table, details, flex row, grid, badge, quote, gradient, shadow, animations, double-click, mouse-move.
- New examples: Calculator window, Catch game.

## New in 4.2
- Visual page editing (HTML/CSS/JS tab): click an element in the live preview to select its block, select a block to outline its element, double-click text in the preview to edit it in place.

## New in 4.1
- Window blocks: text area, list box (add / empty), picture from a web address, enable/disable.
- New examples: Counter window, To-do window.

## New in 4.0
- Two new languages: Ruby and PHP, with ~150 blocks each. A language only shows the blocks it can generate; the rest hide automatically.
- Window blocks (Window category) in every code language: text, buttons, text boxes, checkboxes, sliders, dropdowns and progress bars appear as a real window in the Output panel, and "while the window is open, handle events" reacts to clicks and changes. See the Window app example.
- Ruby and PHP library lists in the Libraries window.
- Plain-language error tips for Ruby and PHP.
- Not built: compiled languages (Java, C#, Go, Rust, C/C++) need typed variables, which blocks do not carry yet.

## New in 3.4
- Plain-language tips under errors (missing variable, missing library, divide by zero, wrong list position...).
- 9 more blocks: map and filter a list, product, take first item, ask for a number, lines/letters of text, fill in {}.
- Autosave for saved projects (settings).
- New examples: Primes, Word tools, Tip calculator, Dice roller.

## New in 3.3
- 67 more blocks (236 total): math (prime, factorial, gcd, base conversion, map range), text (pad, title case, count, commas, date parts), lists (grids, copy, concat, count, fill), dictionary values/size/default, swap, assert/raise error, read lines, delete file.
- Drawing: triangle, oval, ring, outline rectangle, text size.
- Web: number box, date/color pickers, dropdown, radio, progress, audio, video; classes, attributes, focus, speech, clipboard, get data from a URL, Enter/hover events.
- Selected block highlights its lines in the code panel.
- Right-click a block: Rename everywhere, Save as snippet (reuse it from My blocks; right-click a snippet to delete).
- Copy button for the output panel.

## New in 3.2
- 60+ more blocks: power, remainder, clamp, distance, text tools, list tools (sum, average, slice, shuffle, unique...), files, JSON, "if then otherwise", repeat until/forever.
- Libraries button: add imports for Python/JavaScript/Lua libraries, or load web libraries (Chart.js, p5.js, Three.js, Confetti...) into a page.
- Install extra packages (pip for Python, npm for JavaScript) from the Libraries window. Needs Python 3 or Node/npm installed on your computer.
- Libraries category: import, call, new object, method call, and "my own code" blocks for anything not covered.
- Programs now run in the folder Documents/Nexo Blocks, so files they write are kept there.

## New in 3.1
- Drawing blocks (clear, rectangle, circle, line, text, show frame) paint on a canvas in the Output panel. Try the Color spiral and Bouncing ball examples.
- Dictionary blocks (make dictionary, set, get, has, delete, for each key). See the Phone book example.
- Ctrl+C / Ctrl+V copies and pastes blocks.
- Accent color presets in settings.
- Web tab: click-position block for canvases, set image block.

## Shortcuts
Ctrl+Enter run/stop, Ctrl+S save, Ctrl+O open, Ctrl+E export code, Ctrl+Shift+E export web folder, Ctrl+Z / Ctrl+Y undo/redo, Ctrl+D duplicate, Ctrl+C / Ctrl+V copy/paste, Delete remove, Ctrl+mouse wheel zoom.

Projects save as `.nexo` files. Only open `.nexo` files you trust: Run executes the code the blocks describe.
