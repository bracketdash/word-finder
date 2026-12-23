/* Word Finder's search, shared by the page and the tests.
 *
 * It goes down the word list in the order asked for (see `inOrder`), so the best
 * words come first and it can stop as soon as it has enough.
 * A word must:
 *   - contain the clues somewhere ("?" is any one letter: "w?rd" fits "sword"),
 *   - be the right length (exact, at least or at most), and
 *   - use the letters as asked. The letters a word "uses" are the ones the
 *     clues don't account for: with clues "qu", QUIT uses I and T.
 */
(function (root) {
  "use strict";

  const LENGTH_TYPES = ["exact", "min", "max"];
  // somere: some or all, repeats allowed; someno: some or all, no repeats;
  // allre: all, repeats allowed; allno: every letter, none used more often than it's given; none: none of them.
  const LETTER_TYPES = ["somere", "someno", "allre", "allno", "none"];

  /** The word's letters, less one of each clue letter where the clues matched. */
  function removeMatchedLetters(word, pattern, lettersToRemove) {
    const match = pattern.exec(word);
    const matchIndex = match.index;
    const matchedPortion = match[0];
    const chars = word.split("");
    let searchStartIndex = 0;
    for (let i = 0; i < lettersToRemove.length; i++) {
      const letterToRemove = lettersToRemove[i];
      const letterPosition = matchedPortion.indexOf(letterToRemove, searchStartIndex);
      if (letterPosition !== -1) {
        const actualPosition = matchIndex + letterPosition;
        if (chars[actualPosition] === letterToRemove) chars[actualPosition] = "";
        searchStartIndex = letterPosition + 1;
      }
    }
    return chars.join("").split("");
  }

  /** Does the word use `letters` the way `lettersType` asks? `used` is what's left after the clues. */
  function usesLetters(used, letters, lettersType) {
    switch (lettersType) {
      case "somere":
        return used.every((c) => letters.includes(c));
      case "someno": {
        const left = [...letters];
        for (const c of used) {
          const i = left.indexOf(c);
          if (i === -1) return false;
          left.splice(i, 1);
        }
        return true;
      }
      case "allre":
        return letters.every((c) => used.includes(c)) && used.every((c) => letters.includes(c));
      case "allno": { // every letter shows up, in any order, and none more often than it's given
        if (!letters.every((c) => used.includes(c))) return false;
        const left = [...letters];
        for (const c of used) {
          const i = left.indexOf(c);
          if (i === -1) return false;
          left.splice(i, 1);
        }
        return true;
      }
      case "none":
        return !used.some((c) => letters.includes(c));
      default:
        return true;
    }
  }

  const ORDERS = ["known", "longest", "shortest", "az"];

  /**
   * The words in one of ORDERS. `rank` is how well known each word is (a Map, 0 for the best
   * known). Words of the same length go by how well known they are, too.
   */
  function inOrder(words, order, rank) {
    const az = [...words].sort();
    if (order === "az") return az;
    const known = [...az.filter((w) => rank.has(w)).sort((a, b) => rank.get(a) - rank.get(b)), ...az.filter((w) => !rank.has(w))];
    if (order === "known") return known;
    const way = order === "longest" ? -1 : 1;
    return known.sort((a, b) => way * (a.length - b.length)); // sort keeps ties in place
  }

  /**
   * The first `max` words in `list` that fit, in its order, and whether there are more.
   * `clues` is lowercase letters and "?"; `length` a number or 0 for any;
   * `letters` a string of lowercase letters ("" for no limit); `skip` says
   * which words to leave out.
   */
  function find(list, { clues = "", length = 0, lengthType = "exact", letters = "", lettersType = "somere", max = 100, skip = () => false } = {}) {
    const pattern = new RegExp(clues.replaceAll("?", "."));
    const lettersToRemove = clues.replaceAll("?", "").split("");
    const tray = letters.split("");
    const len = Number.isInteger(length) && length > 0 ? length : 0;
    const fitsLength = (n) =>
      !len || (lengthType === "exact" && n === len) || (lengthType === "min" && n >= len) || (lengthType === "max" && n <= len);
    const words = [];
    for (const word of list) {
      if (word.length < clues.length || !fitsLength(word.length) || !pattern.test(word)) continue;
      if (tray.length) {
        const used = lettersToRemove.length ? removeMatchedLetters(word, pattern, lettersToRemove) : word.split("");
        if (!usesLetters(used, tray, lettersType)) continue;
      }
      if (skip(word)) continue;
      if (words.length === max) return { words, more: true };
      words.push(word);
    }
    return { words, more: false };
  }

  const api = { LENGTH_TYPES, LETTER_TYPES, ORDERS, inOrder, find, usesLetters };
  root.WordFinder = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
