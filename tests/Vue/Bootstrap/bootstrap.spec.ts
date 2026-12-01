import axios from "axios";

test("exposes axios globally with the AJAX header Laravel expects", async () => {
    await import("../../../resources/js/bootstrap");

    expect(window.axios).toBe(axios);
    expect(window.axios.defaults.headers.common["X-Requested-With"]).toBe(
        "XMLHttpRequest",
    );
});
