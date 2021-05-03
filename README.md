<h1 align="center">CCULB-The Co-operative Credit Union League of Bangladesh Ltd</h1>

<p align="center">
  <img src="http://cculb.coop/wp-content/uploads/2014/10/306876_268620453163204_1991183593_n-150x150.jpg" alt="angular-logo" width="150px" height="150px"/>
  <br>
  <i>The Apex organization of Co-operative Credit Unions of Bangladesh is called as The Co-operative Credit Union League of Bangladesh Ltd. in short CCULB, founded in 1979 with participation of eleven (11) primary Credit Unions from the then greater Dhaka district. CCULB registered with Co-operative Department, Ministry of Local Government, Rural Development & Co-operatives, and Government of the Peoples’ Republic of Bangladesh in April, 1986.</i>
  <br>
</p>


<hr>


## ⛩️ Project structure

```console
├───app
│   ├───@core
│   │   ├───directives
│   │   │   └───click-outside
│   │   ├───guards
│   │   ├───interceptors
│   │   ├───pipes
│   │   │   └───bytes
│   │   ├───services
│   │   │   ├───seo
│   │   │   └───theme
│   │   ├───structs
│   │   └───utils
│   ├───components
│   │   ├───footer
│   │   ├───header
│   │   └───layout
│   ├───pages
│   │   ├───private
│   │   │   ├───dashboard
│   │   │   ├───settings
│   │   │   │   ├───account
│   │   │   │   ├───appearance
│   │   │   │   ├───billing
│   │   │   │   ├───blocked-users
│   │   │   │   ├───notifications
│   │   │   │   ├───security
│   │   │   │   └───security-log
│   │   │   └───user
│   │   │       ├───my-profile
│   │   │       └───overview
│   │   └───public
│   │       ├───auth
│   │       │   ├───forgot-password
│   │       │   ├───forgot-password-email-sent
│   │       │   ├───password-reset
│   │       │   ├───password-reset-failed
│   │       │   ├───password-reset-succeeded
│   │       │   ├───sign-in
│   │       │   ├───sign-up
│   │       │   └───_services
│   │       ├───home
│   │       └───not-found
│   └───router
├───assets
│   └───icons
├───environments
└───theme
    ├───01-base
    ├───02-components
    └───03-utilities
```

## 🧙‍♂️ Commands

| Command       | Description                                       | NPM                   | Yarn               | Background command                                          |
| ------------- | ------------------------------------------------- | --------------------- | ------------------ | ----------------------------------------------------------- |
| ng            | See available commands                            | npm run ng            | yarn ng            | ng                                                          |
| start         | Run your app in development mode                  | npm start             | yarn start         | ng serve                                                    |
| build         | Build your app                                    | npm run build         | yarn build         | ng build                                                    |
| build:prod    | Build your app ready for production               | npm run build:prod    | yarn build:prod    | ng build --prod --build-optimizer --aot --stats-json        |
| test:unit     | Run your unit tests                               | npm run test          | yarn test          | ng test                                                     |
| test:e2e      | Run your e2e tests                                | npm run e2e           | yarn e2e           | ng e2e                                                      |
| test:coverage | Run your unit tests & generates a coverage report | npm run test:coverage | yarn test:coverage | ng test --coverage                                          |
| lint          | Use ESLint to lint your app                       | npm run lint          | yarn lint          | ng lint                                                     |
| analyze       | Open webpack-bundle-analyzer                      | npm run analyze       | yarn analyze       | webpack-bundle-analyzer dist/angular-boilerplate/stats.json |
