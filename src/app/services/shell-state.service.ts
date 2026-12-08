import { Injectable, signal } from '@angular/core';

const COLLAPSED_KEY = 'cufms.sidebarCollapsed';

/**
 * UI-only state of the app shell (header + left menu).
 *
 * Every page has its own <app-main-wrapper>, so the navigation component is created again
 * on each route change. This service keeps what must survive that: the collapsed flag
 * (also kept in localStorage), the menu's scroll position, and the last menu list per
 * module so the menu does not flash empty while the same menu request as before runs again.
 * It holds no business data and makes no API calls.
 */
@Injectable({ providedIn: 'root' })
export class ShellStateService {
  readonly collapsed = signal<boolean>(this.readCollapsed());
  sidebarScrollTop = 0;
  /** Groups open in the left menu when a group click opens its overview page (kept for the next page). */
  carriedOpenMenus: any[] | null = null;
  private menuCache = new Map<string, any[]>();

  toggleCollapsed(): void {
    this.setCollapsed(!this.collapsed());
  }

  setCollapsed(value: boolean): void {
    this.collapsed.set(value);
    try {
      localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0');
    } catch {
      /* storage unavailable: keep the in-memory value */
    }
  }

  /** Last menu of this module for the current login (keyed by the session token). */
  cachedMenu<T>(module: string): T[] {
    return (this.menuCache.get(this.menuKey(module)) as T[]) ?? [];
  }

  cacheMenu(module: string, menu: any[]): void {
    this.menuCache.clear();
    this.menuCache.set(this.menuKey(module), menu ?? []);
  }

  clearMenuCache(): void {
    this.menuCache.clear();
  }

  private menuKey(module: string): string {
    let token = '';
    try {
      token = localStorage.getItem('token') ?? '';
    } catch {
      /* ignore */
    }
    return `${module}|${token}`;
  }

  private readCollapsed(): boolean {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  }
}
