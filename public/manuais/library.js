const search = document.querySelector("#manual-search");
const input = document.querySelector("#manual-query");
const count = document.querySelector("#manual-count");
const cards = [...document.querySelectorAll("[data-manual]")];

function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

if (search && input && count) {
  const index = cards.map((card) => normalize(`${card.dataset.manual} ${card.textContent}`));
  search.hidden = false;

  function refresh() {
    const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach((card, i) => {
      card.hidden = !words.every((word) => index[i].includes(word));
      if (!card.hidden) visible++;
    });
    count.textContent = visible === 0
      ? "Nenhum manual encontrado. Tente outro termo."
      : visible === 1 ? "1 manual encontrado." : `${visible} manuais encontrados.`;
  }

  input.addEventListener("input", refresh);
  refresh();
}
