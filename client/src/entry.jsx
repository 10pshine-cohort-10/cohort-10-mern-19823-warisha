import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./main.jsx";

const container = document.getElementById("root");
if (!container) throw new Error("App root is missing.");
createRoot(container).render(<App />);
