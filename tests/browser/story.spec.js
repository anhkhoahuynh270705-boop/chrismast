import { test, expect } from "@playwright/test";
import { CONFIG } from "../../src/config.js";
test("roof starts an automatic descent without more scrolling", async ({
  page,
}) => {
  test.setTimeout(45000);
  await page.route("**/*.hdr", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#loading")).toHaveClass("done", {
    timeout: 20000,
  });
  await page
    .locator("#chimney")
    .evaluate((el) => window.scrollTo(0, el.offsetTop + 2));
  await expect(page.locator("body")).toHaveClass(/chimney-playing/);
  await expect(page.locator("body")).not.toHaveClass(/chimney-playing/, {
    timeout: 20000,
  });
  expect(
    await page
      .locator("#gift")
      .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
  ).toBeLessThan(3);
  await expect(page.locator("#open-gift")).toBeInViewport();
  await expect(page.locator("#unlocked-story")).toBeHidden();
});
test("birthday gate, photo modal, letter and replay", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*.hdr", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#loading")).toHaveClass("done", {
    timeout: 20000,
  });
  await expect(page.locator("#unlocked-story")).toBeHidden();
  await page.locator("#open-gift").click();
  await page.locator("[name=day]").fill("24");
  await page.locator("[name=month]").fill("12");
  await page.locator("#birthday-form button").click();
  await expect(page.locator("#birthday-error")).not.toBeEmpty();
  await expect(page.locator("#unlocked-story")).toBeHidden();
  await page.locator("[name=day]").fill("25");
  await page.locator("#birthday-form button").click();
  await expect(page.locator("#unlocked-story")).toBeVisible();
  await expect(page.locator(".polaroid")).toHaveCount(CONFIG.memories.length);
  await expect(page.locator("body")).toHaveClass(/memory-scene/, {
    timeout: 10000,
  });
  await page.locator("#pause-journey").click();
  await page.locator(".polaroid").first().click();
  await expect(page.locator("#photo-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#photo-dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Cảnh 7", exact: true }).click();
  await page.locator("#replay").scrollIntoViewIfNeeded();
  await expect(page.locator("#letter-text")).not.toBeEmpty();
  await page.locator("#replay").click();
  await expect(page.locator("#unlocked-story")).toBeHidden();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  expect(errors).toEqual([]);
});

test("gift automatically travels through memories to the letter", async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.route("**/*.hdr", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#loading")).toHaveClass("done", {
    timeout: 20000,
  });
  await page.locator("#open-gift").click();
  await page.locator("[name=day]").fill(String(CONFIG.birthday.day));
  await page.locator("[name=month]").fill(String(CONFIG.birthday.month));
  await page.locator("#birthday-form button").click();
  await expect(page.locator("#pause-journey")).toBeVisible();
  await expect(page.locator("#pause-journey")).toBeHidden({ timeout: 60000 });
  await expect(page.locator("#letter-text")).not.toBeEmpty();
  await expect(page.locator("#scene-count")).toHaveText("07");
  expect(
    await page
      .locator("#finale")
      .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
  ).toBeLessThan(3);
});
