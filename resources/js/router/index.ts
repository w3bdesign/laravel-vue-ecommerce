import { createRouter, createWebHashHistory } from "vue-router";

import { authGuard } from "./guards";
import routes from "./routes";

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
});

router.beforeEach(authGuard);

export default router;
