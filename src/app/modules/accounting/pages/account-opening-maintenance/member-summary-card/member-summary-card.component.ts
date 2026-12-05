import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { AccountMemberImagesService } from '../../../services/account-member-images.service';

/**
 * Read-only member summary on Account Opening (REFACTOR Phase 4.3, design AccountCreation.dc.html "Member", নতুন).
 * Shows the member's photo (Member/Images/{memType}/{memNo}/photo) and the name / age the page already loaded,
 * so the operator sees whose account is being opened. It changes nothing and takes no focus (not in the Enter order).
 */
@Component({
  selector: 'app-member-summary-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cu-card ms" aria-live="polite">
      <div class="cu-card__head"><b>Member</b></div>
      <div class="ms-body">
        <div class="ms-photo">
          @if (photoUrl) {
            <img [src]="photoUrl" alt="Member photo" />
          } @else {
            <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="24" r="12" fill="currentColor" opacity=".35" />
              <path d="M10 58c2-12 11-18 22-18s20 6 22 18" fill="currentColor" opacity=".35" />
            </svg>
          }
        </div>
        <div class="ms-text">
          @if (memberNo) {
            <b class="ms-name">{{ memberName }}</b>
            <span class="cu-muted ms-meta">Member No. {{ memberNo }}@if (age !== null && age !== undefined && age !== '') { · Age {{ age }}}</span>
            @if (photoMissing) {
              <span class="cu-muted ms-meta">No photo</span>
            }
          } @else {
            <span class="cu-muted ms-meta">Enter Member No. to see the member's photo and name.</span>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .ms { overflow: hidden; }
      .ms-body { display: flex; gap: 12px; padding: 14px 16px; }
      .ms-photo {
        width: 64px; height: 76px; border-radius: 8px; background: var(--cu-primary-soft); color: var(--cu-primary);
        display: grid; place-items: center; flex: none; overflow: hidden;
      }
      .ms-photo img { width: 100%; height: 100%; object-fit: cover; }
      .ms-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
      .ms-name { font-size: 14px; overflow-wrap: anywhere; }
      .ms-meta { font-size: 12px; }
    `,
  ],
})
export class MemberSummaryCardComponent implements OnChanges, OnDestroy {
  @Input() memberNo: number | string | null = null;
  @Input() memType: number | string | null = null;
  @Input() memberName: string | null = null;
  @Input() age: number | string | null = null;

  photoUrl: string | null = null;
  photoMissing = false;
  private sub?: Subscription;
  private loadedKey = '';

  constructor(private images: AccountMemberImagesService, private cdr: ChangeDetectorRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['memberNo'] && !changes['memType']) return;
    const memNo = Number(this.memberNo);
    const memType = Number(this.memType) || 1;
    const key = memNo > 0 ? `${memType}/${memNo}` : '';
    if (key === this.loadedKey) return;
    this.loadedKey = key;
    this.clear();
    if (!key) return;
    this.sub = this.images.getPhoto(memType, memNo).subscribe({
      next: (blob) => {
        this.photoUrl = URL.createObjectURL(blob);
        this.cdr.markForCheck();
      },
      error: () => {
        // 404 = the member has no photo (or the image API is not there): keep the placeholder
        this.photoMissing = true;
        this.cdr.markForCheck();
      },
    });
  }

  ngOnDestroy(): void {
    this.clear();
  }

  private clear(): void {
    this.sub?.unsubscribe();
    this.sub = undefined;
    if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    this.photoUrl = null;
    this.photoMissing = false;
  }
}
