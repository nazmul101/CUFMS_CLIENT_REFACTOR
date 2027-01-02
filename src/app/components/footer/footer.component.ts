import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthenticationService } from '../../services/authentication.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AboutComponent } from 'src/app/modules/accounting/pages/about/about.component';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FooterComponent implements OnInit, OnDestroy {
  currentYear: any;
  currentVersion: any;
  private destroy$: Subject<void> = new Subject<void>();

  constructor(private authenticationService: AuthenticationService,private modalService: NgbModal) {}

  ngOnInit(): void {
    const value = new Date().getFullYear();
    this.currentYear = value;

    // get currentVersion
    this.authenticationService
      .GetVersion()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log('This is currentVersion', data);
        this.currentVersion = data.versionString;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  openModal() {
    this.modalService.open(AboutComponent, { size: 'lg', backdrop: 'static', centered: true, ariaLabelledBy: 'about-title' });
  }
}
