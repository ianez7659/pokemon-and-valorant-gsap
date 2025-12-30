import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/all.js";

console.log("pokemonClient.js running");

let pokemons = [];
let storedPokemons = [];
let offset = 0;
let allFlipped = false;
let flippedOnce = false;
const flippedElements = new Set();
let lastFetchedNames = [];

const storageList = document.getElementById("storage-list");
const storageContainer = document.getElementById("storage");
const toggleStorageBtn = document.getElementById("toggle-storage");

const fetchPokemonData = async (offset = 0) => {
  const res = await fetch(
    `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=10`
  );
  const data = await res.json();
  return data.results;
};

const fetchMore = async () => {
  storedPokemons = [...storedPokemons, ...pokemons];
  pokemons = [];

  const currentCards = document.querySelectorAll("#pokemon-list .card-wrapper");
  currentCards.forEach((card) => {
    storageList.appendChild(card);
  });

  const newPokemons = await fetchPokemonData(offset);
  offset += 10;

  const enriched = await Promise.all(
    newPokemons.map(async (p) => {
      const res = await fetch(p.url);
      const data = await res.json();
      return {
        name: p.name.toUpperCase(),
        url: p.url,
        image: data.sprites.front_default,
        height: data.height,
        weight: data.weight,
        types: data.types.map((t) => t.type.name),
      };
    })
  );

  lastFetchedNames = enriched.map((p) => p.name);
  pokemons = enriched;

  render();
  attachHandlers();
  animate();
};

const render = () => {
  const container = document.getElementById("pokemon-list");
  container.innerHTML = "";

  pokemons.forEach((p) => {
    const wrapper = document.createElement("div");
    wrapper.className = "card-wrapper";

    const cardInner = document.createElement("div");
    cardInner.className = "card-inner";

    // Apply flipped state if this card was already flipped
    if (flippedElements.has(p.name)) {
      cardInner.classList.add("flipped");
    }

    const back = document.createElement("div");
    back.className = "card-back";
    back.innerHTML = `<img src="/pokemonCard_back.png" alt="Card Back" class="card-back-image">`;

    const front = document.createElement("div");
    front.className = "pokemon-card card-front";
    front.innerHTML = `
        <img src="${p.image}" alt="${p.name}" />
        <h2>${p.name.toUpperCase()}</h2>
      `;

    cardInner.appendChild(back);
    cardInner.appendChild(front);
    wrapper.appendChild(cardInner);
    container.appendChild(wrapper);

    // Flip all from the latest batch if any of them is clicked
    wrapper.addEventListener("click", () => {
      const isFromLastBatch = lastFetchedNames.includes(p.name);
      const alreadyFlipped = flippedElements.has(p.name);

      if (isFromLastBatch && !alreadyFlipped) {
        lastFetchedNames.forEach((name) => flippedElements.add(name));

        document.querySelectorAll(".card-inner").forEach((inner) => {
          const name = inner.querySelector("h2")?.textContent;
          if (name && lastFetchedNames.includes(name)) {
            inner.classList.add("flipped");
          }
        });
      }
    });

    // Open modal only if card is already flipped
    front.addEventListener("click", (e) => {
      e.stopPropagation();
      if (flippedElements.has(p.name)) {
        openModal(p);
      }
    });
  });
};

const attachHandlers = () => {
  document.querySelectorAll(".pokemon-card").forEach((card) => {
    const name = card.querySelector("h2").textContent;
    const pokemon = pokemons.find((p) => p.name === name);

    if (pokemon) {
      card.addEventListener("click", () => {
        openModal(pokemon);
      });
    }
  });
};

const animate = () => {
  gsap.to(".card-wrapper", {
    opacity: 1,
    y: 0,
    duration: 0.6,
    stagger: 0.1,
    ease: "power2.out",
  });
};

const modal = document.getElementById("pokemon-modal");
const modalName = document.getElementById("modal-name");
const modalImage = document.getElementById("modal-image");
const modalDetails = document.getElementById("modal-details");
const closeModalBtn = document.getElementById("close-modal");

const openModal = (pokemon) => {
  // Reset fields to avoid re-use glitches
  modalName.textContent = "";
  modalImage.src = "";
  modalDetails.innerHTML = "";

  // Safety check before setting new content
  if (!pokemon || !pokemon.image || !pokemon.types) {
    console.warn("Incomplete pokemon object:", pokemon);
    return;
  }

  // Populate modal
  modalName.textContent = pokemon.name;
  modalImage.src = pokemon.image;
  modalDetails.innerHTML = `
      <strong>Height:</strong> ${pokemon.height}<br>
      <strong>Weight:</strong> ${pokemon.weight}<br>
      <strong>Types:</strong> ${pokemon.types.join(", ")}
    `;

  // Show and re-animate modal
  modal.classList.remove("hidden");
  gsap.fromTo(
    ".modal-content",
    { scale: 0 },
    { scale: 1, duration: 0.3, ease: "power2.out" }
  );
};

closeModalBtn.addEventListener("click", () => {
  gsap.to(".modal-content", {
    scale: 0,
    duration: 0.1,
    onComplete: () => {
      modal.classList.add("hidden");
      modalName.textContent = "";
      modalImage.src = "";
      modalDetails.innerHTML = "";
    },
  });
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("fetch-more").addEventListener("click", fetchMore);
  fetchMore();

  let flippedOnce = false;

  document.addEventListener("click", () => {
    if (!flippedOnce) {
      flippedOnce = true;

      // Flip only the cards that are currently on screen
      document.querySelectorAll(".card-inner").forEach((el) => {
        el.classList.add("flipped");
        const name = el.querySelector("h2")?.textContent;
        if (name) flippedElements.add(name); // remember it
      });
    }
  });

  const storageOverlay = document.getElementById("storage-overlay");
  const closeStorageBtn = document.getElementById("close-storage");

  toggleStorageBtn.addEventListener("click", () => {
    storageOverlay.classList.remove("hidden");
    gsap.fromTo(
      ".storage-popup",
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: "power2.out" }
    );
  });

  closeStorageBtn.addEventListener("click", () => {
    gsap.to(".storage-popup", {
      scale: 0.8,
      opacity: 0,
      duration: 0.3,
      ease: "power1.in",
      onComplete: () => {
        storageOverlay.classList.add("hidden");
      },
    });
  });
});
