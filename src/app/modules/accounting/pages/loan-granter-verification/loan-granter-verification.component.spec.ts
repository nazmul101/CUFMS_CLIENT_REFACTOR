import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanGranterVerificationComponent } from './loan-granter-verification.component';

describe('LoanGranterVerificationComponent', () => {
  let component: LoanGranterVerificationComponent;
  let fixture: ComponentFixture<LoanGranterVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LoanGranterVerificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanGranterVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
