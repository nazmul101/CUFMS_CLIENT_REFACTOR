import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-booth-gl-code-control-maintenance',
  templateUrl: './booth-gl-code-control-maintenance.component.html',
  styleUrls: ['./booth-gl-code-control-maintenance.component.css']
})
export class BoothGlCodeControlMaintenanceComponent implements OnInit {
  boothGlCode: FormGroup;
  constructor() { }

  ngOnInit(): void {
  }

}
