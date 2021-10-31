import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-member-status-change',
  templateUrl: './member-status-change.component.html',
  styleUrls: ['./member-status-change.component.css']
})
export class MemberStatusChangeComponent implements OnInit {
  MemberStatusChangeForm: FormGroup;
  updateButtonText: string = 'Update';
  MemNo: string = '';
  MemType: string = '';
  memStatusList = [];
  MemInfoList = [];
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.getMemberTypeList();
    this.initializeForm();
  }

  private initializeForm() {
    this.MemberStatusChangeForm = new FormGroup({
      MemberNo: new FormControl(''),
      Since: new FormControl(''),
      CurrentStatus: new FormControl(''),
      SelectedChangeStatus: new FormControl('0'),
      StatusDate: new FormControl(''),
    });
  }

  getMemberTypeList = () => {
    this.spinner.show();
    this.AccountingService.getMemberTypeListInfo().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('accTypeList', x);
      this.memStatusList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  changeMemberInfoHandler = (e) => {
    this.MemNo = e.target.value;
    this.spinner.show();
    this.AccountingService.GetMemberInformation(Number(this.MemNo)).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('MemInfoList', x);
      if (x.ID == 0) {
        this.toastr.warning("Member Not Found!", "Warning");
        this.initializeForm();
        return;
      } else {
        this.MemInfoList = x;
        this.MemType = x.MemType;
        let status = this.memStatusList.find((i) => i.Id == x.MemStatus)
        this.MemberStatusChangeForm.patchValue({
          CurrentStatus: status.Description,
          Since: new Date(x.MemStatusDt).toLocaleDateString(),
        });
      }

    }, err => {
      this.spinner.hide();
    });
  }

  UpdateMemberStatus = () => {
    if(!this.MemNo){
      this.toastr.warning("Member Id Not Found!", "Warning");
    }
    this.spinner.show();
    let FormData = this.MemberStatusChangeForm.value;
    let StatusFormData = {
      MemStatus: FormData.SelectedChangeStatus,
      MemStatusDt: FormData.StatusDate,
      MemNo: this.MemNo,
      MemType: this.MemType
    }
    console.log('update Info====', StatusFormData);
    this.AccountingService.UpdateMemberStatus(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      this.MemInfoList = [];
      this.spinner.hide();
      this.toastr.success("Status Updated !", "Success");
      console.log('update res===', x);
    }, err => {
      this.spinner.hide();
    });
  }

}
