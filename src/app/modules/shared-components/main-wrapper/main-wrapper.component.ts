import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-main-wrapper',
    templateUrl: './main-wrapper.component.html',
    styleUrls: ['./main-wrapper.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MainWrapperComponent implements OnInit {
  @Input() module = '';

  constructor() {}

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
}
