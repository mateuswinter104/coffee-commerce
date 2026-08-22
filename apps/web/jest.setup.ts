import "@testing-library/jest-dom";

// Este setup roda nos dois ambientes (jsdom e node). Os arquivos com
// @jest-environment node não têm window, daí o guard.
if (typeof window !== "undefined") {
  beforeEach(() => {
    window.localStorage.clear();
    // O tema escreve em <html>; sem isso um teste vaza estado no próximo.
    document.documentElement.removeAttribute("data-theme");
  });
}
