import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChequeBookPrintComponent } from './cheque-book-print.component';

describe('ChequeBookPrintComponent', () => {
  let component: ChequeBookPrintComponent;
  let fixture: ComponentFixture<ChequeBookPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChequeBookPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChequeBookPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
