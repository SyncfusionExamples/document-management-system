import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { registerLicense } from '@syncfusion/ej2-base';

registerLicense('Ngo9BigBOggjHTQxAR8/V1JCaF5cX2tCf0x0Qnxbf1x3ZFRGal5VTnJXUiweQnxTdENiW31WcXRXQmVdUkFxVkleZQ==');
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
