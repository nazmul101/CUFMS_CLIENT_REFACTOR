import { Component, OnInit } from '@angular/core';
import { Router,ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../../services/authentication.service'

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent implements OnInit {

  constructor(private route: ActivatedRoute,
    private router: Router,
    private authenticationService : AuthenticationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService) { }

    CurrentPassword:string = "";
    NewPassword:string = "";
    ConfirmPassword:string ="";

  ngOnInit(): void {
  }

  onSubmit():void{
    let data = {
      CurrentPassword : this.CurrentPassword,
      NewPassword : this.NewPassword,
      ConfirmPassword: this.ConfirmPassword
    }
    this.spinner.show();
    this.authenticationService.ChangePassword(data.CurrentPassword,data.NewPassword,data.ConfirmPassword).subscribe((x: any)=>{
      this.toastr.success("Password changed successfully !", "Success");
      this.router.navigate(["sign-in"]);
      this.spinner.hide();
    }, err=>{
      console.log(err);
      this.toastr.error("Wrong username or password !", "Warning");
      this.spinner.hide();
    })
  }

}
