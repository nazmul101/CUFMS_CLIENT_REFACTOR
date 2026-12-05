// REFACTOR dev environment: API from CUFMS_CORE_REFACTOR on port 5600 (tools/dev/run_api_refactor.sh).
// Serve with: npm run start:refactor  (port 4400). No report site runs for REFACTOR yet.
export const environment = {
  production: false,
  baseUrl: 'http://localhost:5600/',
  reportUrl: 'http://localhost:5690/ExecuteReport.aspx?',
};
