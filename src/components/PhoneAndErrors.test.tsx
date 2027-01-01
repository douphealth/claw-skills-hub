import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ChatWidget from "./ChatWidget";
import NewsletterSection from "./NewsletterSection";

const said = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: said }));

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  said.error.mockClear();
  Reflect.set(window, "scrollY", 0);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe("assistant button", () => {
  it("is not offered on the pages while no server answers it", () => {
    expect(readFileSync("src/App.tsx", "utf8")).not.toMatch(/<ChatWidget|import\("@\/components\/ChatWidget"\)/);
  });
  const button = () => host.querySelector<HTMLButtonElement>("[aria-label='Open assistant']")!;
  it("knows whether the page is still at the top, where it would cover the first button of a phone page", () => {
    act(() => root.render(<MemoryRouter><ChatWidget /></MemoryRouter>));
    expect(button().dataset.atTop).toBe("true");
    act(() => { Reflect.set(window, "scrollY", 400); window.dispatchEvent(new Event("scroll")); });
    expect(button().dataset.atTop).toBe("false");
  });
  it("closes with Escape and gives the focus back", () => {
    act(() => root.render(<MemoryRouter><ChatWidget /></MemoryRouter>));
    act(() => button().click());
    const dialog = host.querySelector("[role=dialog]")!;
    expect(dialog.querySelector("[aria-label='Close assistant']")).not.toBeNull();
    act(() => { dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect(host.querySelector("[role=dialog]")).toBeNull();
    expect(document.activeElement).toBe(button());
  });
});

describe("newsletter form", () => {
  it.each([
    ["no internet", async () => { throw new TypeError("Failed to fetch"); }, "No connection. Check your internet and try again."],
    ["an answer that is not JSON", async () => new Response("<html>", { status: 502 }), "Something went wrong. Try again."],
    ["an error of our own server", async () => Response.json({ error: "Please use a valid email address." }, { status: 400 }), "Please use a valid email address."],
  ])("explains %s", async (_name, answer, words) => {
    vi.stubGlobal("fetch", vi.fn(answer));
    act(() => root.render(<NewsletterSection />));
    const field = host.querySelector<HTMLInputElement>("#newsletter-email")!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "reader@example.com");
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => { field.form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await vi.waitFor(() => expect(said.error).toHaveBeenCalledWith(words));
  });
});
