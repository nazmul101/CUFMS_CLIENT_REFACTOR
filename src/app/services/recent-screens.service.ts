import { Injectable } from '@angular/core';

export interface RecentScreen {
  name: string;
  route: string;
  /** epoch milliseconds of the last time the screen was opened */
  time: number;
}

const KEY = 'cufms.recentScreens';
const MAX = 5;

/**
 * "Recently opened" on the dashboard: the last screens the user opened from the menu.
 * Browser storage only (localStorage); no API call, nothing business-related.
 */
@Injectable({ providedIn: 'root' })
export class RecentScreensService {
  list(): RecentScreen[] {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(raw) ? raw.filter((r) => r && r.route && r.name) : [];
    } catch {
      return [];
    }
  }

  record(name: string, route: string): void {
    if (!name || !route) return;
    const rest = this.list().filter((r) => r.route !== route);
    rest.unshift({ name, route, time: Date.now() });
    try {
      localStorage.setItem(KEY, JSON.stringify(rest.slice(0, MAX)));
    } catch {
      /* storage unavailable: skip */
    }
  }
}
