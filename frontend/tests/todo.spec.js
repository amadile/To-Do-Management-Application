import { expect, test } from "@playwright/test";

test.describe("To-Do Management Application", () => {
  test.beforeEach(async ({ page }) => {
    // Assuming backend is running on 4000
    await page.goto("/");
  });

  test("should load the application", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("To-Do Pro");
  });

  test("should create a new task", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Test Task");
    await page.getByLabel("Description").fill("Test Description");
    await page.getByLabel("Priority").selectOption("high");
    await page.getByLabel("Category").fill("Work");
    await page.click("text=Create");

    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-item .task-title")).toContainText(
      "Test Task"
    );
  });

  test("should list tasks", async ({ page }) => {
    // Create a task first
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("List Test");
    await page.click("text=Create");

    await expect(page.locator(".task-item")).toHaveCount(1);
  });

  test("should filter tasks by priority", async ({ page }) => {
    // Create tasks with different priorities
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("High Priority");
    await page.getByLabel("Priority").selectOption("high");
    await page.click("text=Create");

    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Low Priority");
    await page.getByLabel("Priority").selectOption("low");
    await page.click("text=Create");

    // Filter by high
    await page.getByLabel("Priority").selectOption("high");
    await expect(page.locator(".task-item")).toHaveCount(1);
    await expect(page.locator(".task-item")).toContainText("High Priority");
  });

  test("should search tasks", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Searchable Task");
    await page.getByLabel("Description").fill("Unique description");
    await page.click("text=Create");

    await page.getByPlaceholder("Search tasks...").fill("Unique");
    await expect(page.locator(".task-item")).toHaveCount(1);
  });

  test("should sort tasks", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Z Task");
    await page.click("text=Create");

    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("A Task");
    await page.click("text=Create");

    await page.getByLabel("Sort").selectOption("title");
    const firstTask = page.locator(".task-item").first();
    await expect(firstTask).toContainText("A Task");
  });

  test("should update a task", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Original Task");
    await page.click("text=Create");

    await page.click(".task-item .edit-btn");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Updated Task");
    await page.getByLabel("Priority").selectOption("high");
    await page.click("text=Update");

    await expect(page.locator(".task-item")).toContainText("Updated Task");
  });

  test("should delete a task", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Task to Delete");
    await page.click("text=Create");

    await expect(page.locator(".task-item")).toHaveCount(1);

    await page.click(".task-item .delete-btn");
    await expect(page.locator(".task-item")).toHaveCount(0);
  });

  test("should reorder tasks via drag and drop", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("First Task");
    await page.click("text=Create");

    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Second Task");
    await page.click("text=Create");

    // Assuming drag and drop is implemented
    const firstTask = page.locator(".task-item").first();
    const secondTask = page.locator(".task-item").nth(1);

    await firstTask.dragTo(secondTask);

    // Check order after drag
    await expect(page.locator(".task-item").first()).toContainText(
      "Second Task"
    );
  });

  test("should display categories", async ({ page }) => {
    await page.click("text=+ New");
    await expect(page.getByLabel("Title *")).toBeVisible();
    await page.getByLabel("Title *").fill("Work Task");
    await page.getByLabel("Category").fill("Work");
    await page.click("text=Create");

    await expect(page.locator('option[value="Work"]')).toBeVisible();
  });
});
