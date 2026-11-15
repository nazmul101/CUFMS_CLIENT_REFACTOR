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
  currentYear: number = new Date().getFullYear();
  constructor(
    public activeModal: NgbActiveModal,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.authenticationService.GetVersion().subscribe((data) => {
      console.log('This is currentVersion', data);
      this.currentVersion = data.versionString;
      console.log('current Version', this.currentVersion);
    });
  }
  close() {
    this.activeModal.close();
  }
}
