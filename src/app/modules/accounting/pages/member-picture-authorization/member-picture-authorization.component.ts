import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
    selector: 'app-member-picture-authorization',
    templateUrl: './member-picture-authorization.component.html',
    styleUrls: ['../_loan-maintenance.css', '../_cs-transaction.css', '../_code-maintenance.css', '../_member-image.css', './member-picture-authorization.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MemberPictureAuthorizationComponent implements OnInit {
  MemberPictureAuthorizationForm: UntypedFormGroup;
  memInfo = [];
  url: any;
  msg = '';
  fileToUpload:any;
  showUpdate: boolean = false;
  fileHere: boolean = false;
  
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.url = '';
    this.memInfo = [];
    this.msg = '';
    this.showUpdate = false;
    this.fileHere = false;
  }
  private initializeForm() {

    this.MemberPictureAuthorizationForm = new UntypedFormGroup({
      MemNo: new UntypedFormControl(''),
      FolderPath: new UntypedFormControl(''),
    });
    this.pageLoad();
  }

  pageLoad(){
    this.accountingService.MemberPictureLoadData().pipe(first()).subscribe((x:any)=>{
      //console.log(x);
      this.MemberPictureAuthorizationForm.controls['FolderPath'].setValue(x.data);
    })
  }
 
  // old select 22/12/24
  // selectFile(event: any) {
  //   console.log('from select',event);
    
  //   if (!event.target.files[0] || event.target.files[0].length == 0) {
  //     this.msg = 'You must select an image';
  //     alert(this.msg)
  //     return;
  //   }
  //   var mimeType = event.target.files[0].type;
  //   if (mimeType.match(/image\/*/) == null) {
  //     this.msg = 'Only images are supported';
  //     alert(this.msg)
  //     return;
  //   }
  //   var reader = new FileReader();
  //   reader.readAsDataURL(event.target.files[0]);
  //   reader.onload = (_event) => {
  //     this.msg = '';
  //     this.url = reader.result;
  //   };
  //   this.fileToUpload = event.target.files[0];
  //   this.fileHere = true;
  // }



