import { environment } from 'src/environments/environment';

/**
 * Opens a report (API ReportView/Html) in a new tab, with the id + ticket that ReportToken/GetReportDetails returned.
 * Preview: the report is only shown. Print: the same page opens the browser's print dialog by itself.
 */
export function openHtmlReport(x: { id: string; token: string }, print = false): void {
  const url =
    environment.baseUrl +
    'ReportView/Html?id=' +
    encodeURIComponent(x.id) +
    '&token=' +
    encodeURIComponent(x.token) +
    (print ? '&print=true' : '');
  window.open(url, '_blank');
}
