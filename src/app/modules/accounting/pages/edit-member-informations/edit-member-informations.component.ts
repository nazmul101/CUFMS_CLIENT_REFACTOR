import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-edit-member-informations',
  templateUrl: './edit-member-informations.component.html',
  styleUrls: ['./edit-member-informations.component.css']
})
export class EditMemberInformationsComponent implements OnInit {
  module:string = "1";
  editMemberInformationsForm: FormGroup;

  constructor() { }

  ngOnInit(): void {
  }

}
