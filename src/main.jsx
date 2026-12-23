import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StompProvider } from "@/api/socket/StompProvider.tsx";

const savedTheme = localStorage.getItem("theme");
document.documentElement.classList.toggle("dark", savedTheme !== "light");
document.documentElement.classList.toggle("light", savedTheme === "light");

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <StompProvider>
          <App />
        </StompProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
