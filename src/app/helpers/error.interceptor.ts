import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

import { AuthenticationService } from '../../../src/app/services/authentication.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
    constructor(
        private authenticationService: AuthenticationService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {}

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(request).pipe(catchError(err => {
            if (err.status === 401) {
                // auto logout if 401 response returned from api
                this.authenticationService.Logout();
                location.reload();
            }
            // Owner request 2026-12-13: many screens show the spinner and hide it only on success, so a server error
            // left the page under the dark spinner overlay ("black screen"). Hide it on every failed request, and say
            // so for a server / network error: the work (e.g. a deposit) may already be saved, check before repeating.
            this.spinner.hide();
            if (err.status === 0 || err.status >= 500) {
                this.toastr.error(
                    'The server reported an error. Your work may already be saved: please check before trying again.',
                    'Error'
                );
            }
            const error = err.error?.message || err.statusText;
            return throwError(error);
        }));
    }
}
