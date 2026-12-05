import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

/** Member photo / signature / card (imagecufms.uploadimg). Contract: CORE_REFACTOR docs/api/member-images.md */
export type MemberImageKind = 'photo' | 'signature' | 'card';

/** Member documents (imagecufms.member_document, V0012). */
export type MemberDocType = 'nominee_photo' | 'nid_front' | 'nid_back';

export interface StoredImageInfo {
  Bytes: number;
}

export interface MemberImageSummary {
  BranchNo: number;
  MemType: number;
  MemNo: number;
  Photo: StoredImageInfo | null;
  Signature: StoredImageInfo | null;
  Card: StoredImageInfo | null;
}

export interface MemberImageUploadResult {
  Kind: MemberImageKind;
  MimeType: string;
  Bytes: number;
  Width: number;
  Height: number;
}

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

/**
 * Upload / get / delete of member images and member documents. Images are fetched as blobs on demand
 * (the bearer header is added by the JWT interceptor); show them with URL.createObjectURL and revoke the URL.
 */
@Injectable({ providedIn: 'root' })
export class MemberImagesService {
  readonly imagesUrl = environment.baseUrl + 'Member/Images/';
  readonly documentsUrl = environment.baseUrl + 'Member/Documents/';

  constructor(private http: HttpClient) {}

  // ---- photo / signature / card

  getSummary(memType: number, memNo: number): Observable<MemberImageSummary> {
    return this.http.get<MemberImageSummary>(`${this.imagesUrl}${memType}/${memNo}`);
  }

  getImage(memType: number, memNo: number, kind: MemberImageKind): Observable<Blob> {
    return this.http.get(`${this.imagesUrl}${memType}/${memNo}/${kind}`, { responseType: 'blob' });
  }

  uploadImage(memType: number, memNo: number, kind: MemberImageKind, file: Blob, fileName = 'image'): Observable<MemberImageUploadResult> {
    const form = new FormData();
    form.append('File', file, fileName);
    return this.http.post<MemberImageUploadResult>(`${this.imagesUrl}${memType}/${memNo}/${kind}`, form);
  }

  deleteImage(memType: number, memNo: number, kind: MemberImageKind): Observable<{ Deleted: boolean }> {
    return this.http.delete<{ Deleted: boolean }>(`${this.imagesUrl}${memType}/${memNo}/${kind}`);
  }

  // ---- member documents

  listDocuments(
    memType: number,
    memNo: number,
    filter: { docType?: MemberDocType; accType?: number; accNo?: number; nomNo?: number } = {}
  ): Observable<MemberDocumentInfo[]> {
    let params = new HttpParams();
    Object.entries(filter).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params = params.set(k, String(v));
    });
    return this.http.get<MemberDocumentInfo[]>(`${this.documentsUrl}${memType}/${memNo}`, { params });
  }

  uploadDocument(
    memType: number,
    memNo: number,
    docType: MemberDocType,
    file: Blob,
    nominee?: NomineeRef,
    fileName = 'document'
  ): Observable<MemberDocumentInfo> {
    const form = new FormData();
    form.append('File', file, fileName);
    form.append('DocType', docType);
    if (nominee) {
      form.append('AccType', String(nominee.AccType));
      form.append('AccNo', String(nominee.AccNo));
      form.append('NomNo', String(nominee.NomNo));
    }
    return this.http.post<MemberDocumentInfo>(`${this.documentsUrl}${memType}/${memNo}`, form);
  }

  getDocumentContent(id: number): Observable<Blob> {
    return this.http.get(`${this.documentsUrl}${id}/content`, { responseType: 'blob' });
  }

  deleteDocument(id: number): Observable<{ Deleted: boolean }> {
    return this.http.delete<{ Deleted: boolean }>(`${this.documentsUrl}${id}`);
  }
}
