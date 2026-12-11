import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { first, map } from 'rxjs/operators';
import { createUrl } from '../utility/common';

/** Answer of SystemControl/UserFavourites (docs/api/user-favourites.md in CUFMS_CORE). */
interface FavouriteList {
  ModuleNo: number;
  MenuNos: number[];
  Max: number;
}

/**
 * The logged-in user's favourite screens per module, saved in the database (up to 7 per module).
 * Kept here for the whole session so every page's menu shows them without another request.
 */
@Injectable({ providedIn: 'root' })
export class FavouritesService {
  static readonly MAX = 7;
  private readonly lists = new Map<string, BehaviorSubject<number[]>>();
  private readonly loaded = new Set<string>();

  constructor(private http: HttpClient) {}

  /** Menu numbers of the module's favourites, in order; loads them on first use. */
  favourites(module: string | number): Observable<number[]> {
    const key = String(module);
    let subject = this.lists.get(key);
    if (!subject) {
      subject = new BehaviorSubject<number[]>([]);
      this.lists.set(key, subject);
    }
    if (!this.loaded.has(key)) {
      this.loaded.add(key);
      this.http
        .get<FavouriteList>(createUrl(`SystemControl/UserFavourites?module=${encodeURIComponent(key)}`))
        .pipe(first())
        .subscribe(
          (x) => subject.next((x?.MenuNos ?? []).map(Number)),
          () => this.loaded.delete(key)
        );
    }
    return subject.asObservable();
  }

  /** Adds or removes one screen; answers false (nothing saved) when the module already has 7. */
  toggle(module: string | number, menuNo: number): Observable<boolean> | null {
    const key = String(module);
    const current = this.lists.get(key)?.value ?? [];
    const next = current.includes(menuNo) ? current.filter((n) => n !== menuNo) : [...current, menuNo];
    if (next.length > FavouritesService.MAX) return null;
    return this.save(key, next);
  }

  /** Saves the module's list in the given order. */
  save(module: string | number, menuNos: number[]): Observable<boolean> {
    const key = String(module);
    return this.http
      .put<FavouriteList>(createUrl(`SystemControl/UserFavourites?module=${encodeURIComponent(key)}`), menuNos)
      .pipe(
        map((x) => {
          const saved = (x?.MenuNos ?? menuNos).map(Number);
          let subject = this.lists.get(key);
          if (!subject) {
            subject = new BehaviorSubject<number[]>(saved);
            this.lists.set(key, subject);
          } else {
            subject.next(saved);
          }
          this.loaded.add(key);
          return true;
        })
      );
  }

  /** Forget everything (logout): the next user loads their own lists. */
  clear(): void {
    this.lists.clear();
    this.loaded.clear();
  }
}
