// Clicks through every feature of the app in a real browser.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { DATA_FILE, QUOTES, resetData } from "./fixtures";

const savedQuotes = () => JSON.parse(readFileSync(DATA_FILE, "utf8")) as Array<Record<string, unknown>>;
const list = (page: Page) => page.locator("ul > li article");
const card = (page: Page, text: string) => list(page).filter({ hasText: text });
const randomQuote = (page: Page) => page.getByRole("region", { name: "Random quote" });
// A form field by its exact label, ignoring pages Next.js keeps hidden in the background.
// Matched by role and accessible name (as a screen reader sees it), not by label text:
// the label wraps the input, so its text would include whatever is typed in it.
const field = (page: Page, label: string) =>
  page
    .getByRole(label === "Status" ? "combobox" : "textbox", { name: label, exact: true })
    .filter({ visible: true });

test.beforeEach(async ({ page }) => {
  resetData();
  await page.goto("/");
});

test("home page shows the random quote, the count and every quote", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Quotes" })).toBeVisible();
  await expect(randomQuote(page).locator("blockquote")).toBeVisible();
  await expect(page.getByText("3 quotes", { exact: true })).toBeVisible();
  await expect(list(page)).toHaveCount(3);
  // newest first
  await expect(list(page).first()).toContainText("Seneca");
  await expect(card(page, "echoes in eternity")).toContainText("Popularised by the film Gladiator.");
});

test("'Show another' changes the random quote", async ({ page }) => {
  const quote = randomQuote(page).locator("blockquote");
  for (let i = 0; i < 3; i++) {
    const before = await quote.getAttribute("data-random-quote");
    await randomQuote(page).getByRole("button", { name: "Show another" }).click();
    await expect(quote).not.toHaveAttribute("data-random-quote", before!);
  }
});

test("copy button puts the quote on the clipboard", async ({ page }) => {
  const frost = card(page, "always through");
  await frost.getByRole("button", { name: "Copy" }).click();
  await expect(frost.getByRole("button", { name: "Copied!" })).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toBe('"The best way out is always through." — Robert Frost');
  await expect(frost.getByRole("button", { name: "Copy" })).toBeVisible(); // resets after 1.5 s

  await randomQuote(page).getByRole("button", { name: "Copy" }).click();
  await expect(randomQuote(page).getByRole("button", { name: "Copied!" })).toBeVisible();
});

test("add a quote: empty text is rejected, then a full quote is saved", async ({ page }) => {
  await page.getByRole("link", { name: "Add quote" }).click();
  await expect(page).toHaveURL(/\/quotes\/new$/);

  await field(page, "Quote *").fill("   ");
  await field(page, "Author").fill("Kept after error");
  await page.getByRole("button", { name: "Save quote" }).click();
  // (Next.js also has an empty, invisible role="alert" route announcer, so filter by text)
  await expect(page.getByRole("alert").filter({ hasText: "Please enter the quote text." })).toBeVisible();
  await expect(field(page, "Author")).toHaveValue("Kept after error"); // typed values survive

  await field(page, "Quote *").fill("Simplicity is the ultimate sophistication.");
  await field(page, "Author").fill("Leonardo da Vinci");
  await field(page, "Source").fill("Attributed");
  await field(page, "Tags").fill("Design, simplicity ,design");
  await field(page, "Status").selectOption("in-progress");
  await field(page, "Notes").fill("Probably not really his.");
  await page.getByRole("button", { name: "Save quote" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("4 quotes", { exact: true })).toBeVisible();
  const added = card(page, "ultimate sophistication");
  await expect(list(page).first()).toContainText("ultimate sophistication"); // newest first
  await expect(added).toContainText("Leonardo da Vinci");
  await expect(added).toContainText("#design");
  await expect(added).toContainText("#simplicity");
  await expect(added.getByLabel("Status")).toHaveValue("in-progress");

  const saved = savedQuotes().find((q) => q.author === "Leonardo da Vinci")!;
  expect(saved.tags).toEqual(["design", "simplicity"]);
});

test("a quote with only text is enough", async ({ page }) => {
  await page.goto("/quotes/new");
  await field(page, "Quote *").fill("Just the words.");
  await page.getByRole("button", { name: "Save quote" }).click();
  await expect(page).toHaveURL(/\/$/);
  const added = card(page, "Just the words.");
  await expect(added.getByLabel("Status")).toHaveValue("not-started");
  const saved = savedQuotes().find((q) => q.text === "Just the words.")!;
  expect(saved).not.toHaveProperty("author");
  expect(saved.tags).toEqual([]);
});

test("search finds words anywhere, ignoring case", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search" });
  await search.fill("ETERNITY");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=ETERNITY/);
  await expect(page.getByText("1 of 3 quotes")).toBeVisible();
  await expect(list(page)).toHaveCount(1);
  await expect(list(page).first()).toContainText("Marcus Aurelius");

  // matches notes too
  await search.fill("gladiator");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(list(page)).toHaveCount(1);

  // no match
  await search.fill("zzzz");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { name: "No matches" })).toBeVisible();
  await page.getByRole("link", { name: "Clear search and filters" }).first().click();
  await expect(list(page)).toHaveCount(3);
});

