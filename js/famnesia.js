// Each decision starts from the same three cards. Keep every outcome readable without JS.
(() => {
  const example = document.querySelector(".fm-example");
  const controls = example.querySelector(".fm-picks");
  const buttons = [...controls.querySelectorAll("button")];
  const results = [...example.querySelectorAll(".fm-result")];
  const cards = [...example.querySelectorAll(".fm-cards img")];
  function pick(index) {
    results.forEach((result, n) => result.hidden = n !== index);
    buttons.forEach((button, n) => button.setAttribute("aria-pressed", n === index ? "true" : "false"));
    cards.forEach((card, n) => card.classList.toggle("burned", index === n + 1));
  }
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => pick(index));
    button.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const last = buttons.length - 1;
      const next = { ArrowLeft: index ? index-1 : last, ArrowRight: index === last ? 0 : index+1, Home:0, End:last }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
      pick(next);
    });
  });
  pick(0);
  controls.hidden = false;
})();
