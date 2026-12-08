import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../../services/authentication.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { IpService } from '../../../services/ip.service';

@Component({
    selector: 'app-sign-in-page',
    templateUrl: './sign-in-page.component.html',
    styleUrls: ['./sign-in-page.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SignInPageComponent implements OnInit, OnDestroy {
  returnUrl: string;
  greetings: string;
  currentYear: any;
  currentVersion: any;
  ipv4Address: string;
  terminalNo: any;
  /** Display only: terminal number from the ?ab= link (the sign-in logic still reads it in checkTerminal). */
  terminalFromLink: string = '';
  /** Cooperative name shown before login (anonymous endpoint). */
  cooperativeName: string = '';
  showPassword = false;
  /** Display only: Caps Lock state read from the password field's key events. */
  capsLockOn = false;

  SignInForm: UntypedFormGroup;
  private destroy$: Subject<void> = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authenticationService: AuthenticationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private ipService: IpService
  ) { }
  LoginID: string;
  Password: string;
  ngOnInit(): void {
    // log public ip 
    // this.ipService.getIpv4Address().subscribe(address => {
    //   this.ipv4Address = address;
    //   console.log('IPv4 Address:', this.ipv4Address);
    // });

    // log private ip 
    // this.ipService.getPrivateIP().then(ips => {
    //   console.log('Private IP addresses: ', ips);
    //   this.ipv4Address = ips[0];
    //   console.log('Private IP address: ', this.ipv4Address);
    // }).catch(error => {
    //   console.error('Error fetching private IP:', error);
    // });


    // log query string value
    // this.route.queryParams.subscribe(params => {
    //   this.terminalNo = params['ab']; // Access the 'ab' parameter


    //   if (this.terminalNo === undefined) {
    //     // Display message to the user if 'ab' is missing
    //     this.toastr.error('Improper System Run', 'Error');
    //   } else {
    //     console.log('terminalNo:', this.terminalNo); // Check if 'ab' is preserved
    //   }

    // });




    this.initializeForm();
    this.authenticationService.Logout();
    const currentURL = window.location.href;
    localStorage.setItem('pageUrl',currentURL);
    
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    var day = new Date();
    var hr = day.getHours();
    if (hr >= 0 && hr < 12) {
      this.greetings = 'Good Morning!';
    } else if (hr == 12) {
      this.greetings = 'Good Noon!';
    } else if (hr >= 12 && hr <= 17) {
      this.greetings = 'Good Afternoon!';
    } else {
      this.greetings = 'Good Evening!';
    }
    const value = new Date().getFullYear();
    this.currentYear = value;

    this.terminalFromLink = this.route.snapshot.queryParams['ab'] ?? '';
    this.authenticationService
      .GetCooperativeName()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (d) => (this.cooperativeName = d?.CooperativeName ?? ''),
        () => (this.cooperativeName = '')
      );

    // commented out for query string issue
    // get currentVersion
    // this.authenticationService
    //   .GetVersion()
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe((data) => {
    //     console.log('This is currentVersion', data);
    //     this.currentVersion = data.versionString;
    //   });

  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeForm() {
    this.SignInForm = new UntypedFormGroup({
      LoginID: new UntypedFormControl('', [Validators.required]),
      Password: new UntypedFormControl(''),
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  /** Display only: shows the "Caps Lock is on" warning under the password field. */
  checkCapsLock(e: KeyboardEvent) {
    this.capsLockOn = !!e.getModifierState?.('CapsLock');
  }

  onEnterUsernameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`password`).focus();
    //e.preventDefault();
  }

  onEnterPasswordHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`submit`).focus();
  }

  onKeyDownUsername(e: KeyboardEvent) {
    return (
      (e.keyCode >= 48 && e.keyCode <= 57) ||
      e.keyCode == 8 ||
      (e.keyCode >= 96 && e.keyCode <= 105) ||
      e.keyCode == 9
    );
  }

  // testButton = (e) => {
  //   console.log("test ran!")
  // }

  // Method to check terminal number, returning a Promise
  checkTerminal(): Promise<boolean> {
    return new Promise((resolve) => {
      // check query string value
      this.route.queryParams.subscribe(params => {
        this.terminalNo = params['ab']; // Access the 'ab' parameter

      });

      if (this.terminalNo === undefined) {
        this.toastr.error('Please use Terminal shortcut or call support!', 'Error');
        resolve(false);  // Ensure Promise resolves as false if check fails
      } else {
        resolve(true);  // Resolve as true if check passes
      }
    });
  }

  submitSignIn = async () => {
    // Wait for terminal check to complete
    const terminalCheckPassed = await this.checkTerminal();
   // console.log('from terminal',terminalCheckPassed);
    

    // Stop if terminal check fails
    if (!terminalCheckPassed) {
      return;
    }



    this.LoginID = this.SignInForm.value.LoginID;
    this.Password = this.SignInForm.value.Password;

    if (!this.LoginID) {
      this.toastr.info('Username is a required field!', 'Warning');
      return;
    }
    if (!this.Password) {
      this.toastr.info('Password is a required field!', 'Warning');
      return;
    }

    const data = {
      LoginID: this.LoginID,
      Password: this.Password,
      // PrivateIP: this.ipv4Address,
      TerminalNo: this.terminalNo
    };

    // Show spinner and call login service only after terminal check
    this.spinner.show();
    this.authenticationService.LoginService(data).subscribe(
      (x: any) => {
        this.spinner.hide();
        if (!x.Success) {
          const url = localStorage.getItem("pageUrl");
          const addingUrl = url.substring(url.indexOf("?") + 1);
          const params = addingUrl.split('&').map(param => param.split('=')).reduce((acc, [key, value]) => { 
              acc[key] = value;
              return acc;
            }, {} as { [key: string]: string });
            console.log(url);
            

          this.router.navigate(['/sign-in'], { queryParams: params });
          
          this.toastr.error(x.Message, 'Warning');
          this.SignInForm.get("Password").setValue('');
          return;
        }
        this.authenticationService.SetTokenToStorage(x.token);
        this.toastr.success('Authentication Successful!', 'Success');
        this.router.navigate([this.returnUrl]);

      },
      (err) => {
        const url = localStorage.getItem("pageUrl");
        const addingUrl = url.substring(url.indexOf("?") + 1);
        const params = addingUrl.split('&').map(param => param.split('=')).reduce((acc, [key, value]) => { 
            acc[key] = value;
            return acc;
          }, {} as { [key: string]: string });
          console.log(url);
          

        this.router.navigate(['/sign-in'], { queryParams: params });
        console.log('from error:', err);
        this.toastr.error(`${err}`, 'Warning');
        this.spinner.hide();
      }
    );
  };
}
