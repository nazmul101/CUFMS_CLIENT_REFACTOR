// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Observable, throwError } from 'rxjs';
// import { retry, catchError, tap, map } from 'rxjs/operators';
// import { environment } from 'src/environments/environment';
// import { ApiResponse } from '../interfaces/api-response';

// @Injectable({
//     providedIn: 'root',
// })

// export class IpService {

//     constructor(private httpClient: HttpClient) { }

//     // getIpv4Address():
//     //     Observable<string> {
//     //     return this.httpClient.get('http://ipv4.icanhazip.com').pipe(
//     //         map((response: any) => response.trim())
//     //     );
//     // }

//     getIpv4Address(): Observable<string> {
//         return this.httpClient.get<{ ip: string }>('https://api.ipify.org?format=json').pipe(
//             map((response) => response.ip.trim()),
//             catchError((error: HttpErrorResponse) => {
//                 console.error('Error fetching IP:', error);
//                 return throwError(() => new Error('Could not fetch IP'));
//             })
//         );
//     }
// }

// // Above code for PUBLIC IP
// // Bellow code for PRIVATE IP

import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class IpService {

    constructor() { }

    // Function to get the private IP
    getPrivateIP(): Promise<string[]> {
        return new Promise<string[]>((resolve, reject) => {
            const ips: string[] = [];
            const pc = new RTCPeerConnection({
                iceServers: []
            });

            // Create a bogus data channel
            pc.createDataChannel('');

            // Handle the ICE candidate event
            pc.onicecandidate = (event) => {
                if (event && event.candidate && event.candidate.candidate) {
                    const candidateParts = event.candidate.candidate.split(' ');
                    const ip = candidateParts[4];
                    if (!ips.includes(ip)) {
                        ips.push(ip);
                    }
                } else {
                    resolve(ips); // No more candidates, return the IPs
                }
            };

            // Create an offer (but do not send it)
            pc.createOffer().then((offer) => {
                pc.setLocalDescription(offer);
            }).catch((error) => {
                reject(error);
            });
        });
    }
}




