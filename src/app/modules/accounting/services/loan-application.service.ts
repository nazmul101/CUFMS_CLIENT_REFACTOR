import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LoanApplicationModel } from '../models/loan-application.model';

@Injectable({
  providedIn: 'root'
})
export class LoanApplicationService {
  private data: LoanApplicationModel = new LoanApplicationModel();

  private loanInfoSubject$: BehaviorSubject<LoanApplicationModel> = new BehaviorSubject(this.data); 
  constructor() { } 

  get getLoanInfo(): LoanApplicationModel {
    return this.data;
  }

  readonly loanInfo$: Observable<LoanApplicationModel> = this.loanInfoSubject$.asObservable();

}
