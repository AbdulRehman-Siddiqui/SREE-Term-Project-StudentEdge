import { initializeApp } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';

initializeApp();
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

export { completeSignIn } from './auth';
export { completeAlumniRegistration, requestAlumniOtp, verifyAlumniOtp } from './alumni';
export { dismissReport, reportUser } from './reports';
