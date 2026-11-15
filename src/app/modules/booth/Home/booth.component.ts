import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HouseKeepingService } from '../../house-keeping/house-keeping.service';

@Component({
    selector: 'app-booth',
    templateUrl: './booth.component.html',
    styleUrls: ['./booth.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BoothComponent implements OnInit {

  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
  }

}
