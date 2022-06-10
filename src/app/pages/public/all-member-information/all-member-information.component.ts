import { select } from '@ngrx/store';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { first } from 'rxjs/operators';
import { AllMemInfoModel } from 'src/app/modules/accounting/models/member-application.model';
import { AllMemberInformationService } from 'src/app/services/all-member-information.service';


@Component({
  selector: 'app-all-member-information',
  templateUrl: './all-member-information.component.html',
  styleUrls: ['./all-member-information.component.css'],
})
export class AllMemberInformationComponent implements OnInit {

  dataList: AllMemInfoModel[] = [];

  constructor(
    private memInformationService: AllMemberInformationService,
    private spinner: NgxSpinnerService,
    public activeModal: NgbActiveModal,
  ) {}

  ngOnInit(): void {
    this.getDataList();
  }

  getDataList = () => {
    this.spinner.show();
    this.memInformationService
      .GetAllMemInfo()
      .pipe(first())
      .subscribe(
        (x: AllMemInfoModel[]) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  memSelection(data: any) {
    this.memInformationService.MemNo = data.MemNo;
    console.log(data);
  }

}
