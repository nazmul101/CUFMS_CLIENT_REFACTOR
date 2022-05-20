import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
  selector: 'app-personnal-ledger-report-control',
  templateUrl: './personnal-ledger-report-control.component.html',
  styleUrls: ['./personnal-ledger-report-control.component.css']
})
export class PersonnalLedgerReportControlComponent implements OnInit {
  dataList = [];
  info = [];
  PersonnalLedgerReportControlForm: FormGroup;
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.GetPayType();
  }
  private initializeForm() {
    this.PersonnalLedgerReportControlForm = new FormGroup({
      columns: new FormControl('0'),
      columnsName: new FormControl(''),
    });
  }

  GetPayType = () => {
    this.spinner.show();
    this.houseKeepingService
      .PayTypeList()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.dataList = x;
          console.log(this.dataList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  GetExistingList = (e) => {
    let data = e.target.value;
    this.spinner.show();
    this.houseKeepingService
      .ExistingList(data)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.info = x;
          this.PersonnalLedgerReportControlForm.controls[
            'columnsName'
          ].setValue(this.info[0].RepColumnsName);
          console.log(this.info);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

}
