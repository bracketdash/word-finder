const template = document.querySelector('input[name="template"]');
const length = document.querySelector('input[name="length"]');
const tray = document.querySelector('input[name="tray"]');

const lengthType = Array.from(
  document.querySelectorAll('input[name="lengthtype"]')
);

const trayType = Array.from(
  document.querySelectorAll('input[name="traytype"]')
);

const results = document.querySelector(".results");
const moreButton = document.getElementById("more");

const STORAGE_KEY = "wordfinder";

const ORDERS = [
  { id: "known", name: "Common" },
  { id: "longest", name: "Longest" },
  { id: "shortest", name: "Shortest" },
  { id: "az", name: "A to Z" },
];
let order = "known";
const lists = {}; // the word list in each order, made the first time it's needed

/** The word list in the order picked. */
function wordList() {
  if (!lists[order]) lists[order] = WordFinder.inOrder(AnnaGram.list("all"), order, AnnaGram.ranks("common"));
  return lists[order];
}

const PAGE = 100; // words shown at a time; more on request
let shown = PAGE;

function displayWords() {
  moreButton.hidden = true;
  if (!template.value && !length.value && !tray.value) {
    results.innerHTML = '<p class="note">Type a clue, a length or some letters to see the words that fit.</p>';
    return;
  }
  let len = parseInt(length.value, 10);
  if (isNaN(len)) len = 0;
  // The search itself is in finder.js.
  const { words: found } = WordFinder.find(wordList(), {
    clues: template.value,
    length: len,
    lengthType: lengthType.find(({ checked }) => checked).value,
    letters: tray.value,
    lettersType: trayType.find(({ checked }) => checked).value,
    max: shown + PAGE, // a page further than is shown, to know how many more there are
    skip: AnnaGram.isRude, // swearing and slurs (undefined, so nothing, in an AnnaGram from before isRude)
  });
  const words = found.slice(0, shown), more = found.length - words.length;
  let markup = "";
  words.forEach((word) => {
    markup += `<div>${word}</div>`;
  });
  if (!words.length) {
    markup = '<p class="note">No words match.</p>';
  }
  results.innerHTML = markup;
  moreButton.textContent = `Show ${more} more`;
  moreButton.hidden = !more;
}

/** Something changed: start the list again from the top. */
function displayFirstWords() {
  save();
  shown = PAGE;
  displayWords();
}

moreButton.addEventListener("click", () => {
  shown += PAGE;
  displayWords();
});

/** Clean up a box as it's typed in, keeping the cursor where it was. */
function tidy(input, clean) {
  const cleanValue = clean(input.value);
  if (input.value === cleanValue) return;
  const at = clean(input.value.slice(0, input.selectionStart)).length;
  input.value = cleanValue;
  input.setSelectionRange(at, at);
}

function handleChangeTemplate() {
  tidy(template, (text) => text.toLowerCase().replace(/[^a-z]/g, "?"));
  displayFirstWords();
}

function handleChangeLength() {
  const cleanValue = length.value.replace(/[^0-9]/g, "");
  if (length.value !== cleanValue) {
    length.value = cleanValue;
  }
  if (cleanValue.length) {
    lengthfieldset.className = "open";
  } else {
    lengthfieldset.className = "closed";
  }
  displayFirstWords();
}

function handleChangeTray() {
  tidy(tray, (text) => text.toLowerCase().replace(/[^a-z]/g, ""));
  if (tray.value.length) {
    trayfieldset.className = "open";
  } else {
    trayfieldset.className = "closed";
  }
  displayFirstWords();
}

// "input" covers typing on any keyboard, pasting and autofill alike.
template.addEventListener("input", handleChangeTemplate);

length.addEventListener("input", handleChangeLength);

lengthType.forEach((input) => {
  input.addEventListener("change", displayFirstWords);
});

tray.addEventListener("input", handleChangeTray);

trayType.forEach((input) => {
  input.addEventListener("change", displayFirstWords);
});

/* ---------- saving: the three boxes and the options under them ---------- */

const checkedValue = (radios) => radios.find(({ checked }) => checked).value;

function save() {
  Playset.store.write(STORAGE_KEY, {
    clues: template.value,
    length: length.value,
    lengthType: checkedValue(lengthType),
    letters: tray.value,
    lettersType: checkedValue(trayType),
    order,
  }); // private mode: carry on
}

/** A save made safe: each box cleaned as typing cleans it, and options the page has. */
function normalize(saved) {
  const s = saved && typeof saved === "object" ? saved : {};
  const text = (v) => (typeof v === "string" ? v.slice(0, 50) : "");
  const pick = (radios, v) => (radios.some((r) => r.value === v) ? v : radios[0].value);
  return {
    clues: text(s.clues).toLowerCase().replace(/[^a-z]/g, "?"),
    length: text(typeof s.length === "number" ? String(s.length) : s.length).replace(/[^0-9]/g, "").slice(0, 3),
    lengthType: pick(lengthType, s.lengthType),
    letters: text(s.letters).toLowerCase().replace(/[^a-z]/g, ""),
    lettersType: pick(trayType, s.lettersType),
    order: WordFinder.ORDERS.includes(s.order) ? s.order : "known",
  };
}

function restore() {
  const saved = normalize(Playset.store.read(STORAGE_KEY)); // a broken save starts fresh
  order = saved.order;
  template.value = saved.clues;
  length.value = saved.length;
  tray.value = saved.letters;
  lengthType.forEach((r) => (r.checked = r.value === saved.lengthType));
  trayType.forEach((r) => (r.checked = r.value === saved.lettersType));
  lengthfieldset.className = saved.length ? "open" : "closed";
  trayfieldset.className = saved.letters ? "open" : "closed";
}

restore();

Playset.choice(document.getElementById("order"), {
  label: "Order",
  options: ORDERS,
  value: order,
  onPick(id) {
    order = id;
    displayFirstWords();
  },
});

// Read the word list once the page has shown, and list words for anything typed before it was ready.
setTimeout(() => {
  wordList();
  if (template.value || length.value || tray.value) displayWords();
});
