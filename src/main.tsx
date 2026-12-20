import { createRoot, hydrateRoot } from "react-dom/client";
import App, { preloadRoute } from "./App.tsx";
import "./index.css";

const rootElement = document.getElementById("root")!;

async function mount() {
  if (rootElement.hasChildNodes()) {
    await preloadRoute(window.location.pathname);
    hydrateRoot(rootElement, <App />);
  } else {
    createRoot(rootElement).render(<App />);
  }
}

void mount();
