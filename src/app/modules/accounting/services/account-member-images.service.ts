import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

/**
 * Member photo and member documents for Account Opening (REFACTOR Phase 4.2 / 4.3).
 *
 * Contract: CUFMS_CORE_REFACTOR docs/api/member-images.md (branch api/member-images, Session D).
 * All URLs of that API used by this page live here. Images are fetched as blobs (the JWT interceptor adds
 * the bearer header; <img src> cannot), shown with URL.createObjectURL and revoked by the caller.
 *
 * Session D adds a fuller client service (src/app/services/member-images.service.ts, branch
 * ui/member-creation). When both branches are merged this file can delegate to it or be removed.
 */
export type MemberDocType = 'nominee_photo' | 'nid_front' | 'nid_back';

/** Nominee reference of a member document: cscufms.accnom (AccType, AccNo, NomNo). */
export interface NomineeRef {
  AccType: number;
  AccNo: number;
  NomNo: number;
}

export interface MemberDocumentInfo {
  Id: number;
  BranchNo: number;
  MemType: number;
  MemNo: number;
  DocType: MemberDocType;
  AccType: number | null;
  AccNo: number | null;
  NomNo: number | null;
  MimeType: string;
  SizeBytes: number;
  Width: number | null;
  Height: number | null;
  CreatedAt: string;
  CreatedBy: number;
}

@Injectable({ providedIn: 'root' })
export class AccountMemberImagesService {
  private readonly imagesUrl = environment.baseUrl + 'Member/Images/';
  private readonly documentsUrl = environment.baseUrl + 'Member/Documents/';

  constructor(private http: HttpClient) {}

  /** GET Member/Images/{memType}/{memNo}/photo: the member photo (404 when there is none). */
  getPhoto(memType: number, memNo: number): Observable<Blob> {
    return this.http.get(`${this.imagesUrl}${memType}/${memNo}/photo`, { responseType: 'blob' });
  }

  /** GET Member/Documents/{memType}/{memNo}?docType&accType&accNo&nomNo: metadata only. */
  listDocuments(memType: number, memNo: number, docType: MemberDocType, nominee: NomineeRef): Observable<MemberDocumentInfo[]> {
    const params = new HttpParams()
      .set('docType', docType)
      .set('accType', String(nominee.AccType))
      .set('accNo', String(nominee.AccNo))
      .set('nomNo', String(nominee.NomNo));
    return this.http.get<MemberDocumentInfo[]>(`${this.documentsUrl}${memType}/${memNo}`, { params });
  }

  /** POST Member/Documents/{memType}/{memNo} (multipart: File, DocType, AccType, AccNo, NomNo). Re-upload replaces. */
  uploadDocument(memType: number, memNo: number, docType: MemberDocType, nominee: NomineeRef, file: Blob, fileName: string): Observable<MemberDocumentInfo> {
    const form = new FormData();
    form.append('File', file, fileName);
    form.append('DocType', docType);
    form.append('AccType', String(nominee.AccType));
    form.append('AccNo', String(nominee.AccNo));
    form.append('NomNo', String(nominee.NomNo));
    return this.http.post<MemberDocumentInfo>(`${this.documentsUrl}${memType}/${memNo}`, form);
  }

  /** GET Member/Documents/{id}/content: the stored image. */
  getDocumentContent(id: number): Observable<Blob> {
    return this.http.get(`${this.documentsUrl}${id}/content`, { responseType: 'blob' });
  }

  /** DELETE Member/Documents/{id}. */
  deleteDocument(id: number): Observable<{ Deleted: boolean }> {
    return this.http.delete<{ Deleted: boolean }>(`${this.documentsUrl}${id}`);
  }
}
