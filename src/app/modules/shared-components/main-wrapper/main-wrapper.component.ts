import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { ShellStateService } from 'src/app/services/shell-state.service';

@Component({
    selector: 'app-main-wrapper',
    templateUrl: './main-wrapper.component.html',
    styleUrls: ['./main-wrapper.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MainWrapperComponent implements OnInit {
  @Input() module = '';

  constructor(public shell: ShellStateService) {}

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
}
