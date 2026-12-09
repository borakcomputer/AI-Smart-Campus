function enhancePasswordFields(root = document) {
  const fields = [];
  if (root instanceof Element && root.matches('input[type="password"]')) fields.push(root);
  if (root.querySelectorAll) fields.push(...root.querySelectorAll('input[type="password"]'));

  fields.forEach((input) => {
    if (input.parentElement?.classList.contains("password-field")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "password-field";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "password-toggle";
    toggle.setAttribute("aria-label", "Show password");
    toggle.setAttribute("aria-pressed", "false");
    toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12s3.25-6.75 9.75-6.75S21.75 12 21.75 12 18.5 18.75 12 18.75 2.25 12 2.25 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    toggle.addEventListener("click", () => {
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
      toggle.setAttribute("aria-pressed", String(visible));
      toggle.innerHTML = visible
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m3 3 18 18M10.58 10.59a2 2 0 0 0 2.83 2.83"/><path stroke-linecap="round" stroke-linejoin="round" d="M9.88 5.09A10.8 10.8 0 0 1 12 4.88c6.5 0 9.75 7.12 9.75 7.12a17 17 0 0 1-3.1 4.15M6.23 6.24C3.63 8.03 2.25 12 2.25 12S5.5 19.12 12 19.12c1.23 0 2.34-.28 3.33-.74"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12s3.25-6.75 9.75-6.75S21.75 12 21.75 12 18.5 18.75 12 18.75 2.25 12 2.25 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
    wrapper.appendChild(toggle);
  });
}

enhancePasswordFields();

if (typeof MutationObserver !== "undefined") {
  new MutationObserver((mutations) => {
    mutations.forEach(({ addedNodes }) => {
      addedNodes.forEach((node) => {
        if (node instanceof Element) enhancePasswordFields(node);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
}