// modified to reduce image (new selectFile method)
selectFile(event: any) {
  if (!event.target.files[0] || event.target.files[0].length == 0) {
    this.msg = 'You must select an image';
    alert(this.msg);
    return;
  }

  const file = event.target.files[0];
  const mimeType = file.type;
  if (mimeType.match(/image\/*/) == null) {
    this.msg = 'Only images are supported';
    alert(this.msg);
    return;
  }
  console.log('Original image size:', file.size / 1024 / 1024, 'MB');
  

  // Check file size and resize if necessary (zahid)
  if (file.size > 5 * 1024 * 1024) { // 5MB limit
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e: any) => {
      img.src = e.target.result;
    };
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      // Set canvas dimensions to match the image (zahid)
      canvas.width = 1080;
      canvas.height = 1080;

      // Draw the image onto the canvas (zahid)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Convert canvas to data URL with reduced quality (zahid)
      canvas.toBlob(
        (blob) => {
          if (blob) {
            // Update fileToUpload with resized image (zahid)
            console.log('Resized image size:', blob.size / 1024 / 1024, 'MB');
            this.fileToUpload = new File([blob], file.name, { type: mimeType });
            this.fileHere = true;

            // Display the resized image preview (zahid)
            const resizedReader = new FileReader();
            resizedReader.readAsDataURL(this.fileToUpload);
            resizedReader.onload = (_event) => {
              this.msg = '';
              this.url = resizedReader.result;
            };
            
          }
        },
        mimeType,
        0.5, // Adjust quality (0.1 to 1, lower values mean more compression)
        
        
      );
    };
    reader.readAsDataURL(file);
  } else {
    // If the file is already below 5MB, no resizing needed
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (_event) => {
      this.msg = '';
      this.url = reader.result;
    };
    this.fileToUpload = file;
    this.fileHere = true;
  }
}
  // Get Member Info
  GetMemInformation = () => {
    this.spinner.show();
    this.accountingService
      .GetMemInformation(this.MemberPictureAuthorizationForm.value.MemNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          
          this.memInfo = x;
         // console.log('This is response of meminfo', this.memInfo);
          if (x[0].Message != null) {
            alert(x[0].Message);
            this.MemberPictureAuthorizationForm.controls['MemNo'].setValue('');
          }
          else{
            this.accountingService.GetMemberImages(this.MemberPictureAuthorizationForm.value.MemNo,this.memInfo[0].MemType).pipe(first()).subscribe((x:any)=>{
              console.log('from getting image',x);

              if(x){
                if(x.ImagePicture!=null){
                  console.log(x);
                  this.url = x.ImagePicture;
                  this.showUpdate = true;
                }
                else{
                  this.url = '';
                }
              }
              else{
                this.url = '';
              }
            })
          }
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  submitBtnClick(){
    if (this.fileToUpload) {
      let data = {
        File: this.fileToUpload,
        MemType: this.memInfo[0].MemType,
        MemberNo: this.MemberPictureAuthorizationForm.value.MemNo
      }
      this.MemberPictureAuthorizationForm.value.MemNo = Number(this.MemberPictureAuthorizationForm.value.MemNo);
      const formData = new FormData();
      formData.append('File', this.fileToUpload);
      formData.append('MemType', this.memInfo[0].MemType);
      formData.append('MemberNo', this.MemberPictureAuthorizationForm.value.MemNo);
      //console.log(formData);
      //console.log(this.fileToUpload);
      this.accountingService.MemberPictureSubmitData(formData).pipe(first()).subscribe((x:any)=>{
        console.log('from upload and delete image',x);
        
        if(x==1){
          alert('Image uploaded successfully.');
          this.ngOnInit();
        }
        else{
          alert(x.Message);
        }
      })
    }else{
      alert('Please select an image')
    }
  }

  deleteBtnClick(){
      let picDelete = confirm('Are you sure want to delete the picture ?');
      if (picDelete == true) {
        let data = {
          File: null,
          MemType: this.memInfo[0].MemType,
          MemberNo: this.MemberPictureAuthorizationForm.value.MemNo
        }
        this.MemberPictureAuthorizationForm.value.MemNo = Number(this.MemberPictureAuthorizationForm.value.MemNo);
        const formData = new FormData();
        formData.append('File', null);
        formData.append('MemType', this.memInfo[0].MemType);
        formData.append('MemberNo', this.MemberPictureAuthorizationForm.value.MemNo);
        //console.log(formData);
        //console.log(this.fileToUpload);
        this.accountingService.MemberPictureSubmitData(formData).pipe(first()).subscribe((x:any)=>{
          console.log('from upload and delete image',x);
          
          if(x==1){
            alert('Image uploaded successfully.');
            this.ngOnInit();
          }
          else{
            alert(x.Message);
            this.ngOnInit();
          }
        })
      }
  }
  updateBtnClick(){
    let data = {
      File: this.fileToUpload,
      MemType: this.memInfo[0].MemType,
      MemberNo: this.MemberPictureAuthorizationForm.value.MemNo
    }
    this.MemberPictureAuthorizationForm.value.MemNo = Number(this.MemberPictureAuthorizationForm.value.MemNo);
    const formData = new FormData();
    formData.append('File', this.fileToUpload);
    formData.append('MemType', this.memInfo[0].MemType);
    formData.append('MemberNo', this.MemberPictureAuthorizationForm.value.MemNo);
    //console.log(formData);
    //console.log(this.fileToUpload);
    this.accountingService.MemberPictureUpdateData(formData).pipe(first()).subscribe((x:any)=>{
      if(x==1){
        alert('Image uploaded successfully.');
        this.ngOnInit();
        window.location.reload();
      }
      else{
        alert('Image didn\'t upload, something went wrong.');
      }
    })
  }

}
