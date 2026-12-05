const form = document.getElementById("battle-form");
const firstInput = document.getElementById("first");
const secondInput = document.getElementById("second");
const messageArea = document.getElementById("message");
const countArea = document.getElementById("count");
const clearButton = document.getElementById("clear-all");
const log = document.getElementById("log");

const API = "https://pokeapi.co/api/v2/pokemon/";

function showMessage(text) {
  messageArea.textContent = text;
}

function updateCount() {
  const n = log.children.length;
  countArea.textContent = n + (n === 1 ? " battle" : " battles");
}

function totalStats(data) {
  let total = 0;
  for (const s of data.stats) {
    total += s.base_stat;
  }
  return total;
}

function buildFighter(data, total, isWinner) {
  const fighter = document.createElement("div");
  fighter.className = "fighter";

  const img = document.createElement("img");
  img.setAttribute("src", data.sprites.front_default);
  img.setAttribute("alt", data.name);

  const info = document.createElement("div");

  const name = document.createElement("p");
  name.className = "name";
  name.textContent = data.name;
  if (isWinner) {
    name.style.color = "green";
  }

  const types = document.createElement("p");
  types.textContent = data.types.map(t => t.type.name).join(", ");

  const stats = document.createElement("p");
  stats.textContent = "Total stats: " + total;

  info.appendChild(name);
  info.appendChild(types);
  info.appendChild(stats);
  fighter.appendChild(img);
  fighter.appendChild(info);
  return fighter;
}

function buildBattle(a, b) {
  const totalA = totalStats(a);
  const totalB = totalStats(b);

  const battle = document.createElement("div");
  battle.className = "battle";

  const result = document.createElement("h2");
  if (totalA === totalB) {
    result.textContent = "It's a tie!";
  } else {
    result.textContent = (totalA > totalB ? a.name : b.name) + " wins!";
  }

  const fighters = document.createElement("div");
  fighters.className = "fighters";
  fighters.appendChild(buildFighter(a, totalA, totalA > totalB));
  fighters.appendChild(buildFighter(b, totalB, totalB > totalA));

  const remove = document.createElement("button");
  remove.setAttribute("type", "button");
  remove.className = "remove";
  remove.textContent = "Remove";
  remove.addEventListener("click", function () {
    remove.parentElement.remove();
    updateCount();
  });

  battle.appendChild(result);
  battle.appendChild(fighters);
  battle.appendChild(remove);
  return battle;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const nameA = firstInput.value.trim().toLowerCase();
  const nameB = secondInput.value.trim().toLowerCase();

  if (nameA === "" || nameB === "") {
    showMessage("Please enter two Pokemon names.");
    return;
  }
  if (nameA === nameB) {
    showMessage("Please enter two different Pokemon.");
    return;
  }

  firstInput.value = "";
  secondInput.value = "";

  try {
    const [resA, resB] = await Promise.all([
      fetch(API + encodeURIComponent(nameA)),
      fetch(API + encodeURIComponent(nameB))
    ]);

    const missing = [];
    if (!resA.ok) missing.push(nameA);
    if (!resB.ok) missing.push(nameB);
    if (missing.length > 0) {
      showMessage("No Pokemon named " + missing.join(" or ") + ".");
      return;
    }

    const [dataA, dataB] = await Promise.all([resA.json(), resB.json()]);

    log.appendChild(buildBattle(dataA, dataB));
    showMessage("");
    updateCount();
  } catch (error) {
    showMessage("PokeAPI couldn't be reached.");
  }
});

clearButton.addEventListener("click", function () {
  log.replaceChildren();
  showMessage("");
  updateCount();
});

updateCount();