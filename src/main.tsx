import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
// Schriften liegen mit auf dem eigenen Server (kein Abruf bei Google).
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/karla";
import "@fontsource-variable/karla/wght-italic.css";
import "./styles.css";

// Nach einem neuen Upload gibt es alte Programmteile nicht mehr. Statt eines Fehlers die Seite einmal neu laden.
window.addEventListener("vite:preloadError", (event) => {
  const key = "ww-reloaded-after-update";
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  event.preventDefault();
  window.location.reload();
});
window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("ww-reloaded-after-update"), 10_000));

const router = getRouter();

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
