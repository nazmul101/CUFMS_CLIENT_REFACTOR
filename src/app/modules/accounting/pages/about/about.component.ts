import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
    selector: 'app-about',
    templateUrl: './about.component.html',
    styleUrls: ['./about.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AboutComponent {
  currentVersion: any;
  cooperativeName = '';
  currentYear: number = new Date().getFullYear();
  constructor(
    public activeModal: NgbActiveModal,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.authenticationService.GetVersion().subscribe((data) => {
      this.currentVersion = data.versionString;
    });
    this.authenticationService.GetCooperativeName().subscribe({
      next: (data) => (this.cooperativeName = data?.CooperativeName ?? ''),
      error: () => {}, // the dialog simply leaves the name out
    });
  }
  close() {
    this.activeModal.close();
  }
}
