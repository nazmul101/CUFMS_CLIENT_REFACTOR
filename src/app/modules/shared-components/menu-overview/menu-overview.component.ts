import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { HouseKeepingService } from '../../house-keeping/house-keeping.service';
import { UserMenu } from '../../Models/commonModels';
import { ShellStateService } from 'src/app/services/shell-state.service';
import { menuRouteName, menuSlug } from '../navigation/menu-route';

interface OvLink {
  name: string;
  route: string;
}

interface OvCard {
  key: string;
  title: string;
  bg: string;
  fg: string;
  links: OvLink[];
}

/** Icon square colours, cycled per card (same set as the Special Function overview). */
const PALETTE: { bg: string; fg: string }[] = [
  { bg: '#e8f1fa', fg: '#1d5c8f' },
  { bg: '#e3f4ea', fg: '#17663a' },
  { bg: '#f1ecfb', fg: '#5b3fa8' },
  { bg: '#fdeee8', fg: '#a13d12' },
  { bg: '#fff4d6', fg: '#8a5a00' },
  { bg: '#eef1f5', fg: '#3b4757' },
];

/**
 * Overview of one level-1 menu group (owner request 2026-12-08, same idea as the Special
 * Function overview): the user's own menu (same API, names, order and routes as the left menu)
 * shown as cards, one card per level-2 item with its screens. Navigation only.
 * Route: /<module>/menu/<group-slug>, `data.module` gives the module number.
 */
@Component({
  selector: 'app-menu-overview',
  templateUrl: './menu-overview.component.html',
  styleUrls: ['./menu-overview.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MenuOverviewComponent implements OnInit, OnDestroy {
  module = '1';
  groupSlug = '';
  title = '';
  query = '';
  loaded = false;
  total = 0;
  private menu: UserMenu[] = [];
  private cards: OvCard[] = [];
  visibleCards: OvCard[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private houseKeepingService: HouseKeepingService,
    private shell: ShellStateService
  ) {}

  ngOnInit(): void {
    this.module = String(this.route.snapshot.data?.module ?? '1');
    const cached = this.shell.cachedMenu<UserMenu>(this.module);
    if (cached.length) this.menu = cached;
    // The same component instance is reused when going from one group to another.
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((p) => {
      this.groupSlug = p.get('group') ?? '';
      this.query = '';
      if (this.menu.length) this.build();
    });
    this.houseKeepingService
      .getMenuList(+this.module)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (menu: UserMenu[]) => {
          this.menu = menu ?? [];
          this.build();
        },
        (err) => {
          console.log(err);
          this.loaded = true;
        }
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(value: string): void {
    this.query = value ?? '';
    this.applyFilter();
  }

  private build(): void {
    const menu = this.menu;
    const children = (no: any) => menu.filter((m) => m.MenuParentNo == no);
    const top = children(0).find((m) => menuSlug(m.MenuName) === this.groupSlug);
    this.title = top ? String(top.MenuName) : '';
    const cards: OvCard[] = [];
    if (top) {
      // Level-2 items without sub-items are gathered in one card named after the group.
      let general: OvCard | null = null;
      const leavesOf = (no: any): UserMenu[] =>
        children(no).flatMap((c) => (children(c.MenuNo).length ? leavesOf(c.MenuNo) : [c]));
      const link = (m: UserMenu): OvLink => ({ name: String(m.MenuName), route: menuRouteName(this.module, m.MenuName) });
      for (const sub of children(top.MenuNo)) {
        const leaves = leavesOf(sub.MenuNo);
        if (leaves.length) {
          const c = PALETTE[cards.length % PALETTE.length];
          cards.push({ key: 'm' + sub.MenuNo, title: String(sub.MenuName), bg: c.bg, fg: c.fg, links: leaves.map(link) });
        } else {
          if (!general) {
            const c = PALETTE[cards.length % PALETTE.length];
            general = { key: 'general', title: this.title, bg: c.bg, fg: c.fg, links: [] };
            cards.push(general);
          }
          general.links.push(link(sub));
        }
      }
    }
    this.cards = cards;
    this.total = cards.reduce((n, c) => n + c.links.length, 0);
    this.loaded = true;
    this.applyFilter();
  }

  private applyFilter(): void {
    const q = this.query.trim().toLowerCase();
    this.visibleCards = this.cards
      .map((c) => (q ? { ...c, links: c.links.filter((l) => l.name.toLowerCase().includes(q)) } : c))
      .filter((c) => c.links.length > 0);
  }
}
