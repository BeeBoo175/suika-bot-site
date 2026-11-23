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

  const fruit = element("img", "notice-fruit");
  fruit.src = "/rotten/apple.png";
  fruit.alt = "";
  const title = element("h2", "notice-title", "The bot can't run on phones");
  title.id = "notice-title";
  const text = element(
    "p",
    "notice-text",
    "It runs as a bookmark in a desktop browser. This rotten apple tried it on a phone and it did not go well. Open this page on a computer to try the bot, or stay and look around.",
  );
  text.id = "notice-text";

  const actions = element("div", "notice-actions");
  const close = element("button", "btn btn-green", "Got it");
  close.type = "button";
  const copy = element("button", "btn-quiet notice-copy", "Copy the link for my computer");
  copy.type = "button";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/`);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Copy was blocked";
    }
  });
  actions.append(close, copy);
  dialog.append(fruit, title, text, actions);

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
  dialog.showModal();
  close.focus();
}
