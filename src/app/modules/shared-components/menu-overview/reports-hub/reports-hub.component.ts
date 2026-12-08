import { ChangeDetectionStrategy, Component, ElementRef, HostListener, Input, OnChanges, ViewChild } from '@angular/core';

import { RecentScreensService } from 'src/app/services/recent-screens.service';
import { REPORT_KIND_BY_NAME, REPORT_KINDS, ReportKind } from './reports-hub-info';

export interface HubReport {
  name: string;
  route: string;
}

/** One level-2 menu item of the reports group with its reports (a level-2 report on its own is a group of one). */
export interface HubGroup {
  key: string;
  title: string;
  reports: HubReport[];
}

interface HubRow extends HubReport {
  kind: ReportKind | 'doc';
}

interface HubSection {
  key: string;
  title: string;
  rows: HubRow[];
  /** sections layout: a small group placed next to other small groups (one column of reports) */
  compact?: boolean;
}

/** Groups with at most this many reports sit side by side when two or three of them follow each other. */
const SMALL_GROUP = 2;

interface HubRecent extends HubRow {
  when: string;
}

const STAR_KEY = 'cufms.reportStars';

/** Icon kind of a report (menu names are compared with their spaces tidied: one name has a double space). */
function kindOf(name: string): ReportKind | 'doc' {
  const key = name.trim().replace(/\s+/g, ' ');
  return Object.prototype.hasOwnProperty.call(REPORT_KIND_BY_NAME, key) ? REPORT_KIND_BY_NAME[key] : 'doc';
}

/**
 * Reports hub (design boards ReportsHub / AccReportsHub): the first page of the "CS Reports" and
 * "Accounting Reports" menu groups. Shows the reports of the user's own menu (names, order and
 * routes from the menu), with a client-side search, the group list, the reports the user opened
 * last (the existing recent-screens list) and starred reports (browser storage only).
 * Navigation only: no API call of its own.
 */
@Component({
  selector: 'app-reports-hub',
  templateUrl: './reports-hub.component.html',
  styleUrls: ['./reports-hub.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReportsHubComponent implements OnChanges {
  @Input() title = '';
  @Input() layout: 'sections' | 'cards' = 'sections';
  @Input() groups: HubGroup[] = [];
  @Input() loaded = false;

  @ViewChild('search') searchInput?: ElementRef<HTMLInputElement>;

  query = '';
  /** 'all', 'starred' or a group key (sections layout). */
  selected = 'all';
  total = 0;
  sections: HubSection[] = [];
  visible: HubSection[] = [];
  recent: HubRecent[] = [];
  kinds = REPORT_KINDS;
  starred = new Set<string>();

  constructor(private recentScreens: RecentScreensService) {
    this.starred = this.readStars();
  }

  private shownTitle = '';

  ngOnChanges(): void {
    // the same instance is reused when going from one reports group to the other
    if (this.title !== this.shownTitle) {
      this.shownTitle = this.title;
      this.query = '';
      this.selected = 'all';
    }
    this.sections = this.groups.map((g) => ({
      key: g.key,
      title: g.title,
      rows: g.reports.map((r) => ({ ...r, kind: kindOf(r.name) })),
    }));
    this.total = this.sections.reduce((n, s) => n + s.rows.length, 0);
    const kindsUsed = new Set(this.sections.flatMap((s) => s.rows.map((r) => r.kind)));
    this.kinds = REPORT_KINDS.filter((k) => kindsUsed.has(k.kind));
    if (this.selected !== 'all' && this.selected !== 'starred' && !this.sections.some((s) => s.key === this.selected)) {
      this.selected = 'all';
    }
    this.buildRecent();
    this.applyFilter();
  }

  /** "/" focuses the search box (as in the design), unless the user is typing somewhere. */
  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (e.key !== '/' || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    this.searchInput?.nativeElement.focus();
  }

  onSearch(value: string): void {
    this.query = value ?? '';
    // a search looks in every group
    if (this.query.trim()) this.selected = 'all';
    this.applyFilter();
  }

  select(key: string): void {
    this.selected = key;
    this.query = '';
    this.applyFilter();
  }

  isStarred(route: string): boolean {
    return this.starred.has(route);
  }

  toggleStar(route: string): void {
    if (this.starred.has(route)) this.starred.delete(route);
    else this.starred.add(route);
    try {
      localStorage.setItem(STAR_KEY, JSON.stringify([...this.starred]));
    } catch {
      /* storage unavailable: keep in memory only */
    }
    this.applyFilter();
  }

  get starredCount(): number {
    return this.sections.reduce((n, s) => n + s.rows.filter((r) => this.starred.has(r.route)).length, 0);
  }

  get shown(): number {
    return this.visible.reduce((n, s) => n + s.rows.length, 0);
  }

  count(key: string): number {
    return this.sections.find((s) => s.key === key)?.rows.length ?? 0;
  }

  private applyFilter(): void {
    const q = this.query.trim().toLowerCase();
    let list = this.sections;
    if (this.layout === 'sections' && this.selected === 'starred') {
      list = list.map((s) => ({ ...s, rows: s.rows.filter((r) => this.starred.has(r.route)) }));
    } else if (this.layout === 'sections' && this.selected !== 'all') {
      list = list.filter((s) => s.key === this.selected);
    }
    if (q) list = list.map((s) => ({ ...s, rows: s.rows.filter((r) => r.name.toLowerCase().includes(q)) }));
    this.visible = this.markCompact(list.filter((s) => s.rows.length > 0));
  }

  /** Runs of small groups are shown three to a row (as in the design); a small group on its own keeps the full width. */
  private markCompact(list: HubSection[]): HubSection[] {
    const out = list.map((s) => ({ ...s, compact: false }));
    if (this.layout !== 'sections') return out;
    let i = 0;
    while (i < out.length) {
      let j = i;
      while (j < out.length && out[j].rows.length <= SMALL_GROUP) j++;
      // chunks of three; a last chunk of one stays full width
      for (let k = i; k < j; k += 3) {
        const end = Math.min(k + 3, j);
        if (end - k >= 2) for (let m = k; m < end; m++) out[m].compact = true;
      }
      i = Math.max(j, i + 1);
    }
    return out;
  }

  /** Reports of this hub among the screens the user opened last (newest first). */
  private buildRecent(): void {
    const byRoute = new Map<string, HubRow>();
    for (const s of this.sections) for (const r of s.rows) if (!byRoute.has(r.route)) byRoute.set(r.route, r);
    this.recent = this.recentScreens
      .list()
      .filter((x) => byRoute.has(x.route))
      .map((x) => ({ ...byRoute.get(x.route)!, when: this.when(x.time) }));
  }

  private when(time: number): string {
    const d = new Date(time);
    if (isNaN(d.getTime())) return '';
    const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const days = Math.round((startOf(new Date()) - startOf(d)) / 86400000);
    const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (days <= 0) return `today, ${hm}`;
    if (days === 1) return `yesterday, ${hm}`;
    return `${days} days ago`;
  }

  private readStars(): Set<string> {
    try {
      const raw = JSON.parse(localStorage.getItem(STAR_KEY) ?? '[]');
      return new Set(Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : []);
    } catch {
      return new Set();
    }
  }
}
