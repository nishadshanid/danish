import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource-variable/montserrat";
import "./styles.css";
import { App } from "./App";
import { testMode } from "./claim";
import { checkXp } from "./xp";

testMode();
checkXp();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
