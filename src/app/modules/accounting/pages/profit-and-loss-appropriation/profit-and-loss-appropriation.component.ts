import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-profit-and-loss-appropriation',
  templateUrl: './profit-and-loss-appropriation.component.html',
  styleUrls: ['./profit-and-loss-appropriation.component.css'],
})
export class ProfitAndLossAppropriationComponent implements OnInit {
  ProvAndLossForm: FormGroup;
  selectedCode: any = null;
  glProvCodeList = [];
  glExpCodeList = [];

  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.GetGlProvCode();
    this.GetGlExpCode();
  }

  private initializeForm() {
    this.ProvAndLossForm = new FormGroup({
      ProvCode: new FormControl(''),
      ProvCodeSelect: new FormControl('0'),
      ProvCodeDesc: new FormControl(''),
      ExpCode: new FormControl(''),
      ExpCodeSelect: new FormControl('0'),
      ExpCodeDesc: new FormControl(''),
      Rate: new FormControl(''),
    });
  }

  GetGlProvCode = () => {
    this.spinner.show();
    this.accountingService
      .GetGlProvCode()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.glProvCodeList = x;
          console.log('This is profit value ', this.glProvCodeList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  changeSelectValue = (e) => {
    console.log(e.target.value);
    let selectedCode = e.target.value;
    if (selectedCode) {
      let selectedCode = this.glProvCodeList.find(
        (x) => x.GLAccNo == selectedCode
      );
      console.log('this is selected code', this.selectedCode);

      if (selectedCode) {
        this.ProvAndLossForm.patchValue({
          ProvCodeSelect: selectedCode.ProvCode,
          ProvCodeDesc: selectedCode.GLAccDesc,
        });
        this.selectedCode = selectedCode.ProvCode;
      } else {
        this.ProvAndLossForm.patchValue({
          ProvCodeSelect: 0,
          ProvCode: '',
          GLAccDesc: '',
        });
      }
    }
  };
  selectChangeHandler(event: any) {
    console.log(event.target.value);
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.glProvCodeList.find(
        (x) => x.GLAccNo == ChangeSelectedOption
      );
      this.ProvAndLossForm.patchValue({
        ProvCodeSelect: selectedCode.GLAccNo,
        ProvCodeDesc: 'test',
        ProvCode: selectedCode.GLAccNo == 0 ? '' : selectedCode.GLAccNo,
      });
      console.log('this is selected code', this.selectedCode);
      this.selectedCode = selectedCode.ProvCode;
    }
  }
  GetGlExpCode = () => {
    this.spinner.show();
    this.accountingService
      .GetGlExpCode()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.glExpCodeList = x;
          console.log('This is expensive List', this.glExpCodeList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Select handler Exp code
  selectExpChangeHandler(event: any) {
    console.log(event.target.value);
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.glExpCodeList.find(
        (x) => x.GLAccNo == ChangeSelectedOption
      );
      this.ProvAndLossForm.patchValue({
        ExpCodeSelect: selectedCode.GLAccNo,
        ExpCodeDesc: 'test',
        ExpCode: selectedCode.GLAccNo == 0 ? '' : selectedCode.GLAccNo,
      });
      console.log('this is selected code', this.selectedCode);
      this.selectedCode = selectedCode.ExpCode;
    }
  }

  Saveinfo = () => {
    if (this.ProvAndLossForm.value.ProvCodeDesc == '') {
      this.toastr.warning('You Must Fillup Description Field !', 'Warning');
    } else {
      this.spinner.show();
      var formValue = this.ProvAndLossForm.value;
      this.accountingService
        .SaveInfo(formValue)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            console.log(x);
            this.initializeForm();
            this.toastr.success('Data Save Successfully', 'Success')
            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
            this.toastr.error('Something Went Wrong', 'Error')

          }
        );
    }
  };
}
