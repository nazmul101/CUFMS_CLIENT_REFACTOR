import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { MemberImageKind, MemberImagesService } from 'src/app/services/member-images.service';

/** A photo / signature / card chosen in the panel, uploaded after a successful Submit / Update. */
interface PendingImage {
  file: File;
  url: string;
}

/** The member's image already stored in imagecufms.uploadimg (Edit Member), shown until it is replaced. */
interface StoredImage {
  url: string;
  bytes: number;
}

/**
 * Photo / Signature / Member card panel (REFACTOR, approved new item "নতুন"), shared by Open Member Information
 * and Edit Member Informations. Nothing is sent when a file is chosen; the page calls uploadPending() after its
 * own save succeeded. On Edit, load() shows the images the member already has (fetched on demand as blobs);
 * choosing a file replaces the preview and the stored image is replaced on Update (POST = upsert).
 * The panel takes no focus (tabindex -1 everywhere), so it is not part of the Enter-key order.
 */
@Component({
  selector: 'app-member-image-panel',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './member-image-panel.component.html',
  styleUrls: ['./member-image-panel.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MemberImagePanelComponent implements OnDestroy {
  /** Name of the page's save button, used in the note under the panel. */
  @Input() saveLabel: 'Submit' | 'Update' = 'Submit';

  readonly imageSlots: { kind: MemberImageKind; title: string; prompt: string }[] = [
    { kind: 'photo', title: 'Photo', prompt: 'Drop photo or click to choose' },
    { kind: 'signature', title: 'Signature', prompt: 'Drop signature image' },
    { kind: 'card', title: 'Member card', prompt: 'Drop card image (front)' },
  ];
  images: { [K in MemberImageKind]?: PendingImage } = {};
  stored: { [K in MemberImageKind]?: StoredImage } = {};
  imageErrors: { [K in MemberImageKind]?: string } = {};
  dragOver: MemberImageKind | null = null;
  loading = false;
  static readonly maxImageBytes = 10 * 1024 * 1024; // API request limit (docs/api/member-images.md)

  private loadSeq = 0;

  constructor(
    private memberImagesService: MemberImagesService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    this.clear();
  }

  get hasPending(): boolean {
    return this.imageSlots.some((s) => !!this.images[s.kind]);
  }

  onImageChosen(event: Event, kind: MemberImageKind): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    input.value = ''; // choosing the same file again fires change again
    if (file) this.setImage(kind, file);
  }

  onImageDragOver(event: DragEvent, kind: MemberImageKind): void {
    event.preventDefault();
    this.dragOver = kind;
  }

  onImageDrop(event: DragEvent, kind: MemberImageKind): void {
    event.preventDefault();
    this.dragOver = null;
    const file = event.dataTransfer?.files && event.dataTransfer.files[0];
    if (file) this.setImage(kind, file);
  }

  /** Preview only; nothing is sent until the page's save succeeds. The server checks and resizes again. */
  setImage(kind: MemberImageKind, file: File): void {
    this.imageErrors[kind] = undefined;
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      this.imageErrors[kind] = 'Only JPEG or PNG images.';
      return;
    }
    if (file.size > MemberImagePanelComponent.maxImageBytes) {
      this.imageErrors[kind] = 'The file is larger than 10 MB.';
      return;
    }
    this.clearImage(kind);
    this.images[kind] = { file, url: URL.createObjectURL(file) };
  }

  /** Drops a chosen (not yet uploaded) file; a stored image shows again. */
  clearImage(kind: MemberImageKind): void {
    const img = this.images[kind];
    if (img) URL.revokeObjectURL(img.url);
    this.images[kind] = undefined;
  }

  /** Forgets everything: chosen files, stored images and errors (new member / other member / leaving the page). */
  clear(): void {
    this.loadSeq++;
    this.loading = false;
    this.imageSlots.forEach((s) => {
      this.clearImage(s.kind);
      this.clearStored(s.kind);
    });
    this.imageErrors = {};
  }

  /** Edit Member: shows the images the member already has. Failures only leave the slot empty. */
  async load(memType: number, memNo: number): Promise<void> {
    this.clear();
    if (!memType || !memNo) return;
    const seq = this.loadSeq;
    this.loading = true;
    try {
      const summary = await firstValueFrom(this.memberImagesService.getSummary(memType, memNo));
      const present: { kind: MemberImageKind; bytes: number }[] = [];
      if (summary?.Photo) present.push({ kind: 'photo', bytes: summary.Photo.Bytes });
      if (summary?.Signature) present.push({ kind: 'signature', bytes: summary.Signature.Bytes });
      if (summary?.Card) present.push({ kind: 'card', bytes: summary.Card.Bytes });
      for (const p of present) {
        try {
          const blob = await firstValueFrom(this.memberImagesService.getImage(memType, memNo, p.kind));
          if (seq !== this.loadSeq) return;
          this.clearStored(p.kind);
          this.stored[p.kind] = { url: URL.createObjectURL(blob), bytes: p.bytes };
        } catch {
          // no such image after all: keep the slot empty
        }
      }
    } catch {
      // summary not available (e.g. SQL Server provider returns 501): show the empty panel
    } finally {
      if (seq === this.loadSeq) {
        this.loading = false;
        this.cdr.markForCheck();
      }
    }
  }

  /**
   * Uploads the chosen images one after the other; resolves when all are done with the titles that failed
   * (errors are reported in a toast, not thrown).
   */
  async uploadPending(memType: number, memNo: number): Promise<string[]> {
    const pending = this.imageSlots.filter((s) => this.images[s.kind]).map((s) => ({ slot: s, img: this.images[s.kind] }));
    if (!pending.length || !memType || !memNo) {
      this.clear();
      return [];
    }
    this.spinner.show();
    const failed: string[] = [];
    for (const p of pending) {
      try {
        await firstValueFrom(this.memberImagesService.uploadImage(memType, memNo, p.slot.kind, p.img.file, p.img.file.name));
      } catch {
        failed.push(p.slot.title);
      }
    }
    this.spinner.hide();
    this.clear();
    if (failed.length) {
      this.toaster.error(`Member ${memNo} saved, but ${failed.join(', ')} could not be uploaded.`, 'Error');
    }
    return failed;
  }

  private clearStored(kind: MemberImageKind): void {
    const s = this.stored[kind];
    if (s) URL.revokeObjectURL(s.url);
    this.stored[kind] = undefined;
  }
}
