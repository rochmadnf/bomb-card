import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import "./style.css";

import PlayView from "./views/PlayView.vue";
import DisplayView from "./views/DisplayView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/play" },
    { path: "/play", component: PlayView },
    { path: "/display", component: DisplayView },
  ],
});

const app = createApp(App);
app.use(router);
app.mount("#app");
