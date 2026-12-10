import { site } from '../i18n';

/** True when an analytics tool that needs the reader's consent is configured (shows the banner and "Cookie settings"). */
export const analyticsNeedsConsent = Boolean(site.ga4MeasurementId || (site.analyticsToken && site.cfAnalyticsNeedsConsent));
