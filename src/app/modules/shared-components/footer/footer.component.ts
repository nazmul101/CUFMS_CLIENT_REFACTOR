import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AboutComponent } from '../../accounting/pages/about/about.component';
@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FooterComponent implements OnInit {
  currentYear:any;

  constructor(private modalService: NgbModal) { }

  ngOnInit(): void {
    const value = new Date().getFullYear();
    this.currentYear = value;
  }

    openModal() {
      this.modalService.open(AboutComponent, { size: 'lg', backdrop: 'static', centered: true, ariaLabelledBy: 'about-title' });
    }
}
