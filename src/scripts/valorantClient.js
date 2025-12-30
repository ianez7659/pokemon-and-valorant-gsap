import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/all.js";

let allAgents = [];
let currentOffset = 0;
const batchSize = 5;
let allFlipped = false;

const fetchAgents = async () => {
  const res = await fetch("https://valorant-api.com/v1/agents");
  const data = await res.json();
  allAgents = data.data.filter((agent) => agent.isPlayableCharacter);
};

const renderNextBatch = () => {
  const container = document.getElementById("agent-list");
  const batch = allAgents.slice(currentOffset, currentOffset + batchSize);
  currentOffset += batchSize;

  batch.forEach((agent) => {
    const wrapper = document.createElement("div");
    wrapper.className = "card-wrapper";

    const border = document.createElement("div");
    border.className = "card-border";

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const front = document.createElement("div");
    front.className = "card-front";

    const frontContent = document.createElement("div");
    frontContent.className = "card-front-content";

    const shine = document.createElement("div");
    shine.className = "card-shine";

    const back = document.createElement("div");
    back.className = "card-back";

    const name = document.createElement("h2");
    name.textContent = agent.displayName.toUpperCase();
    name.style.margin = "0 0 10px";

    const img = document.createElement("img");
    img.src = agent.displayIcon;
    img.alt = agent.displayName;
    img.style.maxWidth = "90%";
    img.style.maxHeight = "150px";

    frontContent.appendChild(shine);
    front.appendChild(frontContent);

    back.appendChild(name);
    back.appendChild(img);

    inner.appendChild(front);
    inner.appendChild(back);
    border.appendChild(inner);
    wrapper.appendChild(border);
    container.appendChild(wrapper);

    // Flip on click with GSAP
    wrapper.addEventListener("click", () => {
      const isFlipped = inner.classList.contains("flipped");

      gsap.to(inner, {
        rotateY: isFlipped ? 0 : 180,
        duration: 0.6,
        ease: "power2.inOut",
      });

      inner.classList.toggle("flipped");

      if (!isFlipped) {
        gsap.fromTo(
          border,
          {
            boxShadow: "0 0 0px rgba(255,70,85,0)",
          },
          {
            boxShadow:
              "0 0 12px rgba(255,70,85,0.8), 0 0 24px rgba(255,70,85,0.4)",
            duration: 0.6,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          }
        );
      }
    });
  });

  // Animate card reveal
  const allWrappers = document.querySelectorAll(".card-wrapper");
  const newWrappers = Array.from(allWrappers).slice(-batchSize);

  gsap.from(newWrappers, {
    opacity: 0,
    scale: 0.8,
    y: 30,
    duration: 0.4,
    stagger: 0.1,
    ease: "power2.out",
  });

  // Animate border
  const newBorders = document.querySelectorAll(".card-border");
  newBorders.forEach((border) => {
    gsap.to(border, {
      backgroundPosition: "200% 0",
      backgroundSize: "400%",
      duration: 5,
      ease: "linear",
      repeat: -1,
    });
  });

  if (currentOffset >= allAgents.length) {
    document.getElementById("fetch-more").style.display = "none";
  }
};

document.getElementById("flip-toggle").addEventListener("click", () => {
  const allInners = document.querySelectorAll(".card-inner");
  const tl = gsap.timeline();

  allInners.forEach((inner, i) => {
    tl.to(
      inner,
      {
        rotateY: allFlipped ? 0 : 180,
        duration: 0.5,
        ease: "power2.inOut",
      },
      i * 0.05
    );

    if (allFlipped) {
      inner.classList.remove("flipped");
    } else {
      inner.classList.add("flipped");
    }
  });

  allFlipped = !allFlipped;
  document.getElementById("flip-toggle").textContent = allFlipped
    ? "Flip Back All"
    : "Flip All";
});

document
  .getElementById("fetch-more")
  .addEventListener("click", renderNextBatch);

document.addEventListener("DOMContentLoaded", async () => {
  await fetchAgents();
  renderNextBatch();
});
