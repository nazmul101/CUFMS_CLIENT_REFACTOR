import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosTerminalLayoutComponent } from './pos-terminal-layout.component';

describe('PosTerminalLayoutComponent', () => {
  let component: PosTerminalLayoutComponent;
  let fixture: ComponentFixture<PosTerminalLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosTerminalLayoutComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PosTerminalLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
