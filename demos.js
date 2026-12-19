const portfolioTitle = document.title;
const byId = id => document.getElementById(id);
const demo = byId("demo");
const portfolio = document.querySelector("main.wrap");
const text = (es, en) => document.documentElement.lang === "es" ? es : en;

const cards = [
  [["Geografía", "Geography"], ["¿Cuál es la capital de Japón?", "What is the capital of Japan?"], ["Tokio", "Tokyo"]],
  [["Arte", "Art"], ["¿Quién pintó la Mona Lisa?", "Who painted the Mona Lisa?"], ["Leonardo da Vinci", "Leonardo da Vinci"]],
  [["Ciencia", "Science"], ["¿Cuál es el símbolo del oro?", "What is the symbol for gold?"], ["Au", "Au"]]
];

let current = 0;
let phase = "question";
let scores = cards.map(() => 3);
let days;

function reviewCard(remembered) {
  scores[current] = Math.max(1, Math.min(5, scores[current] + (remembered ? 1 : -1)));
  days = remembered ? scores[current] * 2 : 1;
  phase = "result";
}

function renderCards() {
  const [category, question, answer] = cards[current];
  byId("category").textContent = text(...category);
  byId("progress").textContent = `0${current + 1} / 0${cards.length}`;
  byId("question").textContent = text(...question);
  byId("answer").textContent = phase === "question" ? "" : text(...answer);
  const review = byId("review");
  const actions = byId("actions");
  actions.replaceChildren();
  function action(label, onClick, primary = true) {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = primary ? "primary" : "secondary";
    button.onclick = () => {
      onClick();
      renderCards();
      actions.firstElementChild.focus({preventScroll: true});
    };
    actions.append(button);
  }

  if (phase === "question") {
    review.textContent = text("Piensa la respuesta y compruébala.", "Think of the answer, then check it.");
    action(text("Ver respuesta", "Show answer"), () => phase = "answer");
  } else if (phase === "answer") {
    review.textContent = text("¿Lo recordabas?", "Did you remember it?");
    action(text("No", "No"), () => reviewCard(false), false);
    action(text("Sí", "Yes"), () => reviewCard(true));
  } else {
    review.textContent = days === 1
      ? text("Repaso recomendado mañana.", "Review again tomorrow.")
      : text(`Próximo repaso en ${days} días.`, `Next review in ${days} days.`);
    const last = current === cards.length - 1;
    action(last ? text("Repetir la demo", "Replay demo") : text("Siguiente tarjeta →", "Next card →"), () => {
      current = (current + 1) % cards.length;
      if (last) scores.fill(3);
      phase = "question";
    });
  }
}

const initialPrices = [18, 12, 15];
let prices = [...initialPrices];
const money = n => text(n + " €", "€" + n);

function updatePrices() {
  const sum = prices.reduce((a, b) => a + b, 0);
  const free = Math.min(...prices);
  document.querySelectorAll(".book").forEach((book, i) => {
    book.querySelector(".free").hidden = i !== prices.indexOf(free);
    book.querySelector("output").textContent = money(prices[i]);
    book.querySelector(".less").disabled = prices[i] === 1;
    book.querySelector(".more").disabled = prices[i] === 99;
  });
  byId("subtotal").textContent = money(sum);
  byId("saving").textContent = money(free);
  byId("total").textContent = money(sum - free);
}

function renderBooks() {
  const books = demo.querySelector(".books");
  books.replaceChildren();
  for (const [i, title] of ["Fuji", "Luna", "Mar"].entries()) {
    const book = document.createElement("div");
    book.className = "book";
    book.innerHTML = `
      <div class="cover">${title}<span class="free">${text("Gratis", "Free")}</span></div>
      <div class="price">
        <button class="less" aria-label="${text("Bajar precio de", "Lower price of")} ${title}">−</button>
        <output></output>
        <button class="more" aria-label="${text("Subir precio de", "Raise price of")} ${title}">+</button>
      </div>`;
    book.querySelector(".less").onclick = () => { prices[i]--; updatePrices(); };
    book.querySelector(".more").onclick = () => { prices[i]++; updatePrices(); };
    books.append(book);
  }
  updatePrices();
}

byId("reset").onclick = () => {
  prices = [...initialPrices];
  updatePrices();
};

function renderDemo() {
  if (demo.hidden) return;
  const flash = location.hash === "#flashcards";
  const name = flash ? "Flashcards CLI" : "Acepta el Reto";
  const lang = flash ? "Python" : "Java";
  document.title = name + " · Anas Baazzy Benbya";
  byId("flash").hidden = !flash;
  byId("shop").hidden = flash;
  byId("project-name").textContent = flash ? name : name + " · 650";
  byId("demo-heading").textContent = flash
    ? text("Repasa a tu ritmo", "Review at your pace")
    : text("Tres libros por dos", "Three books for two");
  byId("instructions").textContent = flash
    ? text("Descubre la respuesta e indica si la recordabas. Mi programa calcula cuándo te conviene repasar cada tarjeta.", "Reveal each answer and say whether you remembered it. My program works out when to review each card.")
    : text("Cambia los precios con + y −. El libro más barato sale gratis. Prueba a subir el precio de Luna a 16 € y fíjate en qué libro te regalan.", "Use + and − to change the prices. The cheapest book is free. Try raising the price of Luna to €16 and see which book becomes free.");
  byId("adaptation").textContent = text("Demo en JavaScript basada en mi código de ", "JavaScript demo based on my ") + lang + text(".", " code.");
  const source = byId("source");
  source.href = document.querySelector(`a[href$="/${flash ? "flashcards-cli" : "aceptaelreto-java"}"]`).href;
  source.textContent = text("Ver código", "View code") + " ↗";
  if (flash) renderCards();
  else renderBooks();
}

function route() {
  for (const link of document.querySelectorAll(".langs a")) {
    link.hash = location.hash;
  }
  const active = ["#flashcards", "#acepta-el-reto"].includes(location.hash);
  portfolio.hidden = active;
  demo.hidden = !active;
  if (active) {
    current = 0;
    phase = "question";
    scores.fill(3);
    prices = [...initialPrices];
    renderDemo();
    window.scrollTo(0, 0);
    byId("demo-heading").focus({preventScroll: true});
  } else {
    document.title = portfolioTitle;
    document.querySelector(":target")?.scrollIntoView();
  }
}

window.addEventListener("hashchange", route);
route();
