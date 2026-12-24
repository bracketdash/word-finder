# Word Finder

Lists every word that fits what you know: letters in order, a length, and letters the word may, must or can't use. Handy for crosswords, Scrabble and other word games.

1. Go here: https://bracketdash.github.io/word-finder/
2. Under **Word clues**, type the letters you know, in order, with `?` for each gap. The clues can sit anywhere in the word: `W?RD` finds WARD, WORD and SWORDS. Anything that isn't a letter turns into `?`. Leave it blank if you know no letters in order.
3. Under **Word length**, type how many letters, then pick whether the word is exactly, at least or at most that long. Leave it blank for any length.
4. Under **Letters**, type your tiles (or the letters to rule out), then pick how the word uses them: some or all of them, with or without repeats; all of them, with or without repeats; or none of them. Letters already in the clues don't count against these: with clues `Q` and letters `UIT`, QUIT fits.
5. The words that fit show up as you type, 100 at a time, the most common first. Tap **Longest**, **Shortest** or **A to Z** to list them another way (words of the same length still go common ones first). The button under them lists the next ones, and says how many: 100, or however many are left.

The boxes and the options under them are saved in your browser.

## Words

Words come from the `all` list, about 349,000 words packed into `all.js` in this folder, so expect some unusual ones among the everyday words. Rude words are left out.

## How it works

The word list is sorted once, just after the page loads, by each word's place in AnnaGram's list of the most used words, with words not in it at the end, A to Z. The search goes down it, checking each word against the length, the clues and the letters, and stops as soon as it has enough, so a list shows up at once even when thousands of words fit.

## Built with

[Playset](https://bracketdash.github.io/playset/) draws the page: its stylesheet, the help window and the light / dark / system switch. Its utils plugin saves the boxes, and [AnnaGram](https://bracketdash.github.io/anna-gram/), a word library that plugs into Playset, reads the word list and knows how common each word is. All of it loads from jsDelivr, so the folder is just the page, `app.js` (the page's code), `finder.js` (the search), `all.js` (the word list, packed by AnnaGram) and `styles.css`. Open `index.html` straight from disk, or see it live.

Tests: `npm install`, then `npm test`. `tests/finder.test.js` checks the search against a plain filter over the whole word list. `tests/page.test.js` checks that `index.html` asks for the newest copy of each file. Run `npm run stamp` after changing one, so nobody's browser mixes the new page with an old file it had saved.
