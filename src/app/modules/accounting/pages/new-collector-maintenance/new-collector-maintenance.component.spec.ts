import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewCollectorMaintenanceComponent } from './new-collector-maintenance.component';

describe('NewCollectorMaintenanceComponent', () => {
  let component: NewCollectorMaintenanceComponent;
  let fixture: ComponentFixture<NewCollectorMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewCollectorMaintenanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewCollectorMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
