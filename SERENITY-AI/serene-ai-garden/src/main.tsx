import './index.css';
import './design.css';
import React from "react";
import ReactDOM from "react-dom/client";
import EnvWarning from "./components/EnvWarning";
import { validateEnv } from "./lib/env";

const App = React.lazy(() => import("./App"));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <React.Suspense fallback={<p role="status">Opening Serenity...</p>}>
      {validateEnv().length ? <EnvWarning /> : <App />}
    </React.Suspense>
  </React.StrictMode>
);
