import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AboutComponent } from '../../accounting/pages/about/about.component';
@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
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
      this.modalService.open(AboutComponent, { size: 'lg', backdrop: 'static' });
    }
}
