import { isPhone } from "./mobile-notice";

const BOT_PATH = "/bot/";

type Browser = "chrome" | "edge" | "firefox" | "safari" | "other";

interface SetupGuide {
  readonly show: string;
}

/** The bookmark loads the bot's script and model from this site, so visitors download nothing by hand. */
function bookmarkHref(origin: string): string {
  const base = JSON.stringify(`${origin}${BOT_PATH}`);
  // void 0 stops the page from navigating away when the bookmark runs
  const code =
    `(function(){var b=${base};window.__suikaModelUrl=b+"model.onnx";` +
    `var s=document.createElement("script");s.src=b+"bookmarklet.js";document.head.appendChild(s);})();void 0`;
  return `javascript:${encodeURIComponent(code)}`;
}

function detectBrowser(agent: string): Browser {
  if (/Edg\//.test(agent)) {
    return "edge";
  }
  if (/Firefox\//.test(agent)) {
    return "firefox";
  }
  if (/Chrome\/|CriOS\//.test(agent)) {
    return "chrome";
  }
  return /Safari\//.test(agent) ? "safari" : "other";
}

const GUIDES: Record<Browser, SetupGuide> = {
  chrome: { show: "bar" },
  edge: { show: "bar" },
  firefox: { show: "toolbar" },
  safari: { show: "favorites" },
  other: { show: "bar" },
};

function shortcutKeys(isMac: boolean, show: string): string {
  const modifier = isMac ? "Cmd" : "Ctrl";
  const keys = `<kbd>${modifier}</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>`;
  const names: Record<string, string> = { bar: "bookmarks bar", toolbar: "bookmarks toolbar", favorites: "Favorites bar" };
  return `Show your ${names[show] ?? "bookmarks bar"}. Press ${keys}.`;
}

function showSteps(guide: SetupGuide, isMac: boolean): void {
  const steps = document.getElementById("bookmark-steps");
  const first = steps?.querySelector("li");
  if (first) {
    first.innerHTML = shortcutKeys(isMac, guide.show);
  }
}

function restart(element: HTMLElement, name: string): void {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

export function initBookmark(): void {
  const link = document.getElementById("bookmark");
  const copy = document.getElementById("bookmark-copy");
  const status = document.getElementById("bookmark-status");
  if (!(link instanceof HTMLAnchorElement)) {
    return;
  }
  if (isPhone()) {
    showPhoneSetup(link, copy, status);
    return;
  }
  const guide = GUIDES[detectBrowser(navigator.userAgent)];
  showSteps(guide, /Mac/.test(navigator.platform) || /Mac OS X/.test(navigator.userAgent));
  const href = bookmarkHref(window.location.origin);
  link.href = href;
  link.removeAttribute("aria-disabled");
  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (status) {
      status.textContent = "Drag this button up to your bookmarks bar. Clicking it here does nothing.";
      restart(status, "flash");
    }
    restart(link, "flash");
  });
  copy?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(href);
      if (status) {
        status.textContent =
          "Copied. Add a new bookmark in your browser, then paste the link into its URL or address box. The menu item is usually called Add bookmark, Add page or New bookmark.";
        restart(status, "flash");
      }
    } catch {
      if (status) {
        status.textContent = "Copy was blocked. Drag the button instead.";
      }
    }
  });
}

function showPhoneSetup(link: HTMLAnchorElement, copy: HTMLElement | null, status: HTMLElement | null): void {
  const steps = document.getElementById("bookmark-steps");
  if (steps) {
    steps.innerHTML = "<li>The bot needs a desktop browser. Open this page on a computer to set it up.</li>";
  }
  link.hidden = true;
  if (copy) {
    copy.textContent = "Copy the link for my computer";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(`${window.location.origin}/`);
        if (status) {
          status.textContent = "Copied. Paste it into a browser on your computer.";
        }
      } catch {
        if (status) {
          status.textContent = "Copy was blocked. Type this address on your computer instead.";
        }
      }
    });
  }
}
