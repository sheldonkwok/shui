import { expect, test } from "@playwright/test";

test.describe("Plant list page", () => {
  test("shows the Shui brand mark", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Brand Mark Plant" } });
    const { id } = await res.json();
    try {
      await page.goto("/");
      await expect(page.getByRole("img", { name: "Shui" })).toBeVisible();
    } finally {
      await request.delete(`/api/plants/${id}`);
    }
  });

  test("serves the favicon it links to", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator('link[rel="icon"]').getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  });

  test("shows empty state when no plants exist", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("No plants yet. Add your first plant above!")).toBeVisible();
  });

  test("has an add-plant sprout button", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Add a new plant" })).toBeVisible();
  });
});

test.describe("Plant watering", () => {
  let plantId: number;

  test.afterEach(async ({ request }) => {
    if (plantId) {
      await request.delete(`/api/plants/${plantId}`);
      plantId = 0;
    }
  });

  test("last watered in action dialog shows 0d after watering today", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Dialog Watered Plant" } });
    const { id } = await res.json();
    plantId = id;

    await request.post(`/api/plants/${id}/water`, { data: { fertilized: false } });

    await page.goto("/");

    const plantRow = page.getByRole("listitem").filter({ hasText: "E2E Dialog Watered Plant" });
    await expect(plantRow.getByText("Today")).toBeVisible();

    await plantRow.getByRole("button", { name: "E2E Dialog Watered Plant" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("0d")).toBeVisible();
  });

  test("action dialog shows an active delay next to the cycle time", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Delayed Plant" } });
    const { id } = await res.json();
    plantId = id;

    await request.post(`/api/plants/${id}/water`, { data: { fertilized: false } });
    await request.post(`/api/plants/${id}/delay`, { data: { numDays: 4 } });

    await page.goto("/");
    const plantRow = page.getByRole("listitem").filter({ hasText: "E2E Delayed Plant" });
    await plantRow.getByRole("button", { name: "E2E Delayed Plant" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("img", { name: "Average watering interval, delayed 4d" })).toBeVisible();
  });

  test("delay days can be scrolled or tapped", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Wheel Plant" } });
    plantId = (await res.json()).id;

    await page.goto("/");
    await page.getByRole("listitem").getByRole("button", { name: "E2E Wheel Plant" }).click();

    const wheel = page.getByRole("listbox", { name: "Delay days" });
    const selected = wheel.getByRole("option", { selected: true });
    await expect(selected).toHaveText("3");

    await wheel.hover();
    await page.mouse.wheel(0, 48);
    await expect(selected).toHaveText("5");

    await wheel.click({ position: { x: 19, y: 6 } });
    await expect(selected).toHaveText("6");
    await wheel.click({ position: { x: 19, y: 48 } });
    await expect(selected).toHaveText("5");
  });

  test("add a plant, water it, and verify it was watered today", async ({ page }) => {
    await page.goto("/");

    let capturedId = 0;
    page.on("response", async (response) => {
      if (response.url().includes("/api/plants") && response.request().method() === "POST") {
        const body = await response.json().catch(() => null);
        if (body?.id) capturedId = body.id;
      }
    });

    const sproutButton = page.getByRole("button", { name: "Add a new plant" });
    await sproutButton.click();
    const nameInput = page.getByPlaceholder("Add a new plant");
    await nameInput.fill("E2E Test Plant");
    await nameInput.press("Enter");

    await expect(page.getByText("E2E Test Plant")).toBeVisible();
    plantId = capturedId;
    await page.keyboard.press("Escape");

    const plantButton = page.getByRole("listitem").getByRole("button", { name: "E2E Test Plant" });
    await plantButton.click();

    const waterButton = page.getByRole("button", { name: "Water plant" });
    await expect(waterButton).toBeEnabled();
    await waterButton.click();

    await expect(waterButton).not.toBeVisible();
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Today")).toBeVisible();
  });
});

