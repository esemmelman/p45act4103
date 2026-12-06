const title = "Un atleta olímpico";
const directions = "Contesta las preguntas sobre Leonel Manzano.";
const questions = [
  "¿Qué características personales crees que ayudaron a Leonel a triunfar?",
  "¿Por qué crees que dijo que se sentía ganador cuando quedó en segundo lugar?",
  "¿Qué importancia tiene la medalla olímpica de Leonel para otros jóvenes hispanohablantes de los Estados Unidos?",
  "¿Conoces a otros(as) campeones(as) olímpicos(as) de habla hispana? ¿Qué hacen?"
];

const glossary = {
  un: "an", atleta: "athlete", olímpico: "Olympic",
  contesta: "answer", las: "the", preguntas: "questions", sobre: "about",
  leonel: "Leonel", manzano: "Manzano",
  qué: "what (por qué = why)", características: "traits", personales: "personal",
  crees: "you think", que: "that", ayudaron: "helped",
  a: "to (also marks a person as the direct object)", triunfar: "to succeed",
  por: "for (por qué = why)", dijo: "he said", se: "part of sentirse (to feel)",
  sentía: "he felt (se sentía)", ganador: "winner", cuando: "when",
  quedó: "he finished", en: "in", segundo: "second", lugar: "place",
  importancia: "importance / significance", tiene: "has", la: "the",
  medalla: "medal", olímpica: "Olympic", de: "of / from",
  para: "for", otros: "other / others", jóvenes: "young people",
  hispanohablantes: "Spanish-speaking", los: "the", estados: "States",
  unidos: "United", conoces: "do you know", as: "feminine plural ending",
  campeones: "champions", olímpicos: "Olympic", habla: "speech (de habla hispana = Spanish-speaking)",
  hispana: "Spanish (de habla hispana = Spanish-speaking)", hacen: "do they do"
};

const words = /\p{L}+|\d+(?:[,:.]\d+)*m?/gu;
const tooltip = document.querySelector("#translation");
let activeWord;
let pinned = false;

function hideTranslation() {
  activeWord?.classList.remove("active");
  activeWord = undefined;
  pinned = false;
  tooltip.hidden = true;
}

function showTranslation(button, pin = false) {
  hideTranslation();
  activeWord = button;
  pinned = pin;
  button.classList.add("active");
  tooltip.textContent = button.dataset.translation;
  tooltip.hidden = false;

  const word = button.getBoundingClientRect();
  const { width, height } = tooltip.getBoundingClientRect();
  const center = word.left + (word.width - width) / 2;
  tooltip.style.left = Math.max(8, Math.min(center, innerWidth - width - 8)) + "px";
  const above = word.top - height - 6;
  const below = word.bottom + 6;
  const top = above >= 8 ? above : below;
  tooltip.style.top = Math.max(8, Math.min(top, innerHeight - height - 8)) + "px";
}

function renderWords(container, sentence) {
  let offset = 0;
  for (const match of sentence.matchAll(words)) {
    const [word] = match;
    const translation = glossary[word.toLowerCase()];
    container.append(sentence.slice(offset, match.index));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word";
    button.textContent = word;
    button.dataset.translation = translation;

    const description = document.createElement("span");
    description.hidden = true;
    description.lang = "en";
    description.id = "gloss-" + container.id + "-" + match.index;
    description.textContent = translation;
    button.setAttribute("aria-describedby", description.id);

    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") showTranslation(button);
    });
    button.addEventListener("pointerleave", () => {
      if (activeWord === button && !pinned && !button.matches(":focus-visible")) hideTranslation();
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) showTranslation(button);
    });
    button.addEventListener("blur", () => {
      if (activeWord === button) hideTranslation();
    });
    button.addEventListener("click", () => {
      if (activeWord === button && pinned) hideTranslation();
      else showTranslation(button, true);
    });

    container.append(button, description);
    offset = match.index + word.length;
  }
  container.append(sentence.slice(offset));
}

renderWords(document.querySelector("#title"), title);
renderWords(document.querySelector("#directions"), directions);
const questionList = document.querySelector("#questions");
questions.forEach((question, index) => {
  const item = document.createElement("li");
  item.id = "sentence-" + index;
  item.className = "sentence";
  renderWords(item, question);
  questionList.append(item);
});

document.addEventListener("click", event => {
  if (!event.target.closest(".word")) hideTranslation();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") hideTranslation();
});
window.addEventListener("resize", hideTranslation);
window.addEventListener("scroll", hideTranslation, { passive: true });
