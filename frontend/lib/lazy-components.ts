// Heavy component lazy loading utilities
import { lazy, ComponentType } from "react";

interface LazyComponentOptions {
  retries?: number;
  delay?: number;
}

// Lazy load Three.js related components
export const lazyThreeComponent = (
  importFunc: () => Promise<{ default: ComponentType<unknown> }>,
  options?: LazyComponentOptions
) => {
  return lazyWithRetries(importFunc, options?.retries ?? 3, options?.delay ?? 1000);
};

// Lazy load chart components (Recharts)
export const lazyChartComponent = (
  importFunc: () => Promise<{ default: ComponentType<unknown> }>,
  options?: LazyComponentOptions
) => {
  return lazyWithRetries(importFunc, options?.retries ?? 2, options?.delay ?? 500);
};

// Generic lazy loading with retries
function lazyWithRetries(
  importFunc: () => Promise<{ default: ComponentType<unknown> }>,
  retries: number = 3,
  delay: number = 1000
) {
  let retryCount = 0;

  const retryImport = async (): Promise<{ default: ComponentType<unknown> }> => {
    try {
      return await importFunc();
    } catch {
      if (retryCount < retries) {
        retryCount++;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return retryImport();
      }
      throw new Error("Failed to load component");
    }
  };

  return lazy(retryImport);
}
