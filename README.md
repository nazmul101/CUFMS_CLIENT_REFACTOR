## create module

Run `ng generate module modules/accounting --route modules/accounting --module app.module` for a dev server. Official document `https://angular.io/guide/lazy-loading-ngmodules`. To lazy load Angular modules, use loadChildren (instead of component) in your AppRoutingModule routes configuration as follows.



1. store 
ng g store State --root --module app.module.ts


2. action
ng g action actions/User 
ng g reducer User --reducers reducers/index.ts
ng g selector User
ng g effect User root -m app.module.ts
