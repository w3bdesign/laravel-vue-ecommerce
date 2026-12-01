import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/vue";

import RangeTable from "../../../resources/js/components/Index/RangeTable.vue";
import type { Product } from "../../../resources/js/types/api";
import { makeProduct, makeRouter, products } from "../Products/fixtures";

const renderTable = async (rows: Product[]) => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    return render(RangeTable, {
        props: { products: rows },
        global: { plugins: [router] },
    });
};

test("lists one row per product with its link, aisle and key specs", async () => {
    await renderTable(products);

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(products.length);

    const first = within(rows[0]!);
    expect(first.getByRole("link", { name: "Aurora Air 13" })).toHaveAttribute(
        "href",
        "/product/aurora-air-13",
    );
    expect(first.getByText("Ultrabooks")).toBeInTheDocument();
    expect(first.getByText("8-core")).toBeInTheDocument();
    expect(first.getByText("16 GB")).toBeInTheDocument();
    expect(first.getByText("13.3 inch")).toBeInTheDocument();
    expect(first.getByText("1.1 kg")).toBeInTheDocument();
});

test("leaves cells blank for a product without aisle or specs", async () => {
    await renderTable([makeProduct({ categories: undefined, specs: {} })]);

    const row = screen.getAllByRole("row")[1]!;
    const cells = within(row).getAllByRole("cell");
    expect(cells[0]).toHaveTextContent(/^$/);
    expect(cells[1]).toHaveTextContent(/^$/);
});
