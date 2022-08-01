import { FormControl, FormGroup, Validators } from '@angular/forms';
import { select } from '@ngrx/store';
import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { first } from 'rxjs/operators';
import { AllMemInfoModel } from 'src/app/modules/accounting/models/member-application.model';
import { AllMemberInformationService } from 'src/app/services/all-member-information.service';
import { isNumber } from '@ng-bootstrap/ng-bootstrap/util/util';

@Component({
  selector: 'app-all-member-information',
  templateUrl: './all-member-information.component.html',
  styleUrls: ['./all-member-information.component.css'],
})
export class AllMemberInformationComponent implements OnInit {
  dataList: AllMemInfoModel[] = [];
  showDataList: AllMemInfoModel[] = [];
  allmeminfoForm: FormGroup;

  constructor(
    private memInformationService: AllMemberInformationService,
    private spinner: NgxSpinnerService,
    public activeModal: NgbActiveModal
  ) {}

  ngOnInit(): void {
    this.getDataList();
    this.initializeForm();
  }

  private initializeForm() {
    this.allmeminfoForm = new FormGroup({
      searchMember: new FormControl('', [Validators.required]),
    });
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
          // this.showDataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  memberSearch() {
    this.spinner.show();
    if (
      this.allmeminfoForm.value.searchMember == '' ||
      this.allmeminfoForm.value.searchMember == 0
    ) {
      this.spinner.hide();
      alert('Please Write Something For Search..');
      this.allmeminfoForm.controls['searchMember'].setValue('');
      return;
    }
    let value = this.allmeminfoForm.value.searchMember;
    if (Number(value)) {
      this.showDataList = this.dataList.filter((x) =>
        x.MemNo.toString().includes(value) || x.MobileNo.toString().includes(value)
      );
    } else {
      value = value.toString().toLowerCase();
      this.showDataList = this.dataList.filter((x) =>
        x.MemName.toLowerCase().includes(value.toLowerCase())
        ||x.MemFName.toLowerCase().includes(value.toLowerCase())
        ||x.MemMName.toLowerCase().includes(value.toLowerCase())
      );
    }
    this.spinner.hide();
  }
}