test("filters by tag, author, source and status, and they combine", async ({ page }) => {
  const search = page.getByRole("button", { name: "Search" });

  await page.getByLabel("Filter by tag").selectOption("work");
  await search.click();
  await expect(page.getByText("2 of 3 quotes")).toBeVisible();
  await expect(page.getByLabel("Filter by tag")).toHaveValue("work"); // dropdown remembers

  await page.getByLabel("Filter by status").selectOption("done");
  await search.click();
  await expect(page.getByText("1 of 3 quotes")).toBeVisible();
  await expect(list(page).first()).toContainText("Marcus Aurelius");

  await page.goto("/");
  await page.getByLabel("Filter by author").selectOption("Seneca");
  await search.click();
  await expect(list(page)).toHaveCount(1);

  await page.goto("/");
  await page.getByLabel("Filter by source").selectOption("A Servant to Servants");
  await search.click();
  await expect(list(page)).toHaveCount(1);
  await expect(list(page).first()).toContainText("Robert Frost");

  // back button restores the previous filter
  await page.goBack();
  await expect(list(page)).toHaveCount(3);
});

test("status can be changed from the list and is saved", async ({ page }) => {
  const status = card(page, "always through").getByLabel("Status");
  await expect(status).toHaveValue("not-started");
  await status.selectOption("done");
  await expect(status).toBeEnabled(); // finished saving
  await expect.poll(() => savedQuotes().find((q) => q.id === "q-frost")!.status).toBe("done");

  await page.reload();
  await expect(card(page, "always through").getByLabel("Status")).toHaveValue("done");
});

test("edit a quote", async ({ page }) => {
  await card(page, "always through").getByRole("link", { name: /Edit quote/ }).click();
  await expect(page).toHaveURL(/\/quotes\/q-frost\/edit$/);
  await expect(field(page, "Quote *")).toHaveValue("The best way out is always through.");
  await expect(field(page, "Tags")).toHaveValue("courage, work");

  await field(page, "Quote *").fill("The best way out is always through. (edited)");
  await field(page, "Tags").fill("courage");
  await field(page, "Source").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page).toHaveURL(/\/$/);
  const edited = card(page, "(edited)");
  await expect(edited).toBeVisible();
  await expect(edited).not.toContainText("#work");
  await expect(edited).not.toContainText("A Servant to Servants");
  const saved = savedQuotes().find((q) => q.id === "q-frost")!;
  expect(saved.updatedAt).not.toBe(saved.createdAt);

  // Cancel leaves without saving
  await edited.getByRole("link", { name: /Edit quote/ }).click();
  await field(page, "Quote *").fill("should not be saved");
  await page.getByRole("link", { name: "Cancel" }).click();
  await expect(card(page, "should not be saved")).toHaveCount(0);
});

