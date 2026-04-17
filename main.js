const form = document.getElementById("search-form");
const input = document.getElementById("word-input");
const resultDiv = document.getElementById("result");
const errorDiv = document.getElementById("error-message");
const favoritesList = document.getElementById("favorites-list");
const toggleBtn = document.getElementById("theme-toggle");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const word = input.value.trim();
  if (!word) return;

  fetchWord(word);
  input.value = "";
});

async function fetchWord(word) {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
    );

    if (!res.ok) throw new Error("Word not found! Try anither word");
    const data = await res.json();
    displayWord(data[0]);
  } catch (err) {
    showError(err.message);
  }
}

function displayWord(data) {
  const word = data.word;
  const phonetic = data.phonetic || "No pronunciation";
  const meaning = data.meanings[0];
  const partOfSpeech = meaning.partOfSpeech || "Unknown";
  const definition = meaning.definitions[0].definition || "No definition";
  let synonyms = []; data.meanings.forEach((m) => {
  if (m.synonyms) {
    synonyms = synonyms.concat(m.synonyms);
  }
  m.definitions.forEach((d) => {
    if (d.synonyms) {
      synonyms = synonyms.concat(d.synonyms);
    }
  });
});
synonyms = [...new Set(synonyms)];

  errorDiv.textContent = "";
  resultDiv.innerHTML = `
    <div class="word-header">
      <div>
        <h2>${word}</h2>
        <p class="phonetic">${phonetic}</p>
        <p class="partOfSpeech"> ${partOfSpeech}</p>
      </div>

      <div class="actions">
        <button onclick="playAudio('${word}')">🔊</button>
        <button onclick="saveWord('${word}')">📌</button>
      </div>
    </div>

    <p><strong>Definition:</strong> ${definition}</p>
    <p><strong>Synonyms:</strong> ${synonyms.length > 0? synonyms.slice(0, 5).join(", ")
    : "None"}</p>
  `;
}

async function playAudio(word) {
  const res = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
  );

  const data = await res.json();
  const audio = data[0].phonetics.find((p) => p.audio)?.audio;

  if (audio) new Audio(audio).play();
  else alert("No audio available");
}

function showError(message) {
  errorDiv.textContent = message;
  resultDiv.innerHTML = "";
}

function saveWord(word) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  if (!favorites.includes(word)) {
    favorites.push(word);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    displayFavorites();
  }
}

function removeWord(word) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter((w) => w !== word);

  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
}

function displayFavorites() {
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  favoritesList.innerHTML = "";

  document.querySelector(".empty-state").style.display =
    favorites.length === 0 ? "block" : "none";

  favorites.forEach((word) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <span class="saved-word">${word}</span>
      <button onclick="removeWord('${word}')">❌</button>
    `;

    li.querySelector(".saved-word").addEventListener("click", () => {
      fetchWord(word);
    });

    favoritesList.appendChild(li);
  });
}

toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    localStorage.setItem("theme", "light");
  } else {
    localStorage.setItem("theme", "dark");
  }
});

window.addEventListener("load", () => {
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light");
  }
});

displayFavorites();
