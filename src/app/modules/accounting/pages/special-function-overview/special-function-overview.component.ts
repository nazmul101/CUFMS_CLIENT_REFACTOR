import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { HouseKeepingService } from '../../../house-keeping/house-keeping.service';
import { UserMenu } from '../../../Models/commonModels';
import { ShellStateService } from 'src/app/services/shell-state.service';
import { menuRouteName } from '../../../shared-components/navigation/menu-route';

interface SfLink {
  name: string;
  route: string;
}

interface SfCard {
  key: string;
  title: string;
  /** icon square colours (design: SpecialFunction.dc.html) */
  bg: string;
  fg: string;
  links: SfLink[];
}

/** Design cards, in design order. `parents` = level-2 menu names (lower case) that go in the card. */
const CARD_DEFS: { key: string; title: string; bg: string; fg: string; parents: string[] }[] = [
  { key: 'status', title: 'Account & member status', bg: '#e8f1fa', fg: '#1d5c8f', parents: ['account status change', 'member status change'] },
  { key: 'auto', title: 'Auto Processing', bg: '#e3f4ea', fg: '#17663a', parents: ['auto processing'] },
  { key: 'auto-transfer', title: 'Auto Transfer Transaction', bg: '#e3f4ea', fg: '#17663a', parents: ['auto transfer transaction'] },
  { key: 'transfer', title: 'Transfer Function', bg: '#f1ecfb', fg: '#5b3fa8', parents: ['transfer function'] },
  { key: 'deposit-loan', title: 'Deposit & Loan', bg: '#fdeee8', fg: '#a13d12', parents: ['deposit special function', 'loan special function'] },
  { key: 'year-closing', title: 'Year Closing Process', bg: '#fff4d6', fg: '#8a5a00', parents: ['year closing process'] },
  { key: 'year-end', title: 'Year End Transaction', bg: '#fff4d6', fg: '#8a5a00', parents: ['year end transaction'] },
  { key: 'sms', title: 'SMS & export', bg: '#eef1f5', fg: '#3b4757', parents: ['mobile sms service', 'data export to excel', 'sms details'] },
];
const OTHER = { key: 'other', title: 'Other', bg: '#eef1f5', fg: '#3b4757' };

/**
 * Special Function overview (owner-approved, design SpecialFunction.dc.html): the user's own
 * Special Function menu (same API, names, order and routes as the left menu) shown as cards.
 * Navigation only; the links are the same routes the left menu opens.
 */
@Component({
  selector: 'app-special-function-overview',
  templateUrl: './special-function-overview.component.html',
  styleUrls: ['./special-function-overview.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SpecialFunctionOverviewComponent implements OnInit, OnDestroy {
  module = '1';
  query = '';
  loaded = false;
  private cards: SfCard[] = [];
  visibleCards: SfCard[] = [];
  private destroy$ = new Subject<void>();

  constructor(private houseKeepingService: HouseKeepingService, private shell: ShellStateService) {}

  ngOnInit(): void {
    const cached = this.shell.cachedMenu<UserMenu>(this.module);
    if (cached.length) this.build(cached);
    this.houseKeepingService
      .getMenuList(+this.module)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (menu: UserMenu[]) => this.build(menu ?? []),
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

  private build(menu: UserMenu[]): void {
    const children = (no: any) => menu.filter((m) => m.MenuParentNo == no);
    const top = children(0).find((m) => String(m.MenuName ?? '').trim().toLowerCase() === 'special function');
    const cards: SfCard[] = CARD_DEFS.map((d) => ({ key: d.key, title: d.title, bg: d.bg, fg: d.fg, links: [] }));
    const other: SfCard = { ...OTHER, links: [] };
    if (top) {
      for (const sub of children(top.MenuNo)) {
        const subName = String(sub.MenuName ?? '').trim().toLowerCase();
        const def = CARD_DEFS.findIndex((d) => d.parents.includes(subName));
        const card = def >= 0 ? cards[def] : other;
        const leaves = children(sub.MenuNo);
        for (const item of leaves.length ? leaves : [sub]) {
          card.links.push({ name: String(item.MenuName), route: menuRouteName(this.module, item.MenuName) });
        }
      }
    }
    this.cards = [...cards, other];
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
