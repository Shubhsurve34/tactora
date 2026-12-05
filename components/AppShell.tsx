"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/** Registers the offline service worker in production builds. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Platform = "ios" | "android" | "mac-safari" | "firefox" | "desktop";

const STANDALONE = "(display-mode: standalone)";

function subscribeStandalone(cb: () => void) {
  const mq = window.matchMedia(STANDALONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

const isStandalone = () =>
  window.matchMedia(STANDALONE).matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "ios";
  if (/Android/.test(ua)) return "android";
  if (/Firefox\//.test(ua)) return "firefox";
  if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return "mac-safari";
  return "desktop";
}

const STEPS: Record<Platform, { title: string; steps: string[] }> = {
  ios: {
    title: "Add Tactora to your Home Screen",
    steps: [
      "Tap the Share button (the square with an arrow) in Safari's toolbar.",
      "Scroll down and tap Add to Home Screen.",
      "Tap Add. Tactora opens full screen from its own icon.",
    ],
  },
  android: {
    title: "Install Tactora on your phone",
    steps: [
      "Tap the ⋮ menu at the top right of Chrome.",
      "Tap Install app (or Add to Home screen).",
      "Tap Install. Tactora gets its own icon and works offline.",
    ],
  },
  "mac-safari": {
    title: "Add Tactora to your Dock",
    steps: ["In Safari's menu bar, choose File, then Add to Dock.", "Click Add. Tactora opens in its own window."],
  },
  firefox: {
    title: "Install Tactora",
    steps: [
      "Firefox on computers can't install web apps yet.",
      "Open tactora in Chrome, Edge or Safari and use Install app there, or keep using it here in the browser. Everything works the same.",
    ],
  },
  desktop: {
    title: "Install Tactora on this computer",
    steps: [
      "Click the install icon at the right end of the address bar (a screen with a down arrow).",
      "Or open the browser menu and choose Install Tactora (in Chrome: Cast, save and share, then Install page as app).",
      "Click Install. Tactora opens in its own window and works offline.",
    ],
  },
};

/** "Install app" button. Uses the browser's own prompt where there is one, otherwise shows how to install by hand. Hidden inside the installed app. */
export function InstallButton() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [help, setHelp] = useState<Platform | null>(null);
  const [done, setDone] = useState(false);
  const standalone = useSyncExternalStore(subscribeStandalone, isStandalone, () => false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const onInstalled = () => {
      setPrompt(null);
      setDone(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!help) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setHelp(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [help]);

  if (standalone || done) return null;

  async function install() {
    if (prompt) {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      setPrompt(null);
      if (outcome === "accepted") setDone(true);
      return;
    }
    setHelp(detectPlatform());
  }

  const guide = help ? STEPS[help] : null;

  return (
    <>
      <button type="button" className="btn btn-ghost top-install" onClick={install}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
        </svg>
        <span>Install app</span>
      </button>
      {guide &&
        createPortal(
        <div className="sheet-back install-back" onPointerDown={(e) => e.target === e.currentTarget && setHelp(null)}>
          <div className="sheet install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title">
            <div className="sheet-head">
              <div>
                <h2 id="install-title">{guide.title}</h2>
                <p>Get Tactora on your {help === "ios" || help === "android" ? "home screen" : "computer"}. It opens in its own window and works offline.</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setHelp(null)} aria-label="Close" autoFocus>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <ol className="install-steps">
              {guide.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
