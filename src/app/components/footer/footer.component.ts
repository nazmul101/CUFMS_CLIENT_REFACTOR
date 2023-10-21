import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthenticationService } from '../../services/authentication.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent implements OnInit, OnDestroy {
  currentYear: any;
  currentVersion: any;
  private destroy$: Subject<void> = new Subject<void>();

  constructor(private authenticationService: AuthenticationService) {}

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
}
