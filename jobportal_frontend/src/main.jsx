import ReactDOM from "react-dom/client";
import App from "./App";
import { AppProviders } from "./providers";
import { initTheme } from "./themes";
import "./index.css";

initTheme();

ReactDOM.createRoot(document.getElementById("root")).render(
  <AppProviders>
    <App />
  </AppProviders>,
);
