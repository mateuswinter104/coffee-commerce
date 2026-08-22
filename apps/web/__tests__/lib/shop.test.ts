import {
  SHOP_PATH,
  activeFilterCount,
  buildShopHref,
  pageHref,
  parseShopParams,
  sortHref,
  toggleFilterHref,
  toggleStockHref,
  type ShopParams,
} from "@/lib/shop";

function makeParams(overrides: Partial<ShopParams> = {}): ShopParams {
  return {
    category: [],
    roast: [],
    process: [],
    origin: [],
    inStock: false,
    sort: "featured",
    page: 1,
    ...overrides,
  };
}

describe("parseShopParams", () => {
  it("sem query, tudo começa no padrão", () => {
    expect(parseShopParams({})).toEqual(makeParams());
  });

  it("aceita um valor só ou vários no mesmo grupo", () => {
    const params = parseShopParams({ category: "espresso", roast: ["light", "dark"] });

    expect(params.category).toEqual(["espresso"]);
    expect(params.roast).toEqual(["light", "dark"]);
  });

  it("descarta valores vazios", () => {
    expect(parseShopParams({ roast: ["", "  ", "light"] }).roast).toEqual(["light"]);
  });

  it("cai na primeira página quando o número não faz sentido", () => {
    expect(parseShopParams({ page: "abc" }).page).toBe(1);
    expect(parseShopParams({ page: "-3" }).page).toBe(1);
    expect(parseShopParams({ page: "1.5" }).page).toBe(1);
    expect(parseShopParams({ page: "4" }).page).toBe(4);
  });

  it("ignora uma ordenação que não existe", () => {
    expect(parseShopParams({ sort: "capivara" }).sort).toBe("featured");
    expect(parseShopParams({ sort: "price_asc" }).sort).toBe("price_asc");
  });

  it("só liga o estoque com o valor exato", () => {
    expect(parseShopParams({ in_stock: "1" }).inStock).toBe(true);
    expect(parseShopParams({ in_stock: "true" }).inStock).toBe(false);
  });
});

describe("buildShopHref", () => {
  it("sem filtro nenhum, é o endereço limpo da loja", () => {
    expect(buildShopHref(makeParams())).toBe(SHOP_PATH);
  });

  it("repete a chave para cada valor do grupo", () => {
    expect(buildShopHref(makeParams({ roast: ["light", "dark"] }))).toBe(
      `${SHOP_PATH}?roast=light&roast=dark`,
    );
  });

  it("omite o que já é padrão do servidor", () => {
    expect(buildShopHref(makeParams({ sort: "featured", page: 1 }))).toBe(SHOP_PATH);
    expect(buildShopHref(makeParams({ sort: "name", page: 2 }))).toBe(
      `${SHOP_PATH}?sort=name&page=2`,
    );
  });

  it("não parte uma origem que tem vírgula dentro", () => {
    const href = buildShopHref(makeParams({ origin: ["Franca, SP"] }));

    expect(href).toBe(`${SHOP_PATH}?origin=Franca%2C+SP`);
    expect(new URL(href, "http://x").searchParams.getAll("origin")).toEqual(["Franca, SP"]);
  });
});

describe("toggleFilterHref", () => {
  it("liga um valor que estava desligado", () => {
    expect(toggleFilterHref(makeParams(), "roast", "light")).toBe(`${SHOP_PATH}?roast=light`);
  });

  it("desliga um valor que já estava marcado", () => {
    const params = makeParams({ roast: ["light", "dark"] });

    expect(toggleFilterHref(params, "roast", "light")).toBe(`${SHOP_PATH}?roast=dark`);
  });

  it("mexer no filtro volta para a primeira página", () => {
    const params = makeParams({ roast: ["light"], page: 3 });

    expect(toggleFilterHref(params, "roast", "dark")).toBe(
      `${SHOP_PATH}?roast=light&roast=dark`,
    );
  });

  it("preserva os outros grupos", () => {
    const params = makeParams({ category: ["espresso"], roast: ["light"] });

    expect(toggleFilterHref(params, "process", "natural")).toBe(
      `${SHOP_PATH}?category=espresso&roast=light&process=natural`,
    );
  });
});

describe("estoque, ordenação e página", () => {
  it("o estoque alterna e também volta para a primeira página", () => {
    expect(toggleStockHref(makeParams({ page: 2 }))).toBe(`${SHOP_PATH}?in_stock=1`);
    expect(toggleStockHref(makeParams({ inStock: true }))).toBe(SHOP_PATH);
  });

  it("trocar a ordenação volta para a primeira página, mantendo os filtros", () => {
    const params = makeParams({ roast: ["light"], page: 5 });

    expect(sortHref(params, "price_asc")).toBe(`${SHOP_PATH}?roast=light&sort=price_asc`);
  });

  it("mudar de página mantém tudo o que já estava filtrado", () => {
    const params = makeParams({ roast: ["light"], inStock: true, sort: "name" });

    expect(pageHref(params, 3)).toBe(
      `${SHOP_PATH}?roast=light&in_stock=1&sort=name&page=3`,
    );
  });
});

describe("activeFilterCount", () => {
  it("conta cada valor marcado, somando o estoque", () => {
    expect(activeFilterCount(makeParams())).toBe(0);
    expect(
      activeFilterCount(
        makeParams({ category: ["espresso"], roast: ["light", "dark"], inStock: true }),
      ),
    ).toBe(4);
  });

  it("ordenação e página não são filtros", () => {
    expect(activeFilterCount(makeParams({ sort: "name", page: 4 }))).toBe(0);
  });
});
