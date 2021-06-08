import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-house-keeping',
  templateUrl: './house-keeping.component.html',
  styleUrls: ['./house-keeping.component.css']
})
export class HouseKeepingComponent implements OnInit {
  module:string = "housekeeping"
  constructor() { }
  ngOnInit(): void {
  }

}
