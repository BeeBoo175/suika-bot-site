const SEEN_KEY = "suika-bot-phone-notice";
const PHONE_MEDIA = "(hover: none) and (pointer: coarse)";

export function isPhone(): boolean {
  return matchMedia(PHONE_MEDIA).matches;
}

function alreadySeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // a browser that will not store it just shows the notice again next visit
  }
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text) {
    node.textContent = text;
  }
  return node;
}

export function initMobileNotice(): void {
  if (!isPhone() || alreadySeen() || typeof HTMLDialogElement === "undefined") {
    return;
  }
  const dialog = element("dialog", "notice");
  dialog.setAttribute("aria-labelledby", "notice-title");
  dialog.setAttribute("aria-describedby", "notice-text");

  const title = element("h2", "h light notice-title");
  title.id = "notice-title";
  const fruit = element("img", "");
  fruit.src = "/rotten/apple.png";
  fruit.alt = "";
  title.append(fruit, "You need a computer");
  const text = element(
    "p",
    "notice-text",
    "The bot runs from a bookmark in a desktop browser, so it won't work on this phone. You can still look around.",
  );
  text.id = "notice-text";

  const actions = element("div", "notice-actions");
  const copy = element("button", "btn btn-green", "Copy link");
  copy.type = "button";
  const close = element("button", "btn-quiet", "Keep browsing");
  close.type = "button";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/`);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Copy was blocked";
    }
  });
  actions.append(copy, close);
  dialog.append(title, text, actions);

  const dismiss = () => {
    markSeen();
    dialog.close();
    dialog.remove();
  };
  close.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dismiss();
    }
  });
  document.body.append(dialog);
  // focus the sheet itself, so neither button opens with a focus ring
  dialog.tabIndex = -1;
  dialog.autofocus = true;
  dialog.showModal();
}
