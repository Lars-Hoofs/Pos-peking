document.querySelectorAll("[data-order-screen]").forEach(screen => {
  const buttons = screen.querySelectorAll("[data-category]");
  const panes = screen.querySelectorAll("[data-category-pane]");
  const title = screen.querySelector("[data-category-title]");
  const search = screen.querySelector("[data-product-search]");

  function showCategory(id) {
    buttons.forEach(b => {
      const active = b.dataset.category === id;
      b.classList.toggle("actief", active);
      if (active) title.textContent = b.dataset.title;
    });
    panes.forEach(p => p.hidden = p.dataset.categoryPane !== id);
    search.value = "";
    screen.querySelectorAll("[data-row]").forEach(row => row.hidden = false);
    screen.dataset.activeCategory = id;
  }

  buttons.forEach(b => b.addEventListener("click", () => showCategory(b.dataset.category)));

  search.addEventListener("input", () => {
    const text = search.value.trim().toLowerCase();
    if (text === "") {
      showCategory(screen.dataset.activeCategory);
      return;
    }
    title.textContent = "Zoekresultaat";
    panes.forEach(p => p.hidden = false);
    screen.querySelectorAll("[data-row]").forEach(row => row.hidden = !row.textContent.toLowerCase().includes(text));
  });

  showCategory(screen.dataset.activeCategory);
});

document.querySelectorAll("[data-line-form]").forEach(form => {
  const quantity = form.querySelector("[name=quantity]");
  const total = form.querySelector("[data-line-total]");

  function updateTotal() {
    const amount = Number(quantity.value) * Number(form.dataset.price);
    total.textContent = Number.isFinite(amount)
      ? "€ " + amount.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : "";
  }

  form.querySelectorAll("[data-delta]").forEach(button => button.addEventListener("click", () => {
    quantity.value = Math.min(99, Math.max(1, (Number(quantity.value) || 0) + Number(button.dataset.delta)));
    updateTotal();
  }));
  form.addEventListener("input", updateTotal);
  updateTotal();
});

document.querySelectorAll("[data-print]").forEach(button => button.addEventListener("click", () => window.print()));

document.querySelectorAll("[data-pin-form]").forEach(form => {
  const code = form.querySelector("[name=code]");
  form.querySelectorAll("[data-pin]").forEach(button => button.addEventListener("click", () => {
    code.value = button.dataset.pin === "" ? "" : (code.value + button.dataset.pin).slice(0, 4);
  }));
});
