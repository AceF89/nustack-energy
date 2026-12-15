/* NuStack public-site analytics. Never read form fields or meeting state. */
(() => {
  'use strict';
  if (!['nustackenergy.com', 'www.nustackenergy.com'].includes(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const page = location.pathname === '/contact.html' ? '/contact.html' : '/';
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch (_) {}
  gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
  gtag('js', new Date());
  gtag('config', 'G-SELLGXHJN2', {
    page_location: 'https://nustackenergy.com' + page,
    page_referrer: referrer,
    page_title: page === '/' ? 'NuStack Energy | Investor Relations' : 'Contact NuStack Energy',
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  window.trackNuStackCalendarOpen = function () {
    gtag('event', 'meeting_calendar_opened', {send_to:'G-SELLGXHJN2', page_location:'https://nustackenergy.com/'});
  };
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-SELLGXHJN2';
  document.head.appendChild(script);
})();
