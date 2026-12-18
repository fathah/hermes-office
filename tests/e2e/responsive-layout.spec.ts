import { expect, test } from "@playwright/test";
import { stubStudioRoute } from "./helpers/studioRoute";

test.beforeEach(async ({ page }) => {
  await stubStudioRoute(page);
  await page.setViewportSize({ width: 375, height: 667 });
});

test("office chat panel and floor navigation fit the mobile viewport", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Close onboarding" }).click();
  await page.getByRole("button", { name: "CHAT" }).click();
  const chatPanel = page.getByRole("region", { name: "Agent chat panel" });
  const floorNavigation = page.getByRole("complementary", { name: "Office floor navigation" });
  await expect(chatPanel).toBeVisible();
  await expect(floorNavigation).toBeVisible();

  const [chatBounds, floorBounds] = await Promise.all([
    chatPanel.boundingBox(),
    floorNavigation.boundingBox(),
  ]);
  expect(chatBounds).not.toBeNull();
  expect(floorBounds).not.toBeNull();
  expect(chatBounds?.x).toBeGreaterThanOrEqual(0);
  expect((chatBounds?.x ?? 0) + (chatBounds?.width ?? 0)).toBeLessThanOrEqual(375);
  expect(floorBounds?.x).toBeGreaterThanOrEqual(0);
  expect((floorBounds?.x ?? 0) + (floorBounds?.width ?? 0)).toBeLessThanOrEqual(375);

  const documentDimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(documentDimensions.scrollWidth).toBeLessThanOrEqual(documentDimensions.clientWidth);
});

test("onboarding dialog fits a short mobile viewport", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("claw3d:onboarding:completed", "false");
  });
  await page.goto("/");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Next" })).toBeVisible();

  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog.getByLabel("Gateway URL")).toBeVisible();
  await expect(dialog.getByLabel("Gateway Token")).toBeVisible();

  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds?.x).toBeGreaterThanOrEqual(0);
  expect(bounds?.y).toBeGreaterThanOrEqual(0);
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(375);
  expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual(667);
});

test("HQ panel fits the mobile viewport and its controls remain reachable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Close onboarding" }).click();

  const toggle = page.getByRole("button", { name: "Open headquarters sidebar" });
  await expect(toggle).toBeVisible();
  await toggle.click({ force: true });

  const panel = page.getByRole("tabpanel");
  await expect(panel).toBeVisible();
  await expect(page.getByRole("tablist", { name: "Headquarters panels" })).toBeVisible();

  const bounds = await panel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds?.x).toBeGreaterThanOrEqual(0);
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(375);
  expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual(667);
});

test("office builder stacks controls and canvas at mobile widths", async ({ page }) => {
  await page.goto("/office/builder");

  const controls = page.getByRole("complementary", { name: "Office builder controls" });
  const canvas = page.getByRole("region", { name: "Office builder canvas" });
  await expect(controls).toBeVisible();
  await expect(canvas).toBeVisible();

  const [controlsBounds, canvasBounds] = await Promise.all([
    controls.boundingBox(),
    canvas.boundingBox(),
  ]);
  expect(controlsBounds).not.toBeNull();
  expect(canvasBounds).not.toBeNull();
  expect(controlsBounds?.width).toBeLessThanOrEqual(375);
  expect(canvasBounds?.width).toBeGreaterThan(0);
  expect(canvasBounds?.height).toBeGreaterThan(0);
  expect(canvasBounds?.y).toBeGreaterThan(controlsBounds?.y ?? 0);

  const documentDimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(documentDimensions.scrollWidth).toBeLessThanOrEqual(documentDimensions.clientWidth);
});

test("office builder keeps controls beside the canvas on tablet", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 768 });
  await page.goto("/office/builder");

  const controls = page.getByRole("complementary", { name: "Office builder controls" });
  const canvas = page.getByRole("region", { name: "Office builder canvas" });
  const [controlsBounds, canvasBounds] = await Promise.all([
    controls.boundingBox(),
    canvas.boundingBox(),
  ]);
  expect(controlsBounds).not.toBeNull();
  expect(canvasBounds).not.toBeNull();
  expect(canvasBounds?.x).toBeGreaterThan((controlsBounds?.x ?? 0) + (controlsBounds?.width ?? 0));
  expect(canvasBounds?.width).toBeGreaterThan(300);
});