test("delete asks first, 'Keep it' cancels, 'Yes, delete' deletes", async ({ page }) => {
  await page.goto("/quotes/q-seneca/edit");
  await page.getByRole("button", { name: "Delete quote" }).click();
  await expect(page.getByText("Delete this quote? This can't be undone.")).toBeVisible();
  await page.getByRole("button", { name: "Keep it" }).click();
  await expect(page.getByRole("button", { name: "Delete quote" })).toBeVisible();
  expect(savedQuotes()).toHaveLength(3);

  await page.getByRole("button", { name: "Delete quote" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("2 quotes", { exact: true })).toBeVisible();
  await expect(card(page, "imagination")).toHaveCount(0);
  expect(savedQuotes().map((q) => q.id)).toEqual(["q-frost", "q-marcus"]);
});

// Next.js keeps visited pages alive in the background. These check that the
// edit form never comes back with old or discarded values (a bug found in Chrome).
test.describe("edit form always shows the saved quote when reopened", () => {
  const openEdit = async (page: Page) => {
    await card(page, "always through").getByRole("link", { name: /Edit quote/ }).click();
    await expect(page.getByRole("heading", { name: "Edit quote" })).toBeVisible(); // wait until the edit page is showing
  };

  test("after Cancel, the discarded text is gone", async ({ page }) => {
    await openEdit(page);
    await field(page, "Quote *").fill("DISCARDED");
    await field(page, "Status").selectOption("done");
    await page.getByRole("link", { name: "Cancel" }).click();
    await openEdit(page);
    await expect(field(page, "Quote *")).toHaveValue("The best way out is always through.");
    await expect(field(page, "Status")).toHaveValue("not-started");
  });

  test("after saving, the form shows the new values", async ({ page }) => {
    await openEdit(page);
    await field(page, "Author").fill("R. Frost");
    await field(page, "Status").selectOption("done");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\/$/);
    await openEdit(page);
    await expect(field(page, "Author")).toHaveValue("R. Frost");
    await expect(field(page, "Status")).toHaveValue("done");
  });

  test("after a status change in the list, the form shows the new status", async ({ page }) => {
    await openEdit(page); // visit once so the page is kept in the background
    await page.getByRole("link", { name: "Cancel" }).click();
    const status = card(page, "always through").getByLabel("Status");
    await status.selectOption("in-progress");
    await expect(status).toBeEnabled();
    await expect.poll(() => savedQuotes().find((q) => q.id === "q-frost")!.status).toBe("in-progress");
    await openEdit(page);
    await expect(field(page, "Status")).toHaveValue("in-progress");
  });

  test("an old validation error is gone", async ({ page }) => {
    await openEdit(page);
    await field(page, "Quote *").fill("");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Please enter the quote text." })).toBeVisible();
    await page.getByRole("link", { name: "Cancel" }).click();
    await openEdit(page);
    await expect(page.getByRole("alert").filter({ hasText: "Please enter the quote text." })).toHaveCount(0);
    await expect(field(page, "Quote *")).toHaveValue("The best way out is always through.");
  });

  test("an open delete question is closed", async ({ page }) => {
    await openEdit(page);
    await page.getByRole("button", { name: "Delete quote" }).click();
    await page.getByRole("link", { name: "Cancel" }).click();
    await openEdit(page);
    await expect(page.getByRole("button", { name: "Delete quote" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Yes, delete" })).toHaveCount(0);
  });

  test("the add form starts empty after adding a quote", async ({ page }) => {
    await page.getByRole("link", { name: "Add quote" }).click();
    await field(page, "Quote *").fill("First new quote");
    await page.getByRole("button", { name: "Save quote" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole("link", { name: "Add quote" }).click();
    await expect(field(page, "Quote *")).toHaveValue("");
  });
});

test("a quote that doesn't exist shows 'Quote not found'", async ({ page }) => {
  await page.goto("/quotes/does-not-exist/edit");
  await expect(page.getByRole("heading", { name: "Quote not found" })).toBeVisible();
  await page.getByRole("link", { name: "Back to all quotes" }).click();
  await expect(list(page)).toHaveCount(QUOTES.length);
});

test("empty app shows 'No quotes yet'", async ({ page }) => {
  const { writeFileSync } = await import("node:fs");
  writeFileSync(DATA_FILE, "[]\n");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "No quotes yet" })).toBeVisible();
  await page.getByRole("link", { name: "Add your first quote" }).click();
  await expect(page).toHaveURL(/\/quotes\/new$/);
});

test("no errors in the browser console", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await randomQuote(page).getByRole("button", { name: "Show another" }).click();
  await page.goto("/quotes/new");
  await page.goto("/quotes/q-marcus/edit");
  expect(errors).toEqual([]);
});
