const baseComponents = import.meta.glob("../components/base/**/Base*.vue", {
    eager: true,
});

/**
 * Globally register every Base*.vue component, e.g. BaseButton.vue -> <BaseButton>.
 */
export const registerBaseComponents = (app) => {
    for (const [path, module] of Object.entries(baseComponents)) {
        const componentName = path
            .split("/")
            .pop()
            .replace(/\.\w+$/, "");
        app.component(componentName, module.default);
    }
};
