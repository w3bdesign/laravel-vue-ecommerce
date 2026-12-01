import "./bootstrap";

import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { plugin as formKit, defaultConfig } from "@formkit/vue";
import { createAutoAnimatePlugin } from "@formkit/addons";

import Layout from "./layout/Layout.vue";
import router from "./router";

// Vite bundles the runtime-only Vue build, so mount the root component directly.
const app = createApp(Layout);

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

app.use(pinia);
app.use(router);
app.use(formKit, defaultConfig({ plugins: [createAutoAnimatePlugin()] }));

app.mount("#app");
