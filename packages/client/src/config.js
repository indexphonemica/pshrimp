// Origin of the Pshrimp/Index Phonemica server (this monorepo's backend),
// both for API calls and for links to pages it renders (e.g. doculect pages).
// Override with VITE_SERVER_URL for local dev; defaults to the prod deploy.
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || (window.location.protocol + '//indexphonemica.net');
