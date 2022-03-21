import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DebateVerifyAccounts, RebateProcessPostModel } from 'src/app/modules/accounting/models/year-closing-process.model';
import { YearClosingProcessService } from 'src/app/modules/accounting/services/year-closing-process.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-rebate-verify-list',
  templateUrl: './rebate-verify-list.component.html',
  styleUrls: ['./rebate-verify-list.component.css']
})
export class RebateVerifyListComponent implements OnInit,OnDestroy {
  public accountList: DebateVerifyAccounts[]=[];
  verifyForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public itemOb:RebateProcessPostModel={
    AccountTypeId:0
  };
  
  constructor(private pService: YearClosingProcessService, 
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    public activeModal: NgbActiveModal) { }

  ngOnInit(): void {
    this.getDataList();
  }

  private getDataList(): void {
    this.spinner.show();
    this.pService.GetVerifyList(this.itemOb.AccountTypeId).pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.accountList = data;
        this.spinner.hide();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onVerifyUpdate():void{
    this.spinner.show();
    this.pService.VerifyRebateUpdate(this.accountList).pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.toaster.success('Successfully updated!');
        this.spinner.hide();
      });
  }

}
