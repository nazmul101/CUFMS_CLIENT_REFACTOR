import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { MemberApplicationInputHelp } from 'src/app/interfaces/member-application';

@Component({
  selector: 'app-new-member-application',
  templateUrl: './new-member-application.component.html',
  styleUrls: ['./new-member-application.component.css']
})
export class NewMemberApplicationComponent implements OnInit {
  module:string = "1";
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: MemberApplicationInputHelp = new MemberApplicationInputHelp();
  memberApplicationForm: FormGroup;

  constructor(private applicationService: MemberApplicationService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService) {
  }

  ngOnInit(): void {
    this.initializeForm();
    this.spinner.show();
    this.applicationService.getInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.spinner.hide();
    });
  }

  private initializeForm() {
    this.memberApplicationForm = new FormGroup({
      ApplicationDate: new FormControl('')
    });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
