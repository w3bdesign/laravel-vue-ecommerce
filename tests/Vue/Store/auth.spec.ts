import axios from "axios";
import type { MockInstance } from "vitest";
import { createPinia, setActivePinia } from "pinia";

import { useAuth } from "../../../resources/js/store/useAuth";
import { axiosError, kari, passphrase } from "../Auth/fixtures";

let get: MockInstance<typeof axios.get>;
let post: MockInstance<typeof axios.post>;

beforeEach(() => {
    setActivePinia(createPinia());
    get = vi
        .spyOn(axios, "get")
        .mockImplementation((url: string) =>
            Promise.resolve(url === "/api/user" ? { data: kari } : {}),
        );
    post = vi.spyOn(axios, "post").mockResolvedValue({ data: {} });
});

afterEach(() => vi.restoreAllMocks());

test("starts signed out and unresolved", () => {
    const auth = useAuth();

    expect(auth.user).toBeNull();
    expect(auth.ready).toBe(false);
    expect(auth.signedIn).toBe(false);
});

test("fetchUser treats 401 as signed out", async () => {
    get.mockRejectedValue(axiosError(401));
    const auth = useAuth();

    await expect(auth.fetchUser()).resolves.toBeNull();
    expect(auth.ready).toBe(true);
});

test("fetchUser rethrows anything else but still settles", async () => {
    get.mockRejectedValue(axiosError(500));
    const auth = useAuth();

    await expect(auth.fetchUser()).rejects.toThrow();
    expect(auth.ready).toBe(true);
});

test("ensureLoaded asks the server once, however many callers", async () => {
    const auth = useAuth();

    const [first, second] = await Promise.all([
        auth.ensureLoaded(),
        auth.ensureLoaded(),
    ]);
    await auth.ensureLoaded();

    expect(first).toEqual(kari);
    expect(second).toEqual(kari);
    expect(get).toHaveBeenCalledTimes(1);
    expect(auth.signedIn).toBe(true);
});

test("login fetches the CSRF cookie, posts, then loads the user", async () => {
    const auth = useAuth();

    await auth.login({
        email: kari.email,
        password: passphrase,
        remember: true,
    });

    expect(get).toHaveBeenNthCalledWith(1, "/sanctum/csrf-cookie");
    expect(post).toHaveBeenCalledWith("/auth/login", {
        email: kari.email,
        password: passphrase,
        remember: true,
    });
    expect(get).toHaveBeenLastCalledWith("/api/user");
    expect(auth.user).toEqual(kari);
});

test("register posts the details and signs in", async () => {
    const auth = useAuth();
    const details = {
        name: kari.name,
        email: kari.email,
        password: passphrase,
    };

    await auth.register(details);

    expect(post).toHaveBeenCalledWith("/auth/register", details);
    expect(auth.user).toEqual(kari);
});

test("logout forgets the user", async () => {
    const auth = useAuth();
    await auth.fetchUser();

    await auth.logout();

    expect(post).toHaveBeenCalledWith("/auth/logout");
    expect(auth.user).toBeNull();
});

test("forgotPassword returns the server's message", async () => {
    post.mockResolvedValue({ data: { message: "If an account exists…" } });

    await expect(useAuth().forgotPassword(kari.email)).resolves.toBe(
        "If an account exists…",
    );
    expect(post).toHaveBeenCalledWith("/auth/forgot-password", {
        email: kari.email,
    });
});

test("resetPassword sets the password then signs in with it", async () => {
    const auth = useAuth();

    await auth.resetPassword({
        token: "t0k",
        email: kari.email,
        password: passphrase,
    });

    expect(post).toHaveBeenNthCalledWith(1, "/auth/reset-password", {
        token: "t0k",
        email: kari.email,
        password: passphrase,
    });
    expect(post).toHaveBeenNthCalledWith(2, "/auth/login", {
        email: kari.email,
        password: passphrase,
    });
    expect(auth.user).toEqual(kari);
});

test("resendVerification posts to Fortify", async () => {
    await useAuth().resendVerification();

    expect(post).toHaveBeenCalledWith("/auth/email/verification-notification");
});
