import { describe, expect, it } from "vitest";

import "../../src/date-picker/view.js";
import { fixture, html } from "../helpers/dom.js";

describe("maint-date-picker", () => {
  it("renders days for the visible month and emits selection", async () => {
    const picker = await fixture<HTMLElement>(html`
      <maint-date-picker
        .open=${true}
        .value=${"2024-02-15"}
        .locale=${"en"}
        .weekStart=${1}
      ></maint-date-picker>
    `);

    const buttons = Array.from(picker.querySelectorAll("button.date-picker-day"));
    expect(buttons.length).toBe(42);

    const inMonth = buttons.find((btn) => !btn.classList.contains("muted") && btn.textContent?.trim() === "15");
    if (!inMonth) {
      throw new Error("Expected to find a day button for the selected date");
    }

    const selection = new Promise<CustomEvent>((resolve) => {
      picker.addEventListener("date-selected", (event) => resolve(event as CustomEvent));
    });

    (inMonth as HTMLButtonElement).click();
    const event = await selection;
    expect(event.detail).toEqual({ value: "2024-02-15" });
  });
});

describe("maint-date-picker weekday header", () => {
  // weekStart is 0/7 for Sunday, 1 for Monday, 6 for Saturday
  it.each([
    { weekStart: 1, first: "Mon" },
    { weekStart: 7, first: "Sun" },
    { weekStart: 0, first: "Sun" },
    { weekStart: 6, first: "Sat" }
  ])("lines up with the dates for weekStart $weekStart", async ({ weekStart, first }) => {
    const picker = await fixture<HTMLElement>(html`
      <maint-date-picker
        .open=${true}
        .value=${"2026-12-15"}
        .locale=${"en"}
        .weekStart=${weekStart}
      ></maint-date-picker>
    `);

    const header = Array.from(picker.querySelectorAll(".date-picker-weekdays span"), (label) =>
      label.textContent?.trim()
    );
    const selected = Array.from(picker.querySelectorAll(".date-picker-day")).findIndex((day) =>
      day.classList.contains("selected")
    );

    expect(header[0]).toBe(first);
    // 2026-12-15 is a Tuesday
    expect(header[selected % 7]).toBe("Tue");
  });
});
