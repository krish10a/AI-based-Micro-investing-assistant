/** E2E tests for goals flow using Playwright. */

import { test, expect } from '@playwright/test';

test.describe('Goals Flow E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to goals page
    await page.goto('/goals');
  });

  test('should display goals page with empty state', async ({ page }) => {
    // Check for empty state
    await expect(page.locator('text=No Goals Yet')).toBeVisible();
    await expect(page.locator('text=Start your investment journey')).toBeVisible();
  });

  test('should open add goal modal', async ({ page }) => {
    // Click add new goal button
    await page.click('button:has-text("Add New Goal")');

    // Check modal is open
    await expect(page.locator('text=Define Vision')).toBeVisible();
    await expect(page.locator('input[placeholder="e.g., Tesla Model S Fund"]')).toBeVisible();
  });

  test('should create a new goal', async ({ page }) => {
    // Open add goal modal
    await page.click('button:has-text("Add New Goal")');

    // Fill in goal details
    await page.fill('input[placeholder="e.g., Tesla Model S Fund"]', 'Emergency Fund');
    await page.fill('input[type="number"][placeholder="0"]', '300000');

    // Select category
    await page.click('button:has-text("Retirement")');

    // Set target date (1 year from now)
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const dateString = futureDate.toISOString().split('T')[0];
    await page.fill('input[type="date"]', dateString);

    // Set priority
    await page.click('button:has-text("Critical")');

    // Set monthly contribution
    const monthlyInputs = page.locator('input[type="number"]').all();
    await monthlyInputs[1].fill('25000');

    // Submit form
    await page.click('button:has-text("Begin Tracking")');

    // Check for success message
    await expect(page.locator('text=Goal created successfully')).toBeVisible();

    // Check goal is displayed
    await expect(page.locator('text=Emergency Fund')).toBeVisible();
  });

  test('should validate past date', async ({ page }) => {
    // Open add goal modal
    await page.click('button:has-text("Add New Goal")');

    // Fill in goal details
    await page.fill('input[placeholder="e.g., Tesla Model S Fund"]', 'Test Goal');
    await page.fill('input[type="number"][placeholder="0"]', '100000');

    // Set past date
    const pastDate = new Date();
    pastDate.setFullYear(pastDate.getFullYear() - 1);
    const dateString = pastDate.toISOString().split('T')[0];
    await page.fill('input[type="date"]', dateString);

    // Submit form
    await page.click('button:has-text("Begin Tracking")');

    // Check for validation error
    await expect(page.locator('text=Target date must be in the future')).toBeVisible();
  });

  test('should validate negative amount', async ({ page }) => {
    // Open add goal modal
    await page.click('button:has-text("Add New Goal")');

    // Fill in goal details with negative amount
    await page.fill('input[placeholder="e.g., Tesla Model S Fund"]', 'Test Goal');
    await page.fill('input[type="number"][placeholder="0"]', '-100000');

    // Submit form
    await page.click('button:has-text("Begin Tracking")');

    // Check for validation error
    await expect(page.locator('text=Target amount must be positive')).toBeVisible();
  });

  test('should display goal cards with correct information', async ({ page }) => {
    // Create a goal first (assuming one exists)
    const goalCard = page.locator('[role="button"]').first();

    // Check goal card elements
    await expect(goalCard.locator('text=Saved')).toBeVisible();
    await expect(goalCard.locator('text=Monthly Auto-Invest')).toBeVisible();
    await expect(goalCard.locator('text=Gap to Goal')).toBeVisible();
  });

  test('should show edit and delete buttons on hover', async ({ page }) => {
    // Hover over a goal card
    const goalCard = page.locator('[role="button"]').first();
    await goalCard.hover();

    // Check for edit and delete buttons
    await expect(goalCard.locator('button[aria-label*="Edit"]')).toBeVisible();
    await expect(goalCard.locator('button[aria-label*="Delete"]')).toBeVisible();
  });

  test('should delete a goal with confirmation', async ({ page }) => {
    // Hover over a goal card
    const goalCard = page.locator('[role="button"]').first();
    await goalCard.hover();

    // Click delete button
    await goalCard.locator('button[aria-label*="Delete"]').click();

    // Check for confirmation dialog
    await expect(page.locator('text=Are you sure you want to delete')).toBeVisible();

    // Confirm deletion
    await page.click('button:has-text("OK")');

    // Check for success message
    await expect(page.locator('text=Goal deleted successfully')).toBeVisible();
  });

  test('should display allocation summary', async ({ page }) => {
    // Check for allocation summary section
    await expect(page.locator('text=Monthly Allocation Surplus')).toBeVisible();
    await expect(page.locator('text=Budget Utilization')).toBeVisible();
  });

  test('should navigate through pagination', async ({ page }) => {
    // Check if pagination is visible (only if there are many goals)
    const pagination = page.locator('.flex.justify-center');
    const isVisible = await pagination.isVisible();

    if (isVisible) {
      // Click next page
      await pagination.locator('button').nth(1).click();

      // Check that page changed
      const activePage = pagination.locator('button.bg-white');
      await expect(activePage).toHaveText('2');
    }
  });

  test('should close modal on cancel', async ({ page }) => {
    // Open add goal modal
    await page.click('button:has-text("Add New Goal")');

    // Click close button
    await page.click('button[aria-label="Close modal"]');

    // Check modal is closed
    await expect(page.locator('text=Define Vision')).not.toBeVisible();
  });

  test('should display goal status badges', async ({ page }) => {
    // Check for status badges
    const statusBadges = page.locator('[class*="bg-emerald-400/10"], [class*="bg-red-400/10"], [class*="bg-cyan-400/10"]');
    const count = await statusBadges.count();

    // At least one status badge should be visible if goals exist
    if (count > 0) {
      await expect(statusBadges.first()).toBeVisible();
    }
  });

  test('should display priority badges', async ({ page }) => {
    // Check for priority badges
    const priorityBadges = page.locator('text=Low, text=Medium, text=High, text=Critical');
    const count = await priorityBadges.count();

    // At least one priority badge should be visible if goals exist
    if (count > 0) {
      await expect(priorityBadges.first()).toBeVisible();
    }
  });

  test('should be keyboard accessible', async ({ page }) => {
    // Tab to first goal card
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Press Enter to open goal details
    await page.keyboard.press('Enter');

    // Check for edit alert (or edit modal)
    await expect(page.locator('text=Edit functionality coming soon')).toBeVisible();
  });
});