test.describe("Watering editing", () => {
  let plantId: number;

  test.afterEach(async ({ request }) => {
    if (plantId) {
      await request.delete(`/api/plants/${plantId}`);
      plantId = 0;
    }
  });

  test("edit and delete a watering from the calendar rail", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Watering Edit Plant" } });
    const { id } = await res.json();
    plantId = id;

    await request.post(`/api/plants/${id}/water`, { data: { fertilized: false } });

    await page.goto("/");

    const plantRow = page.getByRole("listitem").filter({ hasText: "E2E Watering Edit Plant" });
    await plantRow.getByRole("button", { name: "E2E Watering Edit Plant" }).click();

    const dialog = page.getByRole("dialog");
    const wateringCell = dialog.getByRole("button", { name: /^Edit watering on / });
    await expect(wateringCell).toHaveCount(1);
    await wateringCell.click();

    const backButton = dialog.getByRole("button", { name: "Back to plant actions" });
    await expect(backButton).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Water plant" })).toHaveCount(0);
    await expect(dialog.getByText("Today")).toBeVisible();
    const fertilizeToggle = dialog.getByRole("button", { name: "Toggle fertilize" });
    await expect(fertilizeToggle).toHaveAttribute("aria-pressed", "false");

    await fertilizeToggle.click();
    await expect(fertilizeToggle).toHaveAttribute("aria-pressed", "true");

    await backButton.click();
    await expect(dialog.getByRole("button", { name: "Water plant" })).toBeVisible();

    await dialog.getByRole("button", { name: /^Edit watering on / }).click();
    await dialog.getByRole("button", { name: "Delete watering" }).click();
    await expect(dialog.getByRole("button", { name: "Water plant" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /^Edit watering on / })).toHaveCount(0);
  });

  test("repot toggles independently of fertilizer", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Repot Plant" } });
    const { id } = await res.json();
    plantId = id;

    await request.post(`/api/plants/${id}/water`, { data: { fertilized: true } });

    await page.goto("/");

    const plantRow = page.getByRole("listitem").filter({ hasText: "E2E Repot Plant" });
    await plantRow.getByRole("button", { name: "E2E Repot Plant" }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /^Edit watering on / }).click();

    const fertilizeToggle = dialog.getByRole("button", { name: "Toggle fertilize" });
    const repotToggle = dialog.getByRole("button", { name: "Toggle repot" });
    await expect(fertilizeToggle).toHaveAttribute("aria-pressed", "true");
    await expect(repotToggle).toHaveAttribute("aria-pressed", "false");

    await repotToggle.click();
    await expect(repotToggle).toHaveAttribute("aria-pressed", "true");
    await expect(fertilizeToggle).toHaveAttribute("aria-pressed", "true");

    await dialog.getByRole("button", { name: "Back to plant actions" }).click();
    await expect(dialog.getByRole("img", { name: "Last repotted" })).toContainText("0d");
  });

  test("clicking outside the edit view returns to the plant list", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Watering Dismiss Plant" } });
    const { id } = await res.json();
    plantId = id;

    await request.post(`/api/plants/${id}/water`, { data: { fertilized: false } });

    await page.goto("/");

    const plantRow = page.getByRole("listitem").filter({ hasText: "E2E Watering Dismiss Plant" });
    await plantRow.getByRole("button", { name: "E2E Watering Dismiss Plant" }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /^Edit watering on / }).click();
    await expect(dialog.getByRole("button", { name: "Back to plant actions" })).toBeVisible();

    await page.mouse.click(5, 5);
    await expect(dialog).not.toBeVisible();
    await expect(plantRow).toBeVisible();

    await plantRow.getByRole("button", { name: "E2E Watering Dismiss Plant" }).click();
    await expect(dialog.getByRole("button", { name: "Water plant" })).toBeVisible();
  });
});

test.describe("Inline editing", () => {
  let plantId: number;

  test.afterEach(async ({ request }) => {
    if (plantId) {
      await request.delete(`/api/plants/${plantId}`);
      plantId = 0;
    }
  });

  test("renames a plant and saves only the picked species suggestion", async ({ page, request }) => {
    const res = await request.post("/api/plants", { data: { name: "E2E Rename Plant" } });
    plantId = (await res.json()).id;

    const classified: unknown[] = [];
    await page.route("https://api.gbif.org/**", (route) =>
      route.fulfill({
        json: [{ canonicalName: "Ficus elastica", scientificName: "Ficus elastica Roxb." }],
        headers: { "access-control-allow-origin": "*" },
      }),
    );
    await page.route("**/api/plants/*/classify", (route) => {
      classified.push(route.request().postDataJSON());
      return route.fulfill({ json: {} });
    });

    await page.goto("/");
    await page.getByRole("listitem").getByRole("button", { name: "E2E Rename Plant" }).click();
    const dialog = page.getByRole("dialog").first();
    const inputs = dialog.getByRole("textbox");

    await inputs.nth(0).click();
    await inputs.nth(0).fill("E2E Renamed Plant");
    await inputs.nth(0).press("Enter");
    await expect(page.getByRole("heading", { name: "E2E Renamed Plant" })).toBeAttached();
    await expect(
      page.getByRole("listitem", { includeHidden: true }).filter({ hasText: "E2E Renamed Plant" }),
    ).toHaveCount(1);

    await inputs.nth(1).click();
    await inputs.nth(1).fill("Ficus e");
    await page.getByRole("button", { name: "Ficus elastica" }).click();
    await expect(inputs.nth(1)).toHaveValue("Ficus elastica");
    await expect(page.getByRole("button", { name: "Ficus elastica" })).toHaveCount(0);

    await inputs.nth(0).click();
    await expect(inputs.nth(0)).toBeEditable();
    expect(classified).toEqual([{ species: "Ficus elastica" }]);
  });
});
