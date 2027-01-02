import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import {AuthenticationService} from '../services/authentication.service';

@Injectable()
export class AuthGuard  {

    constructor(private router: Router, private authenticationService: AuthenticationService) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {    
        if (this.authenticationService.IsAuthenticated()) {            
            return true; 
        }                
        // Terminal shortcut (?ab=<terminal no>): the sign-in page reads ab from its own URL, so pass it on.
        const ab = route.queryParams['ab'];
        if (ab !== undefined) {
            const path = state.url.split('?')[0];
            this.router.navigate(['/sign-in'], { queryParams: path === '/' ? { ab } : { ab, returnUrl: path } });
            return false;
        }
        this.router.navigate(['/sign-in'], { queryParams: { returnUrl: state.url }});
        return false;
    }
}