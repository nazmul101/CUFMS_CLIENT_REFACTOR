import { environment } from 'src/environments/environment';

/**
 * Opens the HTML version of a report (API ReportView/Html) in a new tab, with the same id + ticket that
 * ReportToken/GetReportDetails returns for the Crystal Preview / Print buttons.
 */
export function openHtmlReport(x: { id: string; token: string }): void {
  const url =
    environment.baseUrl +
    'ReportView/Html?id=' +
    encodeURIComponent(x.id) +
    '&token=' +
    encodeURIComponent(x.token);
  window.open(url, '_blank');
}
