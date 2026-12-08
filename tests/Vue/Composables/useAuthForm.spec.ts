import {
    useAuthForm,
    type FormNode,
} from "../../../resources/js/composables/useAuthForm";
import { axiosError } from "../Auth/fixtures";

const fakeNode = (props: { id?: string } = { id: "missing-form" }) => {
    const node: FormNode = {
        props: props as FormNode["props"],
        clearErrors: vi.fn(),
        setErrors: vi.fn(),
    };
    return node;
};

test("ignores a second submit while the first is running", async () => {
    let finish: () => void = () => undefined;
    const action = vi.fn(
        () =>
            new Promise<void>((resolve) => {
                finish = resolve;
            }),
    );
    const { busy, submit } = useAuthForm(action);
    const node = fakeNode();

    submit({}, node);
    submit({}, node);

    expect(action).toHaveBeenCalledTimes(1);
    expect(busy.value).toBe(true);
    finish();
    await vi.waitFor(() => expect(busy.value).toBe(false));
});

test("keeps field errors in the summary when asked to", async () => {
    const node = fakeNode();
    const { error, submit } = useAuthForm(
        () => Promise.reject(axiosError(422, { errors: { email: ["Nope."] } })),
        { fieldErrors: false },
    );

    submit({}, node);

    await vi.waitFor(() => expect(error.value).toBe("Nope."));
    expect(node.setErrors).not.toHaveBeenCalled();
});

test("survives the form having left the page", async () => {
    const node = fakeNode();
    const { error, submit } = useAuthForm(() =>
        Promise.reject(axiosError(422, { errors: { email: ["Nope."] } })),
    );

    submit({}, node);

    await vi.waitFor(() => expect(error.value).toBe("Nope."));
    expect(node.setErrors).toHaveBeenCalledWith([], { email: ["Nope."] });
});

test("copes with a form node that has no id", async () => {
    const node = fakeNode({});
    const { error, submit } = useAuthForm(() =>
        Promise.reject(axiosError(422, { errors: { email: ["Nope."] } })),
    );

    submit({}, node);

    await vi.waitFor(() => expect(error.value).toBe("Nope."));
    expect(node.setErrors).toHaveBeenCalledWith([], { email: ["Nope."] });
});

test("a non-validation failure sets only the summary", async () => {
    const node = fakeNode();
    const { error, submit } = useAuthForm(() =>
        Promise.reject(axiosError(500)),
    );

    submit({}, node);

    await vi.waitFor(() =>
        expect(error.value).toBe(
            "Something went wrong on our side. Try again in a moment.",
        ),
    );
    expect(node.setErrors).not.toHaveBeenCalled();
});
