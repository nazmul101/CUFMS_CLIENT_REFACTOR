import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { select, Store } from '@ngrx/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { getCommonData } from 'src/app/selector/user.selectors';
import { SevenDaysWithdrwalNoticeService } from 'src/app/services/seven-days-withdrawal-notice.service';

@Component({
  selector: 'app-saven-days-withdrawal-notice',
  templateUrl: './saven-days-withdrawal-notice.component.html',
  styleUrls: ['./saven-days-withdrawal-notice.component.css'],
})
export class SavenDaysWithdrawalNoticeComponent implements OnInit {
  SevenDaysWithdrawalForm: FormGroup;
  commonData: IApplicationCommonModel;
  MemberData: any = {};
  AccList: any = [];
  NoticeList: any = [];
  ShowNoticeMessage:boolean = false;
  private destroy$: Subject<void> = new Subject<void>();
  constructor(
    private store: Store,
    private spinner: NgxSpinnerService,
    private pService: SevenDaysWithdrwalNoticeService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.store
      .pipe(select(getCommonData))
      .subscribe((cData: IApplicationCommonModel) => {
        this.commonData = cData;
        this.SevenDaysWithdrawalForm.controls['NoticeDate'].setValue(
          this.commonData?.ProcessDate
        );
        this.SevenDaysWithdrawalForm.controls['WithdrawalDate'].setValue(
          this.commonData?.ProcessDate
        );
      });
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.SevenDaysWithdrawalForm = new FormGroup({
      MemberNo: new FormControl(''),
      WithdrawalAmount: new FormControl(''),
      NoticeDate: new FormControl(''),
      WithdrawalDate: new FormControl(''),
      Note: new FormControl(''),
      NoticeStatus: new FormControl(''),
      StatusDate: new FormControl(''),
    });
  }

  MemberHandler() {
    this.spinner.show();
    this.pService
      .GetMemNo(+this.SevenDaysWithdrawalForm.value.MemberNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          this.MemberData = data;
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
          alert(err);
        }
      );
  }
  SubmitHandler() {
    if (!this.SevenDaysWithdrawalForm.value.MemberNo) {
      alert('Input Member No.');
      return;
    }
    this.spinner.show();
    this.pService
      .GetAccList(+this.SevenDaysWithdrawalForm.value.MemberNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          this.AccList = data;
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
          alert(err);
        }
      );
  }
  checkHandler(item){
    this.AccList?.map((e, i) =>{
      if(e.Id == item.Id){
        e['CheckMark'] = true
      }else{
        e['CheckMark'] = false
      }
    })
    this.spinner.show();
    this.pService
      .GetNoticeList(+item.AccNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          this.NoticeList = data;
          this.NoticeList?.length > 0 ? this.ShowNoticeMessage = false : this.ShowNoticeMessage = true
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
          alert(err);
        }
      );
  }
}
