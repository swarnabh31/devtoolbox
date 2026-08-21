import React from "react";
import { BrowserRouter } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { AppRouter } from "./app/router";

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <AppRouter />
      </AppShell>
    </BrowserRouter>
  );
}
