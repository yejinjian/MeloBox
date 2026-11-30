import { createApp } from "vue";
import App from "./App.vue";
import { applyAppearance, loadAppearance } from "./lib/appearance";
import { router } from "./router";
import "./styles/globals.css";

applyAppearance(loadAppearance());

createApp(App).use(router).mount("#app");
