# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [11.2.0-12](///compare/v11.2.0-11...v11.2.0-12) (2026-12-22)


### Features

* grey out tutorials during teaching period breaks 3c442ef

## [11.2.0-11](///compare/v11.2.0-10...v11.2.0-11) (2026-12-21)


### Features

* improve DOCX rendering and pagination ([#1921](undefined/undefined/undefined/issues/1921)) 790ee54
* manage task sheet and resource sources in the task definition editor ([#1914](undefined/undefined/undefined/issues/1914)) 167bded
* remember the preferred submission viewer in local storage ec35035


### Bug Fixes

* align target grade Sankey nodes with their teaching weeks ec2f3aa
* clarify inbox fallback message for selected tasks 62cbc21
* include CSRF tokens in native download authorization requests ([#1920](undefined/undefined/undefined/issues/1920)) cfde180
* only submit changed dates from Manage Due Dates 049c254

## [11.2.0-10](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-9...v11.2.0-10) (2026-12-17)


### Features

* require gradebook visibility acknowledgement before LMS grade sync ([9abd0de](https://github.com/b0ink/doubtfire-deploy/commit/9abd0dedc4bdec7c77fada84434221fcfd180a5b))


### Bug Fixes

* preserve component context when handling CSV download errors ([8e9efc3](https://github.com/b0ink/doubtfire-deploy/commit/8e9efc3466d15cd574229f6285f56e696324d1e3))

## [11.2.0-9](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-8...v11.2.0-9) (2026-12-16)


### Features

* display end dates for daily LMS syncs ([8ee5b13](https://github.com/b0ink/doubtfire-deploy/commit/8ee5b13554c990dab5af783532840b059df59f9e))
* make the LMS grade rationale toggle read-only when disabled ([314c758](https://github.com/b0ink/doubtfire-deploy/commit/314c75835a37536205d31d91d0191ddd735dfdda))
* show the LMS tab in read-only mode for non-main convenors ([a8a524e](https://github.com/b0ink/doubtfire-deploy/commit/a8a524e99094426bb0930fd65e932c251fdaf078))

## [11.2.0-8](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-7...v11.2.0-8) (2026-12-16)


### Features

* add interactive Gantt view for managing task dates ([#1900](https://github.com/b0ink/doubtfire-deploy/issues/1900)) ([d9619a5](https://github.com/b0ink/doubtfire-deploy/commit/d9619a57ab9ae1ad7917a9c7591e03babf882108))
* enable Manage Due Dates for non-flexible units ([8c0f16c](https://github.com/b0ink/doubtfire-deploy/commit/8c0f16c59b4cbed4cd62acd2c36cc58d5f7b43c7))


### Bug Fixes

* disable inapplicable extension settings in unit details ([4db3cf6](https://github.com/b0ink/doubtfire-deploy/commit/4db3cf64256dc0a3b505a4d828ed0fc2efca0f26))

## [11.2.0-7](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-6...v11.2.0-7) (2026-12-15)


### Bug Fixes

* keep the task sheet tab open when switching tasks ([939e118](https://github.com/b0ink/doubtfire-deploy/commit/939e1180de780f8af7fff3b9ab34f287775bb74c))

## [11.2.0-6](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-5...v11.2.0-6) (2026-12-15)


### Features

* add tutorial stream category selection and colour-coded badges ([#1893](https://github.com/b0ink/doubtfire-deploy/issues/1893)) ([4cd883c](https://github.com/b0ink/doubtfire-deploy/commit/4cd883c788f92418de046d99fa1565cc1e18cc2c))
* display task details and task sheets in separate tabs ([#1892](https://github.com/b0ink/doubtfire-deploy/issues/1892)) ([39a1b6a](https://github.com/b0ink/doubtfire-deploy/commit/39a1b6af806a60cffb72139c03eed95166e113b8))

## [11.2.0-5](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-4...v11.2.0-5) (2026-12-14)


### Bug Fixes

* prevent Sankey flow distortion and overlapping grade labels across full semesters ([47992c7](https://github.com/b0ink/doubtfire-deploy/commit/47992c7894c2f17bcb2b507f99765661ebcf1ea0))

## [11.2.0-4](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-3...v11.2.0-4) (2026-12-14)


### Features

* add fixed and automatic layout options to the target grade Sankey chart ([46856e2](https://github.com/b0ink/doubtfire-deploy/commit/46856e243c41ea05eabbcfe6d6017817dc17a755))

## [11.2.0-3](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-2...v11.2.0-3) (2026-12-14)


### Features

* dynamically colour Sankey chart nodes and transitions by target grade ([e7fae43](https://github.com/b0ink/doubtfire-deploy/commit/e7fae4321756a570871882fb5c93e83f91a005f8))
* highlight target grade changes by reducing opacity of unchanged Sankey flows ([2eed768](https://github.com/b0ink/doubtfire-deploy/commit/2eed7684a00c3d0db2b1c72aae0797fb60377d96))


### Bug Fixes

* keep Sankey chart nodes ordered by target grade value across all weeks ([7d20a42](https://github.com/b0ink/doubtfire-deploy/commit/7d20a42af9883bc4e2df78d591cd6af053809933))

## [11.2.0-2](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-1...v11.2.0-2) (2026-12-14)


### Bug Fixes

* display actual weekly target grade transitions in the Sankey chart ([#1891](https://github.com/b0ink/doubtfire-deploy/issues/1891)) ([c63c672](https://github.com/b0ink/doubtfire-deploy/commit/c63c6729adc335a8fb926f75cdcb44f9d932c50d))
* expire cached project engagements after 15 minutes ([bd4f6af](https://github.com/b0ink/doubtfire-deploy/commit/bd4f6af8da45fbee017442a272d93ca05dbc8ba6))
* prevent duplicate task requests and reuse cached dashboard engagements ([624cb6b](https://github.com/b0ink/doubtfire-deploy/commit/624cb6bb91bec7b883ae90ca8b92e4cea67067b1))

## [11.2.0-1](https://github.com/b0ink/doubtfire-deploy/compare/v11.2.0-0...v11.2.0-1) (2026-12-14)


### Bug Fixes

* only fetch previous submission files when available ([#1890](https://github.com/b0ink/doubtfire-deploy/issues/1890)) ([32b02fd](https://github.com/b0ink/doubtfire-deploy/commit/32b02fdae539a5f45ef5d9bc4722351a05e8e227))

## [11.2.0-0](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.1...v11.2.0-0) (2026-12-14)


### Features

* dynamic submission upload ([#1825](https://github.com/b0ink/doubtfire-deploy/issues/1825)) ([78b4125](https://github.com/b0ink/doubtfire-deploy/commit/78b4125f89d8708c88d2f6d4b5e686f5f21268f9))

### [11.1.1](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0...v11.1.1) (2026-12-14)


### Bug Fixes

* let administrators view submission history files ([9fdfbe5](https://github.com/b0ink/doubtfire-deploy/commit/9fdfbe58064bcfc26cb2925dde05f5b9eccc9da4))
* restrict profile identity edits and make student ID optional on welcome ([57a2493](https://github.com/b0ink/doubtfire-deploy/commit/57a249375176b6e5d0a418f35274855e1fb2de81))

## [11.1.0](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-53...v11.1.0) (2026-12-09)

## [11.1.0-53](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-52...v11.1.0-53) (2026-12-09)


### Bug Fixes

* show filesystem usage for student work storage ([88e27c0](https://github.com/b0ink/doubtfire-deploy/commit/88e27c0dc461a24a9c4e161f86c59d7fa17641b0))

## [11.1.0-52](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-51...v11.1.0-52) (2026-12-09)


### Bug Fixes

* show checkpoint storage separately in usage chart ([add3a4f](https://github.com/b0ink/doubtfire-deploy/commit/add3a4f3dd72d3f06c8722e3e120c0709eb656c0))

## [11.1.0-51](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-50...v11.1.0-51) (2026-12-09)


### Features

* show student work storage breakdown in statistics ([#1862](https://github.com/b0ink/doubtfire-deploy/issues/1862)) ([648035f](https://github.com/b0ink/doubtfire-deploy/commit/648035f3563b7ac28e9555fe9782bb4c3ec6b702))

## [11.1.0-50](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-49...v11.1.0-50) (2026-12-08)


### Bug Fixes

* load full unit details for project views ([#1858](https://github.com/b0ink/doubtfire-deploy/issues/1858)) ([7204899](https://github.com/b0ink/doubtfire-deploy/commit/7204899175286732647a9d8355cbd2a7164ccdeb))
* wait for unit before rendering project plan ([#1860](https://github.com/b0ink/doubtfire-deploy/issues/1860)) ([341a187](https://github.com/b0ink/doubtfire-deploy/commit/341a1878214583643c1f15edc8fa80dc03d49ece))

## [11.1.0-49](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-48...v11.1.0-49) (2026-12-08)


### Features

* add live task, presence, and notification updates with Action Cable ([#1203](https://github.com/b0ink/doubtfire-deploy/issues/1203)) ([723a7a8](https://github.com/b0ink/doubtfire-deploy/commit/723a7a8b117853dd7f863bab1cd1051c0ee06942))


### Bug Fixes

* handle null settings response on sign-in ([e941b1b](https://github.com/b0ink/doubtfire-deploy/commit/e941b1b71e2a8f9020af4dcc03408457d6a629ff))
* prevent withdrawn projects from appearing in student views ([#1844](https://github.com/b0ink/doubtfire-deploy/issues/1844)) ([e2854a9](https://github.com/b0ink/doubtfire-deploy/commit/e2854a9d38f8770c5523bfeec23fbb30bb68a3b9))

## [11.1.0-48](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-47...v11.1.0-48) (2026-12-07)


### Features

* restore requested route after sign-in ([#1842](https://github.com/b0ink/doubtfire-deploy/issues/1842)) ([a703a6a](https://github.com/b0ink/doubtfire-deploy/commit/a703a6a8988ad7759c3e51b2912c07d33674891a))


### Bug Fixes

* explain inbox fallback and preserve task on return ([#1843](https://github.com/b0ink/doubtfire-deploy/issues/1843)) ([13d4849](https://github.com/b0ink/doubtfire-deploy/commit/13d4849cc7e4aa4c6a938b16cd9db5e6164edc4a))
* handle WAF HTML responses before entity mapping ([e809c9f](https://github.com/b0ink/doubtfire-deploy/commit/e809c9fc5ce81e7a44056807361b10599a2a4341))
* keep users signed in when token refresh cannot reach the server ([#1839](https://github.com/b0ink/doubtfire-deploy/issues/1839)) ([bb6bcc7](https://github.com/b0ink/doubtfire-deploy/commit/bb6bcc72c6fa26a26fa9a64d1ef2aa877e98b6d3))
* prevent incomplete projects from crashing the projects table ([f2cfec1](https://github.com/b0ink/doubtfire-deploy/commit/f2cfec12368e894fec02787a4a4da5d55eb90db2))

## [11.1.0-47](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-46...v11.1.0-47) (2026-12-06)


### Features

* reject oversized submission files before uploading ([f07ff7e](https://github.com/b0ink/doubtfire-deploy/commit/f07ff7e9021c22acb75c70a32e5623a6a3fd8e91))

## [11.1.0-46](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-45...v11.1.0-46) (2026-12-06)


### Bug Fixes

* redirect to home when the project dashboard fails to load ([a675100](https://github.com/b0ink/doubtfire-deploy/commit/a675100ef409d995cdeceed7177c96276f8de932))

## [11.1.0-45](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-44...v11.1.0-45) (2026-12-06)


### Bug Fixes

* polyfill Map.getOrInsertComputed for Safari 18 PDFs ([a04d162](https://github.com/b0ink/doubtfire-deploy/commit/a04d16263478923ee04ae2049c9382a51f366baa))

## [11.1.0-44](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-43...v11.1.0-44) (2026-12-06)


### Bug Fixes

* load historical unit roles in view all ([#1841](https://github.com/b0ink/doubtfire-deploy/issues/1841)) ([8618c0d](https://github.com/b0ink/doubtfire-deploy/commit/8618c0d7f567b5abd4d28d407b4b237f02bf3dc5))

## [11.1.0-43](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-42...v11.1.0-43) (2026-12-06)


### Features

* show date ranges in unit teaching period options ([c66e414](https://github.com/b0ink/doubtfire-deploy/commit/c66e4141482b5bf2c46cc41a5dc1be6666661e4f))


### Bug Fixes

* bypass service worker for API requests ([#1840](https://github.com/b0ink/doubtfire-deploy/issues/1840)) ([2849df8](https://github.com/b0ink/doubtfire-deploy/commit/2849df8428337ee46e354a4263a45cc123b1fed7))
* scope unit content site cache to each unit ([7483f98](https://github.com/b0ink/doubtfire-deploy/commit/7483f98b7fbadd444c7695f6cd62b209d2736a9b))
* sort unit teaching periods by latest start date ([611b8f5](https://github.com/b0ink/doubtfire-deploy/commit/611b8f53c07c223c9f8c7bb5e70626b537cfc6d9))

## [11.1.0-42](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-41...v11.1.0-42) (2026-12-04)


### Bug Fixes

* ignore expected 419 errors in Sentry ([05f2357](https://github.com/b0ink/doubtfire-deploy/commit/05f2357758c19014177805de10ea8039fe492a34))
* stop the progress dashboard refetching unit content links ([c87351c](https://github.com/b0ink/doubtfire-deploy/commit/c87351c7182252c3c6c821c651596b948de77ab3))

## [11.1.0-41](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-40...v11.1.0-41) (2026-12-04)


### Bug Fixes

* refresh PDF worker URL to bypass stale service worker cache ([4fd4f88](https://github.com/b0ink/doubtfire-deploy/commit/4fd4f88fddb53d08a06e351cb2269bfa80c3b384))

## [11.1.0-40](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-39...v11.1.0-40) (2026-12-04)


### Bug Fixes

* serve PDF worker modules with JavaScript MIME type ([f4d3d4c](https://github.com/b0ink/doubtfire-deploy/commit/f4d3d4c619b15b50979023cb94576c82344fd25f))

## [11.1.0-39](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-38...v11.1.0-39) (2026-12-04)


### Bug Fixes

* stop duplicate and no-response HTTP errors reaching Sentry ([68d9f2f](https://github.com/b0ink/doubtfire-deploy/commit/68d9f2fbe9782fcbb6b620167ef1ab17a1b5980d))

## [11.1.0-38](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-37...v11.1.0-38) (2026-12-04)


### Features

* add timetable tab to institution settings ([#1831](https://github.com/b0ink/doubtfire-deploy/issues/1831)) ([48ea4bf](https://github.com/b0ink/doubtfire-deploy/commit/48ea4bf33cd8a6d17a2b7ba41515c4f491509d23))
* pagination helper ([#1830](https://github.com/b0ink/doubtfire-deploy/issues/1830)) ([465bb94](https://github.com/b0ink/doubtfire-deploy/commit/465bb94433e496c36e8da270345ee0ddb65be0cc))


### Bug Fixes

* hide stale users when page loading fails ([b7949c2](https://github.com/b0ink/doubtfire-deploy/commit/b7949c2d7a93df5b3d20591e7f85ed854e1fd372))
* show full task count range in submission analytics legend ([a2f642c](https://github.com/b0ink/doubtfire-deploy/commit/a2f642c1326b466e200cccc1813d472262d4bb8f))

## [11.1.0-37](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-36...v11.1.0-37) (2026-12-03)


### Features

* task planner refactor ([#1808](https://github.com/b0ink/doubtfire-deploy/issues/1808)) ([8385ec5](https://github.com/b0ink/doubtfire-deploy/commit/8385ec5e5558eadcc116c08d7d814250e5f0c9d0)), closes [/github.com/doubtfire-lms/doubtfire-web/pull/1808#pullrequestreview-6124566104](https://github.com/b0ink//github.com/doubtfire-lms/doubtfire-web/pull/1808/issues/pullrequestreview-6124566104)


### Bug Fixes

* clarify overdue task planner prompt ([e54adf5](https://github.com/b0ink/doubtfire-deploy/commit/e54adf5b3cc6d5e765e809626567f4ebc92a2c16))
* correct overdue task planner bar colours ([73946d2](https://github.com/b0ink/doubtfire-deploy/commit/73946d2d63776e15cf16d332141316fd01302c8b))
* reduce task planner lag on hover ([1adfa27](https://github.com/b0ink/doubtfire-deploy/commit/1adfa277ab3f044a4c276317aa00c9fce2b85d26))
* share in-flight unit requests between concurrent callers ([b881b69](https://github.com/b0ink/doubtfire-deploy/commit/b881b69cab9b46b529134ed97efc70b91e5ed6e4))

## [11.1.0-36](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-35...v11.1.0-36) (2026-12-03)


### Bug Fixes

* lower Sentry trace and session replay sample rates ([dbde5db](https://github.com/b0ink/doubtfire-deploy/commit/dbde5dbed63ae5b9009485c612101163d229eaa3))
* pass task when fetching comments so scorm review can open ([3ee9d8f](https://github.com/b0ink/doubtfire-deploy/commit/3ee9d8f08e582227956d909c7a45ace9115e612a))

## [11.1.0-35](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-34...v11.1.0-35) (2026-12-02)


### Bug Fixes

* mark ignored stopQrScanner promise with void ([502589e](https://github.com/b0ink/doubtfire-deploy/commit/502589e825569b28e8ca2115752185b1dcb93705))
* show assess in portfolio and needs-work segments in stats bars ([#1818](https://github.com/b0ink/doubtfire-deploy/issues/1818)) ([0f94ef3](https://github.com/b0ink/doubtfire-deploy/commit/0f94ef31571f77b613e00e391f0d148837cfd8f0))

## [11.1.0-34](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-33...v11.1.0-34) (2026-12-02)


### Bug Fixes

* cancel prerequisite fetches on task definition change and destroy ([b707957](https://github.com/b0ink/doubtfire-deploy/commit/b707957aafc4e597a3ecd8cd1df7c3468a242709))
* guard against null submission details response ([21f28a0](https://github.com/b0ink/doubtfire-deploy/commit/21f28a0b6ef6ce6071d5b0ef8711e1c28c57c3d4))
* guard unit code flip when unit_code is undefined ([42cb189](https://github.com/b0ink/doubtfire-deploy/commit/42cb18976c51166b5aa621d11330219036b5df65))
* handle empty and incomplete tutorial times ([0c0ec52](https://github.com/b0ink/doubtfire-deploy/commit/0c0ec52e7b694cfc876bfa7eee8937478ac9316e))
* handle units with no task definitions in task explorer ([1689c6c](https://github.com/b0ink/doubtfire-deploy/commit/1689c6ce7ecd6dd1fa51171c8d82338d05998fd8))
* ignore static asset network failures in Sentry ([a584b0f](https://github.com/b0ink/doubtfire-deploy/commit/a584b0f74c49e60ef3892e03a22c40b17792f41b))
* import d3 in user icon instead of relying on a global ([28ec83f](https://github.com/b0ink/doubtfire-deploy/commit/28ec83f6c79415f54ecc6401afc64de126684ea1))
* lazy load comment image attachments ([#1817](https://github.com/b0ink/doubtfire-deploy/issues/1817)) ([01a1e51](https://github.com/b0ink/doubtfire-deploy/commit/01a1e519095bb902c4210063b4becaad3df17f57))
* prevent ng2-pdf-viewer crash when src changes before init ([88deae0](https://github.com/b0ink/doubtfire-deploy/commit/88deae07eb89054a49813665cd5d77c60b1af8e6))
* prevent task planner toggle crash before prerequisites load ([d5a55e3](https://github.com/b0ink/doubtfire-deploy/commit/d5a55e3cddbd6721e6f32f08ccab8e7e781ee64e))
* release QR camera when page is hidden ([8dd737a](https://github.com/b0ink/doubtfire-deploy/commit/8dd737af7d1ddc619f5e87c0a0cf7c26bd8e7208))
* render task dashboard only when the selected task exists ([864fa97](https://github.com/b0ink/doubtfire-deploy/commit/864fa972ca8892c827c4cf9894b48781dd74b8c6))
* reset PDF page when switching documents ([2797da2](https://github.com/b0ink/doubtfire-deploy/commit/2797da24753e0c69175307a76e1cd3fdc2089a52))
* skip task definitions without a project task ([2301528](https://github.com/b0ink/doubtfire-deploy/commit/23015289ce57f3a163520f2a799be6b9b26f00ac))

## [11.1.0-33](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-32...v11.1.0-33) (2026-12-02)


### Features

* staff grant extension ([#1793](https://github.com/b0ink/doubtfire-deploy/issues/1793)) ([1521e76](https://github.com/b0ink/doubtfire-deploy/commit/1521e76effacccdf334ab32023bdc60f699a8720)), closes [#330](https://github.com/b0ink/doubtfire-deploy/issues/330)


### Bug Fixes

* group Sentry HTTP errors by request route and status ([2dab85e](https://github.com/b0ink/doubtfire-deploy/commit/2dab85e73a93e5e3b7c8a5fb6b546c958420ad5e))
* keep sign-in form hidden during auth redirect ([23c5948](https://github.com/b0ink/doubtfire-deploy/commit/23c5948506f4b9448499b5f9ae17192b7fbb07f2))
* load staff projects and show tutors their mod notes ([#1816](https://github.com/b0ink/doubtfire-deploy/issues/1816)) ([f560dc4](https://github.com/b0ink/doubtfire-deploy/commit/f560dc4a3af7f2d608bf526e9aa5faf54fdb47ff))

## [11.1.0-32](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-31...v11.1.0-32) (2026-11-30)


### Features

* make turnitin eula scrolling and acceptance clearer ([f1d1b6f](https://github.com/b0ink/doubtfire-deploy/commit/f1d1b6f403624eff63e1520f8d7afe2e3e01e906))


### Bug Fixes

* restore redirect to turnitin eula for users who have not accepted ([#1806](https://github.com/b0ink/doubtfire-deploy/issues/1806)) ([6206405](https://github.com/b0ink/doubtfire-deploy/commit/6206405130cb1ae043910f49775d9cbb78e84375))

## [11.1.0-31](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-30...v11.1.0-31) (2026-11-30)


### Bug Fixes

* bypass token refresh for static assets ([1c55349](https://github.com/b0ink/doubtfire-deploy/commit/1c553498deb88b23d181b8350380b93577b5bea1))

## [11.1.0-30](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-29...v11.1.0-30) (2026-11-30)


### Features

* show student work storage usage on statistics page ([#1792](https://github.com/b0ink/doubtfire-deploy/issues/1792)) ([6e6769e](https://github.com/b0ink/doubtfire-deploy/commit/6e6769e7b89c43ae2e0d01f931c1ff0f455d2ddd))


### Bug Fixes

* use prerequisite id when filtering available tasks ([72e4c5a](https://github.com/b0ink/doubtfire-deploy/commit/72e4c5ae6dc7029acdbfcdd3d5c3a6e75b4e4827))
* wait for unit details before loading analytics charts ([#1800](https://github.com/b0ink/doubtfire-deploy/issues/1800)) ([a79924a](https://github.com/b0ink/doubtfire-deploy/commit/a79924abe585a5b80a358ccfec770a857ac5eadd))

## [11.1.0-29](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-28...v11.1.0-29) (2026-11-26)

## [11.1.0-28](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-27...v11.1.0-28) (2026-11-26)


### Features

* add python-based jupyter notebook language option ([#1786](https://github.com/b0ink/doubtfire-deploy/issues/1786)) ([47a696c](https://github.com/b0ink/doubtfire-deploy/commit/47a696c2880edb0e85f82394379f6cb100343aa2))

## [11.1.0-27](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-26...v11.1.0-27) (2026-11-26)


### Features

* cache gravatar avatars ([480342a](https://github.com/b0ink/doubtfire-deploy/commit/480342adf25393b4a3133fb26856a2d5325d42eb))
* combine snapshot analytics into a single progress tab ([#1782](https://github.com/b0ink/doubtfire-deploy/issues/1782)) ([ad0a5dc](https://github.com/b0ink/doubtfire-deploy/commit/ad0a5dc508e55e68ffd09bb5bcd11db3dfd19b41))
* jupyter notebook viewer ([#1772](https://github.com/b0ink/doubtfire-deploy/issues/1772)) ([c537e90](https://github.com/b0ink/doubtfire-deploy/commit/c537e90a83863f45399c0f177a75b9711a53df08))
* show submitted files as a stack of file cards ([#1775](https://github.com/b0ink/doubtfire-deploy/issues/1775)) ([eccd90c](https://github.com/b0ink/doubtfire-deploy/commit/eccd90c3bfe99fb7014e6b3fe3746ac5ee58db31))
* stacked area submission count graph ([#1781](https://github.com/b0ink/doubtfire-deploy/issues/1781)) ([ac80e24](https://github.com/b0ink/doubtfire-deploy/commit/ac80e2439eb2859ae0dd2e14b81d381bb63ca2f6))


### Bug Fixes

* guard against projects without a unit on home page ([88986de](https://github.com/b0ink/doubtfire-deploy/commit/88986decf6a30402ec20768882bc0a45b6216be7))
* open legacy submission pdf viewer on page 2 ([062450d](https://github.com/b0ink/doubtfire-deploy/commit/062450daaf1367ce7c7fa93650b99c9dd44b07f9))
* skip submission chart ticks when there is no submission data ([da4dbdc](https://github.com/b0ink/doubtfire-deploy/commit/da4dbdcc6b582b2d8f4cd555702af53e38a8c56f))

## [11.1.0-26](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-25...v11.1.0-26) (2026-11-25)


### Features

* show teaching period breaks in task planner gantt chart ([#1774](https://github.com/b0ink/doubtfire-deploy/issues/1774)) ([2a0d2bc](https://github.com/b0ink/doubtfire-deploy/commit/2a0d2bca44690892d2dae8ff8de0c455e6d3c1be))
* whitelist lti and health routes in ngsw config ([899504b](https://github.com/b0ink/doubtfire-deploy/commit/899504b026d0c7f4ae30cb8206c09267641bfde1))

## [11.1.0-25](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-24...v11.1.0-25) (2026-11-24)


### Features

* tutorial stream and tutorial CSV buttons ([#1762](https://github.com/b0ink/doubtfire-deploy/issues/1762)) ([8894caa](https://github.com/b0ink/doubtfire-deploy/commit/8894caa5bef7088a87dfb86b1ccd57efb2fc33b1))


### Bug Fixes

* extend admin permission access ([#1770](https://github.com/b0ink/doubtfire-deploy/issues/1770)) ([67bcf32](https://github.com/b0ink/doubtfire-deploy/commit/67bcf321c860302bd0a520e97b75114c5d98c56f))
* reveal session download to admins ([be82daa](https://github.com/b0ink/doubtfire-deploy/commit/be82daacccfb54c47842cd0bee100db722dced43))

## [11.1.0-24](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-23...v11.1.0-24) (2026-11-20)

## [11.1.0-23](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-22...v11.1.0-23) (2026-11-20)

## [11.1.0-22](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-21...v11.1.0-22) (2026-11-19)


### Features

* add task file viewer component ([#1741](https://github.com/b0ink/doubtfire-deploy/issues/1741)) ([592c117](https://github.com/b0ink/doubtfire-deploy/commit/592c11750b5540b6fdbf958a4a49165b7bc3b58e))
* export student preview for communication set as csv ([7c66714](https://github.com/b0ink/doubtfire-deploy/commit/7c667144161e37ce28252358a7103c7d7c4c609a))
* prevent submissions until specified date ([#1730](https://github.com/b0ink/doubtfire-deploy/issues/1730)) ([34814e7](https://github.com/b0ink/doubtfire-deploy/commit/34814e713f9afeba877ec6572b9125508956a030))


### Bug Fixes

* allow main convenors to manage lms ([4bd7859](https://github.com/b0ink/doubtfire-deploy/commit/4bd7859142319bc79f1b41b67cc44be0bcd4e175))
* high priority sonarqube issues ([#1743](https://github.com/b0ink/doubtfire-deploy/issues/1743)) ([f7e1b76](https://github.com/b0ink/doubtfire-deploy/commit/f7e1b7648477a6ff74fcee6f76534ad88679e346))
* make SonarQube reliability controls keyboard accessible ([f440b8c](https://github.com/b0ink/doubtfire-deploy/commit/f440b8ca377c5865ae6ac95c41888b73e84901f5))
* show base dates under each tasks minimum grade ([#1742](https://github.com/b0ink/doubtfire-deploy/issues/1742)) ([84a40cc](https://github.com/b0ink/doubtfire-deploy/commit/84a40cc12a0feb1b235dbce3099eabfd19ffdc12))

## [11.1.0-21](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-20...v11.1.0-21) (2026-11-12)


### Bug Fixes

* show tutorial deletion errors in alert ([5fe25a9](https://github.com/b0ink/doubtfire-deploy/commit/5fe25a9cfca22c0b596dbe7a0953aa2abc1ccfbf))

## [11.1.0-20](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-19...v11.1.0-20) (2026-11-12)


### Bug Fixes

* prevent overlapping Sidekiq progress polls ([d73f011](https://github.com/b0ink/doubtfire-deploy/commit/d73f0116638c8288043b9d9db9051cde3f917c59))
* prevent tutors from calling d2l requests ([f0803d7](https://github.com/b0ink/doubtfire-deploy/commit/f0803d71efaacde45c3c4c8e712135c92b6c6099))

## [11.1.0-19](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-18...v11.1.0-19) (2026-11-12)

## [11.1.0-18](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-17...v11.1.0-18) (2026-11-12)


### Features

* hide login ui when redirecting via auth token ([e16d3e7](https://github.com/b0ink/doubtfire-deploy/commit/e16d3e7fcaba5317db6bd4a955041993fe2c4983))


### Bug Fixes

* keep confirmation button checkmark vertically aligned ([4957902](https://github.com/b0ink/doubtfire-deploy/commit/495790265f56b1bf479a64aacb56e99a59db8cc8))

## [11.1.0-17](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-16...v11.1.0-17) (2026-11-11)


### Bug Fixes

* remove one-time auth tokens from browser history ([4a61ca8](https://github.com/b0ink/doubtfire-deploy/commit/4a61ca836dc460fc4c96617f6ebad07d94ce0152))

## [11.1.0-16](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-15...v11.1.0-16) (2026-11-11)

## [11.1.0-15](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-14...v11.1.0-15) (2026-11-09)


### Bug Fixes

* allow special characters in task inbox scroll lookup ([d06bbe0](https://github.com/b0ink/doubtfire-deploy/commit/d06bbe0aeebb9bef4fb2933f6d6ebc1231c3785f))
* handle jplag comparison open failures ([1f2574f](https://github.com/b0ink/doubtfire-deploy/commit/1f2574fddb9f11472c57755336d1ca837f681895))
* scroll to selected task in inbox after route load ([458d1b4](https://github.com/b0ink/doubtfire-deploy/commit/458d1b4159a52c3d352781fc79f4ba867b2fb866))

## [11.1.0-14](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-13...v11.1.0-14) (2026-11-09)


### Bug Fixes

* wait for student before rendering assessment ([54e7841](https://github.com/b0ink/doubtfire-deploy/commit/54e7841dd4fc6af1a9c4a677e05a0d8c7905a3ab))

## [11.1.0-13](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-12...v11.1.0-13) (2026-11-09)


### Bug Fixes

* reduce unread notification count polling ([078c19f](https://github.com/b0ink/doubtfire-deploy/commit/078c19f887a0744f27f6cf7b97821f3b98184b0d))
* resolve task definition via task unit when mapping tasks ([9f7119d](https://github.com/b0ink/doubtfire-deploy/commit/9f7119db649d281060df61d12c8a41f323ac3bb0))
* show task snapshots before tutorial enrolment ([d9aee75](https://github.com/b0ink/doubtfire-deploy/commit/d9aee75b7d3399997d626a8b99e755ca419d9c67))

## [11.1.0-12](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-11...v11.1.0-12) (2026-11-06)


### Features

* show unit memberships in admin user modal ([#1724](https://github.com/b0ink/doubtfire-deploy/issues/1724)) ([fcd3653](https://github.com/b0ink/doubtfire-deploy/commit/fcd36534974c94a7c334b70d20a9a1163e20f692))

## [11.1.0-11](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-10...v11.1.0-11) (2026-11-05)


### Bug Fixes

* sort units by teaching period ([7175f6d](https://github.com/b0ink/doubtfire-deploy/commit/7175f6d3e9978631b951374c39e7b259b8538b90))

## [11.1.0-10](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-9...v11.1.0-10) (2026-11-05)


### Features

* add missing skeleton ui and improve existing ([85fd51d](https://github.com/b0ink/doubtfire-deploy/commit/85fd51dda78c0691cd5526fb7a8fa1b114748a37))


### Bug Fixes

* portfolio list item task status alignment ([4092cbe](https://github.com/b0ink/doubtfire-deploy/commit/4092cbefa31eb82518e58c1c13fe83ae6cd4d8d2))

## [11.1.0-9](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-8...v11.1.0-9) (2026-11-04)


### Bug Fixes

* restore missing task list item ([dba12ec](https://github.com/b0ink/doubtfire-deploy/commit/dba12ec3b5faa65ddad9bbaa68c7603a83409e60))

## [11.1.0-8](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-7...v11.1.0-8) (2026-11-03)


### Bug Fixes

* clarify digest and discuss timeout settings ([2a2886f](https://github.com/b0ink/doubtfire-deploy/commit/2a2886f917fb1e1bef5c371f54db4b0df433e457))
* clarify notification settings ([#1706](https://github.com/b0ink/doubtfire-deploy/issues/1706)) ([11eafcd](https://github.com/b0ink/doubtfire-deploy/commit/11eafcd5f9cebb632e37c914d3a96d4087f2559f))
* explain weekly summary notification timing ([8a74ff6](https://github.com/b0ink/doubtfire-deploy/commit/8a74ff6a4ccd5871d2f7546da325de13305088fd))
* handle firewall rejections in shared filed uploader ([2ce3d81](https://github.com/b0ink/doubtfire-deploy/commit/2ce3d81ec308b5f09f08bf26965241fccf45c62f))
* sort teaching periods by newest start date by default ([3b8d412](https://github.com/b0ink/doubtfire-deploy/commit/3b8d41267c7a29dbab94e77616e0af84e1ef47fb))

## [11.1.0-7](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-6...v11.1.0-7) (2026-11-02)


### Features

* add refresh button ([63fe3e0](https://github.com/b0ink/doubtfire-deploy/commit/63fe3e067644c4234baf577d4a3ea6190afd796a))
* notifications ([#1402](https://github.com/b0ink/doubtfire-deploy/issues/1402)) ([686338a](https://github.com/b0ink/doubtfire-deploy/commit/686338a0bf1f4cb638a34a663cc1a29869466341))
* show background job statistics in institution settings ([c0a7166](https://github.com/b0ink/doubtfire-deploy/commit/c0a716659e6c5b71ae776754cedf85e0d6c5b7cc))

## [11.1.0-6](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-5...v11.1.0-6) (2026-10-30)


### Features

* allow dismissing the app update snack bar ([93c529a](https://github.com/b0ink/doubtfire-deploy/commit/93c529a811329741c07a58fa5bff1d24d0e0dedb))
* check for app updates every 4 hours ([e118e1f](https://github.com/b0ink/doubtfire-deploy/commit/e118e1fb055226e2a4dbc15ad67629f9c245adc0))


### Bug Fixes

* address sonarqube errors ([#1699](https://github.com/b0ink/doubtfire-deploy/issues/1699)) ([cfdfe57](https://github.com/b0ink/doubtfire-deploy/commit/cfdfe572c1f0dd0bc4ea205be78d6e045252b254))

## [11.1.0-5](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-4...v11.1.0-5) (2026-10-28)


### Bug Fixes

* comment full width span ([5f6873a](https://github.com/b0ink/doubtfire-deploy/commit/5f6873aa94aa028705c6cac45893baabe47ac723))
* link unit staff roles to their parent unit ([6fefd80](https://github.com/b0ink/doubtfire-deploy/commit/6fefd807e764bf73a88529ae15354c152c3fbb6a))

## [11.1.0-4](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-3...v11.1.0-4) (2026-10-28)


### Bug Fixes

* improve tutor discussion mobile layout ([81dd5a6](https://github.com/b0ink/doubtfire-deploy/commit/81dd5a66e408617ae98b1dc545f05cc9555faf97))
* set icons to same scale ([4874081](https://github.com/b0ink/doubtfire-deploy/commit/4874081579fe315e37eb3bfbe364160f76706c8b))

## [11.1.0-3](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-2...v11.1.0-3) (2026-10-28)


### Bug Fixes

* restore QR scanner and timeout icon sizes ([ee218c3](https://github.com/b0ink/doubtfire-deploy/commit/ee218c3891e0792b3b894d27e538dc750788b94e))

## [11.1.0-2](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-1...v11.1.0-2) (2026-10-28)

## [11.1.0-1](https://github.com/b0ink/doubtfire-deploy/compare/v11.1.0-0...v11.1.0-1) (2026-10-27)

## [11.1.0-0](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0...v11.1.0-0) (2026-10-27)


### Features

* show escalated tasks in all convenor queues ([#1690](https://github.com/b0ink/doubtfire-deploy/issues/1690)) ([d4195f9](https://github.com/b0ink/doubtfire-deploy/commit/d4195f97f304606f1de5ec3fe33d1634b9bd943d))


### Bug Fixes

* improve tutor discussion ux ([#1691](https://github.com/b0ink/doubtfire-deploy/issues/1691)) ([7886558](https://github.com/b0ink/doubtfire-deploy/commit/788655852f87406261e383a1f10e5e06bf9f8950))

## [11.0.0](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-111...v11.0.0) (2026-10-26)

## [11.0.0-111](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-110...v11.0.0-111) (2026-10-26)


### Features

* add filter to exclude tasks in explorer from withdrawn students ([6d7e691](https://github.com/b0ink/doubtfire-deploy/commit/6d7e691c019e7f42af4e283ed70c4663dfa76d41))

## [11.0.0-110](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-109...v11.0.0-110) (2026-10-26)


### Features

* add skeleton ui to content sites ([09d9737](https://github.com/b0ink/doubtfire-deploy/commit/09d973795ba764fa48e6f7956b3bb0341d65295c))
* add staff-managed task setting and student read-only view ([#1681](https://github.com/b0ink/doubtfire-deploy/issues/1681)) ([27eaceb](https://github.com/b0ink/doubtfire-deploy/commit/27eacebc539132d9aba6666ee48c27878b34a2cb))
* let staff choose existing evidence for feedback ([#1682](https://github.com/b0ink/doubtfire-deploy/issues/1682)) ([c3e2731](https://github.com/b0ink/doubtfire-deploy/commit/c3e27310447e9e7b5d034cd6312aaa7e95a9e70f))
* support image and pdf attachments in staff notes ([#1688](https://github.com/b0ink/doubtfire-deploy/issues/1688)) ([3149f58](https://github.com/b0ink/doubtfire-deploy/commit/3149f588ae912e852f2b91d822ef7744de836ef8))

## [11.0.0-109](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-108...v11.0.0-109) (2026-10-25)


### Bug Fixes

* show weeks up until last teaching date ([d479e8a](https://github.com/b0ink/doubtfire-deploy/commit/d479e8a3297b2e952eea56832f3c2c6bb226b013))

## [11.0.0-108](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-107...v11.0.0-108) (2026-10-23)


### Features

* support last teaching date in teaching period and unit forms ([#1666](https://github.com/b0ink/doubtfire-deploy/issues/1666)) ([ca4c11f](https://github.com/b0ink/doubtfire-deploy/commit/ca4c11fbc0beb3259bee2edc09877805aa8145fe))

## [11.0.0-107](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-106...v11.0.0-107) (2026-10-22)

## [11.0.0-106](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-105...v11.0.0-106) (2026-10-22)


### Bug Fixes

* replace deprecated method ([80e0e04](https://github.com/b0ink/doubtfire-deploy/commit/80e0e046439aa40b742a2c54c5c6070c74cd6c29))

## [11.0.0-105](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-104...v11.0.0-105) (2026-10-21)


### Bug Fixes

* get correct error ([fe8e6d8](https://github.com/b0ink/doubtfire-deploy/commit/fe8e6d84c4a820c7f1487f0b18f36088f53949c6))

## [11.0.0-104](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-103...v11.0.0-104) (2026-10-21)


### Features

* add template variable for main convenor name ([fbedc3b](https://github.com/b0ink/doubtfire-deploy/commit/fbedc3b627ac5835b358756822f5998849466fda))


### Bug Fixes

* add missing route guards ([cf159ba](https://github.com/b0ink/doubtfire-deploy/commit/cf159ba8e05244bd990a4080104bb07cea7cccf4))
* show the discussion deadline as inclusive ([e34ce52](https://github.com/b0ink/doubtfire-deploy/commit/e34ce520d9626bf1531d9aa202f43e5e064c3c19))

## [11.0.0-103](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-102...v11.0.0-103) (2026-10-20)


### Bug Fixes

* add back tooltip ([56018f1](https://github.com/b0ink/doubtfire-deploy/commit/56018f1fdf66505a906f8c9d87e65f7f9aa4d801))
* record attendance when tutors open a qr code externally ([2149954](https://github.com/b0ink/doubtfire-deploy/commit/2149954d6f2562ddb00aeb5743861d1f6cf50a69))

## [11.0.0-102](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-101...v11.0.0-102) (2026-10-16)


### Bug Fixes

* show unique student counts in task status chart tooltips ([1313b51](https://github.com/b0ink/doubtfire-deploy/commit/1313b5192dbadd4d2ff7c599bfd5164754994f84))

## [11.0.0-101](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-100...v11.0.0-101) (2026-10-15)


### Features

* add feedback deadline ui ([a06a9d7](https://github.com/b0ink/doubtfire-deploy/commit/a06a9d719ace72461018ac303a90e579904dc0de))
* set per-grade target dates by week and day ([7244b1f](https://github.com/b0ink/doubtfire-deploy/commit/7244b1f04233897234d4bd60bbdaaca3030f7712))
* target grade sankey diagram ([#1612](https://github.com/b0ink/doubtfire-deploy/issues/1612)) ([2a51eab](https://github.com/b0ink/doubtfire-deploy/commit/2a51eabbaa47c10b99e6f2de1a8c371fa2b5dd67))


### Bug Fixes

* skip welcome screen in lti context ([b191de3](https://github.com/b0ink/doubtfire-deploy/commit/b191de338dc814f15e4efd1111b740979097f7f3))

## [11.0.0-100](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-99...v11.0.0-100) (2026-09-28)


### Bug Fixes

* load jplag report viewer route ([31014bb](https://github.com/b0ink/doubtfire-deploy/commit/31014bb000d64590f64a3af13407594b97b0528f))
* revert status select when transition is rejected ([d4213ce](https://github.com/b0ink/doubtfire-deploy/commit/d4213ce7bc607402f0fe76238c6a60436998dae4))

## [11.0.0-99](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-98...v11.0.0-99) (2026-09-24)


### Features

* resumable uploads ([86607dd](https://github.com/b0ink/doubtfire-deploy/commit/86607dd885fcf51827a05be8cb64df460ecce4f3))


### Bug Fixes

* filter out staff who dont have belong to a tutorial ([ab8832d](https://github.com/b0ink/doubtfire-deploy/commit/ab8832dc857cef82e08cd0cdb1bfe034082782d5))

## [11.0.0-98](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-97...v11.0.0-98) (2026-09-23)


### Features

* add back button ([c7dc757](https://github.com/b0ink/doubtfire-deploy/commit/c7dc757b09a5acdd0f124f7625e97bc1aa4f348a))

## [11.0.0-97](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-96...v11.0.0-97) (2026-09-23)


### Features

* automate lti syncing and add moodle course data ([#1600](https://github.com/b0ink/doubtfire-deploy/issues/1600)) ([c9df8f7](https://github.com/b0ink/doubtfire-deploy/commit/c9df8f7e2e542f146d1e6973156be01f9efd9aea))


### Bug Fixes

* drop .json extension from feedback upload url ([a547884](https://github.com/b0ink/doubtfire-deploy/commit/a547884c69f52371a768dadc8b56f8e6f848a424))

## [11.0.0-96](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-95...v11.0.0-96) (2026-09-23)


### Features

* view inbox of another tutor ([1241e66](https://github.com/b0ink/doubtfire-deploy/commit/1241e664d843e2cc433e550220a6f41fc562e177))


### Bug Fixes

* center title ([c052912](https://github.com/b0ink/doubtfire-deploy/commit/c052912ba37b86501b01ec228212fa3eee22a948))
* correct tailwind class order and trailing newlines (FL-15, FL-16) ([9e02b07](https://github.com/b0ink/doubtfire-deploy/commit/9e02b0726f839b5991cd59548c414fc2e57974bc))
* correct tailwind classnames order and trailing newline ([0bee2bd](https://github.com/b0ink/doubtfire-deploy/commit/0bee2bdf899ba44012c5e14a477b9c2b81186539))
* repair broken div nesting from previous tailwind class fix ([f74a2e2](https://github.com/b0ink/doubtfire-deploy/commit/f74a2e296264cf7251ee5b3f9c87c144b6ea9bfd))
* use valid 960px Tailwind variants ([731184c](https://github.com/b0ink/doubtfire-deploy/commit/731184cbce817db4cd431a7cc6fa7849318d1042))

## [11.0.0-95](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-94...v11.0.0-95) (2026-09-17)


### Features

* show loading spinners for similarities and jplag reports ([76f1ce3](https://github.com/b0ink/doubtfire-deploy/commit/76f1ce31dc6a033eec7373d0c03dc436250f9c9b))


### Bug Fixes

* load jplag reports over 10 MB from every ranged chunk ([657f71b](https://github.com/b0ink/doubtfire-deploy/commit/657f71bece36b49a645e38ee42950657d0f07ba2))
* wait for authentication before downloading submission files ([dcf7966](https://github.com/b0ink/doubtfire-deploy/commit/dcf796606d7afb23b8d692ec7228f31df79457c1))

## [11.0.0-94](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-93...v11.0.0-94) (2026-09-16)


### Bug Fixes

* switch to explorer on first page load only ([6578c27](https://github.com/b0ink/doubtfire-deploy/commit/6578c27ddfb75c45cda2a0e9212a479212a4427d))

## [11.0.0-93](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-qr-fix.1...v11.0.0-93) (2026-09-16)


### Features

* improve grade item workflow for lti ([bd49fea](https://github.com/b0ink/doubtfire-deploy/commit/bd49feaac3c76f44633a856b3d02df2e0c414d65))

## [11.0.0-92](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-91...v11.0.0-92) (2026-09-14)

## [11.0.0-91](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-90...v11.0.0-91) (2026-09-14)


### Features

* analytics dashboard stacked area chart ([#1565](https://github.com/b0ink/doubtfire-deploy/issues/1565)) ([2799516](https://github.com/b0ink/doubtfire-deploy/commit/27995169ee2c79b85930d113457284c0d75b8ff5))
* analytics page tabs ([#1574](https://github.com/b0ink/doubtfire-deploy/issues/1574)) ([d79ce1f](https://github.com/b0ink/doubtfire-deploy/commit/d79ce1f40343d4feeb527de6a42c9a23d52a164a))
* ensure inbox permalinks work for all staff ([da295f1](https://github.com/b0ink/doubtfire-deploy/commit/da295f1704859ba70f2af7e84c2659ec779040a3))


### Bug Fixes

* restore bottom padding on task description card ([d8a53a1](https://github.com/b0ink/doubtfire-deploy/commit/d8a53a169b7bb4bfc89b08f543440d097a0403dd))
* restore bottom padding on task description card ([#1580](https://github.com/b0ink/doubtfire-deploy/issues/1580)) ([91d65b2](https://github.com/b0ink/doubtfire-deploy/commit/91d65b2ca46b651b71d42a9f0b2ef6926d0aa7b7))
* swap your output and expected output in diff ([8192653](https://github.com/b0ink/doubtfire-deploy/commit/81926533cc5a565109120d0b560b2bd1601089bf))

## [11.0.0-90](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-89...v11.0.0-90) (2026-09-04)


### Bug Fixes

* load correct student count from snapshot ([f1b84c8](https://github.com/b0ink/doubtfire-deploy/commit/f1b84c8c6f10360a08a6b41409485934ceebe3d7))

## [11.0.0-89](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-88...v11.0.0-89) (2026-09-04)

## [11.0.0-88](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-87...v11.0.0-88) (2026-09-04)


### Bug Fixes

* allow native pdf viewer to work ([0db4624](https://github.com/b0ink/doubtfire-deploy/commit/0db46242533cce137a0ff4b771343e308182ee50))

## [11.0.0-87](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-86...v11.0.0-87) (2026-09-04)

## [11.0.0-86](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-85...v11.0.0-86) (2026-09-03)


### Features

* statistics route ([cca8e95](https://github.com/b0ink/doubtfire-deploy/commit/cca8e951e026f2a9303f526a58694945a3c684ff))

## [11.0.0-85](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-84...v11.0.0-85) (2026-09-03)


### Features

* add ui to indicate week distribution ([a9c1579](https://github.com/b0ink/doubtfire-deploy/commit/a9c1579aa91b34e7455acee09b54ccdcfff67655))
* ignore non-pausing breaks, add ui to show breaks ([46a6c49](https://github.com/b0ink/doubtfire-deploy/commit/46a6c498c2e75f483de9373a49a9d89930124880))
* show teaching period breaks ([0ea4dca](https://github.com/b0ink/doubtfire-deploy/commit/0ea4dca283cdac4955b9bde7b9163695275d10f5))


### Bug Fixes

* handle daylight savings change ([d2f1de6](https://github.com/b0ink/doubtfire-deploy/commit/d2f1de623fef0ae9ca634059fb5c0505aa75e49c))

## [11.0.0-84](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-83...v11.0.0-84) (2026-09-03)


### Features

* add pause week count option to breaks ([9550457](https://github.com/b0ink/doubtfire-deploy/commit/9550457553a929345bc9a97b33f5f7c6fac7cd48))
* add pause week count option to breaks ([#1535](https://github.com/b0ink/doubtfire-deploy/issues/1535)) ([d35572a](https://github.com/b0ink/doubtfire-deploy/commit/d35572affbcf57d93b9a7f3cc31db747aaaec256))
* add teaching period break to communication ui ([7a0a272](https://github.com/b0ink/doubtfire-deploy/commit/7a0a2720b8e2600ff63a6f2a5684e3ef1a2e6a95))


### Bug Fixes

* follow the resolved unit when a unit view is reused ([9f7c6f3](https://github.com/b0ink/doubtfire-deploy/commit/9f7c6f3d47391fba7750b8702bba7d3c9e85a4d5))
* keep student search working for incomplete user details ([901448c](https://github.com/b0ink/doubtfire-deploy/commit/901448c5ceb39e3f16c85eb8cf8eeef23975cefd))
* load the current students rather than a cached response ([b154f2e](https://github.com/b0ink/doubtfire-deploy/commit/b154f2e11b71a047d2b7c78534ececdbbc72e6a7))
* restore query to fetch unit feedback chips ([7e729bc](https://github.com/b0ink/doubtfire-deploy/commit/7e729bc2517f2807cc35b4267904065c5ae13314))
* skip tutorial enrolments missing from the unit cache ([2cc59ab](https://github.com/b0ink/doubtfire-deploy/commit/2cc59abaaf2f64596a8d2c7fc41e145cafef425b))

## [11.0.0-83](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-82...v11.0.0-83) (2026-09-01)


### Features

* display snapshot of aggregated task completion data ([#1164](https://github.com/b0ink/doubtfire-deploy/issues/1164)) ([6c003fd](https://github.com/b0ink/doubtfire-deploy/commit/6c003fdee1c258ee02e6ff3307cabe50a56f2eea))

## [11.0.0-82](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-81...v11.0.0-82) (2026-09-01)


### Bug Fixes

* support gravatar prefetch ([e9a0028](https://github.com/b0ink/doubtfire-deploy/commit/e9a002877ba7b5679642578b59941b8a89ffeae2))

## [11.0.0-81](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-80...v11.0.0-81) (2026-09-01)


### Features

* build whitelist of hashed sources ([acc0c81](https://github.com/b0ink/doubtfire-deploy/commit/acc0c812b5211f9705867a7b00e1f56439784129))

## [11.0.0-80](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-79...v11.0.0-80) (2026-09-01)

## [11.0.0-79](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-78...v11.0.0-79) (2026-09-01)


### Bug Fixes

* add pdfjs asset ([0cbbcdb](https://github.com/b0ink/doubtfire-deploy/commit/0cbbcdb0bc763e3787affa10439c4ed4f3411181))

## [11.0.0-78](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-77...v11.0.0-78) (2026-09-01)


### Bug Fixes

* allow third party package scripts ([7ca5c4d](https://github.com/b0ink/doubtfire-deploy/commit/7ca5c4dce58d564716589e40e06aeccc60fa1d89))
* ensure all statuses available to staff ([6b66760](https://github.com/b0ink/doubtfire-deploy/commit/6b667605b7e7fce8d8910b75aae08517c548c2e4))
* ensure rule is deleted ([a8c5f54](https://github.com/b0ink/doubtfire-deploy/commit/a8c5f5429308f6d65d6597b3c64c5c9199d1cee1))
* invert pdf comment as author ([f5cd8ab](https://github.com/b0ink/doubtfire-deploy/commit/f5cd8abab0e22b65b3742958e7dab8712052a682))
* whitelist gtag script ([280d1d6](https://github.com/b0ink/doubtfire-deploy/commit/280d1d6f3469e17778c2a44bb8133592e7396743))

## [11.0.0-77](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-76...v11.0.0-77) (2026-08-28)


### Features

* open student project from communication preview ([d0960c6](https://github.com/b0ink/doubtfire-deploy/commit/d0960c6f3306aca67005405ce1c228ee23ed6eb8))

## [11.0.0-76](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-75...v11.0.0-76) (2026-08-26)


### Bug Fixes

* center user badge vertically ([800268a](https://github.com/b0ink/doubtfire-deploy/commit/800268a890239790bcdd85187ae3fce86bf2459f))
* highlight links ([6f08ab8](https://github.com/b0ink/doubtfire-deploy/commit/6f08ab807b820a843f11d20184c81eb7f1c82d36))
* restore code styling in rendered markdown ([86f38c8](https://github.com/b0ink/doubtfire-deploy/commit/86f38c88dc0b495b8f8af1cb61f407d57bd843cf))

## [11.0.0-75](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-74...v11.0.0-75) (2026-08-24)


### Bug Fixes

* show task due countdown five days before target date ([444e86b](https://github.com/b0ink/doubtfire-deploy/commit/444e86bc420f7600c9c2630b8c7518fee5bd694d))

## [11.0.0-74](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-73...v11.0.0-74) (2026-08-21)

## [11.0.0-73](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-72...v11.0.0-73) (2026-08-21)

## [11.0.0-72](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-71...v11.0.0-72) (2026-08-20)


### Features

* add floating save button for unit details editor ([792e79f](https://github.com/b0ink/doubtfire-deploy/commit/792e79fdff22d40c484e75a4f4f18886a6f6cb41))
* add groups and group sets to communication conditions ([e191d8b](https://github.com/b0ink/doubtfire-deploy/commit/e191d8b6cabcd21499a62e368d5df742dbaae8b7))
* add selectors of groups of task statuses ([53b9842](https://github.com/b0ink/doubtfire-deploy/commit/53b98421749b4c493e6fc99beeba446dae2340d8))
* add ui to delete engagement stamps ([2ff70ca](https://github.com/b0ink/doubtfire-deploy/commit/2ff70ca76509c4bf94d5e62b95da09a5f6b4a6e9))
* copy/paste communication rules ([#1481](https://github.com/b0ink/doubtfire-deploy/issues/1481)) ([55fc289](https://github.com/b0ink/doubtfire-deploy/commit/55fc289d839e4d82134a6007e7f883b2c8a01045))
* enable drag and drop ordering of rules ([afcf7b8](https://github.com/b0ink/doubtfire-deploy/commit/afcf7b8243539464e0264a1997a6f9bb0a8c48d1))
* insert communication action variable at cursor ([39b80ca](https://github.com/b0ink/doubtfire-deploy/commit/39b80cab78ece8fab46eaae73a9f7a62f29c4fdb))
* use break duration in days and show break label ([6a9b2a0](https://github.com/b0ink/doubtfire-deploy/commit/6a9b2a0c902ea1e09e341b408e53213f591cecc5))
* use break duration in days and show break label ([#1487](https://github.com/b0ink/doubtfire-deploy/issues/1487)) ([a1212c3](https://github.com/b0ink/doubtfire-deploy/commit/a1212c34625331567320a2f3f864ba890686944d))


### Bug Fixes

* autosize textarea ([06e6628](https://github.com/b0ink/doubtfire-deploy/commit/06e6628d3821c559fe3342bf1908e5d47d4d9558))
* ensure full task status id can be searchable ([2a33bd6](https://github.com/b0ink/doubtfire-deploy/commit/2a33bd698030e11be2bbb4793ba8c58eb0b283c4))
* improve render of staff list ([22cf5bb](https://github.com/b0ink/doubtfire-deploy/commit/22cf5bbfbeab33ff4fecd89ef8913bef83ebb26c))
* lint ([64de772](https://github.com/b0ink/doubtfire-deploy/commit/64de772fee1bf980d89753a688a9b731972a6ec0))
* restore list markers in rendered markdown ([a31130f](https://github.com/b0ink/doubtfire-deploy/commit/a31130f549c2754ab0b1f16f433266a937f3db35))
* set corret tutor in tutorial dropdown ([f60d50f](https://github.com/b0ink/doubtfire-deploy/commit/f60d50ff38df9d460726839a37459958dd9bc643))
* stop students tab freezing when revisited ([7aad283](https://github.com/b0ink/doubtfire-deploy/commit/7aad283bc6050bb9cd019461aea354e782ebb887))
* text wrap body preview ([97b75d0](https://github.com/b0ink/doubtfire-deploy/commit/97b75d0637bfd0e3249d12adc13d2550114543f6))

## [11.0.0-71](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-70...v11.0.0-71) (2026-08-17)


### Features

* tutorial duration ([#1463](https://github.com/b0ink/doubtfire-deploy/issues/1463)) ([4e5dbe3](https://github.com/b0ink/doubtfire-deploy/commit/4e5dbe3634dccac8d7b57c19d9d40302bbc20a1e))

## [11.0.0-70](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-69...v11.0.0-70) (2026-08-17)


### Features

* add separate breaks for different campuses ([#1451](https://github.com/b0ink/doubtfire-deploy/issues/1451)) ([18844eb](https://github.com/b0ink/doubtfire-deploy/commit/18844ebc1f79e95e989bc83bb92cc013fce98c7e))


### Bug Fixes

* ensure comments scroll to bottom when expanding comments viewer ([19d5250](https://github.com/b0ink/doubtfire-deploy/commit/19d525039dae6075f92827c0bdd0b29d117f36d6))
* ensure students are fetched to populate group member autocomplete ([8c3a940](https://github.com/b0ink/doubtfire-deploy/commit/8c3a940e7ef55037bd19b7e0a9c72e5228a0f8dd))
* ignore withdrawn students for total count ([e0bd163](https://github.com/b0ink/doubtfire-deploy/commit/e0bd16381ea233139ef96380421d0527cd41d870))

## [11.0.0-69](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-68...v11.0.0-69) (2026-08-11)


### Bug Fixes

* show alert on user save error ([ff91bbe](https://github.com/b0ink/doubtfire-deploy/commit/ff91bbedca0bad8f1420259ff5be7064903280cc))

## [11.0.0-68](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-67...v11.0.0-68) (2026-08-11)

## [11.0.0-67](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-66...v11.0.0-67) (2026-08-10)


### Bug Fixes

* refresh expired access token during file uploads ([6aa2a93](https://github.com/b0ink/doubtfire-deploy/commit/6aa2a934ed1045057913b5b86b6630aa27631012))
* space block-level markdown from the marked pipe ([547be08](https://github.com/b0ink/doubtfire-deploy/commit/547be08340646d9ba22b73375e72e63fc6a85035))

## [11.0.0-66](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-65...v11.0.0-66) (2026-08-08)


### Bug Fixes

* render block-level markdown via the marked pipe ([524adee](https://github.com/b0ink/doubtfire-deploy/commit/524adee6982e5bfe075845794512697fad676015))

## [11.0.0-65](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-64...v11.0.0-65) (2026-08-08)


### Bug Fixes

* attempt access token refresh regardless of client side validity ([879cbfe](https://github.com/b0ink/doubtfire-deploy/commit/879cbfe6c3bedea2d4c6db803d4789fc95ce640f))

## [11.0.0-64](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-63...v11.0.0-64) (2026-08-08)


### Bug Fixes

* ensure unit fetch request remains alive between component changes ([4df2ac9](https://github.com/b0ink/doubtfire-deploy/commit/4df2ac93fea199655b3eaeda23df2f16e2beae8d))

## [11.0.0-63](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-62...v11.0.0-63) (2026-08-08)


### Features

* bulk upload staff notes ([#1416](https://github.com/b0ink/doubtfire-deploy/issues/1416)) ([480d108](https://github.com/b0ink/doubtfire-deploy/commit/480d108f2bacc7f329e92d800b549f48ada37ae9))


### Bug Fixes

* email action split layout ([5ceae57](https://github.com/b0ink/doubtfire-deploy/commit/5ceae57ce40d94f8cd6a3e2b8efda9c599fdbc33))
* ensure 0 shows as pass grade ([a8faaf0](https://github.com/b0ink/doubtfire-deploy/commit/a8faaf02475b19a5d44b6a0e1de8168ad9ce77e2))
* wording ([2080df4](https://github.com/b0ink/doubtfire-deploy/commit/2080df45ecfda6f2d52a85c442a10b059c5a33d8))

## [11.0.0-62](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-61...v11.0.0-62) (2026-08-03)


### Features

* group engagement ([#1391](https://github.com/b0ink/doubtfire-deploy/issues/1391)) ([3d95373](https://github.com/b0ink/doubtfire-deploy/commit/3d95373b1ce23b3022958819acd673a23cb39228))

## [11.0.0-61](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-60...v11.0.0-61) (2026-07-31)


### Bug Fixes

* ensure unit is fetched when switching between unit dropdown ([90980ff](https://github.com/b0ink/doubtfire-deploy/commit/90980ff1357135ce53f0d8b7af4dc38825eef2ea))

## [11.0.0-60](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-59...v11.0.0-60) (2026-07-30)


### Bug Fixes

* ensure administrator system role overrides unit role ([69ac63f](https://github.com/b0ink/doubtfire-deploy/commit/69ac63f9ba4e25f81128ce330181fea4e0fd4109))

## [11.0.0-59](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-58...v11.0.0-59) (2026-07-30)


### Features

* display denied requests by f5 waf to client ([b7edf5d](https://github.com/b0ink/doubtfire-deploy/commit/b7edf5dcfa9cb662caa15445818f57b2e51d3651))
* enable unit content zip download ([71f251c](https://github.com/b0ink/doubtfire-deploy/commit/71f251caccc9fb5d89f89b008041fa0e8ae97849))


### Bug Fixes

* track file upload zones by name ([ccc7d0f](https://github.com/b0ink/doubtfire-deploy/commit/ccc7d0f67458cf497927730d29700762ff0e7ca6))

## [11.0.0-58](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-57...v11.0.0-58) (2026-07-29)


### Bug Fixes

* ensure rediscuss unlocks submission with prereqs ([bcaaa4d](https://github.com/b0ink/doubtfire-deploy/commit/bcaaa4d97bee8f04b7bf24d011ab45f8ebea234e))
* show withdrawn students in admin students list ([2e3c250](https://github.com/b0ink/doubtfire-deploy/commit/2e3c250d5c1eae6d5e6c9100525afb2957357cbd))

## [11.0.0-57](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-56...v11.0.0-57) (2026-07-28)


### Bug Fixes

* submit discussion with status updates ([736d38a](https://github.com/b0ink/doubtfire-deploy/commit/736d38ad59b84e0d555f27a92a0e203488914808))

## [11.0.0-56](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-55...v11.0.0-56) (2026-07-28)


### Bug Fixes

* resize overseer editor when task sidebar collapses ([4f9fc24](https://github.com/b0ink/doubtfire-deploy/commit/4f9fc24d17bde2cd19ce1432af06aa51366f5853))

## [11.0.0-55](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-54...v11.0.0-55) (2026-07-27)


### Bug Fixes

* enable tasks access to tutor roles ([b346ba4](https://github.com/b0ink/doubtfire-deploy/commit/b346ba49a46bdcfd3a82f02f1e5d37c3f89eb6ee))
* init unit exclusions array ([3ca7c94](https://github.com/b0ink/doubtfire-deploy/commit/3ca7c948c1a7d943617dff09fed6f99700916e20))

## [11.0.0-54](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-53...v11.0.0-54) (2026-07-24)


### Features

* add engagement stamp for task status updates ([553f12e](https://github.com/b0ink/doubtfire-deploy/commit/553f12e76ac76b0417c955eb72789ae8392f5bec))
* automated engagement stamps ([#1372](https://github.com/b0ink/doubtfire-deploy/issues/1372)) ([4fbdd11](https://github.com/b0ink/doubtfire-deploy/commit/4fbdd111ec8fbc205c581060a008a229ef1a0b78))
* fetch project with record attendance param in mobile view ([ea7e8c4](https://github.com/b0ink/doubtfire-deploy/commit/ea7e8c440b4414350d0925fafeaf14f0943f0547))


### Bug Fixes

* ensure successful status change ([35e423c](https://github.com/b0ink/doubtfire-deploy/commit/35e423c2aa633c09eb4e96f36e51f7792b4f4f3d))

## [11.0.0-53](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-52...v11.0.0-53) (2026-07-24)


### Features

* add ui for submitted portfolio communication condition ([39f10f9](https://github.com/b0ink/doubtfire-deploy/commit/39f10f91abbea730cf87c70ff9a6a2c7ac396052))


### Bug Fixes

* ensure content viewer updates when switching between task sheets ([68e9c9f](https://github.com/b0ink/doubtfire-deploy/commit/68e9c9f6f759546d87e602849a3fa67525114ae3))
* normalise upload upload requirement file keys on save ([54954f2](https://github.com/b0ink/doubtfire-deploy/commit/54954f292a01d9bf93894207436260b59027ad55))

## [11.0.0-52](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-51...v11.0.0-52) (2026-07-24)


### Features

* invert toggle to show tasks beyond target grade ([6b19089](https://github.com/b0ink/doubtfire-deploy/commit/6b19089dc32c82f74f3bfeaa8e54c8228cf393d5))

## [11.0.0-51](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-50...v11.0.0-51) (2026-07-24)

## [11.0.0-50](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-49...v11.0.0-50) (2026-07-24)


### Features

* add last sign in and last unit access communication conditions ([73295ff](https://github.com/b0ink/doubtfire-deploy/commit/73295ff02008475cc488f1b65b1db01f1f8c046b))
* discuss timeout ([#1343](https://github.com/b0ink/doubtfire-deploy/issues/1343)) ([dc979fe](https://github.com/b0ink/doubtfire-deploy/commit/dc979fe6f48eede85b55382440e42477f6e6bd2b))


### Bug Fixes

* ensure learning outcomes update when switching between tasks ([0558d63](https://github.com/b0ink/doubtfire-deploy/commit/0558d630969d6a18cd771830126c3ff4c30efc06))
* ensure unit is fetched in tasks list route ([afb492e](https://github.com/b0ink/doubtfire-deploy/commit/afb492eee80bdbfe9ef808154d915809408a3c8e))
* prevent discussed in class comment unless status update was success ([4b99371](https://github.com/b0ink/doubtfire-deploy/commit/4b9937167e0d06ed36937c29ada4c42f95a254ea))
* redirect to correct host ([4f30251](https://github.com/b0ink/doubtfire-deploy/commit/4f30251c1f232d672c9087e0f3e374d5a0157b8b))
* render content link if available in unit task list route ([04d56ab](https://github.com/b0ink/doubtfire-deploy/commit/04d56abecddd541016c508710e5e584253bfd1b9))

## [11.0.0-49](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-48...v11.0.0-49) (2026-07-21)


### Bug Fixes

* preserve ltik during lti sign-in ([c8182cb](https://github.com/b0ink/doubtfire-deploy/commit/c8182cb3429115a1c231015d65c5ab470af1bd4a))

## [11.0.0-48](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-47...v11.0.0-48) (2026-07-19)


### Features

* content management system ([#1327](https://github.com/b0ink/doubtfire-deploy/issues/1327)) ([c902828](https://github.com/b0ink/doubtfire-deploy/commit/c902828951f1ce7853de81b53ce6c1940052bd39))

## [11.0.0-47](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-46...v11.0.0-47) (2026-07-19)

## [11.0.0-46](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-45...v11.0.0-46) (2026-07-16)


### Features

* add rediscuss status ([2be78d4](https://github.com/b0ink/doubtfire-deploy/commit/2be78d4e120a856c3260ce1765c2e0f4dc48ae01))
* add support for word document submissions ([350cd02](https://github.com/b0ink/doubtfire-deploy/commit/350cd02dbd4f1a5e5c59fd0e9be0ef70eaa54477))

## [11.0.0-45](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-44...v11.0.0-45) (2026-07-13)


### Features

* add label for starting tasks ([46100f5](https://github.com/b0ink/doubtfire-deploy/commit/46100f50ca8ddac11668e97deb482994f47f87f9))
* add task list filters and sorting ([c65279c](https://github.com/b0ink/doubtfire-deploy/commit/c65279cb1900b5198e764d53b671719512486a83))
* show all tasks in task planner ([eb87251](https://github.com/b0ink/doubtfire-deploy/commit/eb87251dbef37d5cca8d11c29816c42722605764))


### Bug Fixes

* dont reset task list sidebar when switching between project and task dashboard ([acc3ac2](https://github.com/b0ink/doubtfire-deploy/commit/acc3ac2625137075262c44239772d121e52c3a34))
* lint ([dab681d](https://github.com/b0ink/doubtfire-deploy/commit/dab681d0e3d0e025804d3477eb68727ab42330ed))
* use task weighting system as default sorting ([aa3c261](https://github.com/b0ink/doubtfire-deploy/commit/aa3c2613f9c1027eea761f51297380a4443a42b2))

## [11.0.0-44](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-43...v11.0.0-44) (2026-07-08)


### Features

* display submitted grade in portfolio view ([a76cecf](https://github.com/b0ink/doubtfire-deploy/commit/a76cecfe1e4f3a78becf9507900e621e87447d69))


### Bug Fixes

* ensure accurate tutor views ([3b5e693](https://github.com/b0ink/doubtfire-deploy/commit/3b5e69397abcc53136942428fb97ac81a5cddb3d))
* only call d2l mapping as convenor ([d6ecd44](https://github.com/b0ink/doubtfire-deploy/commit/d6ecd44658f6a668dde409d399944f53793c1c35))
* persist portfolio filters in url ([322eef2](https://github.com/b0ink/doubtfire-deploy/commit/322eef29e57d13267a2466da4bcb4a55a7b49db6))
* reduce threshold for mobile view in inbox dashboard ([9479351](https://github.com/b0ink/doubtfire-deploy/commit/9479351619479fed2ac26199f77946ac64903e7c))

## [11.0.0-43](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-42...v11.0.0-43) (2026-07-03)


### Bug Fixes

* regenerate ngsw cache after sourcemaps removed ([be85d84](https://github.com/b0ink/doubtfire-deploy/commit/be85d8443b56f20a6866c0fc8d65915d5fe63a2a))

## [11.0.0-42](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-41...v11.0.0-42) (2026-07-03)


### Features

* collapse task comments in narrow screen sizes ([380f277](https://github.com/b0ink/doubtfire-deploy/commit/380f2773b44d6582b62b13785b90a146a7002123))
* render ansi output to html ([732aedd](https://github.com/b0ink/doubtfire-deploy/commit/732aedd2414dcfe3d74a78b4b9ca0bc17d4f5521))


### Bug Fixes

* add tooltip to collapsed task list item ([c81e61e](https://github.com/b0ink/doubtfire-deploy/commit/c81e61ef48b83f076ba7dac2d039b4bade5c9717))
* ensure project is valid ([095315b](https://github.com/b0ink/doubtfire-deploy/commit/095315b212fff98cbe661df7a33a7b091cb66b1e))

## [11.0.0-41](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-40...v11.0.0-41) (2026-07-02)


### Bug Fixes

* add padding when user cant view submission ([f16d9dc](https://github.com/b0ink/doubtfire-deploy/commit/f16d9dc6ee815e93022f9b8446dd32d1852ce088))
* avoid repeated unit fetching ([cfe04dc](https://github.com/b0ink/doubtfire-deploy/commit/cfe04dc29f78ab815a17312f929e6deb052a88ed))
* remove hash prefix ([51794b8](https://github.com/b0ink/doubtfire-deploy/commit/51794b800d2d731d6445cd21b5b592302e43defd))
* tutorials route transition error ([db1294a](https://github.com/b0ink/doubtfire-deploy/commit/db1294a37e7333612202a8413256288ae97c05aa))

## [11.0.0-40](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-39...v11.0.0-40) (2026-07-01)


### Bug Fixes

* reveal overflow task claims to convenors only ([c17a6d2](https://github.com/b0ink/doubtfire-deploy/commit/c17a6d239b71f446300b305de5877372c206028d))

## [11.0.0-39](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-38...v11.0.0-39) (2026-07-01)


### Bug Fixes

* dynamic hint sizing to prevent overlap ([518b58b](https://github.com/b0ink/doubtfire-deploy/commit/518b58ba30c23dc4456a98ebfbe41cb48446e715))

## [11.0.0-38](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-37...v11.0.0-38) (2026-06-29)

## [11.0.0-37](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-36...v11.0.0-37) (2026-06-29)


### Bug Fixes

* fetch images on init ([b28bc69](https://github.com/b0ink/doubtfire-deploy/commit/b28bc6905b43d5843eee010cefff4938568edb10))

## [11.0.0-36](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-35...v11.0.0-36) (2026-06-29)


### Bug Fixes

* modify grey border ([59c102d](https://github.com/b0ink/doubtfire-deploy/commit/59c102d7708e4c28a5584cc3614046e8e8f5fd52))

## [11.0.0-35](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-34...v11.0.0-35) (2026-06-29)


### Features

* add skeleton loading ui to overseer image list ([b833a1c](https://github.com/b0ink/doubtfire-deploy/commit/b833a1c58ce07e6bf9b6a12c77a1bbea1635da10))
* add skeleton ui for activities ([47ffe2b](https://github.com/b0ink/doubtfire-deploy/commit/47ffe2b261d26be39e93e7b89204c65b5d5b1f57))


### Bug Fixes

* reveal tii threshold if tii enabled ([ab1a401](https://github.com/b0ink/doubtfire-deploy/commit/ab1a401a3f67db83f7a55aa25060f2a29116eae1))
* use correct api url ([ed4dba4](https://github.com/b0ink/doubtfire-deploy/commit/ed4dba4552ebf088893dfa58fffac2546690cedd))

## [11.0.0-34](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-33...v11.0.0-34) (2026-06-25)


### Bug Fixes

* align icons ([8af5f5a](https://github.com/b0ink/doubtfire-deploy/commit/8af5f5ab177a8057e6b894ae7b039b8b8203c19f))
* set correct button size ([ec8eef4](https://github.com/b0ink/doubtfire-deploy/commit/ec8eef49ca4275f00502872dab5b0cf23251c337))

## [11.0.0-33](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-32...v11.0.0-33) (2026-06-25)


### Bug Fixes

* ensure session replays are captured ([bc35164](https://github.com/b0ink/doubtfire-deploy/commit/bc351643d65104ff85d716cff0e0d405cdb10170))

## [11.0.0-32](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-31...v11.0.0-32) (2026-06-25)


### Bug Fixes

* ensure sentry replays work ([b2a8cdd](https://github.com/b0ink/doubtfire-deploy/commit/b2a8cdd2bcb15d409047c346b93136fd2f605b5f))

## [11.0.0-31](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-30...v11.0.0-31) (2026-06-25)

## [11.0.0-30](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-29...v11.0.0-30) (2026-06-25)


### Bug Fixes

* tunnel sentry requests ([2d24ebc](https://github.com/b0ink/doubtfire-deploy/commit/2d24ebc9e611dbf7ca0cbdcd8507b238538d9ea3))

## [11.0.0-29](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-28...v11.0.0-29) (2026-06-25)


### Features

* sentry ([#1305](https://github.com/b0ink/doubtfire-deploy/issues/1305)) ([865faa2](https://github.com/b0ink/doubtfire-deploy/commit/865faa286016bf61fdb0ae0e300df48e92045bbb))

## [11.0.0-28](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-27...v11.0.0-28) (2026-06-24)

## [11.0.0-27](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-26...v11.0.0-27) (2026-06-24)


### Features

* customisable grades ([#1271](https://github.com/b0ink/doubtfire-deploy/issues/1271)) ([c2b68ac](https://github.com/b0ink/doubtfire-deploy/commit/c2b68aca0b5b0873443823795fc50bbcdc81fa4d))


### Bug Fixes

* allow empty strings to fix create user dialog ([efb4e5d](https://github.com/b0ink/doubtfire-deploy/commit/efb4e5d97f9641843f3e3e50f1fd38bb560fe853))
* center div ([1c20dd7](https://github.com/b0ink/doubtfire-deploy/commit/1c20dd73befb5c0e204874140ca494c968487bd3))
* close dialog after creating teachiing period ([af9ab4d](https://github.com/b0ink/doubtfire-deploy/commit/af9ab4d692f3e4c5e84a10e54a7f63d289a8092b))
* ensure overseer assessment is valid before expanding ([6cad43c](https://github.com/b0ink/doubtfire-deploy/commit/6cad43c1c6aac6cf7552ed9db937d6a73cb17369))
* ensure user is authenticated before loading scorm ([1b066c0](https://github.com/b0ink/doubtfire-deploy/commit/1b066c0e08cffc7a1176c7ec7f1b23da4ce6cf3f))
* extend reply height to avoid text cutoff ([b4af5d1](https://github.com/b0ink/doubtfire-deploy/commit/b4af5d1b64dc32bea17b65c817aeaf56139be0fb))
* hide quality pts if negative ([e43b96d](https://github.com/b0ink/doubtfire-deploy/commit/e43b96d77f21ebc654b4ca9e0b5a1cfeb5b8058c))
* only show status icon if set ([46f494c](https://github.com/b0ink/doubtfire-deploy/commit/46f494c926b604f0c1fd396b59678f5ee74a7492))
* truncate portfolio task list item correctly ([a02fe9e](https://github.com/b0ink/doubtfire-deploy/commit/a02fe9ebe57ae4157b9124d8a8a1c7aea364ba60))
* update husky hooks for v9 ([5961860](https://github.com/b0ink/doubtfire-deploy/commit/596186040329ee198e1ef703d76676d15ad3ce89))
* use correct scorm url ([d95c4ca](https://github.com/b0ink/doubtfire-deploy/commit/d95c4ca400a7aee7dd50f816e1b342e3754db87a))

## [11.0.0-26](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-25...v11.0.0-26) (2026-06-19)


### Bug Fixes

* avoid converting colons in urls to emojis [#706](https://github.com/b0ink/doubtfire-deploy/issues/706) ([550b867](https://github.com/b0ink/doubtfire-deploy/commit/550b867df0e52026825e594a72d8544c9505a22b))
* improve global loading logic for staff ([d81ac52](https://github.com/b0ink/doubtfire-deploy/commit/d81ac52cf1b90e139a34bf13ed08142919b6cc53))
* prevent multiple global fetches ([f1528d1](https://github.com/b0ink/doubtfire-deploy/commit/f1528d1aedc7d6485b094ed3c4923b44c786d45b))

## [11.0.0-25](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-24...v11.0.0-25) (2026-06-18)


### Features

* add day of week to gantt chart ([1fb4637](https://github.com/b0ink/doubtfire-deploy/commit/1fb4637cd2386f1aeff227043e0002bf9b77837b))
* engagement passport ([#1257](https://github.com/b0ink/doubtfire-deploy/issues/1257)) ([7a754dc](https://github.com/b0ink/doubtfire-deploy/commit/7a754dcc82ca228f5688abab4480774df75a007e))
* show students name if viewing other project ([38c0e85](https://github.com/b0ink/doubtfire-deploy/commit/38c0e85ebe698c71ea087f3aeecc6d7ca24c86d7))


### Bug Fixes

* ensure dashboard dropdown switches from task details view ([1ba5d1e](https://github.com/b0ink/doubtfire-deploy/commit/1ba5d1e42d302218520f8be4c0875673ad5d7a3f))
* web calendar ([#1282](https://github.com/b0ink/doubtfire-deploy/issues/1282)) ([83b6d5e](https://github.com/b0ink/doubtfire-deploy/commit/83b6d5ea381604ae88585195314eafd239880632))

## [11.0.0-24](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-23...v11.0.0-24) (2026-06-17)


### Features

* check access token expiry locally before attempting request ([#1270](https://github.com/b0ink/doubtfire-deploy/issues/1270)) ([4ff5562](https://github.com/b0ink/doubtfire-deploy/commit/4ff55627566f9004872c915658bd91bc348dd8e8))
* submission history ([#1269](https://github.com/b0ink/doubtfire-deploy/issues/1269)) ([4cdae07](https://github.com/b0ink/doubtfire-deploy/commit/4cdae07eb5bef0f9866927892e92b6b80dde0c74))
* upgrade gantt chart and add screenshotting ability ([#1263](https://github.com/b0ink/doubtfire-deploy/issues/1263)) ([08a8eee](https://github.com/b0ink/doubtfire-deploy/commit/08a8eee9337331aa328960e206722f8905c2a0f9))


### Bug Fixes

* use either portfolio available field ([f8d5142](https://github.com/b0ink/doubtfire-deploy/commit/f8d514261c7eca5465ac3af95da33b95a39d3f23))

## [11.0.0-23](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-22...v11.0.0-23) (2026-06-11)


### Features

* display list of tasks still being processed ([#1264](https://github.com/b0ink/doubtfire-deploy/issues/1264)) ([55ef4c0](https://github.com/b0ink/doubtfire-deploy/commit/55ef4c0409cf5a066e91763a00f2bb428670e520))


### Bug Fixes

* apply status color ([df6a6ec](https://github.com/b0ink/doubtfire-deploy/commit/df6a6ecc73d01dd2ef449270bc7c6de446d93884))
* avoid loading rendering all students at the same time ([ba7910a](https://github.com/b0ink/doubtfire-deploy/commit/ba7910a59460a4d4139273b272e99625e5efc518))
* ensure entire task list can be scrolled through ([8ce79a8](https://github.com/b0ink/doubtfire-deploy/commit/8ce79a8f33c82231f7f3c4033a4d37039514c015))

## [11.0.0-22](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-21...v11.0.0-22) (2026-06-09)


### Features

* communications system ([#1239](https://github.com/b0ink/doubtfire-deploy/issues/1239)) ([b55bcfc](https://github.com/b0ink/doubtfire-deploy/commit/b55bcfc8f84f381beb7d62f41031db3ba6a38193))

## [11.0.0-21](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-20...v11.0.0-21) (2026-06-08)


### Bug Fixes

* ensure unit dates map correctly ([532f185](https://github.com/b0ink/doubtfire-deploy/commit/532f185d2bc6839549a06a2f9e625c676cc280a6))

## [11.0.0-20](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-19...v11.0.0-20) (2026-06-04)

## [11.0.0-19](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-18...v11.0.0-19) (2026-06-03)


### Bug Fixes

* ensure unit is fetched in unit task editor ([54b1cf0](https://github.com/b0ink/doubtfire-deploy/commit/54b1cf03ed662447e7027a61d084f62f2548c996))

## [11.0.0-18](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-17...v11.0.0-18) (2026-06-03)

## [11.0.0-17](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-16...v11.0.0-17) (2026-06-03)


### Features

* support zip file submissions ([#1240](https://github.com/b0ink/doubtfire-deploy/issues/1240)) ([99d546f](https://github.com/b0ink/doubtfire-deploy/commit/99d546f1544feeab31fc6b2434e330b22544b56f))

## [11.0.0-16](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-15...v11.0.0-16) (2026-06-03)

## [11.0.0-15](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-14...v11.0.0-15) (2026-06-03)


### Bug Fixes

* display past due date on same day ([cd47f5c](https://github.com/b0ink/doubtfire-deploy/commit/cd47f5c0e4c351e2421afd94647a1297b3b5ec75))
* prevent reload of task list component when switching back to dashboard ([be780b1](https://github.com/b0ink/doubtfire-deploy/commit/be780b14bc875c05e1083353c6d447315bc179e7))

## [11.0.0-14](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-13...v11.0.0-14) (2026-06-03)

## [11.0.0-13](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-12...v11.0.0-13) (2026-06-03)

## [11.0.0-12](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-11...v11.0.0-12) (2026-06-02)


### Bug Fixes

* correctly apply task tutorial filters ([924c267](https://github.com/b0ink/doubtfire-deploy/commit/924c2676c6739820cc066d046b7ace71ee2d2f9e))

## [11.0.0-11](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-10...v11.0.0-11) (2026-05-19)

## [11.0.0-10](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-9...v11.0.0-10) (2026-05-18)

## [11.0.0-9](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-8...v11.0.0-9) (2026-05-18)


### Bug Fixes

* ensure unit is loaded first before querying inbox ([6d7c9fb](https://github.com/b0ink/doubtfire-deploy/commit/6d7c9fb8ff7fe714844ebc8f0e04f2ef9a40d4d0))

## [11.0.0-8](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-7...v11.0.0-8) (2026-05-18)

## [11.0.0-7](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-6...v11.0.0-7) (2026-05-17)

## [11.0.0-6](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-5...v11.0.0-6) (2026-05-14)

## [11.0.0-5](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-4...v11.0.0-5) (2026-05-14)


### Bug Fixes

* ensure access to tutor notes ([5e0ec7c](https://github.com/b0ink/doubtfire-deploy/commit/5e0ec7cf6ccf04286aa6865e5d84d14487f68f7f))
* ensure valid selected task ([deaae7f](https://github.com/b0ink/doubtfire-deploy/commit/deaae7fb819ea8dfc01d6ad67415f50c2e4258a2))

## [11.0.0-4](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-3...v11.0.0-4) (2026-05-14)


### Features

* add route auth guards ([fb2e781](https://github.com/b0ink/doubtfire-deploy/commit/fb2e78113b13782dbbafe38c21f27c5d63be69c6))


### Bug Fixes

* enable inbox access for tutors ([05d3eda](https://github.com/b0ink/doubtfire-deploy/commit/05d3eda76bdcfb491649f5d83e69213db3de0885))

## [11.0.0-3](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-2...v11.0.0-3) (2026-05-14)


### Bug Fixes

* add padding ([94f4216](https://github.com/b0ink/doubtfire-deploy/commit/94f4216e588d6dfb6abc4d10804971cb0e8f8678))
* unlock task status selection for staff ([#1222](https://github.com/b0ink/doubtfire-deploy/issues/1222)) ([e4080d0](https://github.com/b0ink/doubtfire-deploy/commit/e4080d03a629654518bc362f48e8e0fbb790dd96))

## [11.0.0-2](https://github.com/b0ink/doubtfire-deploy/compare/v11.0.0-1...v11.0.0-2) (2026-05-13)

## [11.0.0-1](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-21...v11.0.0-1) (2026-05-13)


### Features

* (wip) add  name to new student experience skeleton ([7b9ace4](https://github.com/b0ink/doubtfire-deploy/commit/7b9ace47132f0237bc621d3d0e45c3031e7fac05))
* add burndown replacement ([837658a](https://github.com/b0ink/doubtfire-deploy/commit/837658afff090e52d53cefa7c2eed20a46c1ac01))
* add new progress component ([8beef70](https://github.com/b0ink/doubtfire-deploy/commit/8beef701e6b7fc0dbea42f8849dc02e79a665fb7))
* add new student experience ([9bb77ab](https://github.com/b0ink/doubtfire-deploy/commit/9bb77ab108e50b637329bd739925d1d9566d9203))
* allow paste attachment comment ([#1165](https://github.com/b0ink/doubtfire-deploy/issues/1165)) ([0f24980](https://github.com/b0ink/doubtfire-deploy/commit/0f24980e6edcc5d0f81e015990adaf14afea400e))
* batch upload feedback csv ([#1175](https://github.com/b0ink/doubtfire-deploy/issues/1175)) ([9f95987](https://github.com/b0ink/doubtfire-deploy/commit/9f959877b6f47d878d87b468f4aab73f536d598b))
* bulk import staff via emails ([#1195](https://github.com/b0ink/doubtfire-deploy/issues/1195)) ([c91ab47](https://github.com/b0ink/doubtfire-deploy/commit/c91ab478ae1d1cd459040290f6f7a44c7dce3efe))
* confirm recursive fix in mobile tutor view ([b64601a](https://github.com/b0ink/doubtfire-deploy/commit/b64601a425c7a64bccfaf47c1e4fccb0343b1589))
* confirmation modal to reassign tutorials when removing staff ([5f90e90](https://github.com/b0ink/doubtfire-deploy/commit/5f90e9085d69913eced55ad54ce9ac09431d3822))
* discussed in class refactor ([#1145](https://github.com/b0ink/doubtfire-deploy/issues/1145)) ([4d8bb5b](https://github.com/b0ink/doubtfire-deploy/commit/4d8bb5b82d89caa02ed4936819be601b3f6977fc))
* display icon for tasks escalated by student ([dfcfd47](https://github.com/b0ink/doubtfire-deploy/commit/dfcfd472305ef2971fa72734c18e77253b98fa11))
* display portfolio submission time ([d717b27](https://github.com/b0ink/doubtfire-deploy/commit/d717b270eb80c0b0245e6b39f0b3f0567c379512))
* display sso redirecting state ([248c992](https://github.com/b0ink/doubtfire-deploy/commit/248c992f46488f61916e00a87ca32ed987721f31))
* edit comments ([#1194](https://github.com/b0ink/doubtfire-deploy/issues/1194)) ([976b6ac](https://github.com/b0ink/doubtfire-deploy/commit/976b6ac4fa3bd2d5e954eebcae3fcb40dd8d1f0e))
* enable task pinning in explorer ([1647e2b](https://github.com/b0ink/doubtfire-deploy/commit/1647e2bcc86ac6fb08c82be9795a06939c57bb6e))
* improve look of task status count ([475c316](https://github.com/b0ink/doubtfire-deploy/commit/475c3165db099e1412e30fb6cf18bbaddd516e75))
* pause feedback threshold during teaching period breaks ([#1138](https://github.com/b0ink/doubtfire-deploy/issues/1138)) ([12fbf81](https://github.com/b0ink/doubtfire-deploy/commit/12fbf8147107dc185a9a9cbea940efac93a0f316))
* require discussion before marking complete ([#1103](https://github.com/b0ink/doubtfire-deploy/issues/1103)) ([86ae886](https://github.com/b0ink/doubtfire-deploy/commit/86ae8865268ee19e4b3430ff679358cc075e1346))
* staff note and similarity indicators ([4a65a9b](https://github.com/b0ink/doubtfire-deploy/commit/4a65a9b21d615ecf78bf09743c9cf8c3026ff621))
* visualisations ([f1cc39e](https://github.com/b0ink/doubtfire-deploy/commit/f1cc39e59dd224c55ee0e8b5f1d50855263d147e))


### Bug Fixes

* avoid rendering the staff list twice ([9e5be59](https://github.com/b0ink/doubtfire-deploy/commit/9e5be591b9a0cf72d01efa5e28e5b2b9e7eba043))
* burndown chart visualisation ([#942](https://github.com/b0ink/doubtfire-deploy/issues/942)) ([8487b8d](https://github.com/b0ink/doubtfire-deploy/commit/8487b8d20e838fa1b2a2238bb856f73edc86442c))
* check for valid unit ([d9560c3](https://github.com/b0ink/doubtfire-deploy/commit/d9560c3b68df0a09f577cdab990d252b5cd24c58))
* complete student enrolment modal ([efa89c3](https://github.com/b0ink/doubtfire-deploy/commit/efa89c344069d386f2411a417e570d4158af91b9))
* debounce duplicate task submission requests ([80f92e2](https://github.com/b0ink/doubtfire-deploy/commit/80f92e2277c48978e1738340063a7223c04fddb8))
* display groups only when a group set is selected ([dde1e76](https://github.com/b0ink/doubtfire-deploy/commit/dde1e7697f8a9a93577bb0e18e3e81a3ebd1ace2))
* duplicate files ([da51e8e](https://github.com/b0ink/doubtfire-deploy/commit/da51e8e0cc9518a2a76447a48079b42f144064fc))
* ensure authorisation active in angular ([deaa1e9](https://github.com/b0ink/doubtfire-deploy/commit/deaa1e940f8295ff962c111f1dbac75ed5ff51fa))
* ensure loading screen removed in sign in component ([6954ac6](https://github.com/b0ink/doubtfire-deploy/commit/6954ac62627e058b6a73c0e83dc8dc8a1740698d))
* ensure pdf viewer is visible [#1186](https://github.com/b0ink/doubtfire-deploy/issues/1186) ([6bc0752](https://github.com/b0ink/doubtfire-deploy/commit/6bc075228fe2a48dcf91aa5350b5f15f602e2dc8))
* ensure selected group is valid ([95cb9ac](https://github.com/b0ink/doubtfire-deploy/commit/95cb9ace6615b45dd75161fd02d6dd130420817b))
* fix pdf viewer for portfolios ([456cf46](https://github.com/b0ink/doubtfire-deploy/commit/456cf466bf49b86467b269ec3d6fb4e63f6a059f))
* get new visualisations to build ([f828fd4](https://github.com/b0ink/doubtfire-deploy/commit/f828fd42fafaf09d7f807cea8f6a1e14ec56ecc5))
* link task list to definitions for project dashboard ([90853e9](https://github.com/b0ink/doubtfire-deploy/commit/90853e93c109430669e3f80e4324649cd2d0dba6))
* new burndown and task status count ([bfecd08](https://github.com/b0ink/doubtfire-deploy/commit/bfecd086eeeae33e9bbba430c79bcc4f21506a07))
* only render if submission date is valid ([04986a0](https://github.com/b0ink/doubtfire-deploy/commit/04986a0e501f0185dbd199b8d2554133217f7e75))
* open report in turnitin ([091aaf8](https://github.com/b0ink/doubtfire-deploy/commit/091aaf8ba744bbf677f9b8f51a58bc16b7d631ab))
* remove hardcoded chart view size ([1b31930](https://github.com/b0ink/doubtfire-deploy/commit/1b319303ac969ef63617b2362297233bc79bb916))
* remove markdown filter from learning outcomes ([1de217c](https://github.com/b0ink/doubtfire-deploy/commit/1de217c0bc19b8dbedb21cf2e89e195772ae2a02))
* set task data for project dashboard state ([ef75340](https://github.com/b0ink/doubtfire-deploy/commit/ef7534064ef92c06e459953076bc30b6eff4647d))
* support building on windows ([b2aa7ae](https://github.com/b0ink/doubtfire-deploy/commit/b2aa7ae6ea7a456953ed4f2a8c63f784ac3870b5))
* switch staff to unit roles in unit service ([0e5d9de](https://github.com/b0ink/doubtfire-deploy/commit/0e5d9de9df2eaf16e473f4f8fde920ffb59ce765))
* task route transition race when switching from inbox ([63c52dc](https://github.com/b0ink/doubtfire-deploy/commit/63c52dc4cdb2f2fbc701f69c64b7273f5778c868))

### [10.0.1-35](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-34...v10.0.1-35) (2026-04-28)


### Features

* bulk import staff via emails ([#1195](https://github.com/b0ink/doubtfire-deploy/issues/1195)) ([c91ab47](https://github.com/b0ink/doubtfire-deploy/commit/c91ab478ae1d1cd459040290f6f7a44c7dce3efe))
* edit comments ([#1194](https://github.com/b0ink/doubtfire-deploy/issues/1194)) ([976b6ac](https://github.com/b0ink/doubtfire-deploy/commit/976b6ac4fa3bd2d5e954eebcae3fcb40dd8d1f0e))


### Bug Fixes

* task route transition race when switching from inbox ([63c52dc](https://github.com/b0ink/doubtfire-deploy/commit/63c52dc4cdb2f2fbc701f69c64b7273f5778c868))

### [10.0.1-34](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-33...v10.0.1-34) (2026-04-27)

### [10.0.1-33](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-32...v10.0.1-33) (2026-04-23)


### Features

* allow paste attachment comment ([#1165](https://github.com/b0ink/doubtfire-deploy/issues/1165)) ([0f24980](https://github.com/b0ink/doubtfire-deploy/commit/0f24980e6edcc5d0f81e015990adaf14afea400e))


### Bug Fixes

* open report in turnitin ([091aaf8](https://github.com/b0ink/doubtfire-deploy/commit/091aaf8ba744bbf677f9b8f51a58bc16b7d631ab))

### [10.0.1-32](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-31...v10.0.1-32) (2026-04-18)

### [10.0.1-31](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-30...v10.0.1-31) (2026-04-18)

### [10.0.1-30](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-29...v10.0.1-30) (2026-04-18)


### Features

* batch upload feedback csv ([#1175](https://github.com/b0ink/doubtfire-deploy/issues/1175)) ([9f95987](https://github.com/b0ink/doubtfire-deploy/commit/9f959877b6f47d878d87b468f4aab73f536d598b))
* display icon for tasks escalated by student ([dfcfd47](https://github.com/b0ink/doubtfire-deploy/commit/dfcfd472305ef2971fa72734c18e77253b98fa11))
* enable task pinning in explorer ([1647e2b](https://github.com/b0ink/doubtfire-deploy/commit/1647e2bcc86ac6fb08c82be9795a06939c57bb6e))


### Bug Fixes

* debounce duplicate task submission requests ([80f92e2](https://github.com/b0ink/doubtfire-deploy/commit/80f92e2277c48978e1738340063a7223c04fddb8))

### [10.0.1-29](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-28...v10.0.1-29) (2026-04-15)


### Features

* discussed in class refactor ([#1145](https://github.com/b0ink/doubtfire-deploy/issues/1145)) ([4d8bb5b](https://github.com/b0ink/doubtfire-deploy/commit/4d8bb5b82d89caa02ed4936819be601b3f6977fc))

### [10.0.1-28](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-27...v10.0.1-28) (2026-04-13)

### [10.0.1-27](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.27...v10.0.1-27) (2026-04-13)

### [10.0.27](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-26...v10.0.27) (2026-04-13)


### Features

* confirmation modal to reassign tutorials when removing staff ([5f90e90](https://github.com/b0ink/doubtfire-deploy/commit/5f90e9085d69913eced55ad54ce9ac09431d3822))

### [10.0.1-26](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-25...v10.0.1-26) (2026-03-26)

### [10.0.1-25](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-24...v10.0.1-25) (2026-03-26)


### Features

* display sso redirecting state ([248c992](https://github.com/b0ink/doubtfire-deploy/commit/248c992f46488f61916e00a87ca32ed987721f31))
* pause feedback threshold during teaching period breaks ([#1138](https://github.com/b0ink/doubtfire-deploy/issues/1138)) ([12fbf81](https://github.com/b0ink/doubtfire-deploy/commit/12fbf8147107dc185a9a9cbea940efac93a0f316))

### [10.0.1-24](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-23...v10.0.1-24) (2026-03-24)


### Features

* confirm recursive fix in mobile tutor view ([b64601a](https://github.com/b0ink/doubtfire-deploy/commit/b64601a425c7a64bccfaf47c1e4fccb0343b1589))

### [10.0.1-23](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-22...v10.0.1-23) (2026-03-24)

### [10.0.1-22](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-21...v10.0.1-22) (2026-03-23)


### Features

* display portfolio submission time ([d717b27](https://github.com/b0ink/doubtfire-deploy/commit/d717b270eb80c0b0245e6b39f0b3f0567c379512))
* require discussion before marking complete ([#1103](https://github.com/b0ink/doubtfire-deploy/issues/1103)) ([86ae886](https://github.com/b0ink/doubtfire-deploy/commit/86ae8865268ee19e4b3430ff679358cc075e1346))


### Bug Fixes

* avoid rendering the staff list twice ([9e5be59](https://github.com/b0ink/doubtfire-deploy/commit/9e5be591b9a0cf72d01efa5e28e5b2b9e7eba043))
* only render if submission date is valid ([04986a0](https://github.com/b0ink/doubtfire-deploy/commit/04986a0e501f0185dbd199b8d2554133217f7e75))

### [10.0.1-21](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-20...v10.0.1-21) (2026-03-13)

### [10.0.1-20](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-19...v10.0.1-20) (2026-03-13)

### [10.0.1-19](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-18...v10.0.1-19) (2026-03-13)


### Features

* view submission history + zip file editor ([#1104](https://github.com/b0ink/doubtfire-deploy/issues/1104)) ([d706f09](https://github.com/b0ink/doubtfire-deploy/commit/d706f0918285a2c6d69c6240a93b41e88506f771))

### [10.0.1-18](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-17...v10.0.1-18) (2026-03-11)


### Bug Fixes

* convert emojis in submission comment to string with colons ([#1105](https://github.com/b0ink/doubtfire-deploy/issues/1105)) ([7c508cb](https://github.com/b0ink/doubtfire-deploy/commit/7c508cba8695fcd7b6df4aaa53a70066ecb137f3))
* dont subtract tutor note count for reading your own notes ([8fe6171](https://github.com/b0ink/doubtfire-deploy/commit/8fe61718c0e263fa965b861763337af27c175b36))

### [10.0.1-17](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-16...v10.0.1-17) (2026-03-06)


### Bug Fixes

* empty prompts layout ([c77325a](https://github.com/b0ink/doubtfire-deploy/commit/c77325a2992d0b326bdeb27cd00a955aaa19811c))

### [10.0.1-16](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-15...v10.0.1-16) (2026-03-04)

### [10.0.1-15](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-14...v10.0.1-15) (2026-03-04)

### [10.0.1-14](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-13...v10.0.1-14) (2026-03-03)


### Features

* view tutor notes from unit staff editor ([011980d](https://github.com/b0ink/doubtfire-deploy/commit/011980ddebb4caddaebb380aae4825930c077122))

### [10.0.1-13](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-12...v10.0.1-13) (2026-03-02)


### Features

* add snooze moderation action ([#1096](https://github.com/b0ink/doubtfire-deploy/issues/1096)) ([bdcefda](https://github.com/b0ink/doubtfire-deploy/commit/bdcefda81e4acdef56ebe9f228632f26a904287c))

### [10.0.1-12](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-11...v10.0.1-12) (2026-03-02)

### [10.0.1-11](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-10...v10.0.1-11) (2026-02-28)


### Bug Fixes

* ensure deadline is returned ([6629a5f](https://github.com/b0ink/doubtfire-deploy/commit/6629a5f4b9834009dabf19a60a36c1289126034d))

### [10.0.1-10](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-9...v10.0.1-10) (2026-02-26)


### Features

* display available storage for docker images ([#1092](https://github.com/b0ink/doubtfire-deploy/issues/1092)) ([81ebd34](https://github.com/b0ink/doubtfire-deploy/commit/81ebd3488d20a1e057c24b37190f4eea99bad9ec))

### [10.0.1-9](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-8...v10.0.1-9) (2026-02-25)


### Bug Fixes

* typo ([4ecfe27](https://github.com/b0ink/doubtfire-deploy/commit/4ecfe27c91104c746ac8a4f9059030d5475776bb))

### [10.0.1-8](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-7...v10.0.1-8) (2026-02-25)


### Features

* overflow marking ([#1086](https://github.com/b0ink/doubtfire-deploy/issues/1086)) ([e047988](https://github.com/b0ink/doubtfire-deploy/commit/e047988c4fff787852d1cc5a041cb48e11ee57f8))

### [10.0.1-7](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-6...v10.0.1-7) (2026-02-25)


### Bug Fixes

* ensure timestamp is normalised to start of day ([671c391](https://github.com/b0ink/doubtfire-deploy/commit/671c3916797dc5ab680b9dac52ae68626e49d351))

### [10.0.1-6](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-5...v10.0.1-6) (2026-02-24)

### [10.0.1-5](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-4...v10.0.1-5) (2026-02-24)


### Features

* per grade start dates ([#1090](https://github.com/b0ink/doubtfire-deploy/issues/1090)) ([a35019a](https://github.com/b0ink/doubtfire-deploy/commit/a35019aa4011fce7808da8cc1481fae7635aac69))

### [10.0.1-4](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-3...v10.0.1-4) (2026-02-23)


### Features

* allow custom target dates per target grade ([#1089](https://github.com/b0ink/doubtfire-deploy/issues/1089)) ([79b5af6](https://github.com/b0ink/doubtfire-deploy/commit/79b5af6bf05419e05dbef69e6ef1f72bfc85097c))

### [10.0.1-3](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-2...v10.0.1-3) (2026-02-21)

### [10.0.1-2](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-1...v10.0.1-2) (2026-02-19)


### Bug Fixes

* set min width for mentor dropdown ([75cc1b3](https://github.com/b0ink/doubtfire-deploy/commit/75cc1b3569d17cd54e71f86874addb4bc34d566f))

### [10.0.1-1](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.1-0...v10.0.1-1) (2026-02-18)


### Features

* tutor notes + mentorship + moderation + escalation ([#1068](https://github.com/b0ink/doubtfire-deploy/issues/1068)) ([48f4db7](https://github.com/b0ink/doubtfire-deploy/commit/48f4db730f06e349f5e3c791f1972d23b0f8573f))


### Bug Fixes

* ensure tutor notes view extends full height ([c872ed7](https://github.com/b0ink/doubtfire-deploy/commit/c872ed766bf493456da56e33dcda48a90ed3f6ce))

### [10.0.1-0](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0...v10.0.1-0) (2026-02-17)

## [10.0.0](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-73...v10.0.0) (2026-02-12)

## [10.0.0-73](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-72...v10.0.0-73) (2026-02-12)

## [10.0.0-72](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-71...v10.0.0-72) (2026-02-12)


### Bug Fixes

* null safe user access ([f6aeecc](https://github.com/b0ink/doubtfire-deploy/commit/f6aeecc6c2c79909ca859422e7d9b3bc65ef6456))

## [10.0.0-71](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-70...v10.0.0-71) (2026-02-11)


### Features

* download staff notes csv ([#1062](https://github.com/b0ink/doubtfire-deploy/issues/1062)) ([6dcfe95](https://github.com/b0ink/doubtfire-deploy/commit/6dcfe952f0415fb1327b738137f817a0fcfa0488))
* migrate to jplag report viewer v6.3.0 ([#1082](https://github.com/b0ink/doubtfire-deploy/issues/1082)) ([697588b](https://github.com/b0ink/doubtfire-deploy/commit/697588b98e28ec663f4982c49f18fe8109ba7c34))

## [10.0.0-70](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-69...v10.0.0-70) (2026-01-05)


### Bug Fixes

* skip query for unsaved task definition ([a6bdd22](https://github.com/b0ink/doubtfire-deploy/commit/a6bdd22ff864e72c679fae1844345963447fdf08))

## [10.0.0-69](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-68...v10.0.0-69) (2026-01-05)


### Features

* attention required task status ([#1061](https://github.com/b0ink/doubtfire-deploy/issues/1061)) ([15365ed](https://github.com/b0ink/doubtfire-deploy/commit/15365ed4f42af790af9a9ae24dae42f041dff1df))
* display number of stuff notes in tutor discussion ([2674d4e](https://github.com/b0ink/doubtfire-deploy/commit/2674d4e5ade26e5420b87518f4cd9da909ec7246))
* overseer pipeline ([#1064](https://github.com/b0ink/doubtfire-deploy/issues/1064)) ([7cb8fc7](https://github.com/b0ink/doubtfire-deploy/commit/7cb8fc7471f0402c562fb8a0b87df672ceb22ea3))
* project task planner gantt chart ([#1051](https://github.com/b0ink/doubtfire-deploy/issues/1051)) ([4f60792](https://github.com/b0ink/doubtfire-deploy/commit/4f607926e3ac305316a05607fda7f7bff7faec00))

## [10.0.0-68](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-67...v10.0.0-68) (2025-12-08)


### Bug Fixes

* only trim if valid ([fbc63b0](https://github.com/b0ink/doubtfire-deploy/commit/fbc63b0308d87d921e1d74788e8da6031443e57e))

## [10.0.0-67](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-66...v10.0.0-67) (2025-12-03)


### Features

* allow sidekiq web access ([#1053](https://github.com/b0ink/doubtfire-deploy/issues/1053)) ([6651279](https://github.com/b0ink/doubtfire-deploy/commit/6651279c49f431dbddf6fd5d810440ae7b3b9898))

## [10.0.0-66](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-65...v10.0.0-66) (2025-12-03)


### Features

* discussion prompts ([#1042](https://github.com/b0ink/doubtfire-deploy/issues/1042)) ([730ffd0](https://github.com/b0ink/doubtfire-deploy/commit/730ffd0c3f79a5ad42c0c59c2f2c2a901ab0d702))


### Bug Fixes

* correctly set rollover end date ([0611be0](https://github.com/b0ink/doubtfire-deploy/commit/0611be04e8fe7e75ae07504945a2984839475e3a))

## [10.0.0-65](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-64...v10.0.0-65) (2025-11-25)


### Bug Fixes

* typo ([bdcd75d](https://github.com/b0ink/doubtfire-deploy/commit/bdcd75d91d5ddc7d9a60317bd91289a7242251e1))

## [10.0.0-64](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-63...v10.0.0-64) (2025-11-25)


### Bug Fixes

* avoid calling window to open project in new tab ([9ab015d](https://github.com/b0ink/doubtfire-deploy/commit/9ab015d168cf7e421500910766b9e6fb0bf907f5))
* use new google fonts api for proper weight loading ([#1039](https://github.com/b0ink/doubtfire-deploy/issues/1039)) ([40f2640](https://github.com/b0ink/doubtfire-deploy/commit/40f2640e6579536cef8e82e9476733083b82bac1))

## [10.0.0-63](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-62...v10.0.0-63) (2025-11-10)


### Features

* open project dashboard from portfolios view ([5b4b097](https://github.com/b0ink/doubtfire-deploy/commit/5b4b097a9b189e5a816695cce7438104f1144283)), closes [#1040](https://github.com/b0ink/doubtfire-deploy/issues/1040)

## [10.0.0-62](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-61...v10.0.0-62) (2025-11-06)


### Features

* restrict assessments to tutors in the same tutorial stream ([#1033](https://github.com/b0ink/doubtfire-deploy/issues/1033)) ([29fbc14](https://github.com/b0ink/doubtfire-deploy/commit/29fbc1498b0d48811cb59c5f2a66871fbac06849))

## [10.0.0-61](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-60...v10.0.0-61) (2025-11-06)

## [10.0.0-60](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-59...v10.0.0-60) (2025-11-05)


### Features

* upload grades csv ([#1038](https://github.com/b0ink/doubtfire-deploy/issues/1038)) ([c67ceaa](https://github.com/b0ink/doubtfire-deploy/commit/c67ceaa84d02bb71626890fc28bb4aaea164b952))

## [10.0.0-59](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-58...v10.0.0-59) (2025-11-04)


### Bug Fixes

* require comment for new evidence ([58ec499](https://github.com/b0ink/doubtfire-deploy/commit/58ec499a8d59c7202f591de661551d8a32c37527))
* require comment for new evidence ([c5397fc](https://github.com/b0ink/doubtfire-deploy/commit/c5397fc5c444e76b431aa5d6487553c60e711c2e))

## [10.0.0-58](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-57...v10.0.0-58) (2025-11-01)

## [10.0.0-57](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-56...v10.0.0-57) (2025-10-30)


### Features

* open similarities from project dashboard ([#1035](https://github.com/b0ink/doubtfire-deploy/issues/1035)) ([ec0af0c](https://github.com/b0ink/doubtfire-deploy/commit/ec0af0cbe47392d6542d9741e1131954195d407f))


### Bug Fixes

* enable submission button for 'need help' trigger ([#1034](https://github.com/b0ink/doubtfire-deploy/issues/1034)) ([07de5b1](https://github.com/b0ink/doubtfire-deploy/commit/07de5b1e34f78f83c1418399f45e8c754aea530a))
* typo ([2712a68](https://github.com/b0ink/doubtfire-deploy/commit/2712a68f6031794c571a7ee5866c653bf67de1dd))

## [10.0.0-56](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-55...v10.0.0-56) (2025-10-23)


### Bug Fixes

* ensure grade has been selected ([32e03d1](https://github.com/b0ink/doubtfire-deploy/commit/32e03d111e61df42a9c67cb9e68d271f9300d5bc))

## [10.0.0-55](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-54...v10.0.0-55) (2025-10-20)


### Features

* display task count in inbox ([#1025](https://github.com/b0ink/doubtfire-deploy/issues/1025)) ([3858e37](https://github.com/b0ink/doubtfire-deploy/commit/3858e3792fef3f0542d954e213987484ac97a990))


### Bug Fixes

* display correct marking session details ([c49ffed](https://github.com/b0ink/doubtfire-deploy/commit/c49ffeddedb2b79c39252770692e7df9dcd97bfc))
* typo ([8a1dd1a](https://github.com/b0ink/doubtfire-deploy/commit/8a1dd1ac806c5acbbf8d1ccf7bdcb6af1c68dd14))

## [10.0.0-54](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-53...v10.0.0-54) (2025-10-17)

## [10.0.0-53](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-52...v10.0.0-53) (2025-10-17)

## [10.0.0-52](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-51...v10.0.0-52) (2025-10-17)


### Features

* campus timezone ([#1022](https://github.com/b0ink/doubtfire-deploy/issues/1022)) ([4384b37](https://github.com/b0ink/doubtfire-deploy/commit/4384b376eaedf8ab66febec4c0ada53111311ff0))
* download marking sessions for tutor ([e3fbe44](https://github.com/b0ink/doubtfire-deploy/commit/e3fbe4404661eb16b9c0e5ba19a1369dac1fb5b0))


### Bug Fixes

* display tutor name ([8956020](https://github.com/b0ink/doubtfire-deploy/commit/89560205d7316c53d77f376b5f7cfff5bf99e9c6))
* filter out students from unit staff editor ([#1018](https://github.com/b0ink/doubtfire-deploy/issues/1018)) ([5c0c997](https://github.com/b0ink/doubtfire-deploy/commit/5c0c9974569e720a6c95aa8333c2a38d0ab4a1b0))
* re-enable user filtering on click ([697daf2](https://github.com/b0ink/doubtfire-deploy/commit/697daf26693f20f61dcfbbeb0597a02715c9512d))

## [10.0.0-51](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-50...v10.0.0-51) (2025-10-14)


### Bug Fixes

* unlock tasks when prerequisite requires rff and task is in aip state ([173d8c2](https://github.com/b0ink/doubtfire-deploy/commit/173d8c25375e231b25e64a04c1e3d2aedf741300))

## [10.0.0-50](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-49...v10.0.0-50) (2025-10-13)


### Features

* jplag base code ([#1010](https://github.com/b0ink/doubtfire-deploy/issues/1010)) ([9a7a860](https://github.com/b0ink/doubtfire-deploy/commit/9a7a860fe799e351831e2a3f9701792792b76b38))

## [10.0.0-49](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-48...v10.0.0-49) (2025-10-12)


### Features

* display session start and end time ([bb548b9](https://github.com/b0ink/doubtfire-deploy/commit/bb548b92d04bb7b8665444e7935317bc4b6a0981))

## [10.0.0-48](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-47...v10.0.0-48) (2025-10-12)


### Features

* add tutor times summary download ([#1015](https://github.com/b0ink/doubtfire-deploy/issues/1015)) ([2b4afe2](https://github.com/b0ink/doubtfire-deploy/commit/2b4afe24e3f8139fec23337facc7656eec9a9d3a))


### Bug Fixes

* add assess in portfolio tasks as completed tasks in burndown chart ([8d36c94](https://github.com/b0ink/doubtfire-deploy/commit/8d36c94f03563a0924cfeb7d2d9e8dd911b65960))

## [10.0.0-47](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-46...v10.0.0-47) (2025-09-25)


### Features

* add observer only ui ([bfbcee9](https://github.com/b0ink/doubtfire-deploy/commit/bfbcee98cfa4888241c5956372d004ec1cd813cb))

## [10.0.0-46](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-45...v10.0.0-46) (2025-09-24)

## [10.0.0-45](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-44...v10.0.0-45) (2025-09-22)


### Bug Fixes

* check for valid unit ([bfae1ad](https://github.com/b0ink/doubtfire-deploy/commit/bfae1ad69bb767cdad47dd8fac35cc84e5134534))

## [10.0.0-44](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-43...v10.0.0-44) (2025-09-18)

## [10.0.0-43](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-42...v10.0.0-43) (2025-09-17)


### Bug Fixes

* remove /api from host url ([5889edc](https://github.com/b0ink/doubtfire-deploy/commit/5889edc35bb427dfd4defefa7b77e8c81cd6dd7c))

## [10.0.0-42](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-41...v10.0.0-42) (2025-09-17)


### Features

* display result of student imports ([e0503f4](https://github.com/b0ink/doubtfire-deploy/commit/e0503f424dfbef49e68b4e2f697e8d135120634e))
* enable unit linking to lms context using deeplink ([73de1f1](https://github.com/b0ink/doubtfire-deploy/commit/73de1f1c68223c863c35198b773f0bdeaa1f549e))
* init lti integration ([248be93](https://github.com/b0ink/doubtfire-deploy/commit/248be93e7c8b5ff060957e500b6a4943882f456c))
* sync enrolments for all lti members ([5ec499f](https://github.com/b0ink/doubtfire-deploy/commit/5ec499f37b93f2b4bd56d145501fd55ab6af45e6))
* sync grades for all members ([0f5daa8](https://github.com/b0ink/doubtfire-deploy/commit/0f5daa852f4c3750367f7d2c3f9b0c07ffbfed3f))
* unauthorised lti banner ([12e65d8](https://github.com/b0ink/doubtfire-deploy/commit/12e65d8f1609f2030b25347beb1c0e06f513f65c))


### Bug Fixes

* forward correct lti token ([e95544e](https://github.com/b0ink/doubtfire-deploy/commit/e95544e2e158affefafd2fc0fe9657bf47c200db))

## [10.0.0-41](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-40...v10.0.0-41) (2025-09-15)

## [10.0.0-40](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-39...v10.0.0-40) (2025-09-15)


### Features

* assess in portfolio status ([ada4a21](https://github.com/b0ink/doubtfire-deploy/commit/ada4a21c945018abeb9ca1169e48fdd822a27322))
* ensure complete button updates aip only tasks to working on it ([c8dd020](https://github.com/b0ink/doubtfire-deploy/commit/c8dd020a5e572765f7710c266ae2b20563ab05c2))
* send automated message when set back to working on it ([a858d3a](https://github.com/b0ink/doubtfire-deploy/commit/a858d3a7b2f41ac7478d4917d2d2f6c68a167e6e))
* submission type modal ([52f7d40](https://github.com/b0ink/doubtfire-deploy/commit/52f7d404ef154ff27c0ba887c8321360df95ddb6))


### Bug Fixes

* typo ([2a2e4a4](https://github.com/b0ink/doubtfire-deploy/commit/2a2e4a41e6ea20152632a9f82ca1723d9a6b56cc))
* wording ([6291bd6](https://github.com/b0ink/doubtfire-deploy/commit/6291bd61ccc4ff45c708300d0a5014a59a565414))

## [10.0.0-39](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-38...v10.0.0-39) (2025-09-10)


### Features

* display warning above task sheet for incomplete prerequisites ([86433bb](https://github.com/b0ink/doubtfire-deploy/commit/86433bb18e6ff9b024d7c397b8744618721b602f))

## [10.0.0-38](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-37...v10.0.0-38) (2025-09-09)


### Bug Fixes

* ensure task prerequisites are correctly cached ([3945f4e](https://github.com/b0ink/doubtfire-deploy/commit/3945f4e2ecff1a1d79662c099baf745bfd6f4b7d))

## [10.0.0-37](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-36...v10.0.0-37) (2025-09-09)

## [10.0.0-36](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-35...v10.0.0-36) (2025-09-09)

## [10.0.0-35](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-34...v10.0.0-35) (2025-09-09)


### Features

* add task prerequisites ([d5c1a51](https://github.com/b0ink/doubtfire-deploy/commit/d5c1a51dc049b025ae85b2ef6513630a197eabee))
* cross out prerequisite tasks that have been submitted ([7e1a7db](https://github.com/b0ink/doubtfire-deploy/commit/7e1a7dbd3351dbcc8230f115554d6afdfaca0f70))
* show list of prerequisites in task dashboard ([111f60a](https://github.com/b0ink/doubtfire-deploy/commit/111f60a4272abcf683c50b711bd43a1f772153ec))


### Bug Fixes

* typo ([e0c867f](https://github.com/b0ink/doubtfire-deploy/commit/e0c867fc7f24301d414ed584b6859e09d95c652c))

## [10.0.0-34](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-33...v10.0.0-34) (2025-09-08)


### Features

* task assessment counts csv ([c2c6002](https://github.com/b0ink/doubtfire-deploy/commit/c2c6002cef6e5a75f722c964bf2843cf662380f4))


### Bug Fixes

* allow scrolling in edit profile form dialog ([ee2b908](https://github.com/b0ink/doubtfire-deploy/commit/ee2b9085a931df551408cd12dbc8187c04d088fc))

## [10.0.0-33](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-32...v10.0.0-33) (2025-09-04)

## [10.0.0-32](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-31...v10.0.0-32) (2025-09-02)

## [10.0.0-31](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-30...v10.0.0-31) (2025-08-27)


### Bug Fixes

* use new checked_in comment type ([3033c6c](https://github.com/b0ink/doubtfire-deploy/commit/3033c6ca3c27ad4fc0a7ce4bda3ac44df09516e3))

## [10.0.0-30](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-29...v10.0.0-30) (2025-08-27)

## [10.0.0-29](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-28...v10.0.0-29) (2025-08-27)

## [10.0.0-28](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-27...v10.0.0-28) (2025-08-27)

## [10.0.0-27](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-26...v10.0.0-27) (2025-08-27)


### Features

* add option for qr footer text ([9e9b9db](https://github.com/b0ink/doubtfire-deploy/commit/9e9b9dbfb13d7531cb5387060407e23c25212cca))
* support viewing qr for selected student in tutor view ([1f7fa51](https://github.com/b0ink/doubtfire-deploy/commit/1f7fa51d65767b3186e6eda8970a408cf0e6c847))


### Bug Fixes

* add padding when edit profile form displayed as modal ([a3f3b97](https://github.com/b0ink/doubtfire-deploy/commit/a3f3b977251a206b268c369c370934ff69b574d3))
* show student id ([d1eeefb](https://github.com/b0ink/doubtfire-deploy/commit/d1eeefbea53cb13385bef2b3ba6b04d2f606c391))

## [10.0.0-26](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-25...v10.0.0-26) (2025-08-27)


### Features

* add attendance marked task comment ([1559e81](https://github.com/b0ink/doubtfire-deploy/commit/1559e8104c8c4bc137df4f46a0a5ed0e345260af))
* add tutor discussion to unit dropdown ([90f4149](https://github.com/b0ink/doubtfire-deploy/commit/90f41493313d6a3ad9bdafdd4cd4865c80e94ca2))
* redirect back to inbox if unit context exists ([b7f4ab9](https://github.com/b0ink/doubtfire-deploy/commit/b7f4ab9e7801fbb33ffc6b4e02bf6613e6d7a524))


### Bug Fixes

* enforce minimum height on task comments viewer ([a7588e6](https://github.com/b0ink/doubtfire-deploy/commit/a7588e6f007381c04a570650257cd6f2ff93e5ae))
* set max width on main container ([d1e5ab1](https://github.com/b0ink/doubtfire-deploy/commit/d1e5ab1427352fcf1b0fdd920cb9838a4f8799a0))

## [10.0.0-25](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-24...v10.0.0-25) (2025-08-26)


### Bug Fixes

* only clear draft comment after successfully sending message ([2556355](https://github.com/b0ink/doubtfire-deploy/commit/2556355b0c3e1770fab021ed7d46e462882025b3))

## [10.0.0-24](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-23...v10.0.0-24) (2025-08-21)

## [10.0.0-23](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-22...v10.0.0-23) (2025-08-14)

## [10.0.0-22](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-21...v10.0.0-22) (2025-08-14)


### Features

* download tasks awaiting feedback csv ([4a94373](https://github.com/b0ink/doubtfire-deploy/commit/4a943736689e41c405a831ca88a1303fb7c00385))


### Bug Fixes

* add return statement ([b8779e7](https://github.com/b0ink/doubtfire-deploy/commit/b8779e70d4decdc837caa8c84e8e8e2dfd3faf7f))
* show full progress when sidekiq job is complete ([6a60d94](https://github.com/b0ink/doubtfire-deploy/commit/6a60d94b896d173a5008badd1b45bc7f45eee808))

## [10.0.0-21](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-20...v10.0.0-21) (2025-08-12)


### Bug Fixes

* clear notification after fetching task comments ([c2d1536](https://github.com/b0ink/doubtfire-deploy/commit/c2d15367d9c53cb426dd12e73dc8d0b779a7f563))

## [10.0.0-20](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-19...v10.0.0-20) (2025-08-11)

## [10.0.0-19](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-18...v10.0.0-19) (2025-08-07)


### Features

* mark as discussed button in mobile tutor discussion ([9e62214](https://github.com/b0ink/doubtfire-deploy/commit/9e62214df772355048f4c7c7ffc13f3181f746e2))

## [10.0.0-18](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-17...v10.0.0-18) (2025-07-31)


### Bug Fixes

* ensure no progress returns 0 ([9cb1f1a](https://github.com/b0ink/doubtfire-deploy/commit/9cb1f1ab770ac798ec8ecc555ceb73024bc98649))

## [10.0.0-17](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-16...v10.0.0-17) (2025-07-31)


### Features

* return task to not started status ([bce1483](https://github.com/b0ink/doubtfire-deploy/commit/bce1483296064bafd44bc538f83731809d816a05))


### Bug Fixes

* check if project task stats exist ([e59af80](https://github.com/b0ink/doubtfire-deploy/commit/e59af803f8440338b0210b6a437537372f5dac5b))
* ensure new comments are fetched for selected project only ([3b0e387](https://github.com/b0ink/doubtfire-deploy/commit/3b0e3877e05f162143fc78065cee9a191d0755f4))
* ensure whitespace is trimmed ([fe687df](https://github.com/b0ink/doubtfire-deploy/commit/fe687df8b035ef851b9d147e01f575187f428a8c))
* prevent additional inbox queries ([0d35f7f](https://github.com/b0ink/doubtfire-deploy/commit/0d35f7f4ef2e87dd078edf20e509c8f6efc5c216))

## [10.0.0-16](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-15...v10.0.0-16) (2025-07-29)

## [10.0.0-15](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-14...v10.0.0-15) (2025-07-29)


### Bug Fixes

* correctly load start page ([e297f26](https://github.com/b0ink/doubtfire-deploy/commit/e297f261e3df19faf11be9fde6515ce75434c320))
* map correct variables ([b180799](https://github.com/b0ink/doubtfire-deploy/commit/b180799efd716d802cf83ce08b6df0639d9055b6))
* prevent report button from expanding accordion ([e715415](https://github.com/b0ink/doubtfire-deploy/commit/e7154157ff1b88817141bae5b1b3de9fd37171f0))

## [10.0.0-14](https://github.com/b0ink/doubtfire-deploy/compare/v10.0.0-13...v10.0.0-14) (2025-07-28)


### Features

* portfolio zip downloading via sidekiq ([9000830](https://github.com/b0ink/doubtfire-deploy/commit/9000830e5e98bc0b921d618c034471eeddf996b4))
* show list of active sidekiq jobs ([aa85665](https://github.com/b0ink/doubtfire-deploy/commit/aa85665670a23fea556c6420f139e7e7853d16ba))
* show maintenance ui when api fails ([29bb95f](https://github.com/b0ink/doubtfire-deploy/commit/29bb95f5974dc8f258b204957a212a8399ad2d6e))
* sidekiq progress modal component ([b9691e7](https://github.com/b0ink/doubtfire-deploy/commit/b9691e793204e84fae323610a7b555b15e065514))


### Bug Fixes

* fallback to task definition due date ([bef0a9c](https://github.com/b0ink/doubtfire-deploy/commit/bef0a9cbfefc58407f851d3ca73b90af6b81151f))

## [10.0.0-13](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-12...v10.0.0-13) (2025-07-16)


### Bug Fixes

* display task-date-slider only when task exists ([c886034](https://github.com/macite/doubtfire-deploy/commit/c886034d4bf69851f4b06599a45bd1b135c3fff2))

## [10.0.0-12](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-11...v10.0.0-12) (2025-07-15)


### Bug Fixes

* exclude jplag route from ngsw cache ([69b55bb](https://github.com/macite/doubtfire-deploy/commit/69b55bb85d8583b6935e08c91aad63e98e6ce887))

## [10.0.0-11](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-10...v10.0.0-11) (2025-07-15)

## [10.0.0-10](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-9...v10.0.0-10) (2025-07-15)

## [10.0.0-9](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-8...v10.0.0-9) (2025-07-15)

## [10.0.0-8](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-7...v10.0.0-8) (2025-07-15)

## [10.0.0-7](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-6...v10.0.0-7) (2025-07-14)


### Features

* add icon to discussed in class update ([c11cec0](https://github.com/macite/doubtfire-deploy/commit/c11cec02ece3b6bf7c2e36998ee2fa2a3572bc58))
* add jplag report download button to student submission tutor teacher footer view ([2ec1b06](https://github.com/macite/doubtfire-deploy/commit/2ec1b06b5330c5e142cc3fc01c49c2aded5411cb))
* add tutor discussion qr scanning ([e549c4e](https://github.com/macite/doubtfire-deploy/commit/e549c4e0ac9377bd864c81122cffce004681c845))
* auto send dicussed in class comment ([fbf90c7](https://github.com/macite/doubtfire-deploy/commit/fbf90c7fdfa440f565e2c8abae4ae62bc1fe70eb))
* **comments:** enhanced drafting for messages using localStorage ([f331734](https://github.com/macite/doubtfire-deploy/commit/f33173409f0804da4de24e1e6ec53971896b28e9))
* **comments:** enhanced drafting for messages using localStorage ([b6f6831](https://github.com/macite/doubtfire-deploy/commit/b6f683175db6ab9549b8b4481ab54bb89700016a))
* edit staff note ([b2d8ba4](https://github.com/macite/doubtfire-deploy/commit/b2d8ba41b1dc467a03728d5df4ede6ac6fb3c9a1))
* fetch new comments on task switching and status updates ([1b7da69](https://github.com/macite/doubtfire-deploy/commit/1b7da692423acaf53b96229b665b971360bacc89))
* force scanner to use back camera, enhance ux ([e5799b1](https://github.com/macite/doubtfire-deploy/commit/e5799b18ec0603123b6a99b3733919d2611b4fbd))
* highlight selected task ([25b361f](https://github.com/macite/doubtfire-deploy/commit/25b361f699ad54e45c32167ccae230635a6b2758))
* indicate reply has been deleted ([c3e288a](https://github.com/macite/doubtfire-deploy/commit/c3e288ae95e2fa5fd43bdf3922e81501f26e1baf))
* init qr tutor marking state ([41d1d61](https://github.com/macite/doubtfire-deploy/commit/41d1d61a417573e33c4344898ae6d7562c459004))
* init reply to button ([100a533](https://github.com/macite/doubtfire-deploy/commit/100a5335aa7f37f4477b9d9b8f43806ca32c640b))
* init staff notes ([c7eed99](https://github.com/macite/doubtfire-deploy/commit/c7eed9903bcc4463f4d0b52889e0d3d9045b03ba))
* jplag report download button in task explorer view ([16670a2](https://github.com/macite/doubtfire-deploy/commit/16670a27d5dc544ae828da85cda48358cab4d75e))
* link note that is being replied to ([27726b3](https://github.com/macite/doubtfire-deploy/commit/27726b3f1368031c24bf069bde4f930dd02c1e80))
* load jplag report viewer into iframe ([1360438](https://github.com/macite/doubtfire-deploy/commit/13604383b403dbf82b013786127a72fab08ac895))
* localized date time pipe ([5cf752b](https://github.com/macite/doubtfire-deploy/commit/5cf752baf1b9de6105ea2a951ec75818ce1e0cfc))
* mark task as discussed ([a54f94f](https://github.com/macite/doubtfire-deploy/commit/a54f94f045b4280d0f13304a6b5728b62fc4107e))
* message tooltip timestamps ([2d79007](https://github.com/macite/doubtfire-deploy/commit/2d79007c033d56218326f55dd8d6821e17fec74f))
* native jplag report viewer state ([8f6bc6a](https://github.com/macite/doubtfire-deploy/commit/8f6bc6ae5b80502b5d81b65bab2be3aaa56ce42f))
* qr code generation for student projects ([6f8b94f](https://github.com/macite/doubtfire-deploy/commit/6f8b94f7c0b48d292dfe28871ff7ae7fda86b2b9))
* redirect back to home if exiting the scanner ([71f09ae](https://github.com/macite/doubtfire-deploy/commit/71f09ae77da6f0a2f5ed135071c92c110940c2f5))
* reply to ui ([40078df](https://github.com/macite/doubtfire-deploy/commit/40078df477bd300c9b8897976d10658fb91a6d04))
* show number of notes project has ([f3d4c4c](https://github.com/macite/doubtfire-deploy/commit/f3d4c4c00128ca00dec18ea9950c01df25b75b61))
* staff note deletion ([0ab1ebf](https://github.com/macite/doubtfire-deploy/commit/0ab1ebff3964d8665d9560bf3007a2d30109ee37))
* switch to staff note tab view ([65f8c71](https://github.com/macite/doubtfire-deploy/commit/65f8c71bd37ef71481bd14f591af263470987a6e))
* task and unit ilos ui ([1cef438](https://github.com/macite/doubtfire-deploy/commit/1cef438b458efcee4adce01cc81648d32bb97f35))
* view filtered tasks only button ([a4e422d](https://github.com/macite/doubtfire-deploy/commit/a4e422dcf3dfa329b83cd7e3d521fc3665c9c45f))
* view staff notes in portfolio assessment ([020ab5b](https://github.com/macite/doubtfire-deploy/commit/020ab5b9a98a401835e41bee7abc3dee70978c07))


### Bug Fixes

* allow oversized images to be scrollable ([8ff67d2](https://github.com/macite/doubtfire-deploy/commit/8ff67d2f8e483813bc3af0dc2429b58fe16f8f2b))
* avoid fetching twice if no comments are cached yet ([d219d49](https://github.com/macite/doubtfire-deploy/commit/d219d49ca6457119084d4c3d2cb39343dece5aa0))
* decode url from qr code ([31822ab](https://github.com/macite/doubtfire-deploy/commit/31822abaa4c66e2dcbc3ab74c71fe0f6e9b5861d))
* discussed context type ([d87e620](https://github.com/macite/doubtfire-deploy/commit/d87e620ab54aa75f03d8295f0319798214ad39f0))
* display load more button only if there are more tasks ([84d5bca](https://github.com/macite/doubtfire-deploy/commit/84d5bcaa4f6329ed34f30a58d88e18fce9c3a76d))
* enable unit name text wrapping ([5f779b8](https://github.com/macite/doubtfire-deploy/commit/5f779b8cb626ada2e8b6488812424813cc5e9913))
* ensure jplag iframe extends to full height ([7ae6466](https://github.com/macite/doubtfire-deploy/commit/7ae6466e6586ceaf58edec8a741c9e2f8a737c0c))
* ensure scanner doesn't break on ios ([a0b010e](https://github.com/macite/doubtfire-deploy/commit/a0b010ef31161b6cf2ab1038deb82c199ffb9ecb))
* improve task similarity notice ui ([ba26841](https://github.com/macite/doubtfire-deploy/commit/ba2684192c2a8a139237affc4c0702af901f1808))
* match comments-modals's original max width ([7edb445](https://github.com/macite/doubtfire-deploy/commit/7edb445d7bc5f61daba1b47a3a36b633b551267e))
* merge conflict ([e599fe3](https://github.com/macite/doubtfire-deploy/commit/e599fe35ec338cfd7f5ffc419a3379d3f3160312))
* show edit icon for authors only ([a83a875](https://github.com/macite/doubtfire-deploy/commit/a83a875f25efbe9297fe76d773ef4ff55456bcf8))
* support markdown ([3ac10f6](https://github.com/macite/doubtfire-deploy/commit/3ac10f6cab39dab42ce19f61029488d220786703))
* **task-comment-composer:** deleting the key when text is empty ([6ef91e0](https://github.com/macite/doubtfire-deploy/commit/6ef91e0ddb119e03dbaf2b6e53e450e5bcc58b8b))
* update discussion route ([b5c35d9](https://github.com/macite/doubtfire-deploy/commit/b5c35d9cb0be11a6c6cbd49d9e6aee37bb5b83cd))
* welcome page redirect issues ([14ad26e](https://github.com/macite/doubtfire-deploy/commit/14ad26e8ed4acf6f77043447a2691360fd62ce51))

## [10.0.0-6](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-5...v10.0.0-6) (2025-06-13)


### Features

* add spec con and flexible dates ([a874cff](https://github.com/macite/doubtfire-deploy/commit/a874cff846e788a1820da7e19899ecb20a113888))


### Bug Fixes

* only get task feedback templates if staff ([8341b93](https://github.com/macite/doubtfire-deploy/commit/8341b933487ccd451a15cb8f7ec6afc1695cb121))
* remove unnecessary safe pipe ([c92242a](https://github.com/macite/doubtfire-deploy/commit/c92242ad9afb0a934d4e8fb00afee0c69782c625))

## [10.0.0-5](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-4...v10.0.0-5) (2025-05-30)


### Bug Fixes

* correct broken transition hooks ([d237eda](https://github.com/macite/doubtfire-deploy/commit/d237eda82dd989fc1b69d6e4236932050bc5b1a4))
* delay authorisation code until after authentication ([34410d4](https://github.com/macite/doubtfire-deploy/commit/34410d4afdf5bd73d9c244a6f40c7fb78b714e63))
* ensure transition in student pages update pdf view ([68a2f38](https://github.com/macite/doubtfire-deploy/commit/68a2f38167c792974aafd907f04fcf9e8b5bf091))
* simplify setting of auto redirect on login ([60dbceb](https://github.com/macite/doubtfire-deploy/commit/60dbceb2a104894b4eff157c038446796bf01708))

## [10.0.0-4](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-3...v10.0.0-4) (2025-04-15)


### Bug Fixes

* ensure sign in waits for global load ([fb6e61f](https://github.com/macite/doubtfire-deploy/commit/fb6e61f874797cd48e77f2a8d0a32f345f5b785b))

## [10.0.0-3](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-2...v10.0.0-3) (2025-04-10)


### Bug Fixes

* correct auth callback ([2e087d2](https://github.com/macite/doubtfire-deploy/commit/2e087d267c8bfde633550823aed460379a643ad9))

## [10.0.0-2](https://github.com/macite/doubtfire-deploy/compare/v10.0.0-1...v10.0.0-2) (2025-04-10)


### Bug Fixes

* correct handling of errors on auth ([622768a](https://github.com/macite/doubtfire-deploy/commit/622768a06112910d5ba79061689fc0ba486982a5))

## [10.0.0-1](https://github.com/macite/doubtfire-deploy/compare/v8.0.37...v10.0.0-1) (2025-04-10)


### Features

* add comment text to comment area ([5c45415](https://github.com/macite/doubtfire-deploy/commit/5c45415eafb38e221963781e4575480294d74e09))
* add connected learning outcomes ([9532d9f](https://github.com/macite/doubtfire-deploy/commit/9532d9ffe620d67d7bc83137d59e0a91ecf8a73a))
* add editor for task feedback templates ([3da7a4b](https://github.com/macite/doubtfire-deploy/commit/3da7a4b54a5892ea99cd365ae439677b0f52ed6f))
* add feedback template picker to comment composer ([9acc365](https://github.com/macite/doubtfire-deploy/commit/9acc36502dc3fd2365817f73ccc742dd3947e293))
* add field to connect outcomes ([db2d2bc](https://github.com/macite/doubtfire-deploy/commit/db2d2bc32b19165bac8ff6ba0282a16adffbb815))
* add glo editor ([4efe876](https://github.com/macite/doubtfire-deploy/commit/4efe87694a426c4b6a55ef943576fe47498166e5))
* add greeting and summary chip ([ed68317](https://github.com/macite/doubtfire-deploy/commit/ed683174ab7b330a48b2aeacdd65012396357479))
* add option for institution logo ([5141529](https://github.com/macite/doubtfire-deploy/commit/5141529b1ed37f8ca254e89e1b91edac3139f166))
* add startpage property to auto scroll to on pdf render ([90830cd](https://github.com/macite/doubtfire-deploy/commit/90830cdba73bcfe564362015b5abaf2c40810f5f))
* combine outcome and template editor ([c12536b](https://github.com/macite/doubtfire-deploy/commit/c12536bc4375b1ae5f19d4e54d0783b6948921eb))
* edit feedback chips ([04f8dce](https://github.com/macite/doubtfire-deploy/commit/04f8dce30f79d86637abd6db2aa9fa3aa14d1de2))
* **feedback-template:** add hierarchical sorting for feedback templates ([8db1844](https://github.com/macite/doubtfire-deploy/commit/8db1844402d080902a9d3938ecc04dd7a2f0340f))
* **feedback-template:** improve sorting logic for feedback templates ([d3f156a](https://github.com/macite/doubtfire-deploy/commit/d3f156a640e6a3da99c147c4c2303a1af3050f8f))
* **feedback-template:** merge upstream changes ([0fb1d8a](https://github.com/macite/doubtfire-deploy/commit/0fb1d8abfa3264befddd97e1ce0832359866919d))
* fetch feedback chips when selecting task in unit editor ([9caeda4](https://github.com/macite/doubtfire-deploy/commit/9caeda4e71946ddb7907027ebf7a54397f11606f))
* init pdf viewer on page 2 for student submissions ([45cc89e](https://github.com/macite/doubtfire-deploy/commit/45cc89e18cff8fcde66480448eea178940d316a2))
* make template editor reusable across contexts ([a42f177](https://github.com/macite/doubtfire-deploy/commit/a42f177f61b3f7166edf3b9c93dfd2dcd3949df7))
* modify fields and operate on learning outcomes ([65ffc4f](https://github.com/macite/doubtfire-deploy/commit/65ffc4f8d61a9d0b2cc7c5f8d13db932436fc4f5))
* persistent pdf zoom level ([1348da2](https://github.com/macite/doubtfire-deploy/commit/1348da2d345b080002a62a24d717fac15c4b0a92))
* rebuild auth with refresh token ([5d3a36e](https://github.com/macite/doubtfire-deploy/commit/5d3a36e8f16e8993c5607241112c490361a31c97))
* show chips on picker ([e54216f](https://github.com/macite/doubtfire-deploy/commit/e54216f8472b67cf9f2ff69c9bcb3355efa90081))
* suggest task status according to feedback ([95796da](https://github.com/macite/doubtfire-deploy/commit/95796da4e7855bcd76023754d95cec8d033668fc))


### Bug Fixes

* adjust ui for nested csv modal ([d7fac6f](https://github.com/macite/doubtfire-deploy/commit/d7fac6f0fb23f060373fd4c40f5e82b960098c77))
* check difference before updating linked outcomes ([aa0bc76](https://github.com/macite/doubtfire-deploy/commit/aa0bc76d32656dc14d28ebca520e4f90d6d9434e))
* check for unit context for template csv name ([6ecec84](https://github.com/macite/doubtfire-deploy/commit/6ecec8483222304161f9cda87a8bdf3ecd774bcb))
* comment console logs ([e86162d](https://github.com/macite/doubtfire-deploy/commit/e86162d1592d8418bab3c889b1d0bbfe3662b86d))
* correct a typo in /edit_profile ([4b7901f](https://github.com/macite/doubtfire-deploy/commit/4b7901fd03d9652230aecb52791313f052d7b53d))
* correct string manipulation for task period formatting ([aa06cbf](https://github.com/macite/doubtfire-deploy/commit/aa06cbf3a08efa02f508062d47c127289fc8c6fa))
* display feedback picker chips in color ([6ae0771](https://github.com/macite/doubtfire-deploy/commit/6ae077149d16e5af538d432a9ce2db974298b549))
* display nested feedback groups in picker ([db93b18](https://github.com/macite/doubtfire-deploy/commit/db93b187cfe6e197a3b6243445809ec6d767d4bd))
* display task status in coloured chip in feedback editor ([73986e8](https://github.com/macite/doubtfire-deploy/commit/73986e89839603b19f643404e5a48964ac9a3c1b))
* exclude greeting and summary from selected ([1978e54](https://github.com/macite/doubtfire-deploy/commit/1978e5410f6aa9314252ae3cf922917033f551f0))
* feedback picker search ([3a5e02e](https://github.com/macite/doubtfire-deploy/commit/3a5e02e2f7864b9e1ea4f8d49ce69d23addbcc5a))
* **feedback-template-editor:** add missing operator ([a1f220c](https://github.com/macite/doubtfire-deploy/commit/a1f220c9f5462a2b91035eb936f3ff25b7d4cd67))
* **feedback-template-editor:** improve feedback template sorting logic ([bd48c40](https://github.com/macite/doubtfire-deploy/commit/bd48c40c4c3b0a3d67d41373b624ed8b3b754f4a))
* **feedback-template:** ensure sorting defaults are applied ([96f7555](https://github.com/macite/doubtfire-deploy/commit/96f7555f9dfcf4c62ee3dd54b9e9e74087bec47a))
* focus on composer input after selecting chip ([95afdff](https://github.com/macite/doubtfire-deploy/commit/95afdff12aac914bb8af8727f8b8d960bc3b072c))
* hide feedback group comment text ([55a6625](https://github.com/macite/doubtfire-deploy/commit/55a662584c4b8b6123335bcbc5149a9f0f0701d8))
* hide picker on task change ([198b7f9](https://github.com/macite/doubtfire-deploy/commit/198b7f9d0ccad631059ed5e1ad5487604582074b))
* hide summary instead of comment text for groups ([7644cba](https://github.com/macite/doubtfire-deploy/commit/7644cba92f92f5c261501c1907f7f5418538e3a7))
* hide template editor on outcome switch ([a3706e9](https://github.com/macite/doubtfire-deploy/commit/a3706e9394b78edf9ec15030246c98acca9d3852))
* lock ng2-pdf-viewer to 10.2.2 ([2cf6215](https://github.com/macite/doubtfire-deploy/commit/2cf62152524ec728c73aaa23f678bbce9ae6b4d1))
* only get feedback chips if staff ([7f4381e](https://github.com/macite/doubtfire-deploy/commit/7f4381e1179400642821068d1acdba346a2969a2))
* organise outcome and feedback csv functionality ([641f1d9](https://github.com/macite/doubtfire-deploy/commit/641f1d9f75177d48b3911c300e23c901e0a603e1))
* prevent saving empty items ([0eed547](https://github.com/macite/doubtfire-deploy/commit/0eed5477940db511cee09bbdb7ccb0adde57cbbf))
* refine feedback editor ([f410cfe](https://github.com/macite/doubtfire-deploy/commit/f410cfe47b0c242f1a164c6345bc4d29f5659f6a))
* refresh context when changing task defs ([c078bcf](https://github.com/macite/doubtfire-deploy/commit/c078bcf40198c5495d4c94354fab411d3e0ee934))
* remove duplicate alert ([955d0a1](https://github.com/macite/doubtfire-deploy/commit/955d0a17ae23be77954145ba189ac8bb0aa90da0))
* remove glo outcome specific csv buttons ([579c491](https://github.com/macite/doubtfire-deploy/commit/579c49170808a6fcca1bfd67f0923f0339255463))
* remove selected outcomes from dropdown ([5494384](https://github.com/macite/doubtfire-deploy/commit/5494384f1a4becf462dd031e89fae2734ed46e55))
* reply to position and wrapping ([e065c46](https://github.com/macite/doubtfire-deploy/commit/e065c46c3fe6689a7b295a3f91a576eabc11f7bd))
* reset template table for new outcome ([7585c1c](https://github.com/macite/doubtfire-deploy/commit/7585c1c60ca8fe168084ec3d857aec4856bfb0db))
* save connected outcomes ([eb3cf6d](https://github.com/macite/doubtfire-deploy/commit/eb3cf6daf99b893642336efb48ed58bc9c8b8207))
* save linked outcomes upon selection ([07f103d](https://github.com/macite/doubtfire-deploy/commit/07f103de46defa2a78f5d7c43030e67255c0d5fe))
* save to proper cache and clean up ([80edff2](https://github.com/macite/doubtfire-deploy/commit/80edff2ef04137b3d38ccdd252788cfb40f458f0))
* show description for connected outcome selection ([0f2c164](https://github.com/macite/doubtfire-deploy/commit/0f2c164579491298b81849cc110301229f2ca5af))
* show picker above composer and below comments ([ef524f1](https://github.com/macite/doubtfire-deploy/commit/ef524f1b048b3bfe1781307a34e1a5fe364943a4))
* show proper selected outcome or template ([0ac3881](https://github.com/macite/doubtfire-deploy/commit/0ac3881e7f6d0f5b7ddeb85e5e8f9e6835c5dba6))
* support hot reloading on windows ([247330e](https://github.com/macite/doubtfire-deploy/commit/247330e46d74186519dbcbbef8378b508eaca83f))
* support windows build ([3594528](https://github.com/macite/doubtfire-deploy/commit/35945288c73052afd28209a7381335af2b14ba10))
* template editor not showing if new ([6cfe379](https://github.com/macite/doubtfire-deploy/commit/6cfe37999fa7f484e1b89f4dbe657b99907adae1))
* tlo csv url ([73588d8](https://github.com/macite/doubtfire-deploy/commit/73588d886118861bbd3e5ae380cddc7baa532dbb))
* update packages ([e5a57f8](https://github.com/macite/doubtfire-deploy/commit/e5a57f8ba3669345a272b308b0c892fdab4843ef))
* upon save update entity in frontend ([a128744](https://github.com/macite/doubtfire-deploy/commit/a1287449b945295ced60e86a21bcaab67ed0f9bd))
* use icon instead of color for template task status ([11a3993](https://github.com/macite/doubtfire-deploy/commit/11a399324ee64af901f44f28de3526cbd7650bac))
* use task status color for recommended button ([174cde0](https://github.com/macite/doubtfire-deploy/commit/174cde0022d0c728d2c6408d40129d6c343aa91d))

### [8.0.37](https://github.com/macite/doubtfire-deploy/compare/v8.0.36...v8.0.37) (2025-03-10)


### Bug Fixes

* ensure overseer download get resources zip ([a1e4d71](https://github.com/macite/doubtfire-deploy/commit/a1e4d71b34733bc53cd2cfa63ee1e70f8f43386f))

### [8.0.36](https://github.com/macite/doubtfire-deploy/compare/v8.0.35...v8.0.36) (2025-03-07)


### Bug Fixes

* overseer image admin in unit and task ([72c89b3](https://github.com/macite/doubtfire-deploy/commit/72c89b30cca426d56c7efbbac34e00fd734fe714))

### [8.0.35](https://github.com/macite/doubtfire-deploy/compare/v8.0.34...v8.0.35) (2025-02-28)


### Bug Fixes

* correct ability to edit teaching periods ([ce37bf2](https://github.com/macite/doubtfire-deploy/commit/ce37bf27689744a6f43be46912be0d14e2cdbc6b))
* ensure an old grade is present in portfolio assessment ([7daacd1](https://github.com/macite/doubtfire-deploy/commit/7daacd1bf0af050aeb6db503d963e574f68b9a94))
* ensure overseer images can be edited ([3479b7a](https://github.com/macite/doubtfire-deploy/commit/3479b7af589b9ba986ddbb7dc8a84fd0be3e66e6))

### [8.0.34](https://github.com/macite/doubtfire-deploy/compare/v8.0.33...v8.0.34) (2025-02-12)


### Bug Fixes

* enhance rollover messages ([48348c8](https://github.com/macite/doubtfire-deploy/commit/48348c8e6a7ffdb4186fe3e6d27fe860076922e1))

### [8.0.33](https://github.com/macite/doubtfire-deploy/compare/v8.0.32...v8.0.33) (2025-01-29)


### Bug Fixes

* nginx conf redirect for spa ([95c0ca9](https://github.com/macite/doubtfire-deploy/commit/95c0ca9384e5a0fe7e522f61146b711b706712c1))

### [8.0.32](https://github.com/macite/doubtfire-deploy/compare/v8.0.31...v8.0.32) (2025-01-29)


### Bug Fixes

* correct issue fetching user from cookie ([0d63775](https://github.com/macite/doubtfire-deploy/commit/0d63775339dcbb648d7c8702b1c3428b8622a704))

### [8.0.31](https://github.com/macite/doubtfire-deploy/compare/v8.0.30...v8.0.31) (2025-01-28)


### Bug Fixes

* ensure test attempt work for staff students ([06bfa71](https://github.com/macite/doubtfire-deploy/commit/06bfa714d0b54938231004a29ae11e68fe515d80))
* serve index.html for unknown paths ([d07ad26](https://github.com/macite/doubtfire-deploy/commit/d07ad26bd7e7bd8ba7c7877a1208a8f82958c72b))

### [8.0.30](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.29...v8.0.30) (2025-01-22)


### Features

* add ability to collect d2l org and grade object ids ([93fd614](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93fd6144c798fd302204728a6c2dd43f74d7bf91))
* add ability to trigger d2l grade transfer ([fd0cc07](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd0cc0737682e9aa02af14f858c8a5f5f27f22e7))
* add success page for oauth callback ([921406e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/921406ed595c7a74cb750bc87d49fac0337bdb8a))
* check if d2l results available ([2460c88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2460c88af08740f8626ed71d8851a75af095a03d))
* d2l integration checks settings ([0a61df5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a61df53c9fc187b7462e8564a19641ac1693cf0))
* switch to html5 mode ([9d017fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9d017fbfaa1d5bae7f43da37ec7ae43e1dfafa8f))


### Bug Fixes

* ensure standard error propagate to the ui ([fd056db](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd056db47631087d5ef29223bd3dc9037c4b10dd))
* report better errors during file downloads ([cf87d68](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cf87d68ea3a5433a073ae6db413f8c1f825ada80))

### [8.0.29](https://github.com/macite/doubtfire-deploy/compare/v8.0.28...v8.0.29) (2024-10-25)


### Features

* add support for the view language ([151ca04](https://github.com/macite/doubtfire-deploy/commit/151ca04ca8da9059890d7846293bf34ae67f05c5))


### Bug Fixes

* correct task scroll into view ([7984b39](https://github.com/macite/doubtfire-deploy/commit/7984b393752381e0a219dbbdafc0e7b44c3fcdb3))

### [8.0.27](https://github.com/macite/doubtfire-deploy/compare/v8.0.26...v8.0.27) (2024-08-09)


### Bug Fixes

* encode . in the username in scorm player ([1ec1754](https://github.com/macite/doubtfire-deploy/commit/1ec175419ab3ef80f22ac8a6384f6ed40a17c217))

### [8.0.26](https://github.com/macite/doubtfire-deploy/compare/v8.0.25...v8.0.26) (2024-08-09)


### Bug Fixes

* register service names in state resolve functions ([64e41f4](https://github.com/macite/doubtfire-deploy/commit/64e41f4aedcf519a2786d7fe4929900f86731896))

### [8.0.25](https://github.com/macite/doubtfire-deploy/compare/v8.0.24...v8.0.25) (2024-08-09)


### Bug Fixes

* adjust shortcuts and unregister on inbox destroy ([8a2ce3b](https://github.com/macite/doubtfire-deploy/commit/8a2ce3bfe32d99be1bc0667ca1aba55d36f987d2))
* switch to control shift ([a0c1185](https://github.com/macite/doubtfire-deploy/commit/a0c1185bf4af3acb8f58c97cc27021c952861603))

### [8.0.24](https://github.com/macite/doubtfire-deploy/compare/v8.0.23...v8.0.24) (2024-08-09)


### Features

* add ability to preview scorm test ([7ffbea9](https://github.com/macite/doubtfire-deploy/commit/7ffbea9f56c393d44571c18f30735e090701b554))
* add new Numbas Feature ([6f1ac4e](https://github.com/macite/doubtfire-deploy/commit/6f1ac4e4c1a78115c426838bce350bce286e44f0))
* add new Numbas Feature ([8eba913](https://github.com/macite/doubtfire-deploy/commit/8eba913ec4462e1c252a8a698b4b6de67c4ec25f))
* add numbas component ([7c1734b](https://github.com/macite/doubtfire-deploy/commit/7c1734b137ac369b3b605b38749c845df38b9a78))
* add Numbas config options to task def service keys ([ff28e48](https://github.com/macite/doubtfire-deploy/commit/ff28e4802b86dc22be339cc196ef82ade67934f7))
* add Numbas test attempt model ([097df79](https://github.com/macite/doubtfire-deploy/commit/097df7960d34a8c905ee495b8c6c8b8843e43b36))
* add Numbas test section on ready for feedback ([e61295c](https://github.com/macite/doubtfire-deploy/commit/e61295c50006dbc89cfc0639bb3c68a09a3cda9d))
* add Numbas test upload section and reorder editor sections ([edbd536](https://github.com/macite/doubtfire-deploy/commit/edbd536e73ace8b6b4cced1481c809fd36524dce))
* add Numbas upload component and related functions to task-definition model ([4ecaee8](https://github.com/macite/doubtfire-deploy/commit/4ecaee8ad1c0caed9a5d848066a173000989f79b))
* add test attempt service ([a576f48](https://github.com/macite/doubtfire-deploy/commit/a576f484bc434728eab9632c022bccf1ed26cb01))
* add test attempt service and minor numbas related changes ([0652b56](https://github.com/macite/doubtfire-deploy/commit/0652b56f69eb850c2dfb43be54d07beb4c4eb469))
* added numbas-lms service code ([471d344](https://github.com/macite/doubtfire-deploy/commit/471d34486f2582e95aac84469187f087277cc079))
* allow changing scorm review config and add minor UI changes ([fc023af](https://github.com/macite/doubtfire-deploy/commit/fc023af462656e3557e2970f211fa4d59ee1e3d5))
* change Numbas time delay config to enable incremental delays ([0afa719](https://github.com/macite/doubtfire-deploy/commit/0afa7197293c90a154c1716db91ecadae3677d53))
* disable attempt button if passed and add button to review latest attempt in card ([703563c](https://github.com/macite/doubtfire-deploy/commit/703563c86253c60ad30d451ee2d8e0fa7ebbfabb))
* display numbas task comments ([48a31da](https://github.com/macite/doubtfire-deploy/commit/48a31da1442f1e14f497c614053d9002c9f2631b))
* enable reviewing, passing, deleting test attempts and add test attempt model and service ([561b924](https://github.com/macite/doubtfire-deploy/commit/561b9241c2f44fd69d3f09c656a025f514bbaf3a))
* enable students to request extra scorm attempt ([d904ffd](https://github.com/macite/doubtfire-deploy/commit/d904ffd6fd674f6e61894d517f5aa147d1db6d29))
* get unique token for scorm asset retrieval ([8fe2f9e](https://github.com/macite/doubtfire-deploy/commit/8fe2f9e9ca60c02e55c24d0f2bb3eb6dbea8217c))
* implement numbas test data upload in task definition service ([2c7dab5](https://github.com/macite/doubtfire-deploy/commit/2c7dab555fc9a226b980a8dae96f5738bf517b1b))
* insert Numbas test rules options in the task editor ([7e52ad5](https://github.com/macite/doubtfire-deploy/commit/7e52ad5e5759291d7d61805070ec482eb49c90be))
* numbas-test-numbas-service ([cee13b7](https://github.com/macite/doubtfire-deploy/commit/cee13b727b35f804fc16070885f0e57c422c9982))
* prevent uploading files until scorm passed ([ec86e4e](https://github.com/macite/doubtfire-deploy/commit/ec86e4eca8e9c50ebdaf54c34c302da88dd44b31))
* show banner based on scorm success status ([db16172](https://github.com/macite/doubtfire-deploy/commit/db161721fab1359694c44d8df7237cd01892938b))
* show launch button on ready for feedback if Numbas test is enabled for the task ([17af5b7](https://github.com/macite/doubtfire-deploy/commit/17af5b7fe9e1fbc8e5f18e2fece6e029b017408c))
* use confirmation modal when passing or deleting test attempts ([3fb25bb](https://github.com/macite/doubtfire-deploy/commit/3fb25bb373acab837a3ef787620dd654bfd6803f))


### Bug Fixes

* add accepted Numbas file types ([bcaa8af](https://github.com/macite/doubtfire-deploy/commit/bcaa8af150aaf68b5cf5fb07ad9cb72037212d5d))
* add auth headers to scorm adapter xhr requests ([97e1ea1](https://github.com/macite/doubtfire-deploy/commit/97e1ea187b769a51ebb66b82d76f21193bb29386))
* adjusted edit profile accidental change ([316abc7](https://github.com/macite/doubtfire-deploy/commit/316abc775eeba6ca846c7c742bc88bec61d05a5e))
* change success status descriptions ([20da042](https://github.com/macite/doubtfire-deploy/commit/20da0423450fe3b9b8006660bf6f5e06670f520c))
* delete comment as well as test attempt ([b6887e8](https://github.com/macite/doubtfire-deploy/commit/b6887e85b7a06b166519924dd682ef57650a4e32))
* disable launch scorm test button if user is staff ([9bc48b0](https://github.com/macite/doubtfire-deploy/commit/9bc48b03905c0a839d78ea13be9817ca73ba54cf))
* ensure counters are incremented after object creation ([2b1dcfc](https://github.com/macite/doubtfire-deploy/commit/2b1dcfc717eb770dd623c62ac99d8d961d1c3124))
* ensure datamodel is updated on termination ([2ac487f](https://github.com/macite/doubtfire-deploy/commit/2ac487f13c3743f2b5b805521964bdcbca7cdc15))
* ensure scorm frame loads when src is available ([6ae4295](https://github.com/macite/doubtfire-deploy/commit/6ae42954162996acf145cef211981153381ff49d))
* hide config options if numbas test is disabled ([0b15b1c](https://github.com/macite/doubtfire-deploy/commit/0b15b1c38b8f09a30f53bb42dccd1971109bce01))
* indicate task def has scorm data when zip is uploaded ([4b983ba](https://github.com/macite/doubtfire-deploy/commit/4b983bae1f522013f750b8c36d5e1a52624abbbc))
* initialise SCORM API wrapper before iframe loads ([5d0606c](https://github.com/macite/doubtfire-deploy/commit/5d0606c56eaeb929d5873cae7038ce729581512c))
* integrate Numbas services well with the existing system ([d47b8ed](https://github.com/macite/doubtfire-deploy/commit/d47b8edc745660801984346c4fa67d6bb371f4cb))
* marking shortcuts no longer conflict with common browser shortcuts ([ec7524a](https://github.com/macite/doubtfire-deploy/commit/ec7524aaae040794de76521363c2d885a0425db0))
* remove attempt number field ([f0ff40b](https://github.com/macite/doubtfire-deploy/commit/f0ff40bfd7e86b904adae94bf8cbe5d56371e011))
* remove saved scorm token and always get ([c8fc702](https://github.com/macite/doubtfire-deploy/commit/c8fc702bde6f1c448fc585042e5265625552bae8))
* retrieve test attempt data correctly ([2810ce6](https://github.com/macite/doubtfire-deploy/commit/2810ce65d423a137600d621a98bf27dbc221921c))
* send task id with numbas completed attempt data ([e46214d](https://github.com/macite/doubtfire-deploy/commit/e46214dd59d86014bb04d1c31f3a3bf21240e32b))
* show correct attempts left and allow tutor to review attempt always ([58c24c3](https://github.com/macite/doubtfire-deploy/commit/58c24c3a6760af168a918bc099e755f475eac5f0))
* show correct Numbas test from the task def with all assets loaded ([bee0a0b](https://github.com/macite/doubtfire-deploy/commit/bee0a0bb1eb905c964caf7888419effe70553520))
* show delete and download buttons in editor when Numbas test exists ([821feb9](https://github.com/macite/doubtfire-deploy/commit/821feb93a8a40d095ef4f50adedbfd9216278fa9))
* show Numbas button component and modify iframe request ([c9c2fbe](https://github.com/macite/doubtfire-deploy/commit/c9c2fbe10db156512946355f3cabfe54461f0eba))
* show Numbas iframe on top of other elements ([f53befd](https://github.com/macite/doubtfire-deploy/commit/f53befd82b52bba24bc8c593a9266c11f9155d32))
* show previously configured Numbas attempt limit ([56e1a5d](https://github.com/macite/doubtfire-deploy/commit/56e1a5de44ee275f9544b77909b7472f1020c2c3))
* update numbas api path ([3df59dc](https://github.com/macite/doubtfire-deploy/commit/3df59dcc58f021ef16d81938d1d05473818bc75e))
* use modal for Numbas and enable authentication ([64b1bfb](https://github.com/macite/doubtfire-deploy/commit/64b1bfb2918993e58a6659948d9621fc7d0b8ba4))
* use nullish coalescing when retrieving data from the datamodel ([226d919](https://github.com/macite/doubtfire-deploy/commit/226d9193251fb675c92bec8265508477857a4ec9))

### [8.0.28](https://github.com/macite/doubtfire-deploy/compare/v8.0.23...v8.0.28) (2024-09-05)


### Features

* add support for the view language ([b4b3654](https://github.com/macite/doubtfire-deploy/commit/b4b36541943232f7df3ee4888bf4ca46c4c04018))

### [8.0.23](https://github.com/macite/doubtfire-deploy/compare/v8.0.22...v8.0.23) (2024-08-02)


### Features

* allow pdf download and switch to native viewer ([16ac9c8](https://github.com/macite/doubtfire-deploy/commit/16ac9c8bc488607025ee95dbb4b41134a5346b00))


### Bug Fixes

* ensure overseer menu only shows when active for task ([c04e9fe](https://github.com/macite/doubtfire-deploy/commit/c04e9fe3a824e316a632b3f7b53b08887e57c831))

### [8.0.22](https://github.com/macite/doubtfire-deploy/compare/v8.0.21...v8.0.22) (2024-07-26)


### Bug Fixes

* correct duplicate shortcut registration ([dca03a4](https://github.com/macite/doubtfire-deploy/commit/dca03a41f502947136e301e51242570169826dd9))

### [8.0.21](https://github.com/macite/doubtfire-deploy/compare/v8.0.20...v8.0.21) (2024-07-24)


### Bug Fixes

* ensure groups can be locked ([b671065](https://github.com/macite/doubtfire-deploy/commit/b67106589b71660bdfe01151deb68d3092b9091f))

### [8.0.20](https://github.com/macite/doubtfire-deploy/compare/v8.0.19...v8.0.20) (2024-07-15)


### Bug Fixes

* ensure turn it in eula is accessible by all ([3d44c11](https://github.com/macite/doubtfire-deploy/commit/3d44c115b498366b80e5b8b99ccd3eaa660ff613))

### [8.0.19](https://github.com/macite/doubtfire-deploy/compare/v8.0.18...v8.0.19) (2024-07-10)


### Features

* add ability to minimise task details in task viewer ([e904640](https://github.com/macite/doubtfire-deploy/commit/e9046400e827481e09492bcb458b00b4e3aca347))


### Bug Fixes

* ensure pdf is visible in task viewer mobile/narrow ([f5388e4](https://github.com/macite/doubtfire-deploy/commit/f5388e45715597f0c92f252f721cf274bb8de0d5))
* task def editor so save is not over fields and header visible for task being edited ([22a2616](https://github.com/macite/doubtfire-deploy/commit/22a26165c9f2ef634b3e79d1e5d5d6b74e6f2731))

### [8.0.18](https://github.com/macite/doubtfire-deploy/compare/v8.0.17...v8.0.18) (2024-07-03)


### Features

* add ability to set unit code on import from rollover ([d47d105](https://github.com/macite/doubtfire-deploy/commit/d47d10561bd7bfad495f878ebb0bab399ce144b7))

### [8.0.17](https://github.com/macite/doubtfire-deploy/compare/v8.0.16...v8.0.17) (2024-07-01)


### Bug Fixes

* correct broken template in activities list ([4d81fa1](https://github.com/macite/doubtfire-deploy/commit/4d81fa1fabb07e40d0d42068f23b8e756f4cdf4b))
* correct campus list templates ([1795895](https://github.com/macite/doubtfire-deploy/commit/17958955f65bab2b268826f2a7e19f311071615b))
* switch date formats to date-fns ([2394efb](https://github.com/macite/doubtfire-deploy/commit/2394efb07c03da18fb8114d87b0c89e68bf7fd2d))

### [8.0.16](https://github.com/macite/doubtfire-deploy/compare/v8.0.15...v8.0.16) (2024-06-28)


### Bug Fixes

* ensure drop works on task resource upload in windows ([f0505d7](https://github.com/macite/doubtfire-deploy/commit/f0505d7b62b97f1b821b19b1c4178973503789da))

### [8.0.15](https://github.com/macite/doubtfire-deploy/compare/v8.0.14...v8.0.15) (2024-06-28)


### Bug Fixes

* ensure zip uploads work on windows ([1857bdc](https://github.com/macite/doubtfire-deploy/commit/1857bdc708c81dc39d467f42c9e316a8664dc080))

### [8.0.14](https://github.com/macite/doubtfire-deploy/compare/v8.0.13...v8.0.14) (2024-06-27)


### Bug Fixes

* ensure unit import allows unit code change ([01013d3](https://github.com/macite/doubtfire-deploy/commit/01013d3d16ab5b704acc589d34975693030def0b))
* ensure unit load sets main convenor user in all cases ([4c96624](https://github.com/macite/doubtfire-deploy/commit/4c966245d270af46107aae94bdd38e84b2188b65))

### [8.0.13](https://github.com/macite/doubtfire-deploy/compare/v8.0.12...v8.0.13) (2024-06-27)


### Bug Fixes

* update discuss text to promote use ([7b5d35c](https://github.com/macite/doubtfire-deploy/commit/7b5d35c89a577d0408a51d8390400f44615591eb))

### [8.0.12](https://github.com/macite/doubtfire-deploy/compare/v8.0.11...v8.0.12) (2024-06-25)


### Bug Fixes

* ensure null fields will not break in entity mapping ([32046e8](https://github.com/macite/doubtfire-deploy/commit/32046e89eaaf2a9b36e88f078a7b695b1506886d))
* reinstate unit import for teaching period ([991230f](https://github.com/macite/doubtfire-deploy/commit/991230f7b527957116263b6abaa588ed43d3a787))

### [8.0.11](https://github.com/macite/doubtfire-deploy/compare/v8.0.10...v8.0.11) (2024-06-24)


### Bug Fixes

* ensure turn it in only appears to task editor when enabled ([3a81688](https://github.com/macite/doubtfire-deploy/commit/3a81688904159c8c9e3efdde8f3605aa5677630f))
* task date picker allows direct entry ([2f91e8f](https://github.com/macite/doubtfire-deploy/commit/2f91e8fbba7902e1e22871cc82c87f4ff797b058))

### [7.0.24](https://github.com/macite/doubtfire-deploy/compare/v7.0.23...v7.0.24) (2024-06-05)


### Bug Fixes

* ensure download blob supports 206 responses ([6445f9f](https://github.com/macite/doubtfire-deploy/commit/6445f9f998db70fbe9b9abf723dc17fd298b5d2f))

### [8.0.10](https://github.com/macite/doubtfire-deploy/compare/v7.0.23...v8.0.10) (2024-06-21)


### Bug Fixes

* ensure loading screen removed in sign in component ([729c438](https://github.com/macite/doubtfire-deploy/commit/729c438f7f6a988f5ff2fa4035493b5cae1c98f7))
* ensure portfolio can get grades from strings ([fd916b9](https://github.com/macite/doubtfire-deploy/commit/fd916b94e9012c0909c5880f377f93d326c18e4d))
* ensure portfolio only shown when it exists ([ce970f5](https://github.com/macite/doubtfire-deploy/commit/ce970f5fdc4f42708edc71c98dc9d869056e9e2c))
* ensure tii open report alerts errors ([c5dd45c](https://github.com/macite/doubtfire-deploy/commit/c5dd45c57fd34e8373f11d065a0cd08edef0a794))
* fix pdf viewer for portfolios ([da376b9](https://github.com/macite/doubtfire-deploy/commit/da376b9bc7905aadeb4d234cbb4f595e4c4424a1))
* grade icon for portfolio page ([aab1b9c](https://github.com/macite/doubtfire-deploy/commit/aab1b9c3e7365cdf7dd64d767fdb6e5a9a2436a3))
* show burndown and pie chart on portfolio page ([e70f4c7](https://github.com/macite/doubtfire-deploy/commit/e70f4c7cd1395eaab942ee389788f75f92e985c9))

### [8.0.9](https://github.com/macite/doubtfire-deploy/compare/v7.0.22...v8.0.9) (2024-05-31)


### Bug Fixes

* comment out fix and complete hotkeys temporarily ([c1f623d](https://github.com/macite/doubtfire-deploy/commit/c1f623d17432f3563366ef32fc3da3b54dbef0b7))

### [8.0.8](https://github.com/macite/doubtfire-deploy/compare/v8.0.7...v8.0.8) (2024-05-30)


### Features

* added percentage to tooltip when hovering student's task progress ([69ed613](https://github.com/macite/doubtfire-deploy/commit/69ed61380bd7681d4496cb109e628111873b6e82))


### Bug Fixes

* change from hiding element to not loading ([414da65](https://github.com/macite/doubtfire-deploy/commit/414da65fcef9b10367f53112239a60e1b271d475))
* change grade values, change grade display ([081c35b](https://github.com/macite/doubtfire-deploy/commit/081c35ba0fbc7ab4ddb2fba3c58892d0e66f325c))
* fix task inbox shortcuts ([9bc949f](https://github.com/macite/doubtfire-deploy/commit/9bc949fd6dcb71ea165e89de9a4ec9d9347e6562))
* inbox search box width ([02a99a8](https://github.com/macite/doubtfire-deploy/commit/02a99a8f71033014b26260d3b0dbfca075ca7273))
* remove pdf viewer on task view when no sheet ([f3e973d](https://github.com/macite/doubtfire-deploy/commit/f3e973dacc5b079ab58da239194d802c5586ca07))
* revert index changes, html changes for grade ([8f41cd1](https://github.com/macite/doubtfire-deploy/commit/8f41cd1656971963c2035a9249acdde0a257766e))
* task list scrolling ([0088e9e](https://github.com/macite/doubtfire-deploy/commit/0088e9e245dbd326dea4032239b53eee88754179))
* use tailwind classes instead of css styling ([42434a5](https://github.com/macite/doubtfire-deploy/commit/42434a5fd4b866781da5d23ecdb0b9b4369aace1))

### [8.0.7](https://github.com/macite/doubtfire-deploy/compare/v8.0.6...v8.0.7) (2024-05-26)


### Bug Fixes

* add task description editing ([ee0cfbf](https://github.com/macite/doubtfire-deploy/commit/ee0cfbf7ce804a1806ca5810bad138b97703ebfe))

### [8.0.6](https://github.com/macite/doubtfire-deploy/compare/v8.0.5...v8.0.6) (2024-05-25)


### Bug Fixes

* ensure all admin units are fully loaded ([917325e](https://github.com/macite/doubtfire-deploy/commit/917325ed08b89690a7eea0716438673732ba1ec9))

### [8.0.5](https://github.com/macite/doubtfire-deploy/compare/v8.0.4...v8.0.5) (2024-05-25)


### Bug Fixes

* ensure (click) is on button, not mat-icon ([99c717d](https://github.com/macite/doubtfire-deploy/commit/99c717d2333de0975da1b3f282195a0b3577a3f6))

### [8.0.4](https://github.com/macite/doubtfire-deploy/compare/v8.0.3...v8.0.4) (2024-05-25)


### Bug Fixes

* fix various issues with admin unit list ([3720666](https://github.com/macite/doubtfire-deploy/commit/3720666fb4105bac274449eb468ce34e0f68bae7))

### [8.0.3](https://github.com/macite/doubtfire-deploy/compare/v8.0.2...v8.0.3) (2024-05-25)


### Features

* add 4-character abbreviations ([eb62dfc](https://github.com/macite/doubtfire-deploy/commit/eb62dfc90db836870d6c396727fc43c149808e9d))

### [8.0.2](https://github.com/macite/doubtfire-deploy/compare/v8.0.1...v8.0.2) (2024-05-25)


### Bug Fixes

* gradeservice bugs ([fd6eb1c](https://github.com/macite/doubtfire-deploy/commit/fd6eb1cd152b72cf297cbd6bd529579858afc543))
* gradeservice bugs ([7545eb9](https://github.com/macite/doubtfire-deploy/commit/7545eb92b9353d99ac8d8d7d89982cdadf9688b1))

### [8.0.1](https://github.com/macite/doubtfire-deploy/compare/v8.0.0...v8.0.1) (2024-05-24)


### Features

* implement live PDF search that updates dynamically as you type ([b9b9945](https://github.com/macite/doubtfire-deploy/commit/b9b9945346d55392e5ee9a6431d85ae92de1bde5))


### Bug Fixes

* fix critical bugs ([356846e](https://github.com/macite/doubtfire-deploy/commit/356846e5c385c484a6034553366965cde95ec78b))
* fix splashscreen ([2692b7f](https://github.com/macite/doubtfire-deploy/commit/2692b7f4a3e1ca2a5bc4df3b82a9dfd4aa2ec68a))

## [8.0.0](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-6...v8.0.0) (2024-05-23)


### Features

* add multi-badge support ([44c1473](https://github.com/macite/doubtfire-deploy/commit/44c1473700a3d7a4a025d68acac5aa61189d8b52))
* add synchronised multi-badge ([f70ebdc](https://github.com/macite/doubtfire-deploy/commit/f70ebdca92a05e5ca350d4062a8dc8efba9fd681))
* add working unit-badge ([dd30247](https://github.com/macite/doubtfire-deploy/commit/dd302478e97228e6bfbfdbee0134abb3eabf2587))
* add working unit-badge ([c7338ff](https://github.com/macite/doubtfire-deploy/commit/c7338ffd88edb457a3443b43ea21706c43231973))
* qol improvements for unit codes ([f7f928e](https://github.com/macite/doubtfire-deploy/commit/f7f928e485448a69b054dca94f07d623f84e328f))
* small fixes to home and unit code ([918e804](https://github.com/macite/doubtfire-deploy/commit/918e8047745b489aae1fafdc67720568dd8d829e))


### Bug Fixes

* add missing imports ([659b52c](https://github.com/macite/doubtfire-deploy/commit/659b52c82a26b9496a3dba81401b5147d05248ae))
* change time exceeded to feedback exceeded ([673619d](https://github.com/macite/doubtfire-deploy/commit/673619d99f177d834fba3643171426092e0d05e0))
* correct task resource upload actions ([5e9c9b1](https://github.com/macite/doubtfire-deploy/commit/5e9c9b1d05d6d6975fd4ba3a3176314ddd7d8514))
* ensure loading state changed after projects and unit roles load ([9171d0c](https://github.com/macite/doubtfire-deploy/commit/9171d0c2c37c17d26f464f6aa0ba7c479851e6eb))
* ensure staff task list checks unit exists ([dbb312d](https://github.com/macite/doubtfire-deploy/commit/dbb312dc3c5c9e2be24161914e8d95e1a5c1bc53))
* ensure unit load updates unit object if it already exists ([e48ffad](https://github.com/macite/doubtfire-deploy/commit/e48ffadf63891212c3e40ab696d54a3935485b08))
* hide overseer settings if automation disabled ([0c08fe3](https://github.com/macite/doubtfire-deploy/commit/0c08fe3e82a78dd1e91fb44ce6008fb5298c46ee))
* slide unit code off left side ([8cd57b5](https://github.com/macite/doubtfire-deploy/commit/8cd57b589812fd59c6da4de02246791fb4410959))
* sort units desc by start date ([9b78856](https://github.com/macite/doubtfire-deploy/commit/9b788561372a3ddf065d3b28e547a2194ef29655))
* zip upload for overseer ([5ad2085](https://github.com/macite/doubtfire-deploy/commit/5ad2085b2d730235f61e7b7c603727d8b6736cf2))

## [8.0.0-6](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-5...v8.0.0-6) (2024-05-13)

## [8.0.0-5](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-4...v8.0.0-5) (2024-05-13)

## [8.0.0-4](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-3...v8.0.0-4) (2024-05-11)


### Features

* add task badge ([b48cd4c](https://github.com/macite/doubtfire-deploy/commit/b48cd4c99333e41c0c1d32531e571d32bb482a81))


### Bug Fixes

* (WIP) fix alert service migration ([3d9f4dc](https://github.com/macite/doubtfire-deploy/commit/3d9f4dc05e7a45884dc383e0f5ed4bdb09b0558d))
* add max length validator and change reason field to text-area ([6227200](https://github.com/macite/doubtfire-deploy/commit/6227200566c3f608c279e92a3f255a7e94148c1d))
* address linter issues in task.ts ([14e9699](https://github.com/macite/doubtfire-deploy/commit/14e9699bdfe336f1e3f3cce3d722c835d58f3cdb))
* copy dist browser to nginx html ([08fa919](https://github.com/macite/doubtfire-deploy/commit/08fa91937e028cb3ee093709e5a31f94da44fc33))
* correct filenames for grotesk fonts ([9bedd81](https://github.com/macite/doubtfire-deploy/commit/9bedd812b12628df9cb32e48cb91a88b5cdf69b1))
* ensure eula state remains visible ([131540c](https://github.com/macite/doubtfire-deploy/commit/131540ca4b934773afd9f72aa2578579048ed6a2))
* ensure unit admin shows all units ([02b7a15](https://github.com/macite/doubtfire-deploy/commit/02b7a15bbbd2306a61e344f995dffb72a3915498))
* fix course progress bar on firefox ([ae5c1e0](https://github.com/macite/doubtfire-deploy/commit/ae5c1e0b5901bae0411cf7bbaa32ee8f340b908a))
* fix incorrect projcets listed in dropdown ([6a7e478](https://github.com/macite/doubtfire-deploy/commit/6a7e4788b522e5af6331a82ed33e9c9137d2ca86))
* fix margin issue on dropdown ([c8145f0](https://github.com/macite/doubtfire-deploy/commit/c8145f0972a03e52377e0203cabb2cf6353db8b3))
* grade and quality point display on task-assessment-card ([7cba502](https://github.com/macite/doubtfire-deploy/commit/7cba502e002143e8255bf0d786551bd270f73f0e))
* indicate mandatory fields in upload-submission-modal ([e8801e2](https://github.com/macite/doubtfire-deploy/commit/e8801e2a64fe15ad423d9017d10e5e23f6e00eda))
* only check grade if it exists ([1c213c5](https://github.com/macite/doubtfire-deploy/commit/1c213c53571f79563e9a071e2dd9645598382522))
* remove unused imports in extension-modal.service ([8081f51](https://github.com/macite/doubtfire-deploy/commit/8081f51b5f28ea511b9f76d026ae63f16153ae2c))
* use tailwindcss classes ([8d7e160](https://github.com/macite/doubtfire-deploy/commit/8d7e160e2d40c42284ee0c1fc85d6d9e01166cda))

## [8.0.0-3](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-2...v8.0.0-3) (2024-05-02)


### Bug Fixes

* reenable eula html fetch ([cda9e52](https://github.com/macite/doubtfire-deploy/commit/cda9e52a259bfaa27e8252f40e579d11d1af280c))

## [8.0.0-2](https://github.com/macite/doubtfire-deploy/compare/v7.0.21...v8.0.0-2) (2024-05-01)


### Features

* accept promela files ([df93a69](https://github.com/macite/doubtfire-deploy/commit/df93a69e45d2d9e41b9cf0802d521a3663d7a36c))
* migrate unit list in all locations ([6651d00](https://github.com/macite/doubtfire-deploy/commit/6651d0011446fdde7179c5173f902ce2e4ea7545))
* remove misleading progress statement ([63e276c](https://github.com/macite/doubtfire-deploy/commit/63e276c041f77d8b401d24a4f49896cfa2095442))


### Bug Fixes

* correct change detection on task def ([55daff2](https://github.com/macite/doubtfire-deploy/commit/55daff234441a242d96de097c2b2912df0c6c9a8))
* correct npm install for dev container image ([5126c3b](https://github.com/macite/doubtfire-deploy/commit/5126c3ba7fed55217e88c54c25dc70595ec4c666))
* ensure npm will force install ([f91751e](https://github.com/macite/doubtfire-deploy/commit/f91751eae788bc3f65d33b610ed80c96d3978974))
* fix firefox-specific bug ([6b6054b](https://github.com/macite/doubtfire-deploy/commit/6b6054bd5c1104a96ccac413a7115009eeba8d2f))
* remove ngClass ([d1d8c72](https://github.com/macite/doubtfire-deploy/commit/d1d8c72ace21551a68bd4d0a8ba88eabb2ebdb9d))
* remove plagiarism checks ([21b02fb](https://github.com/macite/doubtfire-deploy/commit/21b02fb7cc616090f1fb2d26f65b336072f9105b))
* remove the incorrect option from for scrollIntoView() ([9e752fe](https://github.com/macite/doubtfire-deploy/commit/9e752fe9d49df786ceb3e7007cbf0aad57809604))
* remove unused loading from f-units ([c4c38fa](https://github.com/macite/doubtfire-deploy/commit/c4c38fad4fbdfe248e383cf247f949197ad0a047))
* typo ([820c56f](https://github.com/macite/doubtfire-deploy/commit/820c56f3a1bc30b7637b98e6f80b406ca350b5b8))

## [8.0.0-1](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-0...v8.0.0-1) (2024-03-21)


### Bug Fixes

* update deploy dockerfile ([41a5161](https://github.com/macite/doubtfire-deploy/commit/41a5161b356931eafd8e4caf256f311f10bc8bb4))

## [8.0.0-0](https://github.com/macite/doubtfire-deploy/compare/v7.0.18...v8.0.0-0) (2024-03-21)


### Features

* (wip) add similarities notification ([8e4a198](https://github.com/macite/doubtfire-deploy/commit/8e4a198a037de832bbebe96e309c4c8485d076cc))
* add ability to accept tii eula to model ([0106b01](https://github.com/macite/doubtfire-deploy/commit/0106b01ed249139cbe06096f95a36b5d11bcd0ac))
* add ability to accept turn it in eula ([380ad1e](https://github.com/macite/doubtfire-deploy/commit/380ad1e93252f8f928893626b65f4dab01813524))
* add ability to open turnitin viewer ([5248e80](https://github.com/macite/doubtfire-deploy/commit/5248e80622e55b79ce4d7b35f8202ee8099c2dce))
* add ability to update similarity flag ([de005ee](https://github.com/macite/doubtfire-deploy/commit/de005ee98a270998e2175109783cab72b92e36f3))
* add dynamic footer ([3c62fe0](https://github.com/macite/doubtfire-deploy/commit/3c62fe06d009c3b752259f50887c625c98a371cd))
* add empty pdf view to new task dashboard ([9c3cdfb](https://github.com/macite/doubtfire-deploy/commit/9c3cdfbb93711a6ae911ed461651200d8c75db48))
* add file drop component ([c211003](https://github.com/macite/doubtfire-deploy/commit/c211003004ae6c7505158a65ce2006b219920827))
* add footer content ([735c43b](https://github.com/macite/doubtfire-deploy/commit/735c43b5c2df7e8f367310ad92ef716fd5140375))
* add link to student task from inbox ([d4301e0](https://github.com/macite/doubtfire-deploy/commit/d4301e0d1f2f6ec4c563801a7f0d1132884f9989))
* add mobile inbox view ([56ded70](https://github.com/macite/doubtfire-deploy/commit/56ded707e638ae769665a863ce65acffea5a588a))
* add multi-file support to f-upload ([d181969](https://github.com/macite/doubtfire-deploy/commit/d181969198e2b7611e3f0e330577b825e99a248f))
* add new file upload component ([891ab20](https://github.com/macite/doubtfire-deploy/commit/891ab20eb6f1d545ff58d0157fdd9912b9546c9f))
* add new inbox component ([ec0f62c](https://github.com/macite/doubtfire-deploy/commit/ec0f62c488ae3e99e9487ea1ab87f5bb2f1fbed7))
* add new pdf-viewer ([617fbd2](https://github.com/macite/doubtfire-deploy/commit/617fbd24f8424541aeb87b16651f06737b570633))
* add new similarity component ([48ba01c](https://github.com/macite/doubtfire-deploy/commit/48ba01c8d780a04a1f526f89fcd9bc63ef5d4aec))
* add new task assessment card ([ac3b50f](https://github.com/macite/doubtfire-deploy/commit/ac3b50f29b8a2722d09ad94a2f82bb54c1c32da7))
* add new task dashboard component ([dc841f9](https://github.com/macite/doubtfire-deploy/commit/dc841f9e7af811a3a56a0c21fd3b3968ec7aead9))
* add new task due card ([3ade5ea](https://github.com/macite/doubtfire-deploy/commit/3ade5ea34eb3c2c756d7df0f7a6c250fa50290bb))
* add new task due card content ([c43ea3e](https://github.com/macite/doubtfire-deploy/commit/c43ea3e27abdf253596bfedd5112f5ef7a7b929d))
* add new task submission card ([6d27690](https://github.com/macite/doubtfire-deploy/commit/6d2769029413f84b73c7c825d16e9a3366142177))
* add pdf search and zoom ([f83ce57](https://github.com/macite/doubtfire-deploy/commit/f83ce570e80dc20d118288c6d32c2d2a9ca263b5))
* add resizable inbox panels ([4920e31](https://github.com/macite/doubtfire-deploy/commit/4920e31ce366c3dfb4340ab4da159b176381cf49))
* add resizable panels to inbox ([5abda03](https://github.com/macite/doubtfire-deploy/commit/5abda039af5b2d3b5e2589c4864b2e1715c5e8c0))
* add rest of layout to footer ([3b9de7c](https://github.com/macite/doubtfire-deploy/commit/3b9de7cc6d923a0e6431524f2967b5e3bc360a6f))
* add selected task sheet url ([00a7fb5](https://github.com/macite/doubtfire-deploy/commit/00a7fb516d362d3725b915d012878a9ccf8ef009))
* add selectedTask service ([02aa41a](https://github.com/macite/doubtfire-deploy/commit/02aa41a34232359d1366d841d1236a068a837ae5))
* add similarities staff dashboard switch ([1ec0b72](https://github.com/macite/doubtfire-deploy/commit/1ec0b72c26cc27bd4d17376af5b47650d28bbc10))
* add similarity flags to view ([8c7975c](https://github.com/macite/doubtfire-deploy/commit/8c7975cadd14e6d3390cfa9917983cd01498a69c))
* add simple project progress bar ([73fda77](https://github.com/macite/doubtfire-deploy/commit/73fda776ee36c6574c1ddc0dc09b958d61de3000))
* add start of new similarity view ([a1e51b6](https://github.com/macite/doubtfire-deploy/commit/a1e51b6bc7030086a1d7a4d715f23b3e76f7ddb3))
* add task plagairism warning on inbox ([6bd8620](https://github.com/macite/doubtfire-deploy/commit/6bd8620f5473db4517e38fd0487ab5876f921a36))
* add teaching period remove break function ([90c6a37](https://github.com/macite/doubtfire-deploy/commit/90c6a3730f84da9e64abec676bcdf66c10b7fc60))
* add tii action log ([96d982d](https://github.com/macite/doubtfire-deploy/commit/96d982d5fb945bdbf9ea8b6d534a5dd18ab64ad7))
* add unselected user icon badge in inbox ([794697b](https://github.com/macite/doubtfire-deploy/commit/794697b53d6ee81f57b37b173d03a0688c6993b5))
* complete mobile task inbox view ([00a4b3f](https://github.com/macite/doubtfire-deploy/commit/00a4b3f1e8f52364a83b6affae34295da4a7af34))
* disable hover on task inbox for mobile ([a59fd01](https://github.com/macite/doubtfire-deploy/commit/a59fd0153de8b1f9e9b9022d0f6df1032c92f8d1))
* downgrade task due card ([c342ac2](https://github.com/macite/doubtfire-deploy/commit/c342ac2e3cc4213c2b92499bc4a191485184af37))
* enhance task search with similarity flags ([65ad918](https://github.com/macite/doubtfire-deploy/commit/65ad91842882e76379033350f90b966d874c6ba4))
* enhance ui/ux of task inbox screen ([6b275c3](https://github.com/macite/doubtfire-deploy/commit/6b275c3cd5d575a399e901d52a62808238c6d0e4))
* expand new file uplaoder ([11d798d](https://github.com/macite/doubtfire-deploy/commit/11d798d6a6e5eca4555a7d141e1d11d2a862fcfe))
* finish new alerts service ([3beb059](https://github.com/macite/doubtfire-deploy/commit/3beb05987e605c9f4270fc0d7bdd95f82bf64007))
* make all datetime in aus format ([7a0f749](https://github.com/macite/doubtfire-deploy/commit/7a0f749a4328a44c1ffb5692017dfa39a061e1d5))
* migrate new unit dialog ([0a2a1e9](https://github.com/macite/doubtfire-deploy/commit/0a2a1e9baca6b0553730c1a939b246bf1be178a3))
* minor improvements to file-drop ([73139be](https://github.com/macite/doubtfire-deploy/commit/73139be83449f50036eedb3520ed2d8daa5da09c))
* new footer component ([c3b4c18](https://github.com/macite/doubtfire-deploy/commit/c3b4c182921079d6ebc0851ec7e6515e65f1c15b))
* new grade service ([31073e1](https://github.com/macite/doubtfire-deploy/commit/31073e1dbe963c1e0f2c84139a2c3f746cc31bbb))
* new student user badge ([97c84d3](https://github.com/macite/doubtfire-deploy/commit/97c84d3016b0e322d54062fae0d46da112146d5d))
* new task status card ([78218cf](https://github.com/macite/doubtfire-deploy/commit/78218cf6d45f5cac50203f96109d27400fa37686))
* only download similarity resource on view ([563d102](https://github.com/macite/doubtfire-deploy/commit/563d1024ee7023e4228a9ceef9f556e48e7127d1))
* progress redesigned inbox ([f1b672b](https://github.com/macite/doubtfire-deploy/commit/f1b672b7495a9086abb88f5e1991cb4c4f7b60c1))
* register new inbox component ([3d79baa](https://github.com/macite/doubtfire-deploy/commit/3d79baae505e44c401179ae34de4804e8d90b7ba))
* show TII accepted status in profile ([7b5c3e2](https://github.com/macite/doubtfire-deploy/commit/7b5c3e2c0fe9fcc30f9fffc73d9a942714db7cb2))
* small change to task view ([f640920](https://github.com/macite/doubtfire-deploy/commit/f6409201e9d4af4f075b4db8559fc1e26f4a374f))
* small changes to user table ([18957ac](https://github.com/macite/doubtfire-deploy/commit/18957acfc700e941ebb161d9ddb8f5e1ebe1beff))
* trigger window resize when pdf loads ([044c170](https://github.com/macite/doubtfire-deploy/commit/044c170ebe05e7e3a368df2e8041884d2e23c752))
* update file viewer to use file download and blobs ([8751123](https://github.com/macite/doubtfire-deploy/commit/87511232ca384a355ddfc5eb396186babd676f92))
* wip add file uploader component ([48c73f5](https://github.com/macite/doubtfire-deploy/commit/48c73f547892ae3ce12fdac416bf93c3a2c72006))


### Bug Fixes

* add activeUntil date mapping to tps ([2cae20a](https://github.com/macite/doubtfire-deploy/commit/2cae20a6b3fa3e5ea8a001ffa40a87263c438b68))
* add arbitrary task argument to `togglePin` in task inbox ([6e1784f](https://github.com/macite/doubtfire-deploy/commit/6e1784ff52a745330e57f2ccc2a55b3206d535d0))
* add seperator to naviation on mobile ([fc4f052](https://github.com/macite/doubtfire-deploy/commit/fc4f0527b144fd8f3b6e98b335e629f85fe1bb3b))
* add the correct enterkeyhint to the comment composer ([569db05](https://github.com/macite/doubtfire-deploy/commit/569db059fc9786363b1b62d7be72e44f711faba3))
* add unloaded state to progressbar ([2c3a28e](https://github.com/macite/doubtfire-deploy/commit/2c3a28e9718879f55596221517db35bda8c09450))
* adjust due card layout ([0360a6e](https://github.com/macite/doubtfire-deploy/commit/0360a6e0868e995d7ba5c9091be556dad4bfd474))
* always display shortened task name in header ([a05c8ff](https://github.com/macite/doubtfire-deploy/commit/a05c8ffd9aef9c865f72458157b465f9de1e07f3))
* center pins along items in new task inbox ([6b3c0d2](https://github.com/macite/doubtfire-deploy/commit/6b3c0d2b1d5541fe36c6fbd03dfc752f43d03e18))
* center placeholder text in task inbox search bar & reduce padding on far-right ([ffec9b6](https://github.com/macite/doubtfire-deploy/commit/ffec9b6f4bfc9d2aee6aa762c41bcce1ed1823ba))
* center student and task name on bottom left screen ([e986199](https://github.com/macite/doubtfire-deploy/commit/e9861992e9e5a40076973a2215bcc919c1777b5d))
* center view all units button on home page ([9807dfd](https://github.com/macite/doubtfire-deploy/commit/9807dfd1f18e1efc9f882a67ef99f1d198a03ff7))
* centering of Administration icons on home page ([1043f74](https://github.com/macite/doubtfire-deploy/commit/1043f74e2ca5d23cad8c4d890a202b20ddb4bc37))
* change display name of student on bottom left screen from being nickname to full name ([5fe7790](https://github.com/macite/doubtfire-deploy/commit/5fe7790e23aec709f8be5a444bf84ebdf77c9ce5))
* change shown name on messages in chat to be student's full name ([93636c4](https://github.com/macite/doubtfire-deploy/commit/93636c400c1850e20320a57be010347541c5137c))
* chatbox spacing, placement of messages <> photos, distance between message & name ([dd9cb2a](https://github.com/macite/doubtfire-deploy/commit/dd9cb2ab3bdde886c2f297d8044986427febd366))
* ensure accepted TII eula details are retained ([e60ae54](https://github.com/macite/doubtfire-deploy/commit/e60ae547121f33edd7cc8d8c5d4afd27a1f90e8c))
* ensure blobs are freed on destroy ([ee017eb](https://github.com/macite/doubtfire-deploy/commit/ee017eb00a506c81a108ce6dec52f7f91064d350))
* ensure font is set to roboto ([a6ff4ce](https://github.com/macite/doubtfire-deploy/commit/a6ff4cee9794e37a208af28d7d085182441fa555))
* ensure loadedUnitRoles is public in global ([b92159f](https://github.com/macite/doubtfire-deploy/commit/b92159ff33cf9537c0ccec50d57a54636315bec4))
* ensure logout in timeout always signs out ([3380075](https://github.com/macite/doubtfire-deploy/commit/33800759083156682014f0f63bc83a0283ae96fa))
* ensure mat menu icons have correct tags ([f971ad1](https://github.com/macite/doubtfire-deploy/commit/f971ad1cf7fa56de0f4e97e9533a0567db897da4))
* ensure only staff need to accept turn it in EULA ([029c40b](https://github.com/macite/doubtfire-deploy/commit/029c40b556bb1709e75547615b2d1a1109997a74))
* ensure pdf actions loads after pdf loaded ([0425c54](https://github.com/macite/doubtfire-deploy/commit/0425c5465a678509e1a8d719fef39975c4d8e9e5))
* ensure similarities without files still view ([5794e2f](https://github.com/macite/doubtfire-deploy/commit/5794e2fb345328396517a7d2f945cfabb1c37173))
* ensure task pdf viewer works ([d3d1bf8](https://github.com/macite/doubtfire-deploy/commit/d3d1bf8564c6e6134130b44df90bef42430f4654))
* ensure task submission status updated on init ([ca77c92](https://github.com/macite/doubtfire-deploy/commit/ca77c92d251bf4087964886579de642f6f300b9a))
* ensure that timeout state not re-routed ([c16ee90](https://github.com/macite/doubtfire-deploy/commit/c16ee90c2c372ea1889d3470e2be510aefd2245f))
* ensure welcome page still can go to timeout ([5253f2e](https://github.com/macite/doubtfire-deploy/commit/5253f2eb6fce1de1b6df585589f1cc2594ac87a8))
* excessive spacing below unit tags on home page ([1bfaa21](https://github.com/macite/doubtfire-deploy/commit/1bfaa216440d880d82875f519e9b3f0f59ddcc23))
* fix few type errors ([8a96e5b](https://github.com/macite/doubtfire-deploy/commit/8a96e5b33a095cd70222719b33d7dc853d67f347))
* fix file drop to support click to upload ([599cd9e](https://github.com/macite/doubtfire-deploy/commit/599cd9e82c1518113374f0675fc54dd1483fcc85))
* fix footer height not resetting on similarity ([19c43d7](https://github.com/macite/doubtfire-deploy/commit/19c43d7945c5848d1ca511e146fefdfa9735c49b))
* fix incorrect closing tag ([ad28818](https://github.com/macite/doubtfire-deploy/commit/ad28818fba9dac552a2adf14785c5bbf98b4e206))
* fix page height recalculation trigger ([8f219c3](https://github.com/macite/doubtfire-deploy/commit/8f219c31e9a3461626a9344352c4d7aa68c57c43))
* fix various build issues ([8b947ae](https://github.com/macite/doubtfire-deploy/commit/8b947aeea1cb0dfa4bac8e22ff5bdb2a9a82ec49))
* fix various task comment composer/display issues ([5670bf1](https://github.com/macite/doubtfire-deploy/commit/5670bf1dcd77e8010fe88bf24662ec96e4e29847))
* hide extension for staff if can't apply ([1699e50](https://github.com/macite/doubtfire-deploy/commit/1699e50f2d7424361e0f7d5a173bdd9fffd87c24))
* initialise inbox on return ([1249e96](https://github.com/macite/doubtfire-deploy/commit/1249e96f53ef9544cd81e3f2c3f1d5acf4a628f3))
* initialise inbox view ([1ae4ac9](https://github.com/macite/doubtfire-deploy/commit/1ae4ac9b304348f5528368d87ded3c26e8e5cf40))
* issues with UI in photo spacing and text alignment ([716ead3](https://github.com/macite/doubtfire-deploy/commit/716ead3497a8a2ecd1050484bd289c003a47dffa))
* make photo in chatbox fall to bottom ([aa4e814](https://github.com/macite/doubtfire-deploy/commit/aa4e81446546f1e62b08fd74ba8ac1e563e5efc8))
* make read receipt smaller to fix message alignment ([c869458](https://github.com/macite/doubtfire-deploy/commit/c869458cd45334e009ae83ab3c911033bc1987b9))
* null input checks on migrated cards ([7a192af](https://github.com/macite/doubtfire-deploy/commit/7a192af22bf1eef026d05a16edcc3a97c6abbebf))
* pass selected task to footer's user icon ([28782b1](https://github.com/macite/doubtfire-deploy/commit/28782b134cb03f5c334df48e8887f81393661bda))
* photo from below message to being inline ([0e97a03](https://github.com/macite/doubtfire-deploy/commit/0e97a03a491f4137ec301dd18a42130a845ebe37))
* reduce user badge clickable region ([7305f86](https://github.com/macite/doubtfire-deploy/commit/7305f866a9582e10dd870fad1861de4ce209a4e0))
* regenerate user icons on input changes ([257ab4e](https://github.com/macite/doubtfire-deploy/commit/257ab4eb63ec15de545193f8b60176ac33e17b01))
* remove call to teaching period name ([1e2e019](https://github.com/macite/doubtfire-deploy/commit/1e2e0198a32acd59c11932fde2a2f14a5bacf48f))
* remove dupe case in transition hook ([9808798](https://github.com/macite/doubtfire-deploy/commit/98087981e06296a1eb9a17f527c49ab9b27caef3))
* remove incorrect aria hidden tags ([46bfe21](https://github.com/macite/doubtfire-deploy/commit/46bfe2109e4b912a146201572671ff759fc02226))
* remove no PDF text from overlapping with icon ([c6543cf](https://github.com/macite/doubtfire-deploy/commit/c6543cf2f9be9644b7382eeb64699e15e461447a))
* remove old teaching periods from home ([4f4a617](https://github.com/macite/doubtfire-deploy/commit/4f4a6175f39ac9df75c7efe920ffcc15576cc98e))
* remove pct copy data ([6bb96b4](https://github.com/macite/doubtfire-deploy/commit/6bb96b49f436a7d4bd6f5e587b30a8528e6d75b7))
* remove user badge from old task panel ([9129956](https://github.com/macite/doubtfire-deploy/commit/9129956f41b78a8e3e84ffe9a124a7941d8905c1))
* require eula for any user ([daf7ba9](https://github.com/macite/doubtfire-deploy/commit/daf7ba9d9056c262cafc871b623c59a0ef837274))
* resolved issue with intelligent discussion ([18cd1fc](https://github.com/macite/doubtfire-deploy/commit/18cd1fc6f0443c353fc5f49c81dafd2428901cbc))
* resolved issue with intelligent-discussion-dialog component rendering ([1efa758](https://github.com/macite/doubtfire-deploy/commit/1efa758fd813751788cc79fe30e01ca8a09013d8))
* shrink header menu on small screens ([580445d](https://github.com/macite/doubtfire-deploy/commit/580445d25573bf00671246269c61685917c34867))
* spacing (of own/person messaging) is now right/left aligned respectively ([7d10aa0](https://github.com/macite/doubtfire-deploy/commit/7d10aa0f58e2d7c8e8fd45439d8c464fabe3508c))
* split header onto seperate lines on small screens ([d8a9016](https://github.com/macite/doubtfire-deploy/commit/d8a90168e58ef8d71f31f76d999d4f6a59232987))
* switch max pct to similarity flag in project ([094b418](https://github.com/macite/doubtfire-deploy/commit/094b418c1bff709e755bf7c61207ebf22bfc6106))
* task explorer 405 error ([7ea516c](https://github.com/macite/doubtfire-deploy/commit/7ea516ce8e346d46e8acf68c8b41fa81485515ba))
* task submission pdf downloading ([b0becb4](https://github.com/macite/doubtfire-deploy/commit/b0becb4c76e4e45f10782561a6b53a322eb43665))
* tweak theme.scss file ([393770b](https://github.com/macite/doubtfire-deploy/commit/393770b35d1688d27bce47e1d6b94735a1822494))
* update package lock ([674f3c7](https://github.com/macite/doubtfire-deploy/commit/674f3c70bd0a4c8c33e25d34beeab76c29f56325))
* use angular 15 ([d0104cc](https://github.com/macite/doubtfire-deploy/commit/d0104cc57edda68a1a165bdf1fd7cf75bd74ec68))
* use correct task object in task pinning ([a5fceb0](https://github.com/macite/doubtfire-deploy/commit/a5fceb048b931dbd5ccc3ad5d4fd898b146284fb))
* use correct theming import ([b0d3232](https://github.com/macite/doubtfire-deploy/commit/b0d3232eaed2096296cf025437dda26ddcd595e0))
* use disabled blinding ([628ca55](https://github.com/macite/doubtfire-deploy/commit/628ca55b4e8f569f751b78ead7a50fa9e086ccec))
* use new state name in task dropdown ([3c2fe44](https://github.com/macite/doubtfire-deploy/commit/3c2fe444d398bcedb5c998a47683d04279996680))
* use onChanges rather than input setter ([8069c21](https://github.com/macite/doubtfire-deploy/commit/8069c21d9ecfc412dea37cade8e8a37e79730f01))

### [8.0.9](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.8...v8.0.9) (2024-05-31)


### Bug Fixes

* comment out fix and complete hotkeys temporarily ([c1f623d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c1f623d17432f3563366ef32fc3da3b54dbef0b7))

### [8.0.8](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.7...v8.0.8) (2024-05-30)


### Features

* added percentage to tooltip when hovering student's task progress ([69ed613](https://github.com/doubtfire-lms/doubtfire-deploy/commit/69ed61380bd7681d4496cb109e628111873b6e82))


### Bug Fixes

* change from hiding element to not loading ([414da65](https://github.com/doubtfire-lms/doubtfire-deploy/commit/414da65fcef9b10367f53112239a60e1b271d475))
* change grade values, change grade display ([081c35b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/081c35ba0fbc7ab4ddb2fba3c58892d0e66f325c))
* fix task inbox shortcuts ([9bc949f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bc949fd6dcb71ea165e89de9a4ec9d9347e6562))
* remove pdf viewer on task view when no sheet ([f3e973d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f3e973dacc5b079ab58da239194d802c5586ca07))
* revert index changes, html changes for grade ([8f41cd1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8f41cd1656971963c2035a9249acdde0a257766e))

### [8.0.7](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.6...v8.0.7) (2024-05-26)


### Bug Fixes

* add task description editing ([ee0cfbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee0cfbf7ce804a1806ca5810bad138b97703ebfe))

### [8.0.6](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.5...v8.0.6) (2024-05-25)


### Bug Fixes

* ensure all admin units are fully loaded ([917325e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/917325ed08b89690a7eea0716438673732ba1ec9))

### [8.0.5](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.4...v8.0.5) (2024-05-25)


### Bug Fixes

* ensure (click) is on button, not mat-icon ([99c717d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/99c717d2333de0975da1b3f282195a0b3577a3f6))

### [8.0.4](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.3...v8.0.4) (2024-05-25)


### Bug Fixes

* fix various issues with admin unit list ([3720666](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3720666fb4105bac274449eb468ce34e0f68bae7))

### [8.0.3](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v8.0.2...v8.0.3) (2024-05-25)


### Features

* add 4-character abbreviations ([eb62dfc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/eb62dfc90db836870d6c396727fc43c149808e9d))

### [8.0.2](https://github.com/doubtfire-lms/doubtfire-deploy/compare/v7.0.15...v8.0.2) (2024-05-25)


### Features

* (wip) add similarities notification ([8e4a198](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8e4a198a037de832bbebe96e309c4c8485d076cc))
* accept promela files ([df93a69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df93a69e45d2d9e41b9cf0802d521a3663d7a36c))
* add ability to accept tii eula to model ([0106b01](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0106b01ed249139cbe06096f95a36b5d11bcd0ac))
* add ability to accept turn it in eula ([380ad1e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/380ad1e93252f8f928893626b65f4dab01813524))
* add ability to open turnitin viewer ([5248e80](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5248e80622e55b79ce4d7b35f8202ee8099c2dce))
* add ability to update similarity flag ([de005ee](https://github.com/doubtfire-lms/doubtfire-deploy/commit/de005ee98a270998e2175109783cab72b92e36f3))
* add dynamic footer ([3c62fe0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3c62fe06d009c3b752259f50887c625c98a371cd))
* add empty pdf view to new task dashboard ([9c3cdfb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c3cdfbb93711a6ae911ed461651200d8c75db48))
* add file drop component ([c211003](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c211003004ae6c7505158a65ce2006b219920827))
* add footer content ([735c43b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/735c43b5c2df7e8f367310ad92ef716fd5140375))
* add link to student task from inbox ([d4301e0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d4301e0d1f2f6ec4c563801a7f0d1132884f9989))
* add mobile inbox view ([56ded70](https://github.com/doubtfire-lms/doubtfire-deploy/commit/56ded707e638ae769665a863ce65acffea5a588a))
* add multi-badge support ([44c1473](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44c1473700a3d7a4a025d68acac5aa61189d8b52))
* add multi-file support to f-upload ([d181969](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d181969198e2b7611e3f0e330577b825e99a248f))
* add new file upload component ([891ab20](https://github.com/doubtfire-lms/doubtfire-deploy/commit/891ab20eb6f1d545ff58d0157fdd9912b9546c9f))
* add new inbox component ([ec0f62c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec0f62c488ae3e99e9487ea1ab87f5bb2f1fbed7))
* add new pdf-viewer ([617fbd2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/617fbd24f8424541aeb87b16651f06737b570633))
* add new similarity component ([48ba01c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/48ba01c8d780a04a1f526f89fcd9bc63ef5d4aec))
* add new task assessment card ([ac3b50f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ac3b50f29b8a2722d09ad94a2f82bb54c1c32da7))
* add new task dashboard component ([dc841f9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dc841f9e7af811a3a56a0c21fd3b3968ec7aead9))
* add new task due card ([3ade5ea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3ade5ea34eb3c2c756d7df0f7a6c250fa50290bb))
* add new task due card content ([c43ea3e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c43ea3e27abdf253596bfedd5112f5ef7a7b929d))
* add new task submission card ([6d27690](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6d2769029413f84b73c7c825d16e9a3366142177))
* add pdf search and zoom ([f83ce57](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f83ce570e80dc20d118288c6d32c2d2a9ca263b5))
* add resizable inbox panels ([4920e31](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4920e31ce366c3dfb4340ab4da159b176381cf49))
* add resizable panels to inbox ([5abda03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5abda039af5b2d3b5e2589c4864b2e1715c5e8c0))
* add rest of layout to footer ([3b9de7c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3b9de7cc6d923a0e6431524f2967b5e3bc360a6f))
* add selected task sheet url ([00a7fb5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00a7fb516d362d3725b915d012878a9ccf8ef009))
* add selectedTask service ([02aa41a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/02aa41a34232359d1366d841d1236a068a837ae5))
* add similarities staff dashboard switch ([1ec0b72](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ec0b72c26cc27bd4d17376af5b47650d28bbc10))
* add similarity flags to view ([8c7975c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8c7975cadd14e6d3390cfa9917983cd01498a69c))
* add simple project progress bar ([73fda77](https://github.com/doubtfire-lms/doubtfire-deploy/commit/73fda776ee36c6574c1ddc0dc09b958d61de3000))
* add start of new similarity view ([a1e51b6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a1e51b6bc7030086a1d7a4d715f23b3e76f7ddb3))
* add synchronised multi-badge ([f70ebdc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f70ebdca92a05e5ca350d4062a8dc8efba9fd681))
* add task badge ([b48cd4c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b48cd4c99333e41c0c1d32531e571d32bb482a81))
* add task plagairism warning on inbox ([6bd8620](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bd8620f5473db4517e38fd0487ab5876f921a36))
* add teaching period remove break function ([90c6a37](https://github.com/doubtfire-lms/doubtfire-deploy/commit/90c6a3730f84da9e64abec676bcdf66c10b7fc60))
* add tii action log ([96d982d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/96d982d5fb945bdbf9ea8b6d534a5dd18ab64ad7))
* add unselected user icon badge in inbox ([794697b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/794697b53d6ee81f57b37b173d03a0688c6993b5))
* add working unit-badge ([dd30247](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dd302478e97228e6bfbfdbee0134abb3eabf2587))
* add working unit-badge ([c7338ff](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c7338ffd88edb457a3443b43ea21706c43231973))
* complete mobile task inbox view ([00a4b3f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00a4b3f1e8f52364a83b6affae34295da4a7af34))
* disable hover on task inbox for mobile ([a59fd01](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a59fd0153de8b1f9e9b9022d0f6df1032c92f8d1))
* downgrade task due card ([c342ac2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c342ac2e3cc4213c2b92499bc4a191485184af37))
* enhance task search with similarity flags ([65ad918](https://github.com/doubtfire-lms/doubtfire-deploy/commit/65ad91842882e76379033350f90b966d874c6ba4))
* enhance ui/ux of task inbox screen ([6b275c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b275c3cd5d575a399e901d52a62808238c6d0e4))
* expand new file uplaoder ([11d798d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/11d798d6a6e5eca4555a7d141e1d11d2a862fcfe))
* finish new alerts service ([3beb059](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3beb05987e605c9f4270fc0d7bdd95f82bf64007))
* implement live PDF search that updates dynamically as you type ([b9b9945](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b9b9945346d55392e5ee9a6431d85ae92de1bde5))
* make all datetime in aus format ([7a0f749](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7a0f749a4328a44c1ffb5692017dfa39a061e1d5))
* migrate new unit dialog ([0a2a1e9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a2a1e9baca6b0553730c1a939b246bf1be178a3))
* migrate unit list in all locations ([6651d00](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6651d0011446fdde7179c5173f902ce2e4ea7545))
* minor improvements to file-drop ([73139be](https://github.com/doubtfire-lms/doubtfire-deploy/commit/73139be83449f50036eedb3520ed2d8daa5da09c))
* new footer component ([c3b4c18](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c3b4c182921079d6ebc0851ec7e6515e65f1c15b))
* new grade service ([31073e1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/31073e1dbe963c1e0f2c84139a2c3f746cc31bbb))
* new student user badge ([97c84d3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/97c84d3016b0e322d54062fae0d46da112146d5d))
* new task status card ([78218cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/78218cf6d45f5cac50203f96109d27400fa37686))
* only download similarity resource on view ([563d102](https://github.com/doubtfire-lms/doubtfire-deploy/commit/563d1024ee7023e4228a9ceef9f556e48e7127d1))
* progress redesigned inbox ([f1b672b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1b672b7495a9086abb88f5e1991cb4c4f7b60c1))
* qol improvements for unit codes ([f7f928e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f7f928e485448a69b054dca94f07d623f84e328f))
* register new inbox component ([3d79baa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3d79baae505e44c401179ae34de4804e8d90b7ba))
* remove misleading progress statement ([63e276c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/63e276c041f77d8b401d24a4f49896cfa2095442))
* show TII accepted status in profile ([7b5c3e2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7b5c3e2c0fe9fcc30f9fffc73d9a942714db7cb2))
* small change to task view ([f640920](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6409201e9d4af4f075b4db8559fc1e26f4a374f))
* small changes to user table ([18957ac](https://github.com/doubtfire-lms/doubtfire-deploy/commit/18957acfc700e941ebb161d9ddb8f5e1ebe1beff))
* small fixes to home and unit code ([918e804](https://github.com/doubtfire-lms/doubtfire-deploy/commit/918e8047745b489aae1fafdc67720568dd8d829e))
* trigger window resize when pdf loads ([044c170](https://github.com/doubtfire-lms/doubtfire-deploy/commit/044c170ebe05e7e3a368df2e8041884d2e23c752))
* update file viewer to use file download and blobs ([8751123](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87511232ca384a355ddfc5eb396186babd676f92))
* wip add file uploader component ([48c73f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/48c73f547892ae3ce12fdac416bf93c3a2c72006))


### Bug Fixes

* (WIP) fix alert service migration ([3d9f4dc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3d9f4dc05e7a45884dc383e0f5ed4bdb09b0558d))
* add activeUntil date mapping to tps ([2cae20a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2cae20a6b3fa3e5ea8a001ffa40a87263c438b68))
* add arbitrary task argument to `togglePin` in task inbox ([6e1784f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6e1784ff52a745330e57f2ccc2a55b3206d535d0))
* add max length validator and change reason field to text-area ([6227200](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6227200566c3f608c279e92a3f255a7e94148c1d))
* add missing imports ([659b52c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/659b52c82a26b9496a3dba81401b5147d05248ae))
* add seperator to naviation on mobile ([fc4f052](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc4f0527b144fd8f3b6e98b335e629f85fe1bb3b))
* add the correct enterkeyhint to the comment composer ([569db05](https://github.com/doubtfire-lms/doubtfire-deploy/commit/569db059fc9786363b1b62d7be72e44f711faba3))
* add unloaded state to progressbar ([2c3a28e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c3a28e9718879f55596221517db35bda8c09450))
* address linter issues in task.ts ([14e9699](https://github.com/doubtfire-lms/doubtfire-deploy/commit/14e9699bdfe336f1e3f3cce3d722c835d58f3cdb))
* adjust due card layout ([0360a6e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0360a6e0868e995d7ba5c9091be556dad4bfd474))
* align center breaks ([93bbafe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93bbafe49372cff5ff20da9dcfd685b90c5e8f73))
* always display shortened task name in header ([a05c8ff](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a05c8ffd9aef9c865f72458157b465f9de1e07f3))
* center pins along items in new task inbox ([6b3c0d2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b3c0d2b1d5541fe36c6fbd03dfc752f43d03e18))
* center placeholder text in task inbox search bar & reduce padding on far-right ([ffec9b6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffec9b6f4bfc9d2aee6aa762c41bcce1ed1823ba))
* center student and task name on bottom left screen ([e986199](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e9861992e9e5a40076973a2215bcc919c1777b5d))
* center view all units button on home page ([9807dfd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9807dfd1f18e1efc9f882a67ef99f1d198a03ff7))
* centering of Administration icons on home page ([1043f74](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1043f74e2ca5d23cad8c4d890a202b20ddb4bc37))
* change display name of student on bottom left screen from being nickname to full name ([5fe7790](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5fe7790e23aec709f8be5a444bf84ebdf77c9ce5))
* change shown name on messages in chat to be student's full name ([93636c4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93636c400c1850e20320a57be010347541c5137c))
* change time exceeded to feedback exceeded ([673619d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/673619d99f177d834fba3643171426092e0d05e0))
* chatbox spacing, placement of messages <> photos, distance between message & name ([dd9cb2a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dd9cb2ab3bdde886c2f297d8044986427febd366))
* copy dist browser to nginx html ([08fa919](https://github.com/doubtfire-lms/doubtfire-deploy/commit/08fa91937e028cb3ee093709e5a31f94da44fc33))
* correct broken learning outcome alignment text ([4ac5ffc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4ac5ffcb4951df86ca062ab0aace87143ffa1a01))
* correct change detection on task def ([55daff2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/55daff234441a242d96de097c2b2912df0c6c9a8))
* correct filenames for grotesk fonts ([9bedd81](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bedd812b12628df9cb32e48cb91a88b5cdf69b1))
* correct npm install for dev container image ([5126c3b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5126c3ba7fed55217e88c54c25dc70595ec4c666))
* correct task resource upload actions ([5e9c9b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5e9c9b1d05d6d6975fd4ba3a3176314ddd7d8514))
* ensure accepted TII eula details are retained ([e60ae54](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e60ae547121f33edd7cc8d8c5d4afd27a1f90e8c))
* ensure blobs are freed on destroy ([ee017eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee017eb00a506c81a108ce6dec52f7f91064d350))
* ensure eula state remains visible ([131540c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/131540ca4b934773afd9f72aa2578579048ed6a2))
* ensure font is set to roboto ([a6ff4ce](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a6ff4cee9794e37a208af28d7d085182441fa555))
* ensure loadedUnitRoles is public in global ([b92159f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b92159ff33cf9537c0ccec50d57a54636315bec4))
* ensure loading state changed after projects and unit roles load ([9171d0c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9171d0c2c37c17d26f464f6aa0ba7c479851e6eb))
* ensure logout in timeout always signs out ([3380075](https://github.com/doubtfire-lms/doubtfire-deploy/commit/33800759083156682014f0f63bc83a0283ae96fa))
* ensure mat menu icons have correct tags ([f971ad1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f971ad1cf7fa56de0f4e97e9533a0567db897da4))
* ensure npm will force install ([f91751e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f91751eae788bc3f65d33b610ed80c96d3978974))
* ensure only staff need to accept turn it in EULA ([029c40b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/029c40b556bb1709e75547615b2d1a1109997a74))
* ensure pdf actions loads after pdf loaded ([0425c54](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0425c5465a678509e1a8d719fef39975c4d8e9e5))
* ensure sign out on timeout even with token delete error ([61bad14](https://github.com/doubtfire-lms/doubtfire-deploy/commit/61bad14bf1665a71ba9b6b8b53613b6f8cfc4f6e))
* ensure similarities without files still view ([5794e2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5794e2fb345328396517a7d2f945cfabb1c37173))
* ensure staff task list checks unit exists ([dbb312d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dbb312dc3c5c9e2be24161914e8d95e1a5c1bc53))
* ensure task pdf viewer works ([d3d1bf8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3d1bf8564c6e6134130b44df90bef42430f4654))
* ensure task submission status updated on init ([ca77c92](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca77c92d251bf4087964886579de642f6f300b9a))
* ensure teaching staff loaded before units in a teaching period ([f90eef7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f90eef7f7cd5289c60b77345d1905894384e6442))
* ensure that timeout state not re-routed ([c16ee90](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c16ee90c2c372ea1889d3470e2be510aefd2245f))
* ensure unit admin shows all units ([02b7a15](https://github.com/doubtfire-lms/doubtfire-deploy/commit/02b7a15bbbd2306a61e344f995dffb72a3915498))
* ensure unit load updates unit object if it already exists ([e48ffad](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e48ffadf63891212c3e40ab696d54a3935485b08))
* ensure welcome page still can go to timeout ([5253f2e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5253f2eb6fce1de1b6df585589f1cc2594ac87a8))
* excessive spacing below unit tags on home page ([1bfaa21](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1bfaa216440d880d82875f519e9b3f0f59ddcc23))
* fix course progress bar on firefox ([ae5c1e0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae5c1e0b5901bae0411cf7bbaa32ee8f340b908a))
* fix critical bugs ([356846e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/356846e5c385c484a6034553366965cde95ec78b))
* fix few type errors ([8a96e5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8a96e5b33a095cd70222719b33d7dc853d67f347))
* fix file drop to support click to upload ([599cd9e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/599cd9e82c1518113374f0675fc54dd1483fcc85))
* fix firefox-specific bug ([6b6054b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b6054bd5c1104a96ccac413a7115009eeba8d2f))
* fix footer height not resetting on similarity ([19c43d7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19c43d7945c5848d1ca511e146fefdfa9735c49b))
* fix incorrect closing tag ([ad28818](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad28818fba9dac552a2adf14785c5bbf98b4e206))
* fix incorrect projcets listed in dropdown ([6a7e478](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6a7e4788b522e5af6331a82ed33e9c9137d2ca86))
* fix margin issue on dropdown ([c8145f0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c8145f0972a03e52377e0203cabb2cf6353db8b3))
* fix page height recalculation trigger ([8f219c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8f219c31e9a3461626a9344352c4d7aa68c57c43))
* fix splashscreen ([2692b7f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2692b7f4a3e1ca2a5bc4df3b82a9dfd4aa2ec68a))
* fix teaching periods service keys ([01e3792](https://github.com/doubtfire-lms/doubtfire-deploy/commit/01e3792107f6a5bfd119bdd0bc1ee52ad52f8e21))
* fix various build issues ([8b947ae](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8b947aeea1cb0dfa4bac8e22ff5bdb2a9a82ec49))
* fix various task comment composer/display issues ([5670bf1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5670bf1dcd77e8010fe88bf24662ec96e4e29847))
* grade and quality point display on task-assessment-card ([7cba502](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7cba502e002143e8255bf0d786551bd270f73f0e))
* gradeservice bugs ([fd6eb1c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd6eb1cd152b72cf297cbd6bd529579858afc543))
* gradeservice bugs ([7545eb9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7545eb92b9353d99ac8d8d7d89982cdadf9688b1))
* hide extension for staff if can't apply ([1699e50](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1699e50f2d7424361e0f7d5a173bdd9fffd87c24))
* hide overseer settings if automation disabled ([0c08fe3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c08fe3e82a78dd1e91fb44ce6008fb5298c46ee))
* indicate mandatory fields in upload-submission-modal ([e8801e2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e8801e2a64fe15ad423d9017d10e5e23f6e00eda))
* initialise inbox on return ([1249e96](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1249e96f53ef9544cd81e3f2c3f1d5acf4a628f3))
* initialise inbox view ([1ae4ac9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ae4ac9b304348f5528368d87ded3c26e8e5cf40))
* issues with UI in photo spacing and text alignment ([716ead3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/716ead3497a8a2ecd1050484bd289c003a47dffa))
* make photo in chatbox fall to bottom ([aa4e814](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aa4e81446546f1e62b08fd74ba8ac1e563e5efc8))
* make read receipt smaller to fix message alignment ([c869458](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c869458cd45334e009ae83ab3c911033bc1987b9))
* null input checks on migrated cards ([7a192af](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7a192af22bf1eef026d05a16edcc3a97c6abbebf))
* only check grade if it exists ([1c213c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c213c53571f79563e9a071e2dd9645598382522))
* pass selected task to footer's user icon ([28782b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/28782b134cb03f5c334df48e8887f81393661bda))
* photo from below message to being inline ([0e97a03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0e97a03a491f4137ec301dd18a42130a845ebe37))
* reduce user badge clickable region ([7305f86](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7305f866a9582e10dd870fad1861de4ce209a4e0))
* reenable eula html fetch ([cda9e52](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cda9e52a259bfaa27e8252f40e579d11d1af280c))
* regenerate user icons on input changes ([257ab4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/257ab4eb63ec15de545193f8b60176ac33e17b01))
* reinstate break model in teaching period editor ([f8dde88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f8dde88a42bc7cc27f6a611a7a3623e3c23d0990))
* remove call to teaching period name ([1e2e019](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1e2e0198a32acd59c11932fde2a2f14a5bacf48f))
* remove dupe case in transition hook ([9808798](https://github.com/doubtfire-lms/doubtfire-deploy/commit/98087981e06296a1eb9a17f527c49ab9b27caef3))
* remove flex-end from tcv ([e758247](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e758247726ec16aefd2b554c33f7c7a8318b7a66))
* remove incorrect aria hidden tags ([46bfe21](https://github.com/doubtfire-lms/doubtfire-deploy/commit/46bfe2109e4b912a146201572671ff759fc02226))
* remove ngClass ([d1d8c72](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1d8c72ace21551a68bd4d0a8ba88eabb2ebdb9d))
* remove no PDF text from overlapping with icon ([c6543cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c6543cf2f9be9644b7382eeb64699e15e461447a))
* remove old teaching periods from home ([4f4a617](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4f4a6175f39ac9df75c7efe920ffcc15576cc98e))
* remove pct copy data ([6bb96b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bb96b49f436a7d4bd6f5e587b30a8528e6d75b7))
* remove plagiarism checks ([21b02fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/21b02fb7cc616090f1fb2d26f65b336072f9105b))
* remove the incorrect option from for scrollIntoView() ([9e752fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e752fe9d49df786ceb3e7007cbf0aad57809604))
* remove unused imports in extension-modal.service ([8081f51](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8081f51b5f28ea511b9f76d026ae63f16153ae2c))
* remove unused loading from f-units ([c4c38fa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c4c38fad4fbdfe248e383cf247f949197ad0a047))
* remove user badge from old task panel ([9129956](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9129956f41b78a8e3e84ffe9a124a7941d8905c1))
* require eula for any user ([daf7ba9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/daf7ba9d9056c262cafc871b623c59a0ef837274))
* resolved issue with intelligent discussion ([18cd1fc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/18cd1fc6f0443c353fc5f49c81dafd2428901cbc))
* resolved issue with intelligent-discussion-dialog component rendering ([1efa758](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1efa758fd813751788cc79fe30e01ca8a09013d8))
* shrink header menu on small screens ([580445d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/580445d25573bf00671246269c61685917c34867))
* slide unit code off left side ([8cd57b5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8cd57b589812fd59c6da4de02246791fb4410959))
* sort units desc by start date ([9b78856](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9b788561372a3ddf065d3b28e547a2194ef29655))
* spacing (of own/person messaging) is now right/left aligned respectively ([7d10aa0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d10aa0f58e2d7c8e8fd45439d8c464fabe3508c))
* split header onto seperate lines on small screens ([d8a9016](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d8a90168e58ef8d71f31f76d999d4f6a59232987))
* switch max pct to similarity flag in project ([094b418](https://github.com/doubtfire-lms/doubtfire-deploy/commit/094b418c1bff709e755bf7c61207ebf22bfc6106))
* task explorer 405 error ([7ea516c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7ea516ce8e346d46e8acf68c8b41fa81485515ba))
* task submission pdf downloading ([b0becb4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b0becb4c76e4e45f10782561a6b53a322eb43665))
* tweak theme.scss file ([393770b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/393770b35d1688d27bce47e1d6b94735a1822494))
* typo ([820c56f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/820c56f3a1bc30b7637b98e6f80b406ca350b5b8))
* update deploy dockerfile ([41a5161](https://github.com/doubtfire-lms/doubtfire-deploy/commit/41a5161b356931eafd8e4caf256f311f10bc8bb4))
* update package lock ([674f3c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/674f3c70bd0a4c8c33e25d34beeab76c29f56325))
* use angular 15 ([d0104cc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d0104cc57edda68a1a165bdf1fd7cf75bd74ec68))
* use correct task object in task pinning ([a5fceb0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a5fceb048b931dbd5ccc3ad5d4fd898b146284fb))
* use correct theming import ([b0d3232](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b0d3232eaed2096296cf025437dda26ddcd595e0))
* use disabled blinding ([628ca55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/628ca55b4e8f569f751b78ead7a50fa9e086ccec))
* use new state name in task dropdown ([3c2fe44](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3c2fe444d398bcedb5c998a47683d04279996680))
* use onChanges rather than input setter ([8069c21](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8069c21d9ecfc412dea37cade8e8a37e79730f01))
* use tailwindcss classes ([8d7e160](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8d7e160e2d40c42284ee0c1fc85d6d9e01166cda))
* zip upload for overseer ([5ad2085](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5ad2085b2d730235f61e7b7c603727d8b6736cf2))

### [8.0.1](https://github.com/macite/doubtfire-deploy/compare/v8.0.0...v8.0.1) (2024-05-24)


### Features

* implement live PDF search that updates dynamically as you type ([b9b9945](https://github.com/macite/doubtfire-deploy/commit/b9b9945346d55392e5ee9a6431d85ae92de1bde5))
* small fixes to home and unit code ([918e804](https://github.com/macite/doubtfire-deploy/commit/918e8047745b489aae1fafdc67720568dd8d829e))


### Bug Fixes

* fix critical bugs ([356846e](https://github.com/macite/doubtfire-deploy/commit/356846e5c385c484a6034553366965cde95ec78b))
* fix splashscreen ([2692b7f](https://github.com/macite/doubtfire-deploy/commit/2692b7f4a3e1ca2a5bc4df3b82a9dfd4aa2ec68a))

## [8.0.0](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-6...v8.0.0) (2024-05-23)


### Features

* add multi-badge support ([44c1473](https://github.com/macite/doubtfire-deploy/commit/44c1473700a3d7a4a025d68acac5aa61189d8b52))
* add synchronised multi-badge ([f70ebdc](https://github.com/macite/doubtfire-deploy/commit/f70ebdca92a05e5ca350d4062a8dc8efba9fd681))
* add working unit-badge ([dd30247](https://github.com/macite/doubtfire-deploy/commit/dd302478e97228e6bfbfdbee0134abb3eabf2587))
* add working unit-badge ([c7338ff](https://github.com/macite/doubtfire-deploy/commit/c7338ffd88edb457a3443b43ea21706c43231973))
* qol improvements for unit codes ([f7f928e](https://github.com/macite/doubtfire-deploy/commit/f7f928e485448a69b054dca94f07d623f84e328f))


### Bug Fixes

* add missing imports ([659b52c](https://github.com/macite/doubtfire-deploy/commit/659b52c82a26b9496a3dba81401b5147d05248ae))
* change time exceeded to feedback exceeded ([673619d](https://github.com/macite/doubtfire-deploy/commit/673619d99f177d834fba3643171426092e0d05e0))
* correct task resource upload actions ([5e9c9b1](https://github.com/macite/doubtfire-deploy/commit/5e9c9b1d05d6d6975fd4ba3a3176314ddd7d8514))
* ensure loading state changed after projects and unit roles load ([9171d0c](https://github.com/macite/doubtfire-deploy/commit/9171d0c2c37c17d26f464f6aa0ba7c479851e6eb))
* ensure staff task list checks unit exists ([dbb312d](https://github.com/macite/doubtfire-deploy/commit/dbb312dc3c5c9e2be24161914e8d95e1a5c1bc53))
* ensure unit load updates unit object if it already exists ([e48ffad](https://github.com/macite/doubtfire-deploy/commit/e48ffadf63891212c3e40ab696d54a3935485b08))
* hide overseer settings if automation disabled ([0c08fe3](https://github.com/macite/doubtfire-deploy/commit/0c08fe3e82a78dd1e91fb44ce6008fb5298c46ee))
* slide unit code off left side ([8cd57b5](https://github.com/macite/doubtfire-deploy/commit/8cd57b589812fd59c6da4de02246791fb4410959))
* sort units desc by start date ([9b78856](https://github.com/macite/doubtfire-deploy/commit/9b788561372a3ddf065d3b28e547a2194ef29655))
* zip upload for overseer ([5ad2085](https://github.com/macite/doubtfire-deploy/commit/5ad2085b2d730235f61e7b7c603727d8b6736cf2))

## [8.0.0-6](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-5...v8.0.0-6) (2024-05-13)

## [8.0.0-5](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-4...v8.0.0-5) (2024-05-13)


### Features

* add task badge ([b48cd4c](https://github.com/macite/doubtfire-deploy/commit/b48cd4c99333e41c0c1d32531e571d32bb482a81))
* migrate unit list in all locations ([6651d00](https://github.com/macite/doubtfire-deploy/commit/6651d0011446fdde7179c5173f902ce2e4ea7545))


### Bug Fixes

* (WIP) fix alert service migration ([3d9f4dc](https://github.com/macite/doubtfire-deploy/commit/3d9f4dc05e7a45884dc383e0f5ed4bdb09b0558d))
* add max length validator and change reason field to text-area ([6227200](https://github.com/macite/doubtfire-deploy/commit/6227200566c3f608c279e92a3f255a7e94148c1d))
* address linter issues in task.ts ([14e9699](https://github.com/macite/doubtfire-deploy/commit/14e9699bdfe336f1e3f3cce3d722c835d58f3cdb))
* correct filenames for grotesk fonts ([9bedd81](https://github.com/macite/doubtfire-deploy/commit/9bedd812b12628df9cb32e48cb91a88b5cdf69b1))
* ensure eula state remains visible ([131540c](https://github.com/macite/doubtfire-deploy/commit/131540ca4b934773afd9f72aa2578579048ed6a2))
* ensure unit admin shows all units ([02b7a15](https://github.com/macite/doubtfire-deploy/commit/02b7a15bbbd2306a61e344f995dffb72a3915498))
* fix course progress bar on firefox ([ae5c1e0](https://github.com/macite/doubtfire-deploy/commit/ae5c1e0b5901bae0411cf7bbaa32ee8f340b908a))
* fix firefox-specific bug ([6b6054b](https://github.com/macite/doubtfire-deploy/commit/6b6054bd5c1104a96ccac413a7115009eeba8d2f))
* fix incorrect projcets listed in dropdown ([6a7e478](https://github.com/macite/doubtfire-deploy/commit/6a7e4788b522e5af6331a82ed33e9c9137d2ca86))
* fix margin issue on dropdown ([c8145f0](https://github.com/macite/doubtfire-deploy/commit/c8145f0972a03e52377e0203cabb2cf6353db8b3))
* grade and quality point display on task-assessment-card ([7cba502](https://github.com/macite/doubtfire-deploy/commit/7cba502e002143e8255bf0d786551bd270f73f0e))
* indicate mandatory fields in upload-submission-modal ([e8801e2](https://github.com/macite/doubtfire-deploy/commit/e8801e2a64fe15ad423d9017d10e5e23f6e00eda))
* only check grade if it exists ([1c213c5](https://github.com/macite/doubtfire-deploy/commit/1c213c53571f79563e9a071e2dd9645598382522))
* reenable eula html fetch ([cda9e52](https://github.com/macite/doubtfire-deploy/commit/cda9e52a259bfaa27e8252f40e579d11d1af280c))
* remove unused imports in extension-modal.service ([8081f51](https://github.com/macite/doubtfire-deploy/commit/8081f51b5f28ea511b9f76d026ae63f16153ae2c))
* remove unused loading from f-units ([c4c38fa](https://github.com/macite/doubtfire-deploy/commit/c4c38fad4fbdfe248e383cf247f949197ad0a047))
* use tailwindcss classes ([8d7e160](https://github.com/macite/doubtfire-deploy/commit/8d7e160e2d40c42284ee0c1fc85d6d9e01166cda))


### [7.0.24](https://github.com/macite/doubtfire-deploy/compare/v7.0.23...v7.0.24) (2024-06-05)

### Bug Fixes

* ensure download blob supports 206 responses ([6445f9f](https://github.com/macite/doubtfire-deploy/commit/6445f9f998db70fbe9b9abf723dc17fd298b5d2f))



### [7.0.23](https://github.com/macite/doubtfire-deploy/compare/v7.0.22...v7.0.23) (2024-06-04)

### Bug Fixes

* tidy up portfolio marking page to avoid save issues ([58d091f](https://github.com/macite/doubtfire-deploy/commit/58d091fe52e108a6063907b3b486ff14648862d1))
* update entity service to correct portfolio progress load ([96cd698](https://github.com/macite/doubtfire-deploy/commit/96cd6984073b689adcc85207ce54913a07f5c5f1))


### [7.0.22](https://github.com/macite/doubtfire-deploy/compare/v7.0.21...v7.0.22) (2024-05-31)

### Features

* add auditor option to user ([3201aa6](https://github.com/macite/doubtfire-deploy/commit/3201aa60e018124833243aeea358e9d23c7f5f8f))
* auditor home is the unit list ([3717a75](https://github.com/macite/doubtfire-deploy/commit/3717a75fd3b378da57fc70f6cab491f2d09bd4ce))
* authorise auditor to access staff pages ([0a8a9ba](https://github.com/macite/doubtfire-deploy/commit/0a8a9ba28a715e6131b30d06b900d0404624fae2))
* enable admin to see all unit pages ([fee563f](https://github.com/macite/doubtfire-deploy/commit/fee563f7c91da4f8383cfcf2f2d49614699a883b))
* ensure auditor can view unit list ([cc653f9](https://github.com/macite/doubtfire-deploy/commit/cc653f946d4e60de4c5fc55281e8ed36f9f54181))
* remove misleading progress statement ([2fbaf82](https://github.com/macite/doubtfire-deploy/commit/2fbaf825cc094ed9a9cf81fadb7971a8fb22d6c5))


### Bug Fixes

* ensure you can create new users via ui ([8bf06f9](https://github.com/macite/doubtfire-deploy/commit/8bf06f9a11fadffd14d452d1694c0b3375dc34b9))
* use transitions to authorise page access ([87ace80](https://github.com/macite/doubtfire-deploy/commit/87ace80c9fd78613b54dc625d55ca62ce8e15433))


### [7.0.21](https://github.com/macite/doubtfire-deploy/compare/v7.0.21-0...v7.0.21) (2024-04-14)

### [7.0.21-0](https://github.com/macite/doubtfire-deploy/compare/v7.0.20...v7.0.21-0) (2024-04-10)


### Bug Fixes

* fix teaching periods service keys ([01e3792](https://github.com/macite/doubtfire-deploy/commit/01e3792107f6a5bfd119bdd0bc1ee52ad52f8e21))

### [7.0.20](https://github.com/macite/doubtfire-deploy/compare/v7.0.19...v7.0.20) (2024-03-25)


### Bug Fixes

* ensure sign out on timeout even with token delete error ([61bad14](https://github.com/macite/doubtfire-deploy/commit/61bad14bf1665a71ba9b6b8b53613b6f8cfc4f6e))
* remove flex-end from tcv ([e758247](https://github.com/macite/doubtfire-deploy/commit/e758247726ec16aefd2b554c33f7c7a8318b7a66))

### [7.0.19](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-1...v7.0.19) (2024-03-22)


### Bug Fixes

* align center breaks ([93bbafe](https://github.com/macite/doubtfire-deploy/commit/93bbafe49372cff5ff20da9dcfd685b90c5e8f73))

### [7.0.18](https://github.com/macite/doubtfire-deploy/compare/v7.0.17...v7.0.18) (2024-01-16)


### Bug Fixes

* reinstate break model in teaching period editor ([f8dde88](https://github.com/macite/doubtfire-deploy/commit/f8dde88a42bc7cc27f6a611a7a3623e3c23d0990))

## [8.0.0-4](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-3...v8.0.0-4) (2024-05-11)
### Bug Fixes

* copy dist browser to nginx html ([08fa919](https://github.com/macite/doubtfire-deploy/commit/08fa91937e028cb3ee093709e5a31f94da44fc33))

## [8.0.0-3](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-2...v8.0.0-3) (2024-05-02)

## [8.0.0-2](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-1...v8.0.0-2) (2024-05-01)

## [8.0.0-1](https://github.com/macite/doubtfire-deploy/compare/v8.0.0-0...v8.0.0-1) (2024-03-21)
* ensure sign out on timeout even with token delete error ([61bad14](https://github.com/macite/doubtfire-deploy/commit/61bad14bf1665a71ba9b6b8b53613b6f8cfc4f6e))
* remove flex-end from tcv ([e758247](https://github.com/macite/doubtfire-deploy/commit/e758247726ec16aefd2b554c33f7c7a8318b7a66))

## [8.0.0-0](https://github.com/macite/doubtfire-deploy/compare/v7.0.17...v8.0.0-0) (2024-03-21)


### Features

* (wip) add similarities notification ([8e4a198](https://github.com/macite/doubtfire-deploy/commit/8e4a198a037de832bbebe96e309c4c8485d076cc))
* add ability to accept tii eula to model ([0106b01](https://github.com/macite/doubtfire-deploy/commit/0106b01ed249139cbe06096f95a36b5d11bcd0ac))
* add ability to accept turn it in eula ([380ad1e](https://github.com/macite/doubtfire-deploy/commit/380ad1e93252f8f928893626b65f4dab01813524))
* add ability to open turnitin viewer ([5248e80](https://github.com/macite/doubtfire-deploy/commit/5248e80622e55b79ce4d7b35f8202ee8099c2dce))
* add ability to update similarity flag ([de005ee](https://github.com/macite/doubtfire-deploy/commit/de005ee98a270998e2175109783cab72b92e36f3))
* add dynamic footer ([3c62fe0](https://github.com/macite/doubtfire-deploy/commit/3c62fe06d009c3b752259f50887c625c98a371cd))
* add empty pdf view to new task dashboard ([9c3cdfb](https://github.com/macite/doubtfire-deploy/commit/9c3cdfbb93711a6ae911ed461651200d8c75db48))
* add file drop component ([c211003](https://github.com/macite/doubtfire-deploy/commit/c211003004ae6c7505158a65ce2006b219920827))
* add footer content ([735c43b](https://github.com/macite/doubtfire-deploy/commit/735c43b5c2df7e8f367310ad92ef716fd5140375))
* add link to student task from inbox ([d4301e0](https://github.com/macite/doubtfire-deploy/commit/d4301e0d1f2f6ec4c563801a7f0d1132884f9989))
* add mobile inbox view ([56ded70](https://github.com/macite/doubtfire-deploy/commit/56ded707e638ae769665a863ce65acffea5a588a))
* add multi-file support to f-upload ([d181969](https://github.com/macite/doubtfire-deploy/commit/d181969198e2b7611e3f0e330577b825e99a248f))
* add new file upload component ([891ab20](https://github.com/macite/doubtfire-deploy/commit/891ab20eb6f1d545ff58d0157fdd9912b9546c9f))
* add new inbox component ([ec0f62c](https://github.com/macite/doubtfire-deploy/commit/ec0f62c488ae3e99e9487ea1ab87f5bb2f1fbed7))
* add new pdf-viewer ([617fbd2](https://github.com/macite/doubtfire-deploy/commit/617fbd24f8424541aeb87b16651f06737b570633))
* add new similarity component ([48ba01c](https://github.com/macite/doubtfire-deploy/commit/48ba01c8d780a04a1f526f89fcd9bc63ef5d4aec))
* add new task assessment card ([ac3b50f](https://github.com/macite/doubtfire-deploy/commit/ac3b50f29b8a2722d09ad94a2f82bb54c1c32da7))
* add new task dashboard component ([dc841f9](https://github.com/macite/doubtfire-deploy/commit/dc841f9e7af811a3a56a0c21fd3b3968ec7aead9))
* add new task due card ([3ade5ea](https://github.com/macite/doubtfire-deploy/commit/3ade5ea34eb3c2c756d7df0f7a6c250fa50290bb))
* add new task due card content ([c43ea3e](https://github.com/macite/doubtfire-deploy/commit/c43ea3e27abdf253596bfedd5112f5ef7a7b929d))
* add new task submission card ([6d27690](https://github.com/macite/doubtfire-deploy/commit/6d2769029413f84b73c7c825d16e9a3366142177))
* add pdf search and zoom ([f83ce57](https://github.com/macite/doubtfire-deploy/commit/f83ce570e80dc20d118288c6d32c2d2a9ca263b5))
* add resizable inbox panels ([4920e31](https://github.com/macite/doubtfire-deploy/commit/4920e31ce366c3dfb4340ab4da159b176381cf49))
* add resizable panels to inbox ([5abda03](https://github.com/macite/doubtfire-deploy/commit/5abda039af5b2d3b5e2589c4864b2e1715c5e8c0))
* add rest of layout to footer ([3b9de7c](https://github.com/macite/doubtfire-deploy/commit/3b9de7cc6d923a0e6431524f2967b5e3bc360a6f))
* add selected task sheet url ([00a7fb5](https://github.com/macite/doubtfire-deploy/commit/00a7fb516d362d3725b915d012878a9ccf8ef009))
* add selectedTask service ([02aa41a](https://github.com/macite/doubtfire-deploy/commit/02aa41a34232359d1366d841d1236a068a837ae5))
* add similarities staff dashboard switch ([1ec0b72](https://github.com/macite/doubtfire-deploy/commit/1ec0b72c26cc27bd4d17376af5b47650d28bbc10))
* add similarity flags to view ([8c7975c](https://github.com/macite/doubtfire-deploy/commit/8c7975cadd14e6d3390cfa9917983cd01498a69c))
* add simple project progress bar ([73fda77](https://github.com/macite/doubtfire-deploy/commit/73fda776ee36c6574c1ddc0dc09b958d61de3000))
* add start of new similarity view ([a1e51b6](https://github.com/macite/doubtfire-deploy/commit/a1e51b6bc7030086a1d7a4d715f23b3e76f7ddb3))
* add task plagairism warning on inbox ([6bd8620](https://github.com/macite/doubtfire-deploy/commit/6bd8620f5473db4517e38fd0487ab5876f921a36))
* add teaching period remove break function ([90c6a37](https://github.com/macite/doubtfire-deploy/commit/90c6a3730f84da9e64abec676bcdf66c10b7fc60))
* add tii action log ([96d982d](https://github.com/macite/doubtfire-deploy/commit/96d982d5fb945bdbf9ea8b6d534a5dd18ab64ad7))
* add unselected user icon badge in inbox ([794697b](https://github.com/macite/doubtfire-deploy/commit/794697b53d6ee81f57b37b173d03a0688c6993b5))
* complete mobile task inbox view ([00a4b3f](https://github.com/macite/doubtfire-deploy/commit/00a4b3f1e8f52364a83b6affae34295da4a7af34))
* disable hover on task inbox for mobile ([a59fd01](https://github.com/macite/doubtfire-deploy/commit/a59fd0153de8b1f9e9b9022d0f6df1032c92f8d1))
* downgrade task due card ([c342ac2](https://github.com/macite/doubtfire-deploy/commit/c342ac2e3cc4213c2b92499bc4a191485184af37))
* enhance task search with similarity flags ([65ad918](https://github.com/macite/doubtfire-deploy/commit/65ad91842882e76379033350f90b966d874c6ba4))
* enhance ui/ux of task inbox screen ([6b275c3](https://github.com/macite/doubtfire-deploy/commit/6b275c3cd5d575a399e901d52a62808238c6d0e4))
* expand new file uplaoder ([11d798d](https://github.com/macite/doubtfire-deploy/commit/11d798d6a6e5eca4555a7d141e1d11d2a862fcfe))
* finish new alerts service ([3beb059](https://github.com/macite/doubtfire-deploy/commit/3beb05987e605c9f4270fc0d7bdd95f82bf64007))
* make all datetime in aus format ([7a0f749](https://github.com/macite/doubtfire-deploy/commit/7a0f749a4328a44c1ffb5692017dfa39a061e1d5))
* migrate new unit dialog ([0a2a1e9](https://github.com/macite/doubtfire-deploy/commit/0a2a1e9baca6b0553730c1a939b246bf1be178a3))
* minor improvements to file-drop ([73139be](https://github.com/macite/doubtfire-deploy/commit/73139be83449f50036eedb3520ed2d8daa5da09c))
* new footer component ([c3b4c18](https://github.com/macite/doubtfire-deploy/commit/c3b4c182921079d6ebc0851ec7e6515e65f1c15b))
* new grade service ([31073e1](https://github.com/macite/doubtfire-deploy/commit/31073e1dbe963c1e0f2c84139a2c3f746cc31bbb))
* new student user badge ([97c84d3](https://github.com/macite/doubtfire-deploy/commit/97c84d3016b0e322d54062fae0d46da112146d5d))
* new task status card ([78218cf](https://github.com/macite/doubtfire-deploy/commit/78218cf6d45f5cac50203f96109d27400fa37686))
* only download similarity resource on view ([563d102](https://github.com/macite/doubtfire-deploy/commit/563d1024ee7023e4228a9ceef9f556e48e7127d1))
* progress redesigned inbox ([f1b672b](https://github.com/macite/doubtfire-deploy/commit/f1b672b7495a9086abb88f5e1991cb4c4f7b60c1))
* register new inbox component ([3d79baa](https://github.com/macite/doubtfire-deploy/commit/3d79baae505e44c401179ae34de4804e8d90b7ba))
* show TII accepted status in profile ([7b5c3e2](https://github.com/macite/doubtfire-deploy/commit/7b5c3e2c0fe9fcc30f9fffc73d9a942714db7cb2))
* small change to task view ([f640920](https://github.com/macite/doubtfire-deploy/commit/f6409201e9d4af4f075b4db8559fc1e26f4a374f))
* small changes to user table ([18957ac](https://github.com/macite/doubtfire-deploy/commit/18957acfc700e941ebb161d9ddb8f5e1ebe1beff))
* trigger window resize when pdf loads ([044c170](https://github.com/macite/doubtfire-deploy/commit/044c170ebe05e7e3a368df2e8041884d2e23c752))
* update file viewer to use file download and blobs ([8751123](https://github.com/macite/doubtfire-deploy/commit/87511232ca384a355ddfc5eb396186babd676f92))
* wip add file uploader component ([48c73f5](https://github.com/macite/doubtfire-deploy/commit/48c73f547892ae3ce12fdac416bf93c3a2c72006))

### Features

* accept promela files ([df93a69](https://github.com/macite/doubtfire-deploy/commit/df93a69e45d2d9e41b9cf0802d521a3663d7a36c))
* remove misleading progress statement ([63e276c](https://github.com/macite/doubtfire-deploy/commit/63e276c041f77d8b401d24a4f49896cfa2095442))
* fix teaching periods service keys ([01e3792](https://github.com/doubtfire-lms/doubtfire-deploy/commit/01e3792107f6a5bfd119bdd0bc1ee52ad52f8e21))

### [7.0.21](https://github.com/macite/doubtfire-deploy/compare/v7.0.21-0...v7.0.21) (2024-04-14)

### [7.0.20](https://github.com/macite/doubtfire-deploy/compare/v7.0.19...v7.0.20) (2024-03-25)

### Bug Fixes

* add the correct enterkeyhint to the comment composer ([569db05](https://github.com/macite/doubtfire-deploy/commit/569db059fc9786363b1b62d7be72e44f711faba3))
* correct change detection on task def ([55daff2](https://github.com/macite/doubtfire-deploy/commit/55daff234441a242d96de097c2b2912df0c6c9a8))
* correct npm install for dev container image ([5126c3b](https://github.com/macite/doubtfire-deploy/commit/5126c3ba7fed55217e88c54c25dc70595ec4c666))
* ensure npm will force install ([f91751e](https://github.com/macite/doubtfire-deploy/commit/f91751eae788bc3f65d33b610ed80c96d3978974))
* ensure similarities without files still view ([5794e2f](https://github.com/macite/doubtfire-deploy/commit/5794e2fb345328396517a7d2f945cfabb1c37173))
* fix various task comment composer/display issues ([5670bf1](https://github.com/macite/doubtfire-deploy/commit/5670bf1dcd77e8010fe88bf24662ec96e4e29847))
* remove ngClass ([d1d8c72](https://github.com/macite/doubtfire-deploy/commit/d1d8c72ace21551a68bd4d0a8ba88eabb2ebdb9d))
* remove plagiarism checks ([21b02fb](https://github.com/macite/doubtfire-deploy/commit/21b02fb7cc616090f1fb2d26f65b336072f9105b))
* remove the incorrect option from for scrollIntoView() ([9e752fe](https://github.com/macite/doubtfire-deploy/commit/9e752fe9d49df786ceb3e7007cbf0aad57809604))
* resolved issue with intelligent discussion ([18cd1fc](https://github.com/macite/doubtfire-deploy/commit/18cd1fc6f0443c353fc5f49c81dafd2428901cbc))
* resolved issue with intelligent-discussion-dialog component rendering ([1efa758](https://github.com/macite/doubtfire-deploy/commit/1efa758fd813751788cc79fe30e01ca8a09013d8))
* typo ([820c56f](https://github.com/macite/doubtfire-deploy/commit/820c56f3a1bc30b7637b98e6f80b406ca350b5b8))
* update package lock ([674f3c7](https://github.com/macite/doubtfire-deploy/commit/674f3c70bd0a4c8c33e25d34beeab76c29f56325))

### [7.0.19](https://github.com/macite/doubtfire-deploy/compare/v7.0.18...v7.0.19) (2024-03-22)


### Bug Fixes

* update deploy dockerfile ([41a5161](https://github.com/macite/doubtfire-deploy/commit/41a5161b356931eafd8e4caf256f311f10bc8bb4))
* align center breaks ([93bbafe](https://github.com/macite/doubtfire-deploy/commit/93bbafe49372cff5ff20da9dcfd685b90c5e8f73))

### [7.0.18](https://github.com/macite/doubtfire-deploy/compare/v7.0.17...v7.0.18) (2024-01-16)


### Bug Fixes

* add activeUntil date mapping to tps ([2cae20a](https://github.com/macite/doubtfire-deploy/commit/2cae20a6b3fa3e5ea8a001ffa40a87263c438b68))
* add arbitrary task argument to `togglePin` in task inbox ([6e1784f](https://github.com/macite/doubtfire-deploy/commit/6e1784ff52a745330e57f2ccc2a55b3206d535d0))
* add seperator to naviation on mobile ([fc4f052](https://github.com/macite/doubtfire-deploy/commit/fc4f0527b144fd8f3b6e98b335e629f85fe1bb3b))
* add unloaded state to progressbar ([2c3a28e](https://github.com/macite/doubtfire-deploy/commit/2c3a28e9718879f55596221517db35bda8c09450))
* adjust due card layout ([0360a6e](https://github.com/macite/doubtfire-deploy/commit/0360a6e0868e995d7ba5c9091be556dad4bfd474))
* always display shortened task name in header ([a05c8ff](https://github.com/macite/doubtfire-deploy/commit/a05c8ffd9aef9c865f72458157b465f9de1e07f3))
* center pins along items in new task inbox ([6b3c0d2](https://github.com/macite/doubtfire-deploy/commit/6b3c0d2b1d5541fe36c6fbd03dfc752f43d03e18))
* center placeholder text in task inbox search bar & reduce padding on far-right ([ffec9b6](https://github.com/macite/doubtfire-deploy/commit/ffec9b6f4bfc9d2aee6aa762c41bcce1ed1823ba))
* center student and task name on bottom left screen ([e986199](https://github.com/macite/doubtfire-deploy/commit/e9861992e9e5a40076973a2215bcc919c1777b5d))
* center view all units button on home page ([9807dfd](https://github.com/macite/doubtfire-deploy/commit/9807dfd1f18e1efc9f882a67ef99f1d198a03ff7))
* centering of Administration icons on home page ([1043f74](https://github.com/macite/doubtfire-deploy/commit/1043f74e2ca5d23cad8c4d890a202b20ddb4bc37))
* change display name of student on bottom left screen from being nickname to full name ([5fe7790](https://github.com/macite/doubtfire-deploy/commit/5fe7790e23aec709f8be5a444bf84ebdf77c9ce5))
* change shown name on messages in chat to be student's full name ([93636c4](https://github.com/macite/doubtfire-deploy/commit/93636c400c1850e20320a57be010347541c5137c))
* chatbox spacing, placement of messages <> photos, distance between message & name ([dd9cb2a](https://github.com/macite/doubtfire-deploy/commit/dd9cb2ab3bdde886c2f297d8044986427febd366))
* ensure accepted TII eula details are retained ([e60ae54](https://github.com/macite/doubtfire-deploy/commit/e60ae547121f33edd7cc8d8c5d4afd27a1f90e8c))
* ensure blobs are freed on destroy ([ee017eb](https://github.com/macite/doubtfire-deploy/commit/ee017eb00a506c81a108ce6dec52f7f91064d350))
* ensure font is set to roboto ([a6ff4ce](https://github.com/macite/doubtfire-deploy/commit/a6ff4cee9794e37a208af28d7d085182441fa555))
* ensure loadedUnitRoles is public in global ([b92159f](https://github.com/macite/doubtfire-deploy/commit/b92159ff33cf9537c0ccec50d57a54636315bec4))
* ensure logout in timeout always signs out ([3380075](https://github.com/macite/doubtfire-deploy/commit/33800759083156682014f0f63bc83a0283ae96fa))
* ensure mat menu icons have correct tags ([f971ad1](https://github.com/macite/doubtfire-deploy/commit/f971ad1cf7fa56de0f4e97e9533a0567db897da4))
* ensure only staff need to accept turn it in EULA ([029c40b](https://github.com/macite/doubtfire-deploy/commit/029c40b556bb1709e75547615b2d1a1109997a74))
* ensure pdf actions loads after pdf loaded ([0425c54](https://github.com/macite/doubtfire-deploy/commit/0425c5465a678509e1a8d719fef39975c4d8e9e5))
* ensure task pdf viewer works ([d3d1bf8](https://github.com/macite/doubtfire-deploy/commit/d3d1bf8564c6e6134130b44df90bef42430f4654))
* ensure task submission status updated on init ([ca77c92](https://github.com/macite/doubtfire-deploy/commit/ca77c92d251bf4087964886579de642f6f300b9a))
* ensure teaching staff loaded before units in a teaching period ([f90eef7](https://github.com/macite/doubtfire-deploy/commit/f90eef7f7cd5289c60b77345d1905894384e6442))
* ensure that timeout state not re-routed ([c16ee90](https://github.com/macite/doubtfire-deploy/commit/c16ee90c2c372ea1889d3470e2be510aefd2245f))
* ensure welcome page still can go to timeout ([5253f2e](https://github.com/macite/doubtfire-deploy/commit/5253f2eb6fce1de1b6df585589f1cc2594ac87a8))
* excessive spacing below unit tags on home page ([1bfaa21](https://github.com/macite/doubtfire-deploy/commit/1bfaa216440d880d82875f519e9b3f0f59ddcc23))
* fix few type errors ([8a96e5b](https://github.com/macite/doubtfire-deploy/commit/8a96e5b33a095cd70222719b33d7dc853d67f347))
* fix file drop to support click to upload ([599cd9e](https://github.com/macite/doubtfire-deploy/commit/599cd9e82c1518113374f0675fc54dd1483fcc85))
* fix footer height not resetting on similarity ([19c43d7](https://github.com/macite/doubtfire-deploy/commit/19c43d7945c5848d1ca511e146fefdfa9735c49b))
* fix incorrect closing tag ([ad28818](https://github.com/macite/doubtfire-deploy/commit/ad28818fba9dac552a2adf14785c5bbf98b4e206))
* fix page height recalculation trigger ([8f219c3](https://github.com/macite/doubtfire-deploy/commit/8f219c31e9a3461626a9344352c4d7aa68c57c43))
* fix various build issues ([8b947ae](https://github.com/macite/doubtfire-deploy/commit/8b947aeea1cb0dfa4bac8e22ff5bdb2a9a82ec49))
* hide extension for staff if can't apply ([1699e50](https://github.com/macite/doubtfire-deploy/commit/1699e50f2d7424361e0f7d5a173bdd9fffd87c24))
* initialise inbox on return ([1249e96](https://github.com/macite/doubtfire-deploy/commit/1249e96f53ef9544cd81e3f2c3f1d5acf4a628f3))
* initialise inbox view ([1ae4ac9](https://github.com/macite/doubtfire-deploy/commit/1ae4ac9b304348f5528368d87ded3c26e8e5cf40))
* issues with UI in photo spacing and text alignment ([716ead3](https://github.com/macite/doubtfire-deploy/commit/716ead3497a8a2ecd1050484bd289c003a47dffa))
* make photo in chatbox fall to bottom ([aa4e814](https://github.com/macite/doubtfire-deploy/commit/aa4e81446546f1e62b08fd74ba8ac1e563e5efc8))
* make read receipt smaller to fix message alignment ([c869458](https://github.com/macite/doubtfire-deploy/commit/c869458cd45334e009ae83ab3c911033bc1987b9))
* null input checks on migrated cards ([7a192af](https://github.com/macite/doubtfire-deploy/commit/7a192af22bf1eef026d05a16edcc3a97c6abbebf))
* pass selected task to footer's user icon ([28782b1](https://github.com/macite/doubtfire-deploy/commit/28782b134cb03f5c334df48e8887f81393661bda))
* photo from below message to being inline ([0e97a03](https://github.com/macite/doubtfire-deploy/commit/0e97a03a491f4137ec301dd18a42130a845ebe37))
* reduce user badge clickable region ([7305f86](https://github.com/macite/doubtfire-deploy/commit/7305f866a9582e10dd870fad1861de4ce209a4e0))
* regenerate user icons on input changes ([257ab4e](https://github.com/macite/doubtfire-deploy/commit/257ab4eb63ec15de545193f8b60176ac33e17b01))
* remove call to teaching period name ([1e2e019](https://github.com/macite/doubtfire-deploy/commit/1e2e0198a32acd59c11932fde2a2f14a5bacf48f))
* remove dupe case in transition hook ([9808798](https://github.com/macite/doubtfire-deploy/commit/98087981e06296a1eb9a17f527c49ab9b27caef3))
* remove incorrect aria hidden tags ([46bfe21](https://github.com/macite/doubtfire-deploy/commit/46bfe2109e4b912a146201572671ff759fc02226))
* remove no PDF text from overlapping with icon ([c6543cf](https://github.com/macite/doubtfire-deploy/commit/c6543cf2f9be9644b7382eeb64699e15e461447a))
* remove old teaching periods from home ([4f4a617](https://github.com/macite/doubtfire-deploy/commit/4f4a6175f39ac9df75c7efe920ffcc15576cc98e))
* remove pct copy data ([6bb96b4](https://github.com/macite/doubtfire-deploy/commit/6bb96b49f436a7d4bd6f5e587b30a8528e6d75b7))
* remove user badge from old task panel ([9129956](https://github.com/macite/doubtfire-deploy/commit/9129956f41b78a8e3e84ffe9a124a7941d8905c1))
* require eula for any user ([daf7ba9](https://github.com/macite/doubtfire-deploy/commit/daf7ba9d9056c262cafc871b623c59a0ef837274))
* shrink header menu on small screens ([580445d](https://github.com/macite/doubtfire-deploy/commit/580445d25573bf00671246269c61685917c34867))
* spacing (of own/person messaging) is now right/left aligned respectively ([7d10aa0](https://github.com/macite/doubtfire-deploy/commit/7d10aa0f58e2d7c8e8fd45439d8c464fabe3508c))
* split header onto seperate lines on small screens ([d8a9016](https://github.com/macite/doubtfire-deploy/commit/d8a90168e58ef8d71f31f76d999d4f6a59232987))
* switch max pct to similarity flag in project ([094b418](https://github.com/macite/doubtfire-deploy/commit/094b418c1bff709e755bf7c61207ebf22bfc6106))
* task explorer 405 error ([7ea516c](https://github.com/macite/doubtfire-deploy/commit/7ea516ce8e346d46e8acf68c8b41fa81485515ba))
* task submission pdf downloading ([b0becb4](https://github.com/macite/doubtfire-deploy/commit/b0becb4c76e4e45f10782561a6b53a322eb43665))
* tweak theme.scss file ([393770b](https://github.com/macite/doubtfire-deploy/commit/393770b35d1688d27bce47e1d6b94735a1822494))
* use angular 15 ([d0104cc](https://github.com/macite/doubtfire-deploy/commit/d0104cc57edda68a1a165bdf1fd7cf75bd74ec68))
* use correct task object in task pinning ([a5fceb0](https://github.com/macite/doubtfire-deploy/commit/a5fceb048b931dbd5ccc3ad5d4fd898b146284fb))
* use correct theming import ([b0d3232](https://github.com/macite/doubtfire-deploy/commit/b0d3232eaed2096296cf025437dda26ddcd595e0))
* use disabled blinding ([628ca55](https://github.com/macite/doubtfire-deploy/commit/628ca55b4e8f569f751b78ead7a50fa9e086ccec))
* use new state name in task dropdown ([3c2fe44](https://github.com/macite/doubtfire-deploy/commit/3c2fe444d398bcedb5c998a47683d04279996680))
* use onChanges rather than input setter ([8069c21](https://github.com/macite/doubtfire-deploy/commit/8069c21d9ecfc412dea37cade8e8a37e79730f01))
* ensure teaching staff loaded before units in a teaching period ([f90eef7](https://github.com/macite/doubtfire-deploy/commit/f90eef7f7cd5289c60b77345d1905894384e6442))
* reinstate break model in teaching period editor ([f8dde88](https://github.com/macite/doubtfire-deploy/commit/f8dde88a42bc7cc27f6a611a7a3623e3c23d0990))

### [7.0.17](https://github.com/macite/doubtfire-deploy/compare/v7.0.16...v7.0.17) (2023-12-01)

### [7.0.16](https://github.com/macite/doubtfire-deploy/compare/v7.0.15...v7.0.16) (2023-11-10)


### Bug Fixes

* correct broken learning outcome alignment text ([4ac5ffc](https://github.com/macite/doubtfire-deploy/commit/4ac5ffcb4951df86ca062ab0aace87143ffa1a01))

### [7.0.15](https://github.com/macite/doubtfire-deploy/compare/v7.0.14...v7.0.15) (2023-06-20)


### Bug Fixes

* handle null campus in projects ([48ab807](https://github.com/macite/doubtfire-deploy/commit/48ab807b06c794cf3bfd77aacb9bee64a278c78d))

### [7.0.14](https://github.com/macite/doubtfire-deploy/compare/v7.0.13...v7.0.14) (2023-06-18)


### Features

* sort staff in unit import ([5399627](https://github.com/macite/doubtfire-deploy/commit/539962715916a1c5a8ca6314095d841305492a8a))
* unit import staff autocomplete ([b489620](https://github.com/macite/doubtfire-deploy/commit/b489620e8eb2f20379d18fcf27a3ecc951c924a5))

### [7.0.13](https://github.com/macite/doubtfire-deploy/compare/v7.0.12...v7.0.13) (2023-06-17)


### Bug Fixes

* correct location of gtag ([a681622](https://github.com/macite/doubtfire-deploy/commit/a681622bd707acf40612136e2af10e85f3fa4bad))
* update google analytics ([c0b913a](https://github.com/macite/doubtfire-deploy/commit/c0b913aa3187abbe31e743390bb68c6daba48bf0))

### [7.0.12](https://github.com/macite/doubtfire-deploy/compare/v7.0.9...v7.0.12) (2023-06-17)


### Features

* streamline unit import ([4e6827c](https://github.com/macite/doubtfire-deploy/commit/4e6827c1a57dd22ffda38329d7ecc5cf56097c40))


### Bug Fixes

* grade should not updated on assessment fail ([6e065e6](https://github.com/macite/doubtfire-deploy/commit/6e065e61702be5bde11a05675346dbdea8f1843d))
* tasks inclusion in portfolio creation ([f86a8c5](https://github.com/macite/doubtfire-deploy/commit/f86a8c5571059bb1d2606d90cb3902bfb6f30b4b))

### [7.0.11](https://github.com/macite/doubtfire-deploy/compare/v7.0.10...v7.0.11) (2023-06-02)


### Bug Fixes

* grade should not updated on assessment fail ([6e065e6](https://github.com/macite/doubtfire-deploy/commit/6e065e61702be5bde11a05675346dbdea8f1843d))

### [7.0.10](https://github.com/macite/doubtfire-deploy/compare/v7.0.9...v7.0.10) (2023-05-30)


### Bug Fixes

* tasks inclusion in portfolio creation ([f86a8c5](https://github.com/macite/doubtfire-deploy/commit/f86a8c5571059bb1d2606d90cb3902bfb6f30b4b))

### [7.0.9](https://github.com/macite/doubtfire-deploy/compare/v7.0.7...v7.0.9) (2023-05-24)


### Bug Fixes

* delete for project portfolio ([1f2d603](https://github.com/macite/doubtfire-deploy/commit/1f2d603ed582198931f0454f6fe73d3592f3d516))
* portfolio task list performance ([6ecef85](https://github.com/macite/doubtfire-deploy/commit/6ecef85471542bd308d0041e098bd58a7e216455))

### [7.0.8](https://github.com/macite/doubtfire-deploy/compare/v7.0.6...v7.0.8) (2023-05-24)


### Bug Fixes

* delete for project portfolio ([1f2d603](https://github.com/macite/doubtfire-deploy/commit/1f2d603ed582198931f0454f6fe73d3592f3d516))
* ensure portfolio files can be deleted ([3ec331a](https://github.com/macite/doubtfire-deploy/commit/3ec331a980759a11cebba9b8bbc033bed9d1a696))

### [7.0.7](https://github.com/macite/doubtfire-deploy/compare/v7.0.3...v7.0.7) (2023-05-16)


### Features

* add csv code file submissions ([920ba5a](https://github.com/macite/doubtfire-deploy/commit/920ba5a0674467b51e742b00428977a4775a867b))


### Bug Fixes

* ensure message times are shown ([d67a49b](https://github.com/macite/doubtfire-deploy/commit/d67a49b3cb70b58f45f17cc2c8c7642d9dc6b6e0))
* ensure portfolio files can be deleted ([3ec331a](https://github.com/macite/doubtfire-deploy/commit/3ec331a980759a11cebba9b8bbc033bed9d1a696))
* ensure that system role access depends on current user ([e903151](https://github.com/macite/doubtfire-deploy/commit/e903151c6b2a6705a9ed4327aa9a983829eb4126))
* hide submitted date for tasks not submitted ([f74fb55](https://github.com/macite/doubtfire-deploy/commit/f74fb55659e67c527da84116978673ca2b285145))

### [7.0.6](https://github.com/macite/doubtfire-deploy/compare/v7.0.5...v7.0.6) (2023-04-04)


### Bug Fixes

* ensure message times are shown ([d67a49b](https://github.com/macite/doubtfire-deploy/commit/d67a49b3cb70b58f45f17cc2c8c7642d9dc6b6e0))

### [7.0.5](https://github.com/macite/doubtfire-deploy/compare/v7.0.4...v7.0.5) (2023-03-21)


### Bug Fixes

* hide submitted date for tasks not submitted ([f74fb55](https://github.com/macite/doubtfire-deploy/commit/f74fb55659e67c527da84116978673ca2b285145))

### [7.0.4](https://github.com/macite/doubtfire-deploy/compare/v7.0.3...v7.0.4) (2023-03-21)


### Features

* add csv code file submissions ([920ba5a](https://github.com/macite/doubtfire-deploy/commit/920ba5a0674467b51e742b00428977a4775a867b))


### Bug Fixes

* ensure that system role access depends on current user ([e903151](https://github.com/macite/doubtfire-deploy/commit/e903151c6b2a6705a9ed4327aa9a983829eb4126))

### [7.0.3](https://github.com/macite/doubtfire-deploy/compare/v7.0.2...v7.0.3) (2023-03-20)


### Features

* pull overseer docker image ([c6eba36](https://github.com/macite/doubtfire-deploy/commit/c6eba369859aef212004d18d639f11c92ad54dc4))


### Bug Fixes

* added addtional return to staffaligntmentsfortasksdefintions method in unit modal ([76a9614](https://github.com/macite/doubtfire-deploy/commit/76a96147bac1f8ffefb1cb4c1745f16ffcd894d2))
* connected test submission for overseer ([6b66899](https://github.com/macite/doubtfire-deploy/commit/6b66899a5b5e1baa27a229faac9f5eb265bb2aa1))
* ensure services work when removing relation ([611b6a7](https://github.com/macite/doubtfire-deploy/commit/611b6a7e02b5ed8b5e954a3596b5f341a72bbb96))

### [7.0.2](https://github.com/macite/doubtfire-deploy/compare/v7.0.1...v7.0.2) (2023-03-11)


### Bug Fixes

* download groups and members ([b978796](https://github.com/macite/doubtfire-deploy/commit/b97879659667c7c0908512fabeffe4f550e793cb))
* download users ([a9e978f](https://github.com/macite/doubtfire-deploy/commit/a9e978ff52f50b5f06d117f27af73e70ba9ea42b))
* ensure filters limit their search where needed ([f51b0a4](https://github.com/macite/doubtfire-deploy/commit/f51b0a48eee64c98209e2570a32f1e163eca2466))
* ensure name is included in project filter ([d5fc94a](https://github.com/macite/doubtfire-deploy/commit/d5fc94a6d2a540789edd56f751800c0fe14f3d60))
* ensure only active units show in project home ([c27a6b5](https://github.com/macite/doubtfire-deploy/commit/c27a6b525106aaade9e658b6e69cb414aa240d6c))
* pagination on student admin page ([1549c46](https://github.com/macite/doubtfire-deploy/commit/1549c46dc9e27f36bac3817dd19b67f0f8911f2d))

### [7.0.1](https://github.com/macite/doubtfire-deploy/compare/v7.0.0...v7.0.1) (2023-03-03)


### Bug Fixes

* add preffered name back to profile editor ([521273d](https://github.com/macite/doubtfire-deploy/commit/521273dd9d284c5b752d14744a16e2245c369a3e))
* ensure auth update can occur ([abb43d8](https://github.com/macite/doubtfire-deploy/commit/abb43d8d7b216f31e5fff4370a35a78561b608b8))
* ensure edit user modal has edit mode ([0ffc5c7](https://github.com/macite/doubtfire-deploy/commit/0ffc5c7554e7a36c5dd9868ae4014168ea73915d))
* ensure only correct users can edit systemRole ([84f9320](https://github.com/macite/doubtfire-deploy/commit/84f93202d1edb0ee05dcf7493143b43bd74b33ab))
* ensure that groups can be added when a tutorial has no tutor ([ee8bc3c](https://github.com/macite/doubtfire-deploy/commit/ee8bc3ca07c5cbd8dcab70d7133285d0da66b3ff))
* ensure user icon refreshes ([1aff57a](https://github.com/macite/doubtfire-deploy/commit/1aff57aa997d48973842d9e4ae08fa3c87c88852))

## [7.0.0](https://github.com/macite/doubtfire-deploy/compare/v6.0.18...v7.0.0) (2023-02-23)


### Features

* add migrated welcome wizard ([dd37e83](https://github.com/macite/doubtfire-deploy/commit/dd37e8351f2042ee37161f0d6349e2b7efa42d7e))
* add new user settings dialog ([cdeb7c6](https://github.com/macite/doubtfire-deploy/commit/cdeb7c624330054fb5ed1594288eaad7c8c2d87f))
* add pronouns to user model and wizard ([11c7a03](https://github.com/macite/doubtfire-deploy/commit/11c7a03b79c2347dc87933ac5041ff7166ee2fc3))
* add user badge component ([9fc9e62](https://github.com/macite/doubtfire-deploy/commit/9fc9e62a0093b99dfdc4329ec6b7ccedf5cd1118))
* improve messaging around late submissions ([31db767](https://github.com/macite/doubtfire-deploy/commit/31db767ceeabe3e62b3b44b050589ebb0334b993))
* make user setting form support other users ([2bdf5ba](https://github.com/macite/doubtfire-deploy/commit/2bdf5ba6f17b0a227588c0e0adffe17612cc8f89))
* new snackbar alert in edit profile save ([cbc157a](https://github.com/macite/doubtfire-deploy/commit/cbc157a41521fe7de952eef9d904e65a68861713))
* use new user badge component ([0c12efb](https://github.com/macite/doubtfire-deploy/commit/0c12efb3a08bcbcf6f4829b002d32f807a005d7f))


### Bug Fixes

* add button type to edit profile form button ([abfd5e7](https://github.com/macite/doubtfire-deploy/commit/abfd5e7ac114db5175d3c7a1023de0c7885f464f))
* add task to comments when created by user ([3f78e48](https://github.com/macite/doubtfire-deploy/commit/3f78e48b42b5d0851b30482cba4ee9e582fd6d2f))
* add tooltip delay to tutor inbox ([d1b34b4](https://github.com/macite/doubtfire-deploy/commit/d1b34b41e01a0863b5056523af5ab40e4912c5f8))
* cache udpated user when updated ([b9fae7f](https://github.com/macite/doubtfire-deploy/commit/b9fae7f76ef0f0280c41681295ec86cecc216f79))
* clear user cache when sign out ([4dfe5e1](https://github.com/macite/doubtfire-deploy/commit/4dfe5e10b6f14fc9ab41f70da4d63847f55b77c6))
* downgrade transition hook service ([53e2867](https://github.com/macite/doubtfire-deploy/commit/53e28676f1c187f2216941ac57022f522cc31d4b))
* ensure alert service sanitises message ([87ebe3a](https://github.com/macite/doubtfire-deploy/commit/87ebe3a65357226a1109022269dc0576ea51ee9a))
* ensure edit profile goes home on welcome ([ffa356f](https://github.com/macite/doubtfire-deploy/commit/ffa356f2605c443cdf84fb9e6ec00c3c99dd2904))
* ensure status class works with undefined data ([95190a8](https://github.com/macite/doubtfire-deploy/commit/95190a8c18f077d9d2b7eb6ea622227e46c167cd))
* ensure title shows for students ([36e16db](https://github.com/macite/doubtfire-deploy/commit/36e16dba3f8bd2d9bde849cb4ed9d43abb2920cf))
* fix emoji picker ([2d4b37d](https://github.com/macite/doubtfire-deploy/commit/2d4b37d756dcfb5c9a9e52b8079cf03ae21e1bce))
* fix package file ([7ee7f2f](https://github.com/macite/doubtfire-deploy/commit/7ee7f2f804547702c250c8254f2a290012fe30d5))
* go to sign in if anon user in welcome ([f8ab160](https://github.com/macite/doubtfire-deploy/commit/f8ab160bffc3e23770b3720e1a8887349b2fed86))
* go to sign in if anonymous user is at home ([7de1eaf](https://github.com/macite/doubtfire-deploy/commit/7de1eaf2cee6151b6b8b2bbb9546b7e350ccd9ca))
* hide the header when going to welcome state ([6b46fcd](https://github.com/macite/doubtfire-deploy/commit/6b46fcd6028100187c13a1c487c6c551cd368ff4))
* improve filter of all project list ([c3adf99](https://github.com/macite/doubtfire-deploy/commit/c3adf993d278291406a662472765f9b4fecc58b0))
* missing directive ([d6d1ed9](https://github.com/macite/doubtfire-deploy/commit/d6d1ed98b9d4e75fa194406710019723ed1cf65e))
* only save hasRunFiirstTime if valid save ([3895018](https://github.com/macite/doubtfire-deploy/commit/38950180fb34ee8ee11b16bbc79316b80ee151de))
* only save user once on edit profile ([b5ee9c8](https://github.com/macite/doubtfire-deploy/commit/b5ee9c8a0aee2915300a3df4ce57df180074caca))
* only set container css to sign in and welcome ([a4ceca7](https://github.com/macite/doubtfire-deploy/commit/a4ceca70ac3f5d7e3aeb6f250244f3531d84fae0))
* project refresh tasks url data ([4027dc1](https://github.com/macite/doubtfire-deploy/commit/4027dc15081f520ceb30c67e650059408d3b86d0))
* reinstate group submission functionality ([63702a6](https://github.com/macite/doubtfire-deploy/commit/63702a6a59feeae2bdb59f0ad902ce2a12ec0154))
* reinstate portfolio assessment view ([9282a93](https://github.com/macite/doubtfire-deploy/commit/9282a938ffc9f4e622407d98d9deee79479ca757))
* reinstate stateRegistry in coffee files ([481d072](https://github.com/macite/doubtfire-deploy/commit/481d07299ffbb10918f7f42c4e71d0e95a7b2867))
* remove extra / in api call for task service ([c328590](https://github.com/macite/doubtfire-deploy/commit/c3285904fef53985e79cda109b526e919af178ae))
* remove uneccessary '>' ([565cc10](https://github.com/macite/doubtfire-deploy/commit/565cc10988f9c0b1da4f6721db7e51d5cf197250))
* sanitise data going to d3 ([11a24b4](https://github.com/macite/doubtfire-deploy/commit/11a24b45a2fb717bffd164388b220fe803df7e41))
* send the custom pronounds only if they exist ([71e2f58](https://github.com/macite/doubtfire-deploy/commit/71e2f5882c0cae02ce87a6b1748f6882eb53cad2))
* task pdf and resource download for tasks view ([6b36f4e](https://github.com/macite/doubtfire-deploy/commit/6b36f4e51e41199a17502b42a250c0af759fdf9f))
* use const in home.component ([e16aeec](https://github.com/macite/doubtfire-deploy/commit/e16aeecf6d29e9fc36f69ab4bf77bc62c294cbe5))
* xss issue with html bind ([07c6b1f](https://github.com/macite/doubtfire-deploy/commit/07c6b1f8a10401dfb9c6a07ce7590eb388a5dd9b))

### [6.0.18](https://github.com/macite/doubtfire-deploy/compare/v6.0.17...v6.0.18) (2022-09-29)

### [6.0.17](https://github.com/macite/doubtfire-deploy/compare/v6.0.16...v6.0.17) (2022-09-08)


### Bug Fixes

* keep audio recorder in DOM when clearing ([977f327](https://github.com/macite/doubtfire-deploy/commit/977f3279e154bc74ba073567eab5324e57d968db))

### [6.0.16](https://github.com/macite/doubtfire-deploy/compare/v6.0.15...v6.0.16) (2022-09-08)


### Bug Fixes

* ensure form components implement ngOnInit ([4b0a7ab](https://github.com/macite/doubtfire-deploy/commit/4b0a7ab738af9c7c786475e39c1e1bcf53a546d7))
* fix canvas rect width/height calc ([7f22531](https://github.com/macite/doubtfire-deploy/commit/7f225318f09cb7d8198fca0981587554a52b0d90))
* fix emoji regex pattern ([b2206d2](https://github.com/macite/doubtfire-deploy/commit/b2206d23b91f87cb0f303ca49cf81faa214f0910))

### [6.0.15](https://github.com/macite/doubtfire-deploy/compare/v6.0.14...v6.0.15) (2022-09-01)


### Features

* format code using ESLint and Prettier ([4d74d3b](https://github.com/macite/doubtfire-deploy/commit/4d74d3b73598cafbb6c6db4a60919b803cf3d2da))
* portfolio automation ([b785d44](https://github.com/macite/doubtfire-deploy/commit/b785d44e65dd911fefcb344403925baa87af4e06))


### Bug Fixes

* address minor eslint issues ([9861d96](https://github.com/macite/doubtfire-deploy/commit/9861d96ccfa8ab82e931bfbaf89e76972fccbdde))
* escape dashes in unicode regex ([e541078](https://github.com/macite/doubtfire-deploy/commit/e541078b2eac62b7a4fa133b47807258a71958e1))
* include angular relevant lint rules ([31e7aba](https://github.com/macite/doubtfire-deploy/commit/31e7aba78dba6ffefccca38f9d9335cfc547f7cd))
* report all lint issues as warning ([a2334f2](https://github.com/macite/doubtfire-deploy/commit/a2334f2c5d3a4244e9505a0a759f7a5e7141bb5a))
* update the student list progress bar behavior ([778717b](https://github.com/macite/doubtfire-deploy/commit/778717b3acae8abe4980c45de8ef40ed1ac54203))

### [6.0.14](https://github.com/macite/doubtfire-deploy/compare/v6.0.13...v6.0.14) (2022-06-03)

### [6.0.13](https://github.com/macite/doubtfire-deploy/compare/v6.0.12...v6.0.13) (2022-06-03)


### Features

* add new comment composer ([e83261e](https://github.com/macite/doubtfire-deploy/commit/e83261ea36f9816519d9036874240cf7e3fa0a79))
* add smoother loading for task comments ([b6b57ae](https://github.com/macite/doubtfire-deploy/commit/b6b57ae4696ac39255f3060b64113f229d66fb8b))
* filter tasks in inbox based on task definition stream ([7c996f1](https://github.com/macite/doubtfire-deploy/commit/7c996f110054b7d0e5959eff96cdd90faf289725))


### Bug Fixes

* add missing dependencies in component tests ([8a256c6](https://github.com/macite/doubtfire-deploy/commit/8a256c699899b5d79d6caeb3791b1db06b41ded7))
* can download all task resources ([9343625](https://github.com/macite/doubtfire-deploy/commit/93436254391b6eef0ef9b351f45b355bdfd50f3f))
* change task definition filter label in inbox ([f580d47](https://github.com/macite/doubtfire-deploy/commit/f580d4795c75d34166dad53ad6566ed19ff666c6))
* correct and simplify toggle logic ([945a41f](https://github.com/macite/doubtfire-deploy/commit/945a41f74374e4a609d302d36277dd5fc6aa3be8))
* disable incomplete user service tests ([5422245](https://github.com/macite/doubtfire-deploy/commit/54222459a3fdab44e28bb42b554a0b456f2286e9))
* ensure test dependencies are compatible ([05ea871](https://github.com/macite/doubtfire-deploy/commit/05ea8711ef680fa5d81227060e3a1c1a10919ce3))
* ensure that portfolio download gets name from server ([e9a29ae](https://github.com/macite/doubtfire-deploy/commit/e9a29ae30555bc91cbe36cf84384494568a4194a))
* fix the error message for entity-form ([5fc1285](https://github.com/macite/doubtfire-deploy/commit/5fc128526a42e1bc0d1489e5da904692a0ff4446))
* reduce text in specific tutorial filter ([b170781](https://github.com/macite/doubtfire-deploy/commit/b1707812a0de9e3f7f1db0ae7b77c701fb0bc3f0))
* simplify student filter ([8e1b7b7](https://github.com/macite/doubtfire-deploy/commit/8e1b7b7aa8f02e1de2f585a716334409ca8e06cd))
* update description of student filter ([5c6a89b](https://github.com/macite/doubtfire-deploy/commit/5c6a89b733954828a8e7c6768f521e0ba85c83b2))
* use nullish coalescing in task comment comp ([4258495](https://github.com/macite/doubtfire-deploy/commit/4258495b6f8e3e4f60d9a01f92f5c5853eab91c0))

### [6.0.12](https://github.com/macite/doubtfire-deploy/compare/v6.0.11...v6.0.12) (2022-04-26)


### Features

* add feature tutor can see the student target grade when marking ([c24e13b](https://github.com/macite/doubtfire-deploy/commit/c24e13b20a89f42619ffd68a67d56bda16e1253b))


### Bug Fixes

* permission policy allows microphone access ([cd65424](https://github.com/macite/doubtfire-deploy/commit/cd654241a12a7ab3f7eff634f44940c2bce54b69))

### [6.0.11](https://github.com/macite/doubtfire-deploy/compare/v6.0.10...v6.0.11) (2022-03-22)


### Bug Fixes

* fix the data for group and stream not align ([575a819](https://github.com/macite/doubtfire-deploy/commit/575a819a9f4a348ed78578ea5910ac96ac739ec7))
* improve overseer integration ([182370d](https://github.com/macite/doubtfire-deploy/commit/182370d6ea40150b4ce8224ee5ca656a2746e440))

### [6.0.10](https://github.com/macite/doubtfire-deploy/compare/v6.0.9...v6.0.10) (2022-03-17)

### [6.0.9](https://github.com/macite/doubtfire-deploy/compare/v6.0.8...v6.0.9) (2022-03-03)


### Bug Fixes

* can download file submissions from magnifying glass ([b2c0ec7](https://github.com/macite/doubtfire-deploy/commit/b2c0ec74c8d507236f24eee7a448a642930df098))

### [6.0.8](https://github.com/macite/doubtfire-deploy/compare/v6.0.7...v6.0.8) (2022-03-03)


### Bug Fixes

* avoid mediaRecorder for Safari ([7f6bff3](https://github.com/macite/doubtfire-deploy/commit/7f6bff3073277edecbdb05d5de58f559511e89f8))
* provide ui to edit tutorial streams ([582148e](https://github.com/macite/doubtfire-deploy/commit/582148e3ce9f344292f1a102cd1c5c4e2a66192b))
* tutorial time can be any string ([bd76698](https://github.com/macite/doubtfire-deploy/commit/bd7669833e1335eff0af1da30d9ca36946a7dd58))

### [6.0.7](https://github.com/macite/doubtfire-deploy/compare/v6.0.6...v6.0.7) (2022-02-28)


### Bug Fixes

* download submission needs header in task submission card ([7c207d3](https://github.com/macite/doubtfire-deploy/commit/7c207d3eef0d7070de3348ef7603a28173b9d651))

### [6.0.6](https://github.com/macite/doubtfire-deploy/compare/v6.0.5...v6.0.6) (2022-02-28)


### Bug Fixes

* ensure submission history only shows for overseer tasks ([b2fc395](https://github.com/macite/doubtfire-deploy/commit/b2fc395193dc79b67f4243e43534250eb0b94626))

### [6.0.5](https://github.com/macite/doubtfire-deploy/compare/v6.0.4...v6.0.5) (2022-02-28)

### [6.0.4](https://github.com/macite/doubtfire-deploy/compare/v6.0.3...v6.0.4) (2022-02-28)


### Bug Fixes

* correct date representations ([655c512](https://github.com/macite/doubtfire-deploy/commit/655c5125115cc17bff43122ef0fd1f0413357b4a))
* correct link to task inbox ([92fe194](https://github.com/macite/doubtfire-deploy/commit/92fe1945221c893ce07d90a6c27bc0a0c2e34ae0))
* correct PDF viewer updating when url changes ([dc4b372](https://github.com/macite/doubtfire-deploy/commit/dc4b3729e8a5c883edbca1c9752fda2413d53ebd))
* ensure audio blob is freed in player ([240ef9a](https://github.com/macite/doubtfire-deploy/commit/240ef9a67b9f8cac21484571687928105a1ecf8f))
* ensure task definition CSV and zip can be downloaded ([b8ba310](https://github.com/macite/doubtfire-deploy/commit/b8ba310f22a7265092d0b5c7fb7adef0c075750a))

### [6.0.3](https://github.com/macite/doubtfire-deploy/compare/v6.0.2...v6.0.3) (2022-02-27)


### Bug Fixes

* ensure CORs return blob, data, and ws ([60cfd30](https://github.com/macite/doubtfire-deploy/commit/60cfd30069467f09adbcaf4dd98c9d92e4f042c3))

### [6.0.2](https://github.com/macite/doubtfire-deploy/compare/v6.0.1...v6.0.2) (2022-02-24)

### [6.0.1](https://github.com/macite/doubtfire-deploy/compare/v6.0.0...v6.0.1) (2022-02-22)


### Bug Fixes

* ensure tutorial enrol button shows correctly ([564af34](https://github.com/macite/doubtfire-deploy/commit/564af34767ff263f65319ee198d3558ce2d57a08))

## [6.0.0](https://github.com/macite/doubtfire-deploy/compare/v5.0.5...v6.0.0) (2022-02-02)


### Features

* add ability to filter groups ([3b3ba04](https://github.com/macite/doubtfire-deploy/commit/3b3ba0447a3067dfd57616910bc9b2b493728122))
* add compose to simplify testing in isolation of api ([7b324f2](https://github.com/macite/doubtfire-deploy/commit/7b324f23749e29b69322857eb4bcf0395b39e324))
* add deploy contributions to about menu ([0fcd614](https://github.com/macite/doubtfire-deploy/commit/0fcd614a4511aa6994202a74a0863ae4a38adf90))
* add header nav links for admin and profile ([1d34d02](https://github.com/macite/doubtfire-deploy/commit/1d34d0281c80d6186b4e5558d85a2e3153e3937a))
* add new global state service ([99aa0dd](https://github.com/macite/doubtfire-deploy/commit/99aa0dd67524f15cec0fdb14a35690bff96f7e08))
* add new header ([fbac905](https://github.com/macite/doubtfire-deploy/commit/fbac905eec36ecb4c7a29af8fe48706bfbcd0b0e))
* add new header hiding ([a1f77c0](https://github.com/macite/doubtfire-deploy/commit/a1f77c02c8ca7facffbaaa7d70a8230a97e07983))
* add new home page ([f11f850](https://github.com/macite/doubtfire-deploy/commit/f11f850b78a90d3a93cab2c4eabdec7d91845a3c))
* add nginx host for production image ([0c54113](https://github.com/macite/doubtfire-deploy/commit/0c54113398345c177a142fc39039f47d8165e8a4))
* add notification settings to new header ([d7bbfad](https://github.com/macite/doubtfire-deploy/commit/d7bbfadef6e241e9063c4a149f2e7aa854e84bfa))
* add state links to all header dropdowns ([9630591](https://github.com/macite/doubtfire-deploy/commit/9630591b42906ce6b0d4bc60a3dad767e12c9852))
* Add support for files from Elements of Computer Systems ([#416](https://github.com/macite/doubtfire-deploy/issues/416)) ([947f4f3](https://github.com/macite/doubtfire-deploy/commit/947f4f3a1232a5e7cec4a0a3a7f538b2b8c7f564))
* advertise the Doubtfire version in about menu ([1906ba6](https://github.com/macite/doubtfire-deploy/commit/1906ba66c60bff21861b0850fc0c7e9b529523ac))
* change loading to 2 sec from 3 ([a44935d](https://github.com/macite/doubtfire-deploy/commit/a44935d31fa3b4a3089c66b29efb62c128ac4951))
* dynamically generate user icon bg color ([c81e081](https://github.com/macite/doubtfire-deploy/commit/c81e081ddfdaa35140e942f3d4b4ff031622cd53))
* finalise new task-dropdown component ([975f018](https://github.com/macite/doubtfire-deploy/commit/975f01824cdb78cd93be26ca4bc96350b318d7c4))
* finalise unit dropdown component ([e4d4d39](https://github.com/macite/doubtfire-deploy/commit/e4d4d39171f40dd7e0fe1e34f9689fa8258730fb))
* make new home logo navigable ([59b595c](https://github.com/macite/doubtfire-deploy/commit/59b595c2b61d84c621abf6f53c216bae0f430441))
* remove old header from index.html ([58aa116](https://github.com/macite/doubtfire-deploy/commit/58aa1162370b673bcf006495ebc33a994d7eeca0))
* support SAML-based auth ([25098d2](https://github.com/macite/doubtfire-deploy/commit/25098d20424239c0aab0513736f49e3fb8bcd0e9))
* wait for auth before loading units ([50dbf15](https://github.com/macite/doubtfire-deploy/commit/50dbf15117ebf44119d45962c2156b5a9c381275))


### Bug Fixes

*  adjust location of node modules in docker ([0774ace](https://github.com/macite/doubtfire-deploy/commit/0774acea8afc460286a3029078d0d1cea7128600))
* add currentiewEntity null check for signout ([de7d2f4](https://github.com/macite/doubtfire-deploy/commit/de7d2f41341c6465b13c82aa1b55f19adfea26f3))
* Add username to signin redirection ([1451ffb](https://github.com/macite/doubtfire-deploy/commit/1451ffb54050697062bfc4f147c790ee7d13f330))
* consolidate aaf/saml formats ([f8f6111](https://github.com/macite/doubtfire-deploy/commit/f8f61119fafac5ac2bcb31684cbc00964a20286b))
* destroy header when hidden so it is recreated ([ae5fd79](https://github.com/macite/doubtfire-deploy/commit/ae5fd7983ad1f92eac79ef7889709ef655aa563d))
* determine sso login by method field not url ([ac907da](https://github.com/macite/doubtfire-deploy/commit/ac907da746055ef8c69cd76780022cf72f7260f9))
* disable http interceptor ([480b0f1](https://github.com/macite/doubtfire-deploy/commit/480b0f1db3fb52437d073e3053acaebcd348136e))
* don't copy package lock ([d659999](https://github.com/macite/doubtfire-deploy/commit/d6599999f11a84178492df68586165c2250a2b07))
* don't load d3 as a module ([972a4d5](https://github.com/macite/doubtfire-deploy/commit/972a4d575f7ba476fb1971b7ab14f831ca394e27))
* don't use alpine image ([d275318](https://github.com/macite/doubtfire-deploy/commit/d275318bf316c5f795b219eee6396db02fae4af5))
* don't use ref to current user profile header ([03b5527](https://github.com/macite/doubtfire-deploy/commit/03b5527d75b5c497ffa133f4f4e977c03bfccf3d))
* don't use relative font load ([3374ec1](https://github.com/macite/doubtfire-deploy/commit/3374ec1abd3670bd2eaf371b13dd04f8ee570d33))
* ensure groups load correctly ([b4a04b2](https://github.com/macite/doubtfire-deploy/commit/b4a04b204149931d7b954e200f5a0fb160ac2b55))
* ensure service working is enabled before checking updates ([fe6c533](https://github.com/macite/doubtfire-deploy/commit/fe6c53304d85980f71fbc4f0dc7dca9965b71b3e))
* fix hide header admin css logic ([8ef4285](https://github.com/macite/doubtfire-deploy/commit/8ef42858e6e3c792f9ee36ffc1f233ff95bf454c))
* fix icon pop-in issue ([f509f21](https://github.com/macite/doubtfire-deploy/commit/f509f21b3aaa7771af36293007b9c9d3a52c629b))
* Get remaining unit URLs to work without auth token ([b2c9d71](https://github.com/macite/doubtfire-deploy/commit/b2c9d7140b5bcd7f394e005e34e926573d44f81a))
* get test submission working in task def editor ([c23cdbf](https://github.com/macite/doubtfire-deploy/commit/c23cdbf648e20b983043f6ad39b24d3ff147f384))
* give entity service classes access to http client ([6ce9ea2](https://github.com/macite/doubtfire-deploy/commit/6ce9ea21b99475a4970bbab6062d9a71732aca32))
* hide admin settings from convenors/students ([8f45070](https://github.com/macite/doubtfire-deploy/commit/8f45070c7b287485324f119a50b9296e93ee9274))
* hide old units from home ([f122b71](https://github.com/macite/doubtfire-deploy/commit/f122b7126d0ef4e0f8d92e1df795e4151c75ae09))
* incorrect comparison check in pdf image comment ([a48aa86](https://github.com/macite/doubtfire-deploy/commit/a48aa864fefc7ed7e1c82641758c6dd934ce9f8c))
* lowercase grotesk fonts ([0663801](https://github.com/macite/doubtfire-deploy/commit/0663801946109db192a512f7b6e15f2db3bf18c2))
* Move auth for student csv batch enrol and withdraw ([6285cba](https://github.com/macite/doubtfire-deploy/commit/6285cba2102c939c439d5d1d45ded1e57f3cb71d))
* negative or finished unit progress on home ([3f7adfd](https://github.com/macite/doubtfire-deploy/commit/3f7adfd98df80d6a8d5640abe85c09b9bc29c030))
* remove auth token from overseer urls ([4613f02](https://github.com/macite/doubtfire-deploy/commit/4613f02757ee21969cc63da5a7fe860b69a38abf))
* Remove auth token from project portfolio url ([39b4f2e](https://github.com/macite/doubtfire-deploy/commit/39b4f2e8282f17c0f06532a0998a5d9093f235e7))
* Remove auth token from task alignment csv upload ([a6aae03](https://github.com/macite/doubtfire-deploy/commit/a6aae0363cb5edc6dc0a99d0754943b9cea5fcce))
* Remove auth token from task urls ([b3e4565](https://github.com/macite/doubtfire-deploy/commit/b3e4565fc30e461fbd9b1c42862c849aaa9bd2f0))
* Remove auth tokens from task completion url ([3d9a5cf](https://github.com/macite/doubtfire-deploy/commit/3d9a5cfa38fb30960b80dd8ce90dc5daf8f6c8c6))
* remove bad ref to headers for nginx ([c8f58fb](https://github.com/macite/doubtfire-deploy/commit/c8f58fb92265163f8521bfd2c93d2ea5b26503c7))
* Remove Bearer from auth headers ([9766334](https://github.com/macite/doubtfire-deploy/commit/97663342c025187a919c963bbe5abaf0c54f6f79))
* remove debug code in unit dropdown ([0bac26c](https://github.com/macite/doubtfire-deploy/commit/0bac26cb70821ace806e317ffdffda11108322a8))
* remove duplicate setting of OA status ([7ec6154](https://github.com/macite/doubtfire-deploy/commit/7ec6154fa4db33f0220ba9e7f995abb890226235))
* remove global package installs in dockerfile ([d0ae4bd](https://github.com/macite/doubtfire-deploy/commit/d0ae4bdade2cb444e51cbe7c3a9561d766cffb71))
* remove incorrect abstract initialisation ([f6729ff](https://github.com/macite/doubtfire-deploy/commit/f6729ffd3262636d3ad44e836020369a81fc51e2))
* remove splash after initial data loaded ([600eb7c](https://github.com/macite/doubtfire-deploy/commit/600eb7c8cd8459fe3452cd87c395e7af882b5b1d))
* revert base deploy image ([e78f639](https://github.com/macite/doubtfire-deploy/commit/e78f63953e938ae4764ac23cdfb85c61e4aa8776))
* revert nginx changes ([cdfdbaf](https://github.com/macite/doubtfire-deploy/commit/cdfdbaf153e0609043e31f5c60cf32d4fcaae22a))
* simplify Dockerfile for Doubtfire web to target development only ([1681bd4](https://github.com/macite/doubtfire-deploy/commit/1681bd4e7b3850a677a8b5e3e2290c03286c4bba))
* specify username as a state param ([1d577a3](https://github.com/macite/doubtfire-deploy/commit/1d577a379b99324575511d5db8defa15c93a36e4))
* switch task alignment download to file downloader ([e7e9059](https://github.com/macite/doubtfire-deploy/commit/e7e90598ec3962ba2852a4ac55f1ae59f3f1ded4))
* Switch task completion csv download ([295c2c3](https://github.com/macite/doubtfire-deploy/commit/295c2c3f4b9e636e1a0b261ce0bda8d69e60cde7))
* update auth urls to remove token ([278e2f4](https://github.com/macite/doubtfire-deploy/commit/278e2f4d72cf4dc279939db7cb3352137318b857))
* update details in package lock and package to ensure npm install works ([d353581](https://github.com/macite/doubtfire-deploy/commit/d3535812d6b66c3f8176f3a5817c811cbc61dfb5))
* update sign-in template to use new sso scope variables ([ab2a28f](https://github.com/macite/doubtfire-deploy/commit/ab2a28f2f1f9e6fbc88aeb8006ce29011137685b))
* upgrade marked to resolve vulnerability ([1183290](https://github.com/macite/doubtfire-deploy/commit/11832906a4a9b40ca9465533e05e8778d221f447))
* use correct loading value in home template ([f530272](https://github.com/macite/doubtfire-deploy/commit/f5302728662e5a5adfd9fc80032db2c2620fd257))
* Use file downloader for task submissions ([858f805](https://github.com/macite/doubtfire-deploy/commit/858f8057ddc89e32798128b93c277c20f6c6ed53))
* use node 12 image ([6fc7f68](https://github.com/macite/doubtfire-deploy/commit/6fc7f68c1fd545c5114be8b557bb52ad8cc76072))
* various version and library fixes ([1c55364](https://github.com/macite/doubtfire-deploy/commit/1c553645bee513b1672b85484d2d9f89f7ac45ca))
* wip change service worker update checker ([8a845e8](https://github.com/macite/doubtfire-deploy/commit/8a845e8a6d6a96d3b2c195736ab6ac59b293c148))

### [5.0.4](https://github.com/macite/doubtfire-deploy/compare/v5.0.3...v5.0.4) (2021-12-06)

### [5.0.3](https://github.com/macite/doubtfire-deploy/compare/v5.0.2...v5.0.3) (2021-11-19)

### [5.0.2](https://github.com/macite/doubtfire-deploy/compare/v5.0.1...v5.0.2) (2021-11-19)

### [5.0.1](https://github.com/macite/doubtfire-deploy/compare/v5.0.0...v5.0.1) (2021-10-27)

## [5.0.0](https://github.com/macite/doubtfire-deploy/compare/v5.0.0-2...v5.0.0) (2021-10-13)


Add support for Overseer to the website.

### Features

* incorporate updated overseer ui ([9ac0e2e](https://github.com/macite/doubtfire-deploy/commit/9ac0e2ed6b9622da1f9a356a1e92de815ac33eca))


### Bug Fixes

*  remove Ant Design import from task assessment modal. ([c7c1ec2](https://github.com/macite/doubtfire-deploy/commit/c7c1ec286cb3c8a1be19d5b9d756151b222541ac))
*  use updated task object after submission if Overseer is enabled. ([d513db3](https://github.com/macite/doubtfire-deploy/commit/d513db3c842aaaa43e8c485268b4acb35c9d2279))
* add input binding to taskStatus to task status icon template. ([a69387a](https://github.com/macite/doubtfire-deploy/commit/a69387a75b5124c322fa4a5ed9d01e276418b92c))
* correct typo in student name pipe ([c08226d](https://github.com/macite/doubtfire-deploy/commit/c08226d6bde1e0d523019d6a3187533d6fe24463))
* Fix a small typo. ([fb6c4c1](https://github.com/macite/doubtfire-deploy/commit/fb6c4c131d91d6e3a959473fe8b58ca66011e8d2))
* fix incorrect comparison on submission history ([64eb74a](https://github.com/macite/doubtfire-deploy/commit/64eb74a52df07bb20d0aa0206ab3bfd3eec13f98))
* fix linting error in coffeescript that prevented doubtfire-web from starting. ([bd87778](https://github.com/macite/doubtfire-deploy/commit/bd87778b3bdeb05404a45b8b9483b2ff5e5bc3f0))
* hide task assessment tab in admin UI if the overseer is disabled. ([972e7e7](https://github.com/macite/doubtfire-deploy/commit/972e7e7e65e81f87f64907acdae9c87b6ef6101a))
* hide the error popup when the latest submission isn't processed yet. ([c47f15d](https://github.com/macite/doubtfire-deploy/commit/c47f15d242610e80084e6fb2a1c59241b7edbdfb))
* make IsOverseerEnabled a regular boolean instead of BehaviorSubject. ([447129c](https://github.com/macite/doubtfire-deploy/commit/447129c8349c7cda960e32fc3bb3cb22b97812a9))
* open previously selected tab when Refresh button is clicked. ([c5ab7bf](https://github.com/macite/doubtfire-deploy/commit/c5ab7bf4633aa25aa12846ec25e5ac588f02624c))
* remove And Design from package.json and styles. ([813bb23](https://github.com/macite/doubtfire-deploy/commit/813bb237717a8048d345ec908d9407ad7a0a781c))
* remove Ant Design imports from Angular module. ([9663734](https://github.com/macite/doubtfire-deploy/commit/96637342c7c278df391331103fef7f30db4165da))
* remove duplicate status icon component ([d308df6](https://github.com/macite/doubtfire-deploy/commit/d308df63ddae216b49ca9c711d4d61d62d180b5b))
* remove some issues from angular module ([aabb475](https://github.com/macite/doubtfire-deploy/commit/aabb475b94ef6a68fb282c77fab46b690d978db9))
* use unit_id only instead of passing the whole unit to task on test submission. ([54fc10d](https://github.com/macite/doubtfire-deploy/commit/54fc10ddbd6aad34cbac02a54553830255e8a17e))

## 6.0.0 (2021-07-29)


### Features

* incorporate updated overseer ui ([9ac0e2e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9ac0e2ed6b9622da1f9a356a1e92de815ac33eca))


### Bug Fixes

*  remove Ant Design import from task assessment modal. ([c7c1ec2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c7c1ec286cb3c8a1be19d5b9d756151b222541ac))
*  Sorting on unit tutorials ([bcdba1c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bcdba1c9d7435570a994ed1724a9b300a6f0f4cd))
*  use updated task object after submission if Overseer is enabled. ([d513db3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d513db3c842aaaa43e8c485268b4acb35c9d2279))
* 'task-webcal' review by [@jakerenzella](https://github.com/jakerenzella) ([f9cdd41](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f9cdd41cafaeb32e286b7eee5e95d8ec422c59ef))
* Accidental removal of get group members call ([4a03bc3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a03bc3493fa15f360b97ef56bd0cfafb01d76d8))
* Add .tpl.html extension to unit groupset editor template ([35781e9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35781e9d509e87033fd4d8b882f93c36c6154bfa))
* Add @Injectable annotation ([49c16f3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49c16f3f84259a26e725a708405dd39d965dd350))
* Add background color to hover and selected items ([d9f1fe5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9f1fe5e9e58e2c952eaa26db85f53ea7e69907a))
* add bootstrap override ([49fbb18](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49fbb18799e26c7611d00bfc4cb7c782df7b71e5))
* Add campus selector to admin student list ([9c5b1d2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c5b1d2f9562c1bba18268f243708d220b2e1d38))
* Add correct external-name constant path ([aae5099](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aae50999071cfa57477058687ab944bcdb17dc56))
* Add correct template URL to PDF viewer ([44be34b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44be34b4e2273525b9e455bf9104d41847929128))
* Add download grades ([c1da8f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c1da8f6ec4274f5401ad4e1ce2aefbe4e299c01f))
* Add elevation abck to table ([2d4096e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d4096e44f968784094efa57230938e129ae42d8))
* Add form entry to unit create modal ([440b846](https://github.com/doubtfire-lms/doubtfire-deploy/commit/440b846f140b4cb3138c4efa829397f2d64bc928))
* Add in forward looking tasks on top tasks ([df8ec95](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df8ec958424990768e9799bcd1391827c5ebd587))
* add in text for ratings of LO - Task alignment strength ([ec30628](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec30628d7c29c9b73ba806e5e931432a3076dbf6))
* Add index.html to start_url ([1e7f1b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1e7f1b8ade0494886fb1fea98256c299b7ca8a85))
* Add Injectable annotation to services ([0a5a1ff](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a5a1ffbb749468997a0dfbc9409d2aa83b4ecf8))
* add input binding to taskStatus to task status icon template. ([a69387a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a69387a75b5124c322fa4a5ed9d01e276418b92c))
* Add institution settings back into admin menu ([99d2732](https://github.com/doubtfire-lms/doubtfire-deploy/commit/99d273244174168bf2cc629817c01218ab254af7))
* Add link to task inbox in view all units ([1a4100c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a4100c3faf7d5f8fafda24cda5977a5e9087b0f))
* Add missing .tpl extension to mark offline modal ([ef650c2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ef650c227e51acb4768619086daf5694661ba6cf))
* Add missing $timeout dependency for sheet viewer ([d1645fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1645fe0cae99ec857c7b71b2599af135d7d5b69))
* Add missing assessingUnitRole to tutor marking tasks tab ([d9c62ea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9c62ea84840b8483108b5535e3aeac6b852097f))
* Add missing brace for CSS selector ([59dbeda](https://github.com/doubtfire-lms/doubtfire-deploy/commit/59dbedafef9feae8a1a341300ba1e07a66452676))
* Add missing clear selected task method ([2d13911](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d139116a135f3181543e1976b05aea74eba56cc))
* Add missing comma in angular module ([2696ef6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2696ef6f1bf563b9b9eb1b2c7542bb4b1908fd48))
* Add missing create portfolio task in inbox ([19ef3f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19ef3f8d7d7e80e0e75f4a69f82f49468669a19c))
* Add missing dataModel object on controller initialisation ([2bad253](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2bad2530a206e1a159e0e4519f18fa7ac3246205))
* Add missing dataModel object on controller initialisation ([aef51d2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aef51d274e148bd0cda71bf2428e44df017a297f))
* Add missing filteredTasks on initial scope load ([c8ceb84](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c8ceb849f97de931d8c5f953309ed189ce2802a8))
* Add missing line terminators in main ([a3be25e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3be25eabfa09a214673793d816bb2c2a7a48433))
* Add missing listener service ([368a889](https://github.com/doubtfire-lms/doubtfire-deploy/commit/368a889cf56182b7c0232375a146ce76a29eaa51))
* Add missing modules to main.less ([06437b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/06437b9e76b7175db8ef443533c1eb3ac62cf1f0))
* Add missing other parameter in entity cache ([ff84bad](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ff84badc1fbe217709ba9505322521846d84d518))
* Add missing PDF viewer module dependency ([c04d4d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c04d4d0bdbf64a23d4ef72eb1810356d659c3bb6))
* Add missing peerdependancies for [@ui-router](https://github.com/ui-router) ([03a397a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/03a397afcba56c3f54dfffa69ef1d31d60103f5f))
* Add missing properties to sort ([9e60957](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e609577a2a6b43f779d186bab99bca7d079938b))
* Add missing range value for task completion stats ([3a18ad5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a18ad56cf1993c6568a89fca21594e50e6a7005))
* Add missing showdown map file to vendor files ([92d6760](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92d6760f1c9ecc88ec51a21d866a5f9aa82f61be))
* Add missing task abbreviation to grade task modal ([62fd108](https://github.com/doubtfire-lms/doubtfire-deploy/commit/62fd1082cff9307959fd46c4ad9a687bbd6d9308))
* Add missing typeahead to feedback assessor list ([2169207](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2169207fd4ef8ea535af5209e760f90756799b5c))
* Add missing unit role to marking context ([6012f61](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6012f61e99abd95d813f2c781ca8c249c12e958f))
* Add missing units.states module ([02c532e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/02c532eab66cb05c56c43d5c615a1be52f894521))
* Add missing vendor prefixes in home.less ([db04562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db045628849cb97ee8513c95ece069f85e76b4a1))
* Add more serviceworker registration fixes ([b27c1fd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b27c1fd16a772af3501ecc0cb0cee4cc3a5442d3))
* add old grade to project update on assign grade ([99f0dc7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/99f0dc7ac168e1a85535097d8800d59fd07bd5ae))
* Add optional data in error callbacks ([158cc47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/158cc476122e05caff10c8b953bdfb62b723c4a3))
* Add overflow back to task inbox to retain style ([5e02e2e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5e02e2eba09f1f7135aab7d3c7149a2204ea2aa9))
* Add scope back to manifest ([0fbca4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0fbca4e61b8a9363a459922886b0755b8b680978))
* Add some null checks for inbox filters ([518652d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/518652dc69f313d07efe18b8c82359fce1b1758a))
* Add sorting to portfolio assessment page ([74b622e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74b622eca7a23374b70d24cd439943a592d7f00f))
* Add sql type and vb type ([c09d4a4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c09d4a4283650742b74d369fbd31fbd10a3b1a82))
* Add support for firefox with contenteditable ([9755566](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9755566487ef9014f8108f351643ff0dc49ea082))
* Add task pin callbacks ([95d2682](https://github.com/doubtfire-lms/doubtfire-deploy/commit/95d2682637628f96991c6e01a0d2aaf5f56c03f8))
* add warning messages on failure to connect to server to fetch roles or projects ([497d0c4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/497d0c40e9f5b5eaba3cee9891729d8228afbc79))
* Adjust last read comment to be not read and not to me ([4cb70bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4cb70bf5e20fa26ac7fded0a6e294caeee6cd156))
* Adjust layout for consistency ([4233974](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4233974404355c06f8914f041dc2218da9d26173))
* All list UI ([faf7fd3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/faf7fd3de10044047e47a314961fc34c48350f01))
* All projects custom list ([3a3e155](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a3e15537e4a90816c62c22bd770511cac14c5ea))
* All units list comment ([2912922](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29129222329a559abd3e9b7021e8e101fc718d25))
* Allow fillWithUnStartedTasks to use task def id or obj ([a5d61b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a5d61b9409a9a1c1b2cba4ec5501ce9978c7fa9f))
* Allow units without ILOs to be included in portfolio ([cbf39d7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cbf39d7f337c41139ab9ba4162832bf5eee2705a))
* Amend .center-full-screen so that it looks better in Chrome ([b82714e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b82714e9a50773789df17c9cd4da6e0992156d9b))
* Amend analytics in student feedback to use $scope ([ff540ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ff540ed0b3d39653d1f37589bc88938b72b96f7e))
* Amend directive name of studentGroupTab to manager instead ([d86e165](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d86e165f2f29081485120d4ada900c9d13c20bb0))
* Amend double 'fa' class on status icon ([73ea90f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/73ea90f7038662aaeb8720f2cfd15aaa2cbb486c))
* Amend dropdown in unit outcome alignment to switch alignments ([ffc690c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffc690c5706ea4f46dba2704182cb808686a9b19))
* Amend dropdown in unit outcome alignment to switch alignments ([35fa58b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35fa58b75c66b3915a9d25f3c40cf0a1a6f541b4))
* Amend incorrect filename for notification settings modal ([7085006](https://github.com/doubtfire-lms/doubtfire-deploy/commit/708500687a8bdb435b3d557b3ba70f4658891af8))
* Amend incorrect template path for file uploader ([30bacb6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30bacb6c81ff47929c3398df807321f911fbb673))
* Amend incorrect template path for user settings modal ([ea9e0f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea9e0f63e005a8a73d1cea8fadc973c8ee1c7e4a))
* Amend incorrect template URL for error states ([dfc2d70](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dfc2d70e3db0055854b0dd652c11f3ac53e598b9))
* Amend incorrect templateUrl path of common partials ([041919d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/041919d1f97647dc43c92da6115c01e0b315f789))
* Amend incorrectly displaying graphs in Firefox ([1aff036](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1aff03692b2da365cf21736e05463df906bbcbb4))
* Amend no tasks aligned or selected error to show correctly ([ec0465a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec0465ad9eca3ec8d1493f075c6a4dbba28bea64))
* Amend task URL entry from task key ([19d50e1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19d50e15184871c2ebc105c4c78d8b91e44ac068))
* Amend template path of incorrect unit admin view state ([8d27187](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8d271879e34e1a5c0f398a578df388a32969b209))
* Amend typo where 'doubfire' was used instead of 'angular' ([66b44b0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/66b44b05f00f847ae2a713699e3766b1e2e84f10))
* Assessment text and remove pre ([4337068](https://github.com/doubtfire-lms/doubtfire-deploy/commit/433706895025ed26f759fe560e3dddf2293abd52))
* Audio buttons disable and tracks are enable/disabled ([39c697f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39c697f635a482b30cc18768accceb6015f67ff1))
* Avoid use of campus function in filter if not needed ([9e33550](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e33550be109bd699bf9f46145b9629b101510af))
* Base styling of task-sheet-view off task-submission-assessor ([b49d16d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b49d16dc4e689fdd0013863ea981998dc2d28942))
* bootstrap usage problems ([3c4688c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3c4688cb277dd75aefadd5eb4b6da5b19dd773ce))
* breadcrumb issues on tutor/admin views ([39dc5a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39dc5a1945b1963311c8c39ef5934508655a4b41))
* build config removing map file from js ([a9fcf38](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a9fcf384aeba6eb01c5f16503916262508050deb))
* Bypass sanitization of webcal URL ([44e955a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44e955acb674f369d3534e9b9d92b952d766d8f0))
* Calculate email in user icon to avoid cases where email not linked ([58a16a5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/58a16a578eb0367adcb8d7b18d3ad5afa09e7f02))
* Call methods on task instead of taskService ([1633254](https://github.com/doubtfire-lms/doubtfire-deploy/commit/163325413af059ec9c7bba22e2e4e81a9a167b5a))
* Cannot Specify Dates ([94c6893](https://github.com/doubtfire-lms/doubtfire-deploy/commit/94c68932e202ced48af134427ab8e70003d1d830))
* Change build config to preprocess api-url ([0da7b2a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0da7b2ab14eb802b95213fbb903b1410164268d6))
* Change dependency module of student-project to project-viewer ([d148040](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1480407b2508c1e190c4e74616cafd6d2c6ffc6))
* change from infinite interval window resizing to resize on switching to view that shows graphs ([c02c215](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c02c215d587e72aa7191cf1eb003167716162cf0))
* Change how markedown pipe marks the text ([37e57df](https://github.com/doubtfire-lms/doubtfire-deploy/commit/37e57df4a002b0d2d092a3f673ecfaad74870de0))
* Change Ready to Mark to Ready for Feedback in text ([2967784](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2967784c147726525b7e725a56afc44080531f86))
* change to ng-if so that hidden element doesn't impede cause problems with breadcrumb spacing ([68bbef1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68bbef19d483171b799d6794230089b0e4ad44db))
* Change upload types to accept excel and reject gif ([92e9cf6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92e9cf682aa9d3f77090984a0c89bbfc390fae02))
* Change wording of missed deadline ([746d1a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/746d1a175ed01d295e02af6927b997ee64071d58))
* Changed ng-model and added help-block for draft-learning-summary dropdown ([9920523](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9920523f7b427f8149cb86746c92f9c17a88af2f))
* Changes incoming after merge ([3e9b9a3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e9b9a31b5776dcbed7c46d8f07693d4086e9644))
* Changes to top reason alert box ([71f202c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71f202c8fd502a286ef5c2e27564af45a192ef93))
* changing grade updates task stats ([8156aa7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8156aa7a446b283e0b04b5523e635d5267bc3841))
* Check task existance on deadline check ([a278fbe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a278fbe6cfc601704b5b99886f6b79135d8f8423))
* check that tutor exists on add tutorial ([4255d2c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4255d2c7f552322623b4bcc8044aca953f386d9b))
* Close user settings dialog when save is pressed ([a07610a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a07610a0062847f20175ea347fc630ef5d05f8db))
* Comment explaining teaching period state ([f93d1d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f93d1d03fc85cabfd9a4a7ae8eb08f05c3be8f41))
* Comment for external name in teaching period modal ([004bbfc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/004bbfc39d809c261995481099f29b6b9b7a05db))
* Comment for root state in index.coffee ([5ba09cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5ba09cb4b6fe2a478c21ea38c1050c8ca6f242fa))
* Confirmation upon deletion of stream ([4e501fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e501fe8c4f507a34efd4a10c9367d1245abe714))
* Contributors were not being shown ([dc1b2ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dc1b2ca53e29a5f8f3cd9c5db756c995571f4949))
* Correct calculation of radius to use max ([ad023f0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad023f04e34db02ddb8a90f174f195589367e7e5))
* Correct calculation of top task value ([865186e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/865186ee4a1bbb78d947ac98bc7488fbb7c1ac00))
* Correct campus filter and update tutorials list to work with no campus ([26043f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/26043f5680d8f3dc4bb56bb91e69e11a1e1b339a))
* Correct component accessors for templates ([4e9f3be](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e9f3bed124cd06b33bbb76355a3c5fa162ec4d3))
* Correct dates in task list, and tutorial change in unit page ([052e0aa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/052e0aa2774c4f9829b4af9ca35314fe19412adb))
* Correct display of request extension button ([6ee2211](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ee2211bb2b0352b1c482252ee947f7d2bb84eff))
* Correct error in inbox when null task ([374d3a5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/374d3a59ba0de998f50b23cda3eacc75bc2a9a48))
* Correct error message on failed enrol student ([f1beb03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1beb030141e24cbd503d3169fd900e639a895a4))
* Correct group membership on switching groups ([92b462f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92b462f42adce446e0b85635b3608ee651812583))
* Correct improper mapping of task group set ([ec99bb1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec99bb188445625d0a310cc4929b8ed1fa76fe66))
* Correct invalid timing of status update ([b5094b0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5094b06e8fef8cf9a3fe87ab8ee7e908f56570d))
* Correct issue assigning returned burndown data on submit ([e18e69a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e18e69a405f6b32f030774a6d155343dcc206ded))
* Correct issue where project reloaded unnecessarily ([ddc92c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ddc92c32fc0f4536ea2c54e13ff5a14049bccfe2))
* Correct issue with drag and drop not showing in comments ([0c92b1a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c92b1a772017a55349e6bf7429863aa0fac968d))
* Correct issue with loading Teaching Periods on edit page ([4d3e995](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d3e9952d186953a0cb9b3d17a26f1ede91c7934))
* correct issue with marking task ready to mark on submission tab when no file upload required -- ensure that the task status is not reverted, and that the file uploader is not shown ([dba3562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dba35628b9a58f51a86209058e724d1202bea217))
* Correct issue with plagiarism modal from card ([ca9e510](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca9e51021aecbbab7791af604a40feb8dbc0724c))
* correct issue with student created task alignments ([00427e8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00427e8e18ba64917091462581be4d08723bc986))
* Correct issue with task description on resource download ([e943c8d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e943c8d2ab9caad9cf26d309a2017c929e5df826))
* correct issue with task submission in full screen -- ensure status update triggered ([a9b2677](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a9b26779202bdab8e76a51978144a0b4d4aef7f5))
* Correct issue with timeout redirection and missing alert service ([1b6a978](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1b6a978bb76201c89b672a70e0007b9144b2fa49))
* Correct issue with update in entity service ([0b39724](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b397246d5265ba75a3efaf2ce554595f02fac93))
* Correct issue with use of generated date in task description card ([7e519cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e519cf0d1483df035e9c843398c111a89a41276))
* Correct linking issues with goup editor ([3590f85](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3590f8532fa3af38411b0564d714155325e0b11a))
* Correct missing group set selected attribute ([71fafca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71fafca569cc587f7d11962722830262d3ac3d4c))
* Correct percent in status pie chart ([5b4e9c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5b4e9c5720613e07d9d44b5fed6196bb4a820d38))
* Correct propogation of status in group tasks ([d69d361](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d69d361be7c13e5717fecca1d75f8c2bbdd573b9))
* Correct replace to remove . from task ids ([ffb4887](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffb4887c33694e059f0c9fa3a6441fa12f18cde1))
* Correct rpres file extension ([ae74746](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae74746b3dd8e3d23f188fa17c091259d95e881b))
* Correct scope access in task update ([773c933](https://github.com/doubtfire-lms/doubtfire-deploy/commit/773c93336eacd12d529bcfd2f54934940bb5bd15))
* Correct scope issues identified in deploy ([bbb9261](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bbb9261ed61b3999074a7d21123f3eed0105058b))
* Correct shaddow of the gradeService name ([9c8a62c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c8a62c1d70e8f950f8c72b3a7a48c0d7274f670))
* Correct sort on student table ([1ad5ea4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ad5ea443593db7004b594381b314be1ffa6d71a))
* correct start date on unit creation ([119120d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/119120da7b68348ad1a50146876df7074b9a3399))
* Correct student group filter to limit when in group ([0f9a137](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f9a1373642147cf75455083924f05eb041cc98c))
* Correct student list sort order ([15b77cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/15b77cbd4a7ab08c51ff5826ec1d4a458a1722e2))
* Correct switch tutorial and tutorial list in tutorial select ([9743d5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9743d5b01069433ee45f38d3637a8e2a5e7b307b))
* Correct tag mismatch in new user wizard ([22924bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/22924bd89a454517c9efa083ea293c6cba2e85bd))
* Correct task selection and pagination on task editor ([a624e5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a624e5dc288f45f34624040de0e338a5bc40f74f))
* Correct tooltip on download button ([17529ac](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17529ac9c29ed8e0e75d212be58cdf67184f0868))
* Correct tutorial description to handle no campus ([21606bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/21606bd9b55aaf016cd01422434608e8e822ebb0))
* Correct type of due_date in task ([df69749](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df6974917c8d1f62adac1966dad9e10c5b6f75c6))
* correct typo in student name pipe ([c08226d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c08226d6bde1e0d523019d6a3187533d6fe24463))
* Correct typo in tutorial list ([ab6db05](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab6db05b08a161da2d3a0575d689087b70fde222))
* Correct unit admin page ([b000fe6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b000fe6120b0f25aaf3f959d7793da849e2637c6))
* Correct use of tutor name across filters ([7e89c70](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e89c70f2036cfce4d9411cb22b86569c937b6a0))
* Correct use of tutorial in short tutorial description ([e0cf35d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e0cf35dad0c0975a7de6a412d5833f3d61d4009d))
* Correct use of tutorial in students for group ([ed844cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ed844cd8c47165efac07277f8d15145afa3bc821))
* date pickers on unit update page ([7360294](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7360294203ee38c7b266b5290df3c7078d42e6d9))
* default selection of groups when group set selected ([2f41c35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2f41c3593817100cf38ea545615d6959a9ca2916))
* Default show upload button on uploader ([9349f2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9349f2f6ddbfe77d3a979aaeb101bf9e306b497b))
* Default tooltip to shown ([a0b9048](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a0b90488d1c5615fce70e5a66b0f6f17ce9e870e))
* Deprecate toJson for task-comments ([b70ceb9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b70ceb9c419f85a19b81444f5be08e09362815a4))
* Direct to teaching-period ([0f34fbe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f34fbeca7961a9af7d6c4e1910cb614ced49d67))
* disable chaching in staff task list ([04e2a5a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/04e2a5a132bcd20c89bb866982eca81a06012807))
* Disable the date button in unit editor ([20dbe97](https://github.com/doubtfire-lms/doubtfire-deploy/commit/20dbe97f0f917161e0ee096640b2eddce4ef124b))
* Disable unit custom date button when Teaching Period ([94f2a73](https://github.com/doubtfire-lms/doubtfire-deploy/commit/94f2a731e74a24f0edb34a5d547ad23698a99978))
* Do not provide default name to groups ([03dcfb9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/03dcfb940eb298ddb4d2e958b3a6bd5b42e083ed))
* Do not show main contributors again ([7c87201](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7c872012f6b087363ce17a131ca2d6682e66544e))
* Dockerfile to install latest node ([db1a6fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db1a6fb43b648da0080394dcaac2848c0b3bbecb))
* Don't cache google analytics ([934b586](https://github.com/doubtfire-lms/doubtfire-deploy/commit/934b586c2cbcb21645b5ba5007ebcfe7b25c3c46))
* Don't load about modal content until modal is shown ([7af54fa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7af54fad0dbbf14518835ea8457bbe826154b322))
* Don't show comment panel when no task selected ([caf4849](https://github.com/doubtfire-lms/doubtfire-deploy/commit/caf4849ec5f2fbc6414b93e098bff684dbed524a))
* drill down for task/tutorial so you can view details of tutorials for a task or visa versa ([c5425e3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c5425e3a78607c7146f68a312b4780b5c30bb1a3))
* Duplicate enrollment on student page ([13d6fe3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/13d6fe36afcd59442d68d4f368d63de92e0db491))
* Duplicate enrollment on student page ([80d3208](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80d32084443455a844930c490df396360bdec540))
* Enable gif file upload on submission ([a1c0423](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a1c042398e028744c5dfc9da5017b0d058907ce7))
* Enhance error message with details for task dates ([23454e0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/23454e0d8494c70e91fe67e57456869bf292758e))
* Ensure [ can be sent as a comment ([9bec02b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bec02bb80d268d8f20dea148d727ac9db924b7a))
* Ensure a minus sign can be in an emoji match ([edeb737](https://github.com/doubtfire-lms/doubtfire-deploy/commit/edeb737a9db7a39110baa7bf8c02b91c6fa7245b))
* Ensure a plus character can be in a colon match ([87fb6a7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87fb6a7f9880735e51741f666630e7451626c948))
* Ensure a single teaching period get is mapped with active func ([ca8f029](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca8f0295bac36bceaea0030eb0400ec7838a176f))
* Ensure afterExtension function is only called if present ([991b8e6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/991b8e68847760dba1c86ebe28230f40855b0222))
* Ensure alert service singleton is returned from factory ([364610d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/364610daef41cee768ad69031a5d77c553bb2a2f))
* Ensure all components are added to the angular.js file ([87252ac](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87252ac6a8d2b36d2d35d0a48fa3778dc751e665))
* Ensure all tasks are included in top tasks calculation ([7e1e408](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1e408c6801dae7240d9425d7756224f99d0cbc))
* Ensure all tutorials have an inbox description ([c02676d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c02676d2333f06c0337c381e11fbf351ccef7e73))
* Ensure api/ data is not cached ([ab5a30a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab5a30aabad2833a9f01653c9373b752ebbc0003))
* Ensure asset fonts are compiled from vendor directory ([d476437](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d476437863c9327ceb97c8d408fe8d0db5e4a52d))
* Ensure audio recorder is wide enough for students ([4f35db4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4f35db4fdd779aadf1dd5cfbc98bfa3abf18b8eb))
* Ensure bind to viewier when ready ([cf5f63a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cf5f63a14e86d16734507de1808445abc3cfcea6))
* Ensure calculated due date shows "day" from server ignoring time zone ([a50bcbb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a50bcbbeafceaace738c49d06c12bc52a50db4de))
* Ensure campus can be sorted in tutorial list ([ab6bb47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab6bb47cd93893f9fbd85aa4703ffee2f10cf7d6))
* Ensure clickable areas with action buttons are not row ([1dc3593](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1dc3593ed03953c57986fae69c8c766a2a6eb7b2))
* Ensure clicking a student in admin page takes to student project ([7d2eb82](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d2eb82e322b27309b3303801e3b4220d40d8613))
* Ensure comment series takes into account comment types ([0ac3eaf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0ac3eaf49335e4b060220addffb70d6fe7e1da57))
* Ensure comment-reply is positioned correctly ([a472406](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a472406f8cff654e0515e30c8400115c30ba87aa))
* Ensure comments on submission pass correct data ([53cd006](https://github.com/doubtfire-lms/doubtfire-deploy/commit/53cd0060e166f4315abc96725e7c7fd83c8ef0bb))
* Ensure compound emoji are matched together ([7f1a52a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7f1a52a382a201e4e5dde77a7e3d90c8af3888e3))
* Ensure computed class propogates correctly on status change ([379668c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/379668cd64854d0d1214b5d3cb1346b39afd2fc8))
* Ensure confirm dialog on Delete Task ([7e195c9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e195c9c8edabe5ee33299362ec3a59a1ba72a1d))
* Ensure content is clickable left of alerts ([6fc6f47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6fc6f473dcd7db0877e7a08446700a35bccf9baf))
* Ensure correct error mesage on upload network issues ([3fe6817](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3fe6817ac0e9f671840fc7abbf40899d48fdc6fa))
* Ensure data is available before email ([980af9a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/980af9a4f94eb5a7f72b890ee9d28c0595c20cce))
* Ensure discussion response playback can stop and restart ([469f694](https://github.com/doubtfire-lms/doubtfire-deploy/commit/469f694e71614f794b2ba39b9aeb2a44c1f814e1))
* Ensure due date test checks task def to remove errors ([4687703](https://github.com/doubtfire-lms/doubtfire-deploy/commit/46877031a4cdad1242eee285bb6f0692df75a44f))
* Ensure duplicated task definitions don't get merged into the MBD list ([3a692a8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a692a8da6f370d9cb455c1f7d5db93941c27c7b))
* Ensure dynamic page routing enabled ([a3f58b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3f58b2a7030706ba2a69720e2e8b8705993dd3a))
* Ensure element IDs are unique ([663242a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/663242a66801bf75ebc97d97cefd200f7f575cc9))
* Ensure elements use angular-watched sources for property bindings ([786f6bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/786f6bd605dd50f34748b43f62ba8546629b909b))
* Ensure enrolment modal appears ([7f3c39f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7f3c39f3dd0d0dc9d4ddd0d71418c39c7d79c560))
* Ensure evidence can be re-uploaded ([52cf858](https://github.com/doubtfire-lms/doubtfire-deploy/commit/52cf8588e1ae2b98c0173f34524da18a88e89441))
* Ensure export from student list works ([9feb409](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9feb4092deb0ff1a14ae6599a7b856739842453e))
* Ensure external name is rendered in dom ([b73b678](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b73b678c903c12680951b364d4e34aba70903a2d))
* Ensure grade in task list handles missing grades ([0c9d3a9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c9d3a9ce2da1f1e47ae047b51202f854583daee))
* Ensure gravatar icon is shown if needed ([e8431d8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e8431d85ce390ac7eb3a5bb9ab0bd243d0031782))
* Ensure group filter works for mine and all ([17c2e34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17c2e342c8e593a85c3e8d5170751a5914dd6e6d))
* ensure group filter works with no tutorial, and that filter works correctly on tutor unit page ([1694104](https://github.com/doubtfire-lms/doubtfire-deploy/commit/16941044345bfc8a9b57d4c4a0e000c05ecf274d))
* Ensure group number placeholder is reset after deleted ([c3fc9de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c3fc9ded0a5b3080bbc89754dc03197b9c45ca42))
* Ensure group service always gets group members ([74cd7d6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74cd7d6111944d63a598ac215c8ad291e0c74ded))
* Ensure groups and members sync better ([84c5eb0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/84c5eb04a1acc11ec8da0209be104f565a9fcf76))
* Ensure home has the notification query parameter ([59c1b09](https://github.com/doubtfire-lms/doubtfire-deploy/commit/59c1b09852ca642b730cfa08fb72e3ada05caa93))
* Ensure link to student email on unit enrolment page ([242032b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/242032b7e7dd53db497f2c4dab3180c91b43a738))
* Ensure manifest is always looked for in root ([6c16c4d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c16c4d9dcc58214c3d5f18b742d638ff9bfed0d))
* ensure markers show on progress overview and that graphs within alignment view update when view expanded ([f6f01dd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6f01dd054302a032f293464e9143468b6a4f669))
* Ensure material icons style overrides Roboto in typography file ([5f1a53e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5f1a53e243e9a96efddc0504a3310394f27cc1bb))
* Ensure MatPaginator selector works in dynamic component ([68f23cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68f23cb6ab563cb62379bd9608011a90da936f67))
* Ensure modals are services only ([dc43f49](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dc43f49763c45ccc67941a40b2f702536282a4b5))
* Ensure new users default to true for notifications ([e3b7b54](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3b7b54b836b74b7e45af354b65af315a05389e3))
* Ensure no serving using common.tpl files ([19516d5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19516d5c29f4a49672cf36a9ff6aaee271ee9d46))
* Ensure node-sass is in package ([0b3c5bc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b3c5bc8668a684352d4c840fca43a68687b2f09))
* Ensure notifications trigger on correct query param ([d95f3f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d95f3f8237f53fbdc4f2f53349ba5569f028dc45))
* Ensure order of stats is correct in CSV ([4a83178](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a831784accb2dffcddf90abb25cecb849ddb208))
* Ensure orderBy uses string arg for cross-browser compatibility ([2b47f69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2b47f690fc22a97991a792e0f18266d8e240719a))
* Ensure pdf panel view uses angular syntax ([8d7fe11](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8d7fe11fb23983792bf9c02f1b15954d050a985f))
* Ensure PDF viewer uses object ([d085937](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d085937cc698ac7c4ad4a6be6b87d3f226deff84))
* Ensure plagiarism flag only shown if not dismissed ([ded6d3d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ded6d3d033397b145af038a99bc434aa9b177f5b))
* Ensure plagiarism modal has task in scope ([46ceecd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/46ceecd18dca27c08fe3e9e269de9fa21aeea765))
* Ensure project filter works with empty filters ([c78ee55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c78ee5525ced4caa9e6ad0b4dacd26c5d62cf0cb))
* Ensure properties used in bindings are public ([0b783ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b783ca523908cf67a0b8d4ec2bdfac3eb7aae39))
* Ensure propogate task status works on student view ([8dbdca8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8dbdca810c9c7eeaa8539951225eae42e1b765f9))
* Ensure Quality points > 0 to show details in task view ([923b653](https://github.com/doubtfire-lms/doubtfire-deploy/commit/923b653e379838d2625a3d269f8035ae8aaee946))
* Ensure redirect to home if project id is missing ([2026579](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2026579e53e5ec9ff0ac2135941a7822b704efb8))
* Ensure regex works in safari ([fd79ce4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd79ce497518e61a7edf9dddc0911aca12e0681b))
* Ensure Roboto is being imported ([d417427](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d417427c6a22821abce6d0d22f7f10bc1a796d4d))
* Ensure safe works for pdf urls ([f201a16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f201a16acb3b3aed7b4b5133083506254d85e228))
* Ensure scroll to task for staff list uses new selector ([6d373b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6d373b120a956d3d2b5ffb0a4cc9017c6bd31695))
* Ensure scss files are importing dependancies ([c298d50](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c298d5023a1f8a07f27a3d784b8253d0ff100a28))
* Ensure serviceworker is registered immediately ([9a36721](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9a36721cc237d1a1fe696cbb5422f0308ae70115))
* Ensure state is resolved when students are clicked ([f4a0a0a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4a0a0a98aeaff7a7b31d25035297dcb5adcc70a))
* Ensure status change when no comment ([9ad76cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9ad76cd6477eeab5cb8081bcd14614675c1a3420))
* Ensure status-icon is downgraded and made available in angularjs ([56b9f4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/56b9f4e1a1dafb9bfa068205af25e4d14d82af9a))
* Ensure student campus function always returns something ([1d642ae](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1d642aea068f208366bc5225f2e0ded7bdb1101d))
* Ensure student filter works on portfolio page ([e30e8e2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e30e8e2dfb2dacfc4f2a816ed72c129426ba9ac5))
* Ensure submission dropdown is appended to body ([f3d5fc2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f3d5fc22c84c456917383ae9a42032e1fb980657))
* Ensure subscription to the put in notification settings ([5d533c9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5d533c9d1bf81dd425a803efdf03b214b9f754af))
* Ensure target date only fetched when description has task def ([6bed291](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bed29102862d03dfe6d2dfa4a6f7256e98dbd01))
* Ensure task assessment info card updated by removing listener ([1db9822](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1db982286c04f86344162ce147f6ba804082050b))
* Ensure task comment "look" updates on delete ([6825e9e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6825e9ede2c6d677a6c57ec580a006b96a4e76ac))
* Ensure task dashboard uses panel for task sheet ([a4e5b5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a4e5b5b6956d9cc304cf57bdbe0c2dcc489bcbd2))
* Ensure task definition id is passed to alignment create API ([650afa0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/650afa08f977ddc0ecd7ef61285577c36062b57c))
* Ensure task ID state parameters are correctly handled ([d1c117a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1c117ae9e231c5bacba390ff22945b5528b4c51))
* Ensure task inbox list CSS applies ([3aa9972](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3aa9972a583564dd0e98c144a91739c34d517984))
* Ensure task list uses portfolio task status on create portfolio task ([0bb2d80](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0bb2d801661b4c2d2c5c802917ad5a85a3c8564b))
* Ensure task resource URLs update on task change ([36f2363](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36f236379760b4e5f5790505f1d68a736df216ea))
* Ensure task sheet can be viewed ([c86d06e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c86d06e9c15bcb3b0ae199bb91fcec62906654a7))
* Ensure task sheet works in native pdf viewer ([fe7d954](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fe7d954a0acaf832870428e69529627c4ab51804))
* Ensure task status can have 0 stars ([a4d83c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a4d83c7ff79de8bf3bc8c0d691b40699b05089c8))
* Ensure task with correct definitions are loaded ([5e2bc94](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5e2bc948ac5ee32be8620edaff3deafebc1bf50d))
* Ensure tasksInTutorials filter uses project for tut id ([ca78bde](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca78bde5bd60efed2ae168a6917fb906b2de4dac))
* ensure that active is updated when units saved ([c2a2a66](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c2a2a665756d639de45d4a19e5171b296395f46e))
* ensure that alignment charts change on student full screen view when student project is changed ([da5123e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da5123e7d98c9dc5828788b2f38871514ab8b1a8))
* Ensure that all groups are returned if no project or groupset ([ae3611b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae3611ba531c82993e87c1add4fbd57872913839))
* ensure that all students filter shows on the task tab by defauly when viewed by a staff member without a tutorial ([e2d4c88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2d4c88c9b27590f4b58e8c410b450f82120b8b9))
* Ensure that campuses are loaded on start ([01de1a7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/01de1a7a207f13e5e1cdf9920251e3f4d70b2256))
* Ensure that entity creation works for tutorials ([072afde](https://github.com/doubtfire-lms/doubtfire-deploy/commit/072afde252d48b39c7880c7f1b9d7eedfe9c59a0))
* Ensure that extensions are shown only when applied ([c00a972](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c00a97272550caa7080988a6f6549fa83bf566f7))
* ensure that grade changes propagate in group tasks ([39a7cc9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39a7cc9f556313f6bb1230cad9601a9c93ffd691))
* ensure that group tutorial changes when updated in group selector ([b6a06eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b6a06eb948f3d45152b14e8c4a110ebad63a64aa))
* Ensure that groups show a message when no groups in the tutorial ([f25986a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f25986ab1fa4d37957c553fa6306698b851bf987))
* ensure that is graded is added to the task on creation ([c780a20](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c780a20217050bc900c2166a42d8dfc6add108dd))
* ensure that new task definitions can be added with default values, and that when added the task is changed to edit mode ([fd3f692](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd3f692496a2c6467c554c89d166f3b912af3321))
* Ensure that new task definitions include a tutorial stream by default ([282591f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/282591fce02c554ed0edd13f3bb185e1183ddaa6))
* Ensure that old status updates on task change ([a718467](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a718467cea6f3c2d9d67a5298d73126189206d47))
* Ensure that PDF comments can be shown ([d037673](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d037673d7bcf98e97d9e41e2c02e60156e97e564))
* ensure that PDF panel has a height ([be6ea85](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be6ea854652f6401c6f79495847cf643afe1df19))
* Ensure that portfolio view uses submitted grade in grade filter ([2774db6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2774db6cf80e20944116f126eb64c56f5b148a73))
* ensure that project and unit role cache are cleared on logout ([0a6b149](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a6b1490a35b439655ea86e4fc5a8e3769d118e1))
* ensure that project tasks are always loaded into the project, so they are accessible across the different task views ([3071e8b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3071e8bb68aee8ba60736bfc93f268cd517ef59a))
* Ensure that student can select tasks for portfolios ([cba1a0c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cba1a0cc68dd02286672acd22c2b722fe5174d8e))
* Ensure that task alignments appear on task sheets ([25e8a3f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/25e8a3fc9648fd40ca23676f5f6e1ea9af1e850d))
* Ensure that task description card can handle null tasks/definitions ([9876836](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9876836f39d6533a0c252fda11b5ab6822585566))
* ensure that task status pie is updated on change of grade and task status change -- added events to trigger this. ([f6d5e06](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6d5e06da51114c9311543595957ef6a4f6401c1))
* ensure that task status pie is updated on change of grade and task status change -- added events to trigger this. ([197931b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/197931b2ae5c1ffc0418d6d1525889e19877516b))
* ensure that tasks are loaded once students are loaded for the tutor task view ([0e7c85d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0e7c85df05a824138497bc2551aa5382aff86b59))
* ensure that timeouts work on alerts ([7d83380](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d83380c46e14a3e659076465b6ff17d277daf30))
* Ensure that tutorials list shows tutorials without stream ([3bea291](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3bea29139d63406a7cb1a7aa508a9fe9a402cc99))
* ensure there are error messages on adding tutor to unit ([ad031f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad031f86d29324217f0b11a6d60774b0b7f4ed55))
* Ensure time exceeded can still be submitted ([4a50deb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a50deb64b207cde4c330a2949416c00ad5780fb))
* Ensure time exceeded does not allow transitions ([af9b7cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/af9b7cdde5372d4c0f9337f20ba2b77b6c1ad671))
* ensure tool top shows on task outcome alignment when hover over task abbreviation ([b3673cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3673cdc8057d02adf78297fb7832963b6826ee3))
* Ensure tooltip is correctly configured ([954c54f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/954c54f36929626a46ef0efc155a7d5a16d1d89a))
* ensure top tasks work if there is no tutorial for the project ([4424a75](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4424a753a5db111491487b86c7c0e128041a63a5))
* Ensure tutor check uses name ([0f7abe6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f7abe6e1c17ad9ef302001adf7423d5180d694f))
* Ensure tutor name is rendered in legacy tutorial list ([65e0c0d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/65e0c0d137445d07466ee4b97d134d86be833a40))
* Ensure tutor names use unique ([fa6c13e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fa6c13e49902e1f4ccabc72c756724ae0bed65e9))
* Ensure tutorial and task def functions called on init ([5336593](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5336593c8e70b87e7dd737c72468ed27baf87deb))
* Ensure tutorial stream is mapped on update ([e75ed83](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e75ed83bcf798888790cb5bf87224bf522403a83))
* Ensure tutorials with null stream show when stream undefined ([1fa7eeb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1fa7eebb7fd0cada3fe55df8f6cd29ba81dfb030))
* ensure unit role loads early in admin pages, and cater for admin edits in the analytics ([31922b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/31922b98c56c90f62272749af35aba14da30e4b7))
* Ensure unit student plagiarism list is in one root element ([0d92b69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d92b6980c87b6e2e43e2144f803968fb1b657da))
* Ensure upload wizard resets to initial after upload ([17f8890](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17f8890e6bff090c748a9df8e3b4826d2329c565))
* Ensure user-icon gets correct user object ([d242b16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d242b16b414bddb68026f8ec6466fbb65a27634b))
* Ensure user-icon is correct width on modify unit staff page ([31623b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/31623b44311994682cc7f581dd07d006b3d4014d))
* Ensure using tooltip-html-unsafe ([c6d4f46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c6d4f4623c8143170d28240edba344bd3626df09))
* Ensure vendor css files are added to final css file ([044ca27](https://github.com/doubtfire-lms/doubtfire-deploy/commit/044ca27b3d00807a9e47269b5ef85e95ca95fc65))
* Error caused in landing page logo ([6e553e9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6e553e91328918365c9b2d675941a78f6dd8b451))
* error in achievement box plot name ([3669086](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3669086b6138c324d86414be875175470d1c4c26))
* Error message for fetch project/roles ([9fa73c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9fa73c7efb279121d0b3ecbc7faf989b96df1d31))
* Error message on unit details editor ([ec6c455](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec6c45542ca1d6a2d980f5c58414b944fddcab07))
* Expand filter search for task and project filters ([b198e41](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b198e4152fb9cf9e069a41348890d9137a2bceae))
* Explicitly pass user into the user icon inputs ([36b0aeb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36b0aeb8805adda9c2ed152f304b14ae88b2a6dc))
* Export global object for d3 hack ([d1a0c0f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1a0c0fce9c37543736811c5c8f6c79e40e261ab))
* Export tutorial details to CSV from student list ([842faaf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/842faaffd6324c0ea4cf81b3a42521c2c81339d8))
* Expose browsersync port in Dockerfile ([faa2e6e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/faa2e6e1a2ce4e1bc6e699927d4d86d0825dffb1))
* Fetch pdf details and ensure task consistency ([a870cbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a870cbf8c0e5af9d5732cb4dc8c106950c38eef5))
* Fix a small typo. ([fb6c4c1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fb6c4c131d91d6e3a959473fe8b58ca66011e8d2))
* Fix alignment data mapping on submission upload ([6bbd562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bbd5624c142a9a7d1866cd367b4be17c806f295))
* Fix all CSS and functional issues with task modules ([55f88b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/55f88b86210c59b0d56226961b01ee8c2a1c20db))
* Fix bower parsing error ([c42666a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c42666abba6f6d89b13efd7c44b6f2c1f00b301c))
* Fix broken filter for non-aggregate tutorial filters ([7a76bcc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7a76bcc348a6fbc748accb086735819e827e4cce))
* Fix broken state navigators from home and unit dropdown ([297044d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/297044dafdd50c3275916decd7c8d4aeaa86ce7a))
* Fix broken url on homepage ([048311c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/048311c456f35b53c3bd539611ce68fac73a589e))
* Fix bug preventing portfolios from being deleted ([4801a87](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4801a875a8502dc2c779e328bd0f3377b214671f))
* Fix bug searching through list including null tutorial ([8abd80f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8abd80fd74e8d142ec38dca487ba33eee016b5b2))
* Fix bugs on deletion of a unit's tasks ([2d9973e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d9973e8cd236755ba227430c87321add87cc5de))
* Fix build order ([60ed2e5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/60ed2e5ed467eb308b39a32028cd580490e573a7))
* Fix card danger class application ([c25af3a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c25af3a5aebeb204a2ae0b099a98012d2425d560))
* Fix comment last read receipt ([1f2c8ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1f2c8eda52105ec616a8e150df8a8ff8998b2fb4))
* Fix comments from not being submitted ([693e01b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/693e01bd1d32f1690edbe2459f70c86387c6cfb3))
* Fix constant redirect cycle issue ([74d92d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74d92d04c9f9e0040ef95f51dfcf265b3c64e252))
* fix default selected task for tutors ([89bd10e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89bd10ec1312099ba166834a44b0262a337ba8fd))
* Fix dependency errors with task and project service ([3d620ab](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3d620ab6ece236b74cc38d83f9e934c542e6f376))
* Fix directive tag of unit tasks editor ([258e983](https://github.com/doubtfire-lms/doubtfire-deploy/commit/258e983cf70ed7c168fd871142bfcdd0fd21c09c))
* Fix dropdown of state selection being cut off ([af4cb34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/af4cb3485ab2035404f79735c35e8323fd6a12f3))
* Fix duplicate options in ng-options ([7ca727b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7ca727bcf5948bb4fb8f998dcd5855816700fa7e))
* Fix emoji not matching ([42a590d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42a590dfcbb931d2dcbfe406be17f378ed8f575c))
* Fix event capture issues with button on Firefox ([d2cbda9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d2cbda97dc31beb156ac33fa5c34328c951e3841))
* Fix exceeding 12 columns ([d8d3fe7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d8d3fe7e722b09a8c3bc219054eb4250570bc380))
* Fix filter for all task definitions ([0e543a3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0e543a304aecddf200ef99ed3d826a9c9b2e27f6))
* Fix filter trying to lowercase numerical value ([0432a1b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0432a1b236e84a0569a1befe54c041526fe64c43))
* Fix filters to use new staff filter value ([9e5c5b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e5c5b42da63c8b17802778762d8da4cba1fc604))
* fix function that used async await ([068fa78](https://github.com/doubtfire-lms/doubtfire-deploy/commit/068fa78a30ab14e96cd6897f2a4894b1b4b758b0))
* Fix group contribution percentages ([91d99a6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/91d99a65485421d6d0109c8c22a4720413c03d83))
* Fix group member assignment having not assigned rating ([95dbfe9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/95dbfe97b2973b3d6e0240550e2bddffacd0258d))
* Fix humanize date if no date is provided ([781c8cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/781c8cfd3f515ce12cb6c5f064a00b4dde454130))
* Fix inability to add task comments ([f7322b6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f7322b69a453616eb539b1b63a492cb17d11872a))
* Fix incorrect call to alertService ([ec7ac31](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec7ac3112f592f3fe8f1c18369f02fed2fb0d1e7))
* Fix incorrect task definitions boolean expression ([87f5d63](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87f5d639f114985b77a693226b2bb0ac091e7002))
* Fix incorrect template for user admin ([e1e9b58](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e1e9b58e90e1fdb79339d1f5058753f3cf2697b3))
* Fix incorrect variable reference in tasksWithName ([9d02c42](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9d02c42547f0ad240978910fd4c1d4f8e1a404e7))
* Fix issue where non-aligned tasks can be included in portfolio ([aa43be7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aa43be7d789c53862517fb4664fd49903443cc43))
* Fix issue where PDF viewers were not showing PDF ([e27beea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e27beea0c10a1a3bf750d3c37ae16e1def68d822))
* Fix issues creating portfolios ([988cdaa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/988cdaa31b9fc4b085da8b18f3bbe4a4eb3596b4))
* Fix lcfirst filter for no input ([e04ef4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e04ef4e79347b3640a5e3f53cf3b557791a825c4))
* Fix left-hand gutter being stuck to side of viewport ([fdabdc5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdabdc5d765362a6fc8950be57d48e4d9ef55f92))
* fix linting error in coffeescript that prevented doubtfire-web from starting. ([bd87778](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bd87778b3bdeb05404a45b8b9483b2ff5e5bc3f0))
* Fix logic in task def pipe ([b15e2b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b15e2b460e2a3cbb91c3ef663b130282613f59d5))
* Fix missing references to main.less ([9c3b3eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c3b3eb329a86d8ddce352bdf8b576b9c0028b67))
* Fix missing references to variables ([708fa3c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/708fa3c4537e820a0f9953c4cc376ed78362fcd3))
* Fix mobile form of status card dropdown ([f79c104](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f79c1048ecb39590301417b5f89b22c1ef0a03df))
* Fix multiple tutorials updating on one tutorial change ([04f2bc9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/04f2bc9662fef7a08e10500791ad8fd7e4fa91a7))
* Fix ng-model attribute update for task def selector ([0d4b125](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d4b12566c9d7e31fab12515c5adb6f404407ef1))
* Fix old selector in scrollDown ([328bfb8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/328bfb8adf7cc678919b70834ca38b9c8d51cbcd))
* Fix package issues ([2e53c00](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2e53c006a660e62411ab356f4e7a129e8a49ad37))
* Fix plagiarism reports not showing for staff/students ([677b497](https://github.com/doubtfire-lms/doubtfire-deploy/commit/677b497e55be5e5ef6bb0cb2f01b7a6f7221445f))
* Fix project portfolio error message when no tasks are included ([09072de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/09072de4bde4dc473c6ab198d54ffcb3b2f93705))
* Fix reference to taskService.gradeableStatuses ([35af7ab](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35af7ab354ddf27f51ebcf0abab8ac9c51db3bde))
* Fix scope issues of serviceWorker ([4e5651b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e5651b29270f5519f8fe5739cb9685043b00285))
* Fix scoping issue in staff task list ([b47cdbb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b47cdbb53120a898fdc6f2d8695ad016a10d1895))
* Fix SCSS typo ([29b63cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29b63cffad6fd7e08d823da04ca2291e628ac59b))
* Fix setting src for audio to null ([6c38ee1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c38ee1cbbcf93379f5c3798346760aacff06203))
* Fix showing student ID step for staff ([5a52d5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5a52d5dbc72d720ea89cf686a0ac8e77c7c5aaa7))
* Fix state reference for administrator options on home ([270c491](https://github.com/doubtfire-lms/doubtfire-deploy/commit/270c49187fa8fa0df91104400c9d8ace0ed2f515))
* Fix styles not applying for audio comment ([426d9a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/426d9a122706bd0b2da80da64e505978cbd9f923))
* Fix styling for task sheet view ([833102d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/833102dc06131cf3a05fec3c5d38f671f90a6746))
* Fix styling for vieweing pdfs in task dashboard ([f27fb7e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f27fb7e4b5814f32cc34a6b1bd4f662dd08b85ff))
* Fix syntax issue for api files ([ee81e64](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee81e64894238522e409d5c32ce785ec352cd322))
* Fix task change abstract state callback null task ([3cb1bed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3cb1bed0b88b7b5a642f997ba69b943c0e37ab67))
* Fix task pie charts not working  when switching view mode ([2b3a481](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2b3a481bb743e1c09d41c5d3c51d955e755689ca))
* Fix task pie charts not working  when switching view mode ([664129f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/664129f39887431166c03b36041f5e61af109319))
* Fix template path of the Task ILO alignment viewer directive ([2c26463](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c264630cb896355c3488e323df121acd9e123d6))
* Fix template path of unit staff editor ([685bcca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/685bccab57c83d0ff1f54273bd06308d6d51ac81))
* Fix to use name over tutor name ([fc35499](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc35499a90a501f5c1ff25b2a89e9c551c31e97c))
* Fix tooltip for reply and delete ([82f84b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/82f84b2018aa9055b5d1131500b4f6ef226dc261))
* Fix trimming nullable student ID ([6477946](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64779461ee9be0848c430fa4650db0729c532605))
* Fix tutorial dropdown selector filter ([db09afd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db09afd4374ba0a6f0d86ed5a0113ba9d324cf55))
* Fix typo in Target Grade tpl ([be82707](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be827074cb16ead53eaad28986a08b4606266579))
* Fix typo in unit-role module name ([218f07e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/218f07eb7d25f461d84a7447c95c916e4e27ee14))
* Fix unit dropdown linking to old project state ([a32af8d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a32af8dc03657934b74c26f95bc09445d9d1fca9))
* Fix various messaging with deadlines ([4d94fd7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d94fd744eab14aafa998ccbe98380e4e5e081e6))
* Fix word wrapping between words ([42cb37f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42cb37fcbd7829165065741e1d4cbfff1ac4c27e))
* Fix word wrapping between words ([93d6b43](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93d6b436d2b5af313f46e17c2ed18ccce33aba45))
* fixed the aligmnent of learning outcome (circles) ([b3f812e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3f812e1b2ae00e4567d8d6955fbc439ced1a470))
* Force max quality star ratings to update on task change ([b07829b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b07829b038b569122b391b81af6d17ec2aa8c1e8))
* Force PDF panel view to reload when pdfUrl has changed ([34f979a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/34f979adc2a3b0f4ea030a97ac1b29986249ad5b))
* Get correct active until date in teaching period editor ([53ba516](https://github.com/doubtfire-lms/doubtfire-deploy/commit/53ba516a75c1386484eade1d09ac175f6e4c9737))
* Get modal showing for about dialog ([164165a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/164165a83ec2093c4d98c9c449150f463d0c3ed7))
* Get plagiarism flag working in student list ([e3008f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3008f10c691f4621739205486c4d9a91a7d7c4d))
* Get portfolio viewer working again ([b43e92c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b43e92c2adeae0ab9177f9ad843c2e684e386429))
* Get the teaching period if it is not in loadedPeriods ([a2d1842](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a2d184238c1fe6f2473032153197221e746e51ec))
* Give meaningful names to group by ([39c5f46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39c5f467abc53cfa9df6244b8b9a1c61c53bc408))
* Group count when students move groups ([90f5809](https://github.com/doubtfire-lms/doubtfire-deploy/commit/90f5809323cc87a96cb3491317722c833e519941))
* group set panel width when no group sets exist ([1a429c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a429c739c60656d5d6394ace3e3ba8a9c4f3bf9))
* Group ui changes ([9bce623](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bce6236442e08bae6711146d80910aa6fcbd0cd))
* Group work indicator in the task editor ([0459853](https://github.com/doubtfire-lms/doubtfire-deploy/commit/04598532106b8b6781d7f8d4ced566e99055ce74))
* groupset responsiveness fixes ([16c1a6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/16c1a6f624d7d12af946e69b668a0480c2341613))
* grunt to include map files -- they are not js so wont pass through uglify. At the moment they are only deployed on the development build... ([3385d2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3385d2f20ac3c93dd252da3fe28d208b464b98fb))
* Handle empty tasks with empty projects ([64b0f57](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64b0f57a4a97f309ee916d90af8b6ad2783eb4f7))
* Header of task dashboard when no tasks selected ([0865438](https://github.com/doubtfire-lms/doubtfire-deploy/commit/086543898f68f1c9051793508f4a36ba62b55dd5))
* Height and spacing around the file upload window ([4f42585](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4f42585eebbb6fa77efdbbf2ed17fb1ccc8a1d8d))
* Hide 'select task' warning when task is selected ([e3320b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3320b81e2ef9f0161765447feb5f9e8ca4423b4))
* Hide "No Data" when data is available for target grade chart ([b12276a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b12276a7d561facc9c6d68d561e758a16717f137))
* Hide internal abbreveations on task list ([6bee280](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bee280428caa0fd0c258f59f0bb1651f0f471bd))
* Hide spinner once error message has loaded on sign on ([14d2f98](https://github.com/doubtfire-lms/doubtfire-deploy/commit/14d2f98fbd09a02c8eaeeed514964db4370d719a))
* Hide stream as needed in student tutorial list ([35b3ff4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35b3ff46ae0c9cb05828a6b6a3dcbe52a8bb4a31))
* hide task assessment tab in admin UI if the overseer is disabled. ([972e7e7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/972e7e7e65e81f87f64907acdae9c87b6ef6101a))
* hide the error popup when the latest submission isn't processed yet. ([c47f15d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c47f15d242610e80084e6fb2a1c59241b7edbdfb))
* ilo missing in show ilo modal ([1885669](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1885669926cda1f052bdc6e6f199e87220fe8926))
* ILOs now display if summary mode is enabled ([dbd80ef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dbd80ef5d3620d2ca809b77bf5650b935cf98b84))
* Implement callback for changing selected group set ([4a20718](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a207181a65e67d7cd2650a73653a6904750979e))
* Implement partially broken features of group selector ([8104ec3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8104ec3802faa7eb78730615ab1a6ef314d2aebf))
* Import style sheet ([d3bd426](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3bd4266e881dc544a5a39625a1eb2a9ce772c0b))
* Imports to TutorialStream ([80de675](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80de675838dad8516dce6e26a128981019bf356f))
* Inactive overides active in all projects list ([4029be1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4029be19586b601ff68cc2e97c6af61a4aefcae7))
* Inactive overides active in drop down list ([a31f1d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a31f1d0e9a24a63020d68158b7c241a61c92d9b5))
* Inactive overrides active in all units list ([27a9eb4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/27a9eb465317aaabd76163e2ece33185f73f11db))
* Include user settings dialog in providers ([e7cef82](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e7cef82f27eb992b0ba18b4c9f98f8378ed1f5d6))
* Incorrect template URLs for user admin modals ([4c37eed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c37eeddb88634a94d388f393c667a9faf3cf914))
* Inject missing analytics service to task description ([3a71ed7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a71ed74e5508eab5278b356f04e0febe6484c31))
* Inject missing dependency for UserModalCtrl ([3fcb6cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3fcb6cfe2a06649eaabbec25df05906662f94671))
* Inject missing user settings to basic header controller ([aa7575d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aa7575d48555e4d177304782dcdb2fd344dfdf08))
* Introduces fixes to group control settings in admin ([3ecbad2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3ecbad2ed88baeb2e09d1f72caa3f69838208050))
* issue fetching project details when student selected and has tasks already loaded ([a60a81e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a60a81e7f0e609acbebac9558aad84e048cc998f))
* issue fetching project details when student selected and has tasks already loaded ([4efbb7f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4efbb7fd2a6aa329d9d6e0d0046e47362e2d0f0c))
* issue if tasks arrive before the student project when doing initial load ([30ec82a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30ec82aa687360ec9feaf32953bbb88181d83526))
* issue if tasks arrive before the student project when doing initial load ([88dc97d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/88dc97da27ac9e9acaf0a19fd6cca2478e748fa4))
* Issue with filter due to missing tutor details ([0770354](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0770354318f7e1ede89138d185ae0aea0d7979f9))
* Issue with missing function in portfolio viewer ([849b976](https://github.com/doubtfire-lms/doubtfire-deploy/commit/849b97692abdab801615c716f5b821aeba150a16))
* issue with portfolio not showing on assessment page ([b4b74b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b4b74b99dd2ec823bfd37b2e15774b8d9a4a727c))
* Issue with set selected task in staff task list ([4c28a10](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c28a103a861c4e958015a345eb0cb2d5f42def7))
* issue with tasks missing and being duplicated for students in front end ([774fae9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/774fae9bbe47afdacc4fe7231e898577b0254ae7))
* issue with tutor filter where students do not have tutorial allocated ([aeb322a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aeb322a75231b4a49b0fded03c7ed643bac3cf0f))
* issue with updating tasks in the portfolio task selector. ([71c2c92](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71c2c927d301cfdc9c2a27f2888ff08356e9b867))
* issues resulting from the server no longer returning tasks that are not started ([d3185b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3185b83d653938a00e39c2d47c0b0e380cc15b8))
* issues resulting from the server no longer returning tasks that are not started ([3082556](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30825565fa2f802bf40c5f1d0c051687a5c54192))
* Keep d3 library at exact version ([cdccb35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cdccb357d2fae0382e560226601f2746a76de4ee))
* Limit task feedback to 5 items ([484ee2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/484ee2f067d8b0180f234df6b4d54933bfb9579a))
* link between LO and alignments in unit admin -- ensure new and deleted LO appear correctly ([4c8a2b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c8a2b27d2a735a07aa90e4864ce60b62d033b89))
* Link projects to teaching period ([eee7e63](https://github.com/doubtfire-lms/doubtfire-deploy/commit/eee7e6324f275042a42814a5e981909fc2472d18))
* Load font icons earlier ([da92295](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da92295e0e846592336ceab537224ca8f9954780))
* loading projects and unit roles twice on entry to home ([42825c1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42825c186614b6f8398ff8782c0061efe843abc2))
* Locate tooltip position for alignment bullet chart to mouse ([ae89f78](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae89f7841d455753a52ed6d69ca73b6e9a735479))
* Make activeUntilOpened false when settings modal is loaded ([ebad21d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ebad21deb39be129f017ae5611fc4abf59dce4ae))
* Make changes to have plagiarism report show for staff ([44ddcd2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44ddcd2b169c5b09ace75c3d62363366745e90a6))
* Make endOpened false when start date is selected ([064c46e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/064c46efe18b346794d33c964bd00ac225fa0db1))
* Make grade icon responsive to new input grades ([ee55aca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee55aca4ac43c6540b9f0888bf5fa72ae99dbc45))
* make IsOverseerEnabled a regular boolean instead of BehaviorSubject. ([447129c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/447129c8349c7cda960e32fc3bb3cb22b97812a9))
* Make loadedUnitRoles null in unit rollover ([10ecda5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/10ecda56bcfaa75331dc40bc6fd4936e0553b36c))
* make project view(s) properly responsive ([19162ce](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19162cebbbae0e901791a5c26a0d7c466eb8ac49))
* Make student search in tasks list case insensitive ([7894766](https://github.com/doubtfire-lms/doubtfire-deploy/commit/78947661da2dad4493e5d62a0eef4e3b515dc1ea))
* Make student Tutorial list work with streams ([f217155](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f2171558b9a49de8e606e4cfe9fa870fb6c0303d))
* Make sure user icon behaves as expexted for new user ([b507fa6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b507fa6abb3ec91223bd13a2dd98154beb289e7b))
* Make task filter more responsive ([40bbd16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/40bbd1663e8a00a97dd24846002263d0d9b4b156))
* make task filter work with search within task + task.project() scope ([2cced2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2cced2fc7e43b46066cc89ddc8e7f285a35ad8c0))
* message related to task csv upload now using week and day ([571b5c0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/571b5c01edfc239443431cf7fadbaa9c0df21af9))
* Minor changes in calculating top task ([d18ef10](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d18ef10babf1b476bb2ca816310a774c69f24574))
* minor groupset bootstrap usage/alignment ([b196b15](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b196b151f631370d17ee2f7a8cf50f92e1261fd5))
* Missing closing bracket for directive ([0cec5f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0cec5f6682a3f9803ac4bbaa6d8d25e35c8e13f4))
* Modify UI of all units list ([e9c69a8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e9c69a84039521e4b52d35e428c40135c6c35862))
* More manifest tests ([1c2fa8b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c2fa8be54f01f2b6633992fe54a6bf3576102b0))
* Move app controler to ensure it loads ([b8d1431](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b8d1431ed4ac15cd8fdad51b770ce2b5449d3287))
* Move drag CSS selector from panel-body to panel ([0d66c8f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d66c8f554e934e933240fd129847169890e582d))
* move floating "tutor actions" element to fix breadcrumb spacing ([e450f8f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e450f8fb11b44e3d92b7f0619f8e95c319031d7a))
* Move ng-if of replaced unit achievement stats element to div ([e247566](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2475667d7f6bb1b954874c5b39773f8459356bc))
* Move signout logic into auth service ([e6337d6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e6337d63e5c25394a88ab7b16276d355aaaba93e))
* NaN issue on task summary stats page ([c0747af](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c0747af171b50d33e06d75484d166e21f9ecf62c))
* NaN issue on task summary stats page ([4d039cc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d039cc10c17ea5ff8b88174f62b3851e28bb967))
* Onlt allow form submission when the form is valid ([75aeaf0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/75aeaf0eaf56ec8e2d64db686e21ab55d486603f))
* Only allow plaintext in the comment editor ([7948386](https://github.com/doubtfire-lms/doubtfire-deploy/commit/79483862617a8af00a40b490fe51bd6bd82e29ab))
* Only allow plaintext in the comment editor ([#161](https://github.com/doubtfire-lms/doubtfire-deploy/issues/161)) ([22348ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/22348cac64e70cb86646d3b42dbcb5644b6c8152))
* Only show failure full-screen div on homepage if needed ([abdaca9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/abdaca905969428a521cbf58526da2182687f717))
* Only show unit index template if unitRole loaded ([3e33921](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e339211844ed45f9619b1995a5adde06a561659))
* open previously selected tab when Refresh button is clicked. ([c5ab7bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c5ab7bf4633aa25aa12846ec25e5ac588f02624c))
* Organise grading view with pills ([a6cd04e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a6cd04e6c0d5fbcf4e9a7e0802eb388fc8ce94b0))
* outcome alignment update when selecting students -- watch for task changes to ensure project has details when creating charts ([3e20c87](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e20c87b3e93e95eaee3e427d7b579cdf31107f1))
* pagination on grading tab for teacher view ([831af97](https://github.com/doubtfire-lms/doubtfire-deploy/commit/831af97f74af1a9fee8948fe4067aa7f5f2bc547))
* Pass id is from inbox form rather than object ([656e3cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/656e3cb18697fd1d54c626c0e04ecff0a88fadf1))
* Pie chart will show only relevant tasks by the target grade ([724de99](https://github.com/doubtfire-lms/doubtfire-deploy/commit/724de9918d4281aebfc330777d8e1aea917a5ce7))
* Pie chart will show only relevant tasks by the target grade ([15ad594](https://github.com/doubtfire-lms/doubtfire-deploy/commit/15ad59458837a5472af3aa9aa516185af66c9298))
* Pie chart will show only relevant tasks by the target grade ([926fae7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/926fae72e1ef98392777d98337a28d6fc311df30))
* Pie chart will show only relevant tasks by the target grade ([3dfd2c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3dfd2c812bd22b12f30d56372239ea03c872d7e7))
* placement of notification ([bd61f35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bd61f35841cc0e28899749c0ea2707c143008aa8))
* Plagiarism sort order ([d5c58ad](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d5c58ad53595e2bc66f5f553448abeba5e911b63))
* Pluralisation typo ([a3fe3c6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3fe3c6d1cdeacee9c17d85c00dfbe01c5b432eb))
* Prepare new user setting dialog with new resources ([acb2142](https://github.com/doubtfire-lms/doubtfire-deploy/commit/acb2142f84813bb3b855380235209565b6c20d5e))
* presence of empty tutorials in the task stats -- and block loading of analytics unless selected ([24b8a05](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24b8a05d53f36dc9799438d25767d66999c704ac))
* Prevent auth timeout cycle for unauthorised state ([812e732](https://github.com/doubtfire-lms/doubtfire-deploy/commit/812e7329fb899ef9751cfd9e682ddf046645d13e))
* Prevent clipping of dropdowns in panels ([d57d2f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d57d2f6e1911ce66659302f9d819b128db696808))
* Prevent compile steps shown in portfolio review ([8745997](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8745997df18e8fa768020293d7f879dca1c3ab5b))
* Prevent highlight of one extra task new comment ([0931387](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0931387729973039fbe0cc7281b0a9fccd38a822))
* Prevent rating alignment hover state changing in readonly mode ([98d8fef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/98d8fefada23480737956a52e25d7ca70bcdcde7))
* Project service addTaskDetailsToProject applying to null array ([e958ad0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e958ad0668b55e66ec9df220385ae243734f1afd))
* project task stats so it combines discuss and demonstrate (ie. no demonstrate in the stats) ([a5def6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a5def6f99a5990a4ff58887da6509c7740630bb2))
* Provide correct user to user settings modal in header ctrl ([9d4edbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9d4edbf4881a4420c886398ef0cbd3b94f9c2481))
* Query Teaching Period to load on refresh ([24d4bdb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24d4bdb43f7434c03bbeef1b2d39019ca3755bd7))
* Reappending tutorial abbreviation ([dd7e6fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dd7e6fb466d5b476d918e552d95929f6e5ecbd0e))
* Recreation of PDFs ([3df2a47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3df2a477d9ef026be63cd0d0ac71d288cec122f7))
* Recursive call to state change for single unit users ([dcfd7eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dcfd7eb32dc500779b42ad9a6608f3a89460cf59))
* Redraw graph when switching to and from visualisation states ([0cee112](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0cee112df550d9c8cfa5ec158105150788d87b7f))
* Redraw graph when switching to and from visualisation states ([63c814b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/63c814b81d5129a4b39a07e74d97eaa473fc5ed8))
* Reduce CPU usage in docker - watch interval ([6b1125a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b1125a41aa7d76063e54bee9064494d8f4acbdd))
* redundant !important ([470672b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/470672b4224f54e680851db91fcb9baaf64ff772))
* Refactor comment modal to use new comment provider ([870aa88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/870aa88518cd91507e5027cb0b3509adfae92b37))
* Refactor elements with col-sm-x and form-control ([9bfa862](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bfa86241dd366c05a06195da5897638fb624feb))
* Refactor webcal.*id to *guid ([c027890](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c027890f0fcf0ecc7c500ac8d829b426ad605494))
* Reference scope task over missing task variable ([1878697](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1878697cdfcdea4473f7d000ba7b41fdbb98e11f))
* Reference task name in details panel header ([472c99e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/472c99e520341e4dc0961977018ca73c84410819))
* Register service worker after 5s delay ([f93383e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f93383e97d0a6c4fbda6e73307cf89bf0ee8ba6d))
* Register the service worker when successfully signed in ([1ed7d0e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ed7d0eba5ef1ed3a1eb43506c08e7747c38c39d))
* Reinstate plagiarism tab in tutor view ([b5decd2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5decd20b8ac55c328cfe2d7e5f0510bf6c8ab0b))
* Remove 'partials' from module name of student plagiarism list ([794cf80](https://github.com/doubtfire-lms/doubtfire-deploy/commit/794cf80c7467758fba1a86c3adf38899577ada5d))
* Remove ~ reference in sass use statement ([f18d000](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f18d00069673e770f44efbc26f8a9d8094085de8))
* Remove 2 cases of unreachable code ([8cd1fd9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8cd1fd9addea3c61b411b6088b6bd25e60b296ff))
* Remove ability to add custom items to ILO/Task dropdown ([d10ae55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d10ae55d3c63534c8f00442cf059165327dfc482))
* Remove ability to deselect task from task list ([d3b2dfe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3b2dfe5459d292574781274052357d45013218e))
* Remove all units list scss ([054de84](https://github.com/doubtfire-lms/doubtfire-deploy/commit/054de84338bc2ccd173feac74790ca8613986e15))
* Remove all uses of tutor_name ([f75c25d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f75c25d06a122b840633d0640390507a0e70e340))
* remove analytics debug, but enable developer mode via config ([f634a45](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f634a454dd9fcde0bd647ed96a1e8b85541d828e))
* remove And Design from package.json and styles. ([813bb23](https://github.com/doubtfire-lms/doubtfire-deploy/commit/813bb237717a8048d345ec908d9407ad7a0a781c))
* remove Ant Design imports from Angular module. ([9663734](https://github.com/doubtfire-lms/doubtfire-deploy/commit/96637342c7c278df391331103fef7f30db4165da))
* Remove bad d3 import in burndown file ([30101d4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30101d4546a1f560985920098625793d6d626929))
* Remove broken mobile state switcher ([b3833f3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3833f332fdce4c3351d418731cdf5c42d281cf3))
* Remove button from appearing to students ([db121c1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db121c14f09a7388811c702bc450e936d7ddd857))
* Remove clipping of x axis value for burndown. ([834fd68](https://github.com/doubtfire-lms/doubtfire-deploy/commit/834fd68f77c41844318a29bfac994d43bc2e407d))
* Remove comment added emitter from composer ([d152433](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1524330cd4970fdc17624302443c271efd7ae54))
* Remove comment type from addMediaComment ([fdf34e6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdf34e6ae0b26fcd6f18dcd8b7d4010664c21bcd))
* Remove commented code from group service ([6e02ec6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6e02ec62786fd55caa204333955d8684e4db6a19))
* Remove console log from privacy policy page ([f8c129c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f8c129c25347d52d5aa6100e8ce6d38ecc91fc0d))
* Remove d3 library from package.json ([3e9fce2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e9fce2e1cd2738a1ad6cedec73f0b69dc0ca845))
* Remove date in teaching period table heading ([906da65](https://github.com/doubtfire-lms/doubtfire-deploy/commit/906da65f8a28c2973abe7ba4c44109a18d8434a0))
* Remove debug code from task alignment editor ([a94481e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a94481eb1b96c11b292d30afbd551f1730c7300d))
* Remove debug code from task alignment editor ([d6b96bb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d6b96bb4a1c1ca535cd062ef8d189b6c76cfd364))
* Remove dependency on clear menus ([89f13b5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89f13b5fbab9f8ed1452149c747d1ed104a38580))
* Remove deprecated header service from common services ([d9cf15a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9cf15a535d8b61e10acfbe7b9884405ca1c422a))
* remove download all portfolio button ([f26e024](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f26e0246c182b9b268c3b12e3a7b4753403dfcf9))
* Remove duplicate enrolled students in convenor view ([b54f5f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b54f5f57700fb947c0dc71ff5dee14601f8b4c9d))
* Remove duplicate enrolled students in convenor view ([f1b7e55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1b7e55e8b551b618379d9e7980383c558009f76))
* Remove duplicate staff listing in unit admin ([be67971](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be6797158b5bd886cd739acfdaad91964a731e45))
* Remove duplicate staff listing in unit admin ([b59e014](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b59e0144c661aec20ce297e41b1ba187cc6e0d44))
* remove duplicate status icon component ([d308df6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d308df63ddae216b49ca9c711d4d61d62d180b5b))
* Remove existing merge conflict code ([c89f3bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c89f3bfa33fee97734d6c27dc4b27ea3274f2ef0))
* remove export from task list in tutor marking view ([801a86a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/801a86a85c964cc53478f31f33b65648d1eb49fd))
* remove extra close head tag in index.html ([1a6f545](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a6f5455730acc2147526de0ee4de6bfa6fdf71b))
* Remove git merge markers ([0341725](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0341725dc82549c5b3a76dc80f52ce830f90619e))
* Remove icon wrapper ([28e3c73](https://github.com/doubtfire-lms/doubtfire-deploy/commit/28e3c7372738644eb4eb2526bf0b6252145a8337))
* Remove incorrect popover input CSS pointer event ([e4278f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e4278f139bb5c6c6cd4e7509309215b4babebf59))
* Remove issue re-zip on mac as server fixed ([64e6de3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64e6de358ef8886f0bcf33974c995e4d23c49f5d))
* Remove issue with tooltip being pushed to bottom ([ea025c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea025c882a417bcefa359c2055a72223ff0da79c))
* Remove links to unit page from view all ([d2627cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d2627cd13530b0805c1c69d266e2de3252b7dcfd))
* Remove location for start_url from manifest ([9cee52a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9cee52a0d3ba044bd5cc1eb54691fd0be82ffdca))
* Remove log to task pdf url ([3bc74ee](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3bc74eee4e40bc5881f5f51300874ee187a28845))
* Remove logging from user icon ([319c492](https://github.com/doubtfire-lms/doubtfire-deploy/commit/319c4927334059dce3824237192dd730b1c224aa))
* Remove logging of comment to the Console. ([6ed0e16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ed0e16068d41ca351a835026549f50623e715c7))
* Remove LSR considered as "extra file" ([7e1b2c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1b2c7197d76f8b7c5c24717eebc398cd9d542c))
* Remove missed deadline warning when the task is in submitted state ([37aa477](https://github.com/doubtfire-lms/doubtfire-deploy/commit/37aa47715de43d7a7fbecf0988d6c34cd746e8e7))
* Remove non-functional fullscreen mode from portfolio marker ([007f548](https://github.com/doubtfire-lms/doubtfire-deploy/commit/007f54843f00fd3c46ff7f25e2d7a28b5003a4a6))
* Remove old audio recorder import ([e2d4986](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2d498678be4b81dae1ac9d48a906ddd85154260))
* Remove old references to fullscreen ([6ba8a69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ba8a69b2a4b396a86f4dcf33f326b42b9b27ca3))
* Remove periods for querySelector ids ([68e9404](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68e9404536fa9d1e80cd9e2c844e7a608eb41492))
* remove progress values from task stats and convert progress sort to use values from task stats ([26a3b91](https://github.com/doubtfire-lms/doubtfire-deploy/commit/26a3b918079ba8e57fe187bbb12377f364721d81))
* Remove redundant DiscussionComment interface ([5fd91c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5fd91c7e4fae167571a03e3f4effb55f9078cd65))
* remove redundant individual selectors ([c7cccda](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c7cccda911b187baa705c9b7e5a56d8025585dc7))
* Remove reference to coffee user settings ([30fc978](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30fc978e2f004608571d4e7f23491178827c6a8f))
* Remove refresh of groups as removed from server ([518d33e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/518d33ec71d53284b882937a53ce0cfefd8ca20a))
* Remove role authorisation from view all projects ([cfc2ecc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfc2ecca47fd53f7f4608a47089d359fcc327ce7))
* Remove rollover method from unit editor ([134e4d3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/134e4d3b860c1046eae03406cd8f137bfcf84b16))
* Remove scope from showTaskView function ([f1a304c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1a304cb9c5cd0b212a29f2cdeb1bacfbabaf5ae))
* Remove scope value from web manifest ([b5f9361](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5f93616df8cee7643f5ef32950593f6aecaa2fa))
* Remove scoping ([c76ba71](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c76ba7196c31e3b0ffc6ae0824a0cda1537f7df2))
* Remove scss file from view all projects ([ea228d4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea228d4db2bd01de18a5d3b5caca7640e0df622d))
* remove some issues from angular module ([aabb475](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aabb475b94ef6a68fb282c77fab46b690d978db9))
* remove space from end of comment ([3189f03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3189f03b68e23e906cdd892efe10f594b320eae6))
* remove space from end of comment ([6585750](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6585750e0cd5813c592ae08cafdfe76b4cb2bf6e))
* Remove status from selector based on task status ([5aef465](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5aef465285782306f9fdf63f8e631ac4ede27136))
* Remove step 0 from portfolio preparation step ([39d2743](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39d2743e61f76209736bf801bb63c1229353a495))
* Remove studentFilter from displaying ([4c55d22](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c55d22a9a1adcd35d23549502fff1a1eea3ef97))
* Remove tab select on task viewer and update status text ([971a7b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/971a7b11a004b2b95d2422af93e6ea3e3fe11e7c))
* Remove text apperaing on index when loading ([1f10570](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1f105703a3c1d2a4b2beea33b6e7bcfaa733f6d2))
* Remove the console.log statement ([7117aa9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7117aa90fc2517eab24fdb7b693dfb656f96ea8c))
* Remove the showDate from all units list ([68ab328](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68ab328899a52b0f9d6a00335952a52d337f3f15))
* Remove time exceeded from terminal state to allow resubmit ([6b874c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b874c50ed998a3d687412457f3839eea60c10bc))
* Remove times submitted ([0440a23](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0440a230017a1f1401460b0eb1e767c9aaf9d3a8))
* Remove tutorial check in student filter ([2f254f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2f254f11f14aff5b75b36cbc2d42a97ce4b0ae09))
* Remove typo in can apply for extension code ([5d79fbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5d79fbf5d7458bd9c65e04ed736b9ce040ab6f24))
* Remove unnecessary cancel call on cancel button ([763579b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/763579baa56f2728940f9a52989905d1d37ec836))
* Remove unused <div> ([6523446](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6523446f136529cefd8370ca8fc5e12f14076a8e))
* Remove unused call from comment-action.component ([1c7d4fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c7d4fe3bd4d818960b8b40d59951cb1ccd3d7b8))
* Remove unused convenors value from unit ([28fff77](https://github.com/doubtfire-lms/doubtfire-deploy/commit/28fff778da43819a3f0b21113752f34386bb8798))
* Remove unused popover logic ([b21f683](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b21f6838a8f756cf5280d0d0f0eaf223ccaa319d))
* remove unused selectors ([52e5644](https://github.com/doubtfire-lms/doubtfire-deploy/commit/52e5644141c6eedf22412e51fec9bc7fe90b81d0))
* Remove unwanted import statement ([ffeb874](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffeb8746cdcf48ab979e23af9fd48baa1330fd80))
* Remove user icon until clarified ([f43507b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f43507b59f92311c615302fcd1456d2ee450581e))
* Rename comment-bubble-action selector ([0ff3c9e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0ff3c9e763f8f2a2a8dffab654e5f6c2c710929d))
* Rename pdf-viewer selector ([42ff26f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42ff26f370b675498bf21ea7faff2ca6c981b345))
* Replace buttons with dropdown ([32d981a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/32d981a3fd976cc4b666494081ebfc9193d697b3))
* Replace getGroup for updateGroups ([e19a1bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e19a1bf126b4e8eaf9d1276914adf2b6c7e0cece))
* Replace image with attachment in task-comment ([9c236f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c236f56449e8f83704fdee4f10c2d8083e45ecf))
* Replace input with a in unit editor ([d1555cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1555cff4ffc610815fbc192560a815e5c28b387))
* Replace references for old csvResultService with new factory ([a3c9f06](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3c9f06d4a0f2eef06bd1e5dfb98fe0da5b451e0))
* Replace unit details typo with Teaching Period ([81f0ce0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/81f0ce08ea96bf73960f066710db3bfb5205d0dd))
* Replace weeks with days ([1c265d8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c265d826db693aa6f816ebd0acd091615f48f7f))
* requested changes ([da5a998](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da5a9989e182193cb29888669e56d007ad74e1a3))
* Reset default state of `showHeader` to true ([3094a45](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3094a4567df7c36e5bed6609b3ce0ec3a49498a8))
* Resolve tutorial issue found in 04f2bc9 without hack ([345ffa2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/345ffa21cd05c573ac9e1c3ef456f330f7def611))
* responsiveness on analytics view (student) ([6f00ee3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6f00ee36ab3a2517a3fcbe4caa28daf83c9cdcb1))
* Restrict teaching period rights to Admin ([36c9332](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36c93324205cffba02ec81b2fea8bff772adc055))
* Revert to old status if modal was not presented ([b906d35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b906d35d4af8aa0269fa35923b3fe90edaa33238))
* Reword contribition rating text for new icons ([a1d2e60](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a1d2e60c08bc53829a842a1a0fbc31495df4c790))
* Rework submission wizard for needs help ([1bfd987](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1bfd987de193dd6efb339be6eb24ef8c6b73e0c6))
* Scroll task into student list on load ([07ef1f9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/07ef1f9ded71210f33c11e31933dd057a91fcb89))
* Select first task that applies to filter ([e77948f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e77948f4520861b683462208b602d1ca871ac48c))
* Select project from 'Select Unit' to use project id ([1a23c07](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a23c07206c0a25540f2a3ebac538c504b27683d))
* Select student from list uses unitRole ([5128ac3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5128ac35f7d59b9e4141be97a853fe5ef809111d))
* Send non-empty comment when task status changes ([b7ba5b3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b7ba5b31c89b0b8772c12a0e19d91e626cbb11a0))
* **service-worker:** delay sw registration and update ([b865830](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b865830c76bf21bbf91d2b49a077933b90d02f13))
* **service-worker:** let app stabalise before checking for update ([be7d357](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be7d3579ce0351536a3cd7e213b3866552286328))
* Set markdown flavor to be Github ([00643ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00643ed4aaeca465c1a83df1a3f426e69724298a))
* Shorten tutorial description using 3 letter day name ([ad011cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad011cd78ba348b15ca3e87783727a591709fa37))
* Show  all projects in table format ([df76ecc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df76ecc9cee66a0fc73b35587fb7438551d2a73e))
* Show active when both are active in rollover list ([276060f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/276060f11cd2c43aff60ed6ebcdf2b51c3f56d7a))
* Show analytics gathering option on edit current user modal ([9f72f7d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9f72f7d4c2c9d598eb431e0af12ea1b6fc14710f))
* Show initials if background image not loaded ([adc9bf8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/adc9bf8d74796309eaf192a19b6553dab887e8fe))
* Show task submission modal for new evidence to upload ([079f56f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/079f56f7bd9950aeb9bc1a89973c9643946c6d8c))
* Show task view on project task list shows view on click ([b69b8de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b69b8de1a1340fb04d655adde168a8269d7f7d27))
* Show tasks in task definition for group tutorial ([1dd5018](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1dd5018b44ffb737557093f6b91a9d7d6a3a1847))
* Show tasks with students who are not in tutorial ([b47ea95](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b47ea955d7d3c6bf7289785d605473c0e9fd37b3))
* Show visualisation when switching to and from pie chart tab ([4377e0c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4377e0c11b26fda91cbd8f82f538183646bb8367))
* Show visualisation when switching to and from pie chart tab ([78c940b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/78c940bc985ca7078db6dd523d650a953329458e))
* Show year in rolling over unit list ([bc88d5c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bc88d5c28a20aab99f8137201a98eebeea1863b9))
* Show year in unit admin interface ([91e4e67](https://github.com/doubtfire-lms/doubtfire-deploy/commit/91e4e6706e4f07e73d912fd4c3928c47154f2194))
* Show year when choosing teaching period for unit ([a18d606](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a18d6068c82ef3627fbb0b7bca0b27c9f073138a))
* Showdown in bower ([0c17e19](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c17e19fd061a2d8186000d56ec69722e591af05))
* Simplify access of start date in task description card ([f889b0d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f889b0d9cb24be85b64ee9dbbdbfd65cacdbbb57))
* Sorting on students excluding tutorial ([fdd8da5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdd8da56bbf4c380753c60dc7a498a088738e28c))
* Stop "alert.type | ucfirst" from being shown ([5897806](https://github.com/doubtfire-lms/doubtfire-deploy/commit/589780657d7db1fdcf2402d1669d5f2c50ebaaf9))
* Stop burndown chart pushing time series multiple times ([0d4f305](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d4f305e5f6ba84fcb073cc33ef8b1074063404a))
* Support Angular 6's build steps in Docker ([780f15b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/780f15b8d74e3a35c39f37653329b4c8b3089cd7))
* Support case for when original message is removed ([7d1b53f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d1b53f04f38d279b25aa403193ac2e0e8e49aa7))
* Support Docker on Windows ([caa3a59](https://github.com/doubtfire-lms/doubtfire-deploy/commit/caa3a59ba81f4e99a72c9e3d0614e4a7f8741936))
* Support Docker on Windows ([233308a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/233308a1d73ed5cfe86403ff3a8be05658497664))
* Support Docker on Windows ([cfd3194](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfd31947f89d61636c423b05491d4a68ebc22087))
* Support edge case emoji ([e8c979d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e8c979d445ed7fe7a8cf8411b7a819e880215528))
* Support undefined emoji results ([375fa5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/375fa5bb9c22b38ad631527abc509b3f466a8d99))
* Switch audio comment recorder to use new TaskCommentService ([bf4e4ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bf4e4ca03b95c08a1e12a05ff1fd74eb7435ec99))
* Switch back to using $interval instead of $timeout ([beb940a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/beb940ad5ba97cc1bbb9e3ecf7a16e0e814f543f))
* Switch back to using $interval instead of $timeout ([f7de5f9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f7de5f99ce7edde057569b6150c8a1da1e2628ce))
* Switch back to using $interval instead of $timeout ([e35267b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e35267bf6f737a2a3159049490d29ebb5f706424))
* Switch font awesome icon to material icon ([85df19e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/85df19efd4c4127a406a9e0d96994debe78de2cf))
* Switch from using incorrect lodash function in analytics service ([ca62551](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca62551f4b04171e4af0075093fa751b29114b65))
* Switch from using lodash's fromPairs to underscore's object ([e6fe95e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e6fe95e02ded494730080ae8c3534600ef6db25d))
* Switch from using underscore's .where to lodash's .filter ([b466231](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b466231cb03d3c737560d93a8a2f271f0614f382))
* Switch PDF viewer to use data property and not set type explicitly ([fc39629](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc396292bc62772a832f7f56245bec484913ffcd))
* Switch project dashboard view to wait for unit load ([213179d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/213179d46b85a4c0a1028d405823a963188db19f))
* Switch project tutor name to names ([c8d8827](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c8d88279917b937b0f92ce0dc22107f95d18bb53))
* Switch task URL when clicking next and previous ([198c13a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/198c13aea4c380aba1b8098ad01af4ad2a076314))
* Switch to task composite key over task id ([7e491f0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e491f0714deabec15f4198e658d78e37497b5ff))
* Switch to tutor name rather than tutor.name for tutorials ([4bdd705](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4bdd7054bab62926d820160441956903c974cb47))
* Tab view selector for teacher view ([3cb92c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3cb92c77a220931c98fc55e3955b9165a50374d5))
* Task PDF import to use new response ([f6fd5c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6fd5c58098215209fc8492a712a5e16068c4dbe))
* task sort order to include a wider range of task states ([b149e8e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b149e8e26075a646854a91acd19a932f76139a2c))
* Task status bars in portfolio assessment view ([30819bb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30819bb01f584602f861839dfe69d171dd6c228e))
* task submission url change ([9da613e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9da613ee6ac0eed86d9ad82ddefffde753ab802b))
* Teaching Period create method ([daebeea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/daebeeae55f249276873ab5f1623d975666981f0))
* Teaching Period create/update ([34765df](https://github.com/doubtfire-lms/doubtfire-deploy/commit/34765dfa5c3b4c8275519a96409868ea88dfa044))
* Teaching Period date error ([49ca3a2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49ca3a21c8bba37b705e0662f15d89002acd8d18))
* Teaching Period get method ([0c1eda9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c1eda9b8351ac3cc4a2e5d08d28b7e75cca1d90))
* Teaching Period icon ([384595d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/384595d3f12d7d0a0b0594da3be0f665411e4eae))
* Teaching Period list in unit editor ([e330171](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e330171039c6784b7090c10636c23020ecdaa201))
* Teaching Period settings modal ([38061cc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/38061ccb1b2c8e7e3d1dc43e7ff17af20f3ee016))
* Teaching Period state in ui-sref ([238e057](https://github.com/doubtfire-lms/doubtfire-deploy/commit/238e05732041eb2b4474e97ac76acd92b768598f))
* Teaching period state indentation ([6da93c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6da93c5cba99632aeb177016eba2a0f6130b2d6a))
* Teaching Period update refresh page error ([158142e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/158142e11dee092853e46b3ff30db3fdf8cde9bd))
* Temporarily fix improper tooltip to use unsafe HTML ([4bcdcfb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4bcdcfb46edebd80f5453e804ef3487889b6feb8))
* tense on analytics events -- ensure past ([836aed7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/836aed78610836ccf9f68620614c410df2bc53d3))
* Test length of name array in initials ([6a52083](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6a5208348117e6b3dcc5fdfe9bb9b3df89bfb5d0))
* Text and tasks in portfolio wizard ([c3fdc5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c3fdc5d589a5b9be643241929b52a66d5baa9736))
* The active until date options in period editor ([2c9848f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c9848f044e33b92a1ebc06a4326c2e0bca7a58e))
* The active_until calendar operations ([c37b7da](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c37b7da5f5b86023b1d578ecb40b2cbf7da149b0))
* The link to teaching period edit from list ([cfedad2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfedad20458e617ad4725f2fb16197f629a44166))
* The typo in the rollover teaching period ([c61046e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c61046e8e95d66e0ba274d8dbab12cd3edbc8d58))
* top tasks to ensure that future tasks includes those due today, and is ordered by grade ([e414b46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e414b469ce18d64109261346b4837b71f5a39c3a))
* tutor view visible list points ([c1a115a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c1a115a54950e7791657f0beceb39d0e13673a96))
* tutorial modal for units. Ensure tutors work on create and edit, add placeholders for required data ([b29cdf8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b29cdf8f96677da0c180ea86c552bf5f72e6ddeb))
* Tutorial use in plagiarism list ([8e15c2b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8e15c2be92711534b6004daa3cf6253b32b3a8fa))
* Tutorial use in tasks in tutorial filter ([f45ace0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f45ace0407f8a555a3ee27d94b3b75c3e0fefc19))
* Tutorials use in portfolio and filter performance ([ccf22a9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ccf22a95aa9524aab73acc7162d9f643c212bc71))
* Typo ([7e1d0c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1d0c8d1fba53a018ec4ed39da9eebc79761dbe))
* Typo in task status text ([0c18a64](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c18a6420dd48e80a618b9479a3eabeab43a3e6b))
* Typo in unit grades url ([87e1742](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87e174225dfcf7d76383c32c3e9b123986498d01))
* Unit editor for mutually exclusive dates & Teaching period ([f4ad911](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4ad911c614bd7311f14cc76867c862b4ab1637a))
* Unit editor start and end dates ([bf46492](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bf46492b96a2e320753372790d25fc46de6d00e9))
* Unit grading to include students without portfolios ([d169183](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d169183d185631e5ff67fcd7369f3a60387b190f))
* Update add comment within Task ([62e10be](https://github.com/doubtfire-lms/doubtfire-deploy/commit/62e10bea974f05bd876ce794cbd9b96f670f15e0))
* Update alignment tool to be compatible with admin aligner ([d7af7c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d7af7c55b2fbf9af21d8b6317c8d2052466a6386))
* Update colour for status do not resubmit ([70a4ce7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/70a4ce7f8308e3b32cef3e5b3c64a680e8262fb9))
* Update comments and code in Progress Modal ([9faa24a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9faa24a25cf8c1f7dd9c59bcca241752aaa1ffdd))
* Update CSS class in task ILO alignment editor less file ([d88e7c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d88e7c366a6024683d97242bcdb7773fdfef49c2))
* Update directive tags for modified task-ilo directives ([75e0d69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/75e0d69b5bf49ae0e94527d3a1078066d4bab0c9))
* Update Dockerfile for SASS support ([6f5a33a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6f5a33a047642292cdfefee30d28516b6cc495f2))
* Update env to work with new rails ([dcf5409](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dcf5409fd93a40448fb14ca8e5f171df5be9e496))
* Update incorrect grammar in task sheet outcome panel ([242cf0b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/242cf0b04030937bd663b171ba3c5318ca1cadce))
* Update plagiarism/similarity card ([f4b6468](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4b6468839173c1873f0e7fdd2ac81bcf83e1e2f))
* Update portfolio status on compile and delete ([f4844ef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4844ef98f6956cbb99b727eeddb64a4c025186b))
* update project task stats to have demonstrate and fail values ([6c36457](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c36457c757745778bf01599312e3dec37df1f6b))
* Update quality rating after modal assessment ([eda7ad7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/eda7ad7d0d3340f006baabc1f65073919a418a69))
* Update resolve with to use null paramter ([2a21f8a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2a21f8a1033650369e52b8c563ae50f143d17b31))
* Update selector of sign in page h1 DOM element ([2d47983](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d47983c5a16509a8e31b0fa22e84abe28d78925))
* Update SHA of updated commit in migration guide ([7802544](https://github.com/doubtfire-lms/doubtfire-deploy/commit/780254477ce25042ceddb6c15b21785f8fbfa0c4))
* Update task alignment model to show task name ([d15fc55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d15fc55a89f0ed27e2616942ba2d2417bdd090ff))
* Update task alignments when selected task is updated ([80564c0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80564c0f06542d38a2565a4723aac8c13dee1980))
* Update task ilo alignment editor template path ([3b63e2b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3b63e2b59191b390235fa72d0faf5734d5a4c933))
* Update template path of ILO alignment modal ([b0e2e15](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b0e2e156bb44ed6e9846bd2832c0c04940b956c8))
* update text for average student in ILO charts ([5a06b5e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5a06b5ed3808ee974fbbd2edc6ddbd98941cbc74))
* Update text in description of target and due dates ([a75cf6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a75cf6fb59c5e7a66e8309bea2bf6aab22e5c354))
* Update tutorial enrolment success to use returned list ([08f6c69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/08f6c691bd8280c70bfae096f0a0c19ffaa4d170))
* Update user icon to work on new account ([e2b484a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2b484af2fa7f2f155be6fe50f2892d8b1c2a0b8))
* Update view for plagiarism based on dismissed ([775586c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/775586c1f6ce2e8c6a3e52a123c6e67ff8813348))
* updated to new api name ([2892afd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2892afd397389db7136994f3afaad8b99426de46))
* Upgrade contenteditable usage ([93cb24b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93cb24b6178d53198fb363ab35e5336b0bfc56d3))
* Use card instead of text ([fc35f98](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc35f9836b301350215dd66b2784caf52138878e))
* Use correct alert type ([47c7a51](https://github.com/doubtfire-lms/doubtfire-deploy/commit/47c7a51a30226bb6e1b92180f408db70de4280d5))
* Use correct payload when deleting and updating Groups ([9ac4adf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9ac4adf9e7c5f5d402580ae1bf2e0d1617e24701))
* Use correct status for dropdown task status selector ([cc45d30](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cc45d30920cbb7b89f062372fb74278139ed362a))
* Use first tutorial id on student group creation ([b04c3cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b04c3cf359596cf4021fc2ea8f46bec2d5b9873c))
* Use function pointer for plagiarism view report ([3191382](https://github.com/doubtfire-lms/doubtfire-deploy/commit/319138269e2b2bca47416794c7a1c5f35f96f67d))
* use new API to access tasks using project and task def rather than task id ([25fef48](https://github.com/doubtfire-lms/doubtfire-deploy/commit/25fef485b923cf8235a8275e393050b5f8e74634))
* use new API to access tasks using project and task def rather than task id ([a67f00e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a67f00ea9907cc5d0fdd1a9e11d90a288712259a))
* Use new bindings for tcc from student-list ([89af662](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89af66267e1d454ad8642475fdbfb9c4c307f0cf))
* Use portfolio task status in create portfolio list item ([e49f4b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e49f4b1f74e164078903e07475689aa05903f611))
* Use project_id and task_def_id for selected task ([fc08389](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc08389369c7f80480dd98cea0602d412551608c))
* Use project_id on header template ([e46f1bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e46f1bdc48cb68ed69de08cff1350eebcd403468))
* use restricted scope in view comments and submission to allow views to appear in tutor task marking view and student task feedback view ([21ec675](https://github.com/doubtfire-lms/doubtfire-deploy/commit/21ec675b9c6fc94e1158ed69b3d9ff3e3f2106b9))
* Use SafePipe instead of bypassUrl function ([8ce59db](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8ce59db157ee5355a62649c9b4a8aa64ba05c131))
* Use student filter in student list ([2c2e610](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c2e6103c2a2281157d8008284688af7622bcdbc))
* Use switch to tutorial in "project" object ([29ad37a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29ad37a472786750b812ef5f7a0031b6eb550f54))
* Use target grade name, not index, for target grade analytics ([7cdd92f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7cdd92fa60e30fb93e09331bf55da50eb54b6098))
* Use teaching period name function in rollover ([0579f6c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0579f6c31849a6b268119b717ae65b28ae9262ae))
* Use teaching period name function in rollover list ([723ca34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/723ca3460722294a792fbdfb795b1bc5e516c76e))
* Use the correct url for teaching period modal ([fe27627](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fe276276b6a27b828a4c334ee624fafb10ac1e03))
* use unit_id only instead of passing the whole unit to task on test submission. ([54fc10d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/54fc10ddbd6aad34cbac02a54553830255e8a17e))
* values in box plot -- adjust range and work with new data from server ([90f32fa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/90f32fa39b1cc314cfec876927867ab291accf3e))
* Visualisations refresh on load ([d6b98c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d6b98c3cd37cafb6b64ed5224c6e276107f11dcf))
* Visualisations refresh on load ([0c50c3f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c50c3fa362aef7774d800cdd10ea2a87f2830f7))
* Visualise achievement HD target bar use correct data ([24ca40b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24ca40be2ec87dff0a7a481b3fba1f4bcc3e74a4))
* whitespace and other suggestions ([08270b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/08270b2a21d6a34efb255b7d2682308b941bb5b2))
* Wrapping of file types in uploader drop zone ([4468584](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4468584abb889fe74f2f0cef1b97b0badfd18a55))
* xl screen sizes and modify breadcrumbs ([0779046](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0779046dea1e60d0fd4ac160059b47f253e02eb9))

## 4.0.0 (2021-05-31)
### Bug Fixes

*  Sorting on unit tutorials ([bcdba1c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bcdba1c9d7435570a994ed1724a9b300a6f0f4cd))
* 'task-webcal' review by [@jakerenzella](https://github.com/jakerenzella) ([f9cdd41](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f9cdd41cafaeb32e286b7eee5e95d8ec422c59ef))
* Accidental removal of get group members call ([4a03bc3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a03bc3493fa15f360b97ef56bd0cfafb01d76d8))
* Add .tpl.html extension to unit groupset editor template ([35781e9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35781e9d509e87033fd4d8b882f93c36c6154bfa))
* Add @Injectable annotation ([49c16f3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49c16f3f84259a26e725a708405dd39d965dd350))
* Add background color to hover and selected items ([d9f1fe5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9f1fe5e9e58e2c952eaa26db85f53ea7e69907a))
* add bootstrap override ([49fbb18](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49fbb18799e26c7611d00bfc4cb7c782df7b71e5))
* Add campus selector to admin student list ([9c5b1d2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c5b1d2f9562c1bba18268f243708d220b2e1d38))
* Add correct external-name constant path ([aae5099](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aae50999071cfa57477058687ab944bcdb17dc56))
* Add correct template URL to PDF viewer ([44be34b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44be34b4e2273525b9e455bf9104d41847929128))
* Add download grades ([c1da8f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c1da8f6ec4274f5401ad4e1ce2aefbe4e299c01f))
* Add elevation abck to table ([2d4096e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d4096e44f968784094efa57230938e129ae42d8))
* Add form entry to unit create modal ([440b846](https://github.com/doubtfire-lms/doubtfire-deploy/commit/440b846f140b4cb3138c4efa829397f2d64bc928))
* Add in forward looking tasks on top tasks ([df8ec95](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df8ec958424990768e9799bcd1391827c5ebd587))
* add in text for ratings of LO - Task alignment strength ([ec30628](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec30628d7c29c9b73ba806e5e931432a3076dbf6))
* Add index.html to start_url ([1e7f1b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1e7f1b8ade0494886fb1fea98256c299b7ca8a85))
* Add Injectable annotation to services ([0a5a1ff](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a5a1ffbb749468997a0dfbc9409d2aa83b4ecf8))
* Add institution settings back into admin menu ([99d2732](https://github.com/doubtfire-lms/doubtfire-deploy/commit/99d273244174168bf2cc629817c01218ab254af7))
* Add link to task inbox in view all units ([1a4100c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a4100c3faf7d5f8fafda24cda5977a5e9087b0f))
* Add missing .tpl extension to mark offline modal ([ef650c2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ef650c227e51acb4768619086daf5694661ba6cf))
* Add missing $timeout dependency for sheet viewer ([d1645fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1645fe0cae99ec857c7b71b2599af135d7d5b69))
* Add missing assessingUnitRole to tutor marking tasks tab ([d9c62ea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9c62ea84840b8483108b5535e3aeac6b852097f))
* Add missing brace for CSS selector ([59dbeda](https://github.com/doubtfire-lms/doubtfire-deploy/commit/59dbedafef9feae8a1a341300ba1e07a66452676))
* Add missing clear selected task method ([2d13911](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d139116a135f3181543e1976b05aea74eba56cc))
* Add missing comma in angular module ([2696ef6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2696ef6f1bf563b9b9eb1b2c7542bb4b1908fd48))
* Add missing create portfolio task in inbox ([19ef3f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19ef3f8d7d7e80e0e75f4a69f82f49468669a19c))
* Add missing dataModel object on controller initialisation ([2bad253](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2bad2530a206e1a159e0e4519f18fa7ac3246205))
* Add missing dataModel object on controller initialisation ([aef51d2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aef51d274e148bd0cda71bf2428e44df017a297f))
* Add missing filteredTasks on initial scope load ([c8ceb84](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c8ceb849f97de931d8c5f953309ed189ce2802a8))
* Add missing line terminators in main ([a3be25e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3be25eabfa09a214673793d816bb2c2a7a48433))
* Add missing listener service ([368a889](https://github.com/doubtfire-lms/doubtfire-deploy/commit/368a889cf56182b7c0232375a146ce76a29eaa51))
* Add missing modules to main.less ([06437b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/06437b9e76b7175db8ef443533c1eb3ac62cf1f0))
* Add missing other parameter in entity cache ([ff84bad](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ff84badc1fbe217709ba9505322521846d84d518))
* Add missing PDF viewer module dependency ([c04d4d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c04d4d0bdbf64a23d4ef72eb1810356d659c3bb6))
* Add missing peerdependancies for [@ui-router](https://github.com/ui-router) ([03a397a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/03a397afcba56c3f54dfffa69ef1d31d60103f5f))
* Add missing properties to sort ([9e60957](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e609577a2a6b43f779d186bab99bca7d079938b))
* Add missing range value for task completion stats ([3a18ad5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a18ad56cf1993c6568a89fca21594e50e6a7005))
* Add missing showdown map file to vendor files ([92d6760](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92d6760f1c9ecc88ec51a21d866a5f9aa82f61be))
* Add missing task abbreviation to grade task modal ([62fd108](https://github.com/doubtfire-lms/doubtfire-deploy/commit/62fd1082cff9307959fd46c4ad9a687bbd6d9308))
* Add missing typeahead to feedback assessor list ([2169207](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2169207fd4ef8ea535af5209e760f90756799b5c))
* Add missing unit role to marking context ([6012f61](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6012f61e99abd95d813f2c781ca8c249c12e958f))
* Add missing units.states module ([02c532e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/02c532eab66cb05c56c43d5c615a1be52f894521))
* Add missing vendor prefixes in home.less ([db04562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db045628849cb97ee8513c95ece069f85e76b4a1))
* Add more serviceworker registration fixes ([b27c1fd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b27c1fd16a772af3501ecc0cb0cee4cc3a5442d3))
* add old grade to project update on assign grade ([99f0dc7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/99f0dc7ac168e1a85535097d8800d59fd07bd5ae))
* Add optional data in error callbacks ([158cc47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/158cc476122e05caff10c8b953bdfb62b723c4a3))
* Add overflow back to task inbox to retain style ([5e02e2e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5e02e2eba09f1f7135aab7d3c7149a2204ea2aa9))
* Add scope back to manifest ([0fbca4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0fbca4e61b8a9363a459922886b0755b8b680978))
* Add some null checks for inbox filters ([518652d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/518652dc69f313d07efe18b8c82359fce1b1758a))
* Add sorting to portfolio assessment page ([74b622e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74b622eca7a23374b70d24cd439943a592d7f00f))
* Add sql type and vb type ([c09d4a4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c09d4a4283650742b74d369fbd31fbd10a3b1a82))
* Add support for firefox with contenteditable ([9755566](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9755566487ef9014f8108f351643ff0dc49ea082))
* Add task pin callbacks ([95d2682](https://github.com/doubtfire-lms/doubtfire-deploy/commit/95d2682637628f96991c6e01a0d2aaf5f56c03f8))
* add warning messages on failure to connect to server to fetch roles or projects ([497d0c4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/497d0c40e9f5b5eaba3cee9891729d8228afbc79))
* Adjust last read comment to be not read and not to me ([4cb70bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4cb70bf5e20fa26ac7fded0a6e294caeee6cd156))
* Adjust layout for consistency ([4233974](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4233974404355c06f8914f041dc2218da9d26173))
* All list UI ([faf7fd3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/faf7fd3de10044047e47a314961fc34c48350f01))
* All projects custom list ([3a3e155](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a3e15537e4a90816c62c22bd770511cac14c5ea))
* All units list comment ([2912922](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29129222329a559abd3e9b7021e8e101fc718d25))
* Allow fillWithUnStartedTasks to use task def id or obj ([a5d61b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a5d61b9409a9a1c1b2cba4ec5501ce9978c7fa9f))
* Allow units without ILOs to be included in portfolio ([cbf39d7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cbf39d7f337c41139ab9ba4162832bf5eee2705a))
* Amend .center-full-screen so that it looks better in Chrome ([b82714e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b82714e9a50773789df17c9cd4da6e0992156d9b))
* Amend analytics in student feedback to use $scope ([ff540ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ff540ed0b3d39653d1f37589bc88938b72b96f7e))
* Amend directive name of studentGroupTab to manager instead ([d86e165](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d86e165f2f29081485120d4ada900c9d13c20bb0))
* Amend double 'fa' class on status icon ([73ea90f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/73ea90f7038662aaeb8720f2cfd15aaa2cbb486c))
* Amend dropdown in unit outcome alignment to switch alignments ([ffc690c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffc690c5706ea4f46dba2704182cb808686a9b19))
* Amend dropdown in unit outcome alignment to switch alignments ([35fa58b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35fa58b75c66b3915a9d25f3c40cf0a1a6f541b4))
* Amend incorrect filename for notification settings modal ([7085006](https://github.com/doubtfire-lms/doubtfire-deploy/commit/708500687a8bdb435b3d557b3ba70f4658891af8))
* Amend incorrect template path for file uploader ([30bacb6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30bacb6c81ff47929c3398df807321f911fbb673))
* Amend incorrect template path for user settings modal ([ea9e0f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea9e0f63e005a8a73d1cea8fadc973c8ee1c7e4a))
* Amend incorrect template URL for error states ([dfc2d70](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dfc2d70e3db0055854b0dd652c11f3ac53e598b9))
* Amend incorrect templateUrl path of common partials ([041919d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/041919d1f97647dc43c92da6115c01e0b315f789))
* Amend incorrectly displaying graphs in Firefox ([1aff036](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1aff03692b2da365cf21736e05463df906bbcbb4))
* Amend no tasks aligned or selected error to show correctly ([ec0465a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec0465ad9eca3ec8d1493f075c6a4dbba28bea64))
* Amend task URL entry from task key ([19d50e1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19d50e15184871c2ebc105c4c78d8b91e44ac068))
* Amend template path of incorrect unit admin view state ([8d27187](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8d271879e34e1a5c0f398a578df388a32969b209))
* Amend typo where 'doubfire' was used instead of 'angular' ([66b44b0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/66b44b05f00f847ae2a713699e3766b1e2e84f10))
* Assessment text and remove pre ([4337068](https://github.com/doubtfire-lms/doubtfire-deploy/commit/433706895025ed26f759fe560e3dddf2293abd52))
* Audio buttons disable and tracks are enable/disabled ([39c697f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39c697f635a482b30cc18768accceb6015f67ff1))
* Avoid use of campus function in filter if not needed ([9e33550](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e33550be109bd699bf9f46145b9629b101510af))
* Base styling of task-sheet-view off task-submission-assessor ([b49d16d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b49d16dc4e689fdd0013863ea981998dc2d28942))
* bootstrap usage problems ([3c4688c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3c4688cb277dd75aefadd5eb4b6da5b19dd773ce))
* breadcrumb issues on tutor/admin views ([39dc5a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39dc5a1945b1963311c8c39ef5934508655a4b41))
* build config removing map file from js ([a9fcf38](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a9fcf384aeba6eb01c5f16503916262508050deb))
* Bypass sanitization of webcal URL ([44e955a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44e955acb674f369d3534e9b9d92b952d766d8f0))
* Calculate email in user icon to avoid cases where email not linked ([58a16a5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/58a16a578eb0367adcb8d7b18d3ad5afa09e7f02))
* Call methods on task instead of taskService ([1633254](https://github.com/doubtfire-lms/doubtfire-deploy/commit/163325413af059ec9c7bba22e2e4e81a9a167b5a))
* Cannot Specify Dates ([94c6893](https://github.com/doubtfire-lms/doubtfire-deploy/commit/94c68932e202ced48af134427ab8e70003d1d830))
* Change build config to preprocess api-url ([0da7b2a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0da7b2ab14eb802b95213fbb903b1410164268d6))
* Change dependency module of student-project to project-viewer ([d148040](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1480407b2508c1e190c4e74616cafd6d2c6ffc6))
* change from infinite interval window resizing to resize on switching to view that shows graphs ([c02c215](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c02c215d587e72aa7191cf1eb003167716162cf0))
* Change how markedown pipe marks the text ([37e57df](https://github.com/doubtfire-lms/doubtfire-deploy/commit/37e57df4a002b0d2d092a3f673ecfaad74870de0))
* Change Ready to Mark to Ready for Feedback in text ([2967784](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2967784c147726525b7e725a56afc44080531f86))
* change to ng-if so that hidden element doesn't impede cause problems with breadcrumb spacing ([68bbef1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68bbef19d483171b799d6794230089b0e4ad44db))
* Change upload types to accept excel and reject gif ([92e9cf6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92e9cf682aa9d3f77090984a0c89bbfc390fae02))
* Change wording of missed deadline ([746d1a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/746d1a175ed01d295e02af6927b997ee64071d58))
* Changed ng-model and added help-block for draft-learning-summary dropdown ([9920523](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9920523f7b427f8149cb86746c92f9c17a88af2f))
* Changes incoming after merge ([3e9b9a3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e9b9a31b5776dcbed7c46d8f07693d4086e9644))
* Changes to top reason alert box ([71f202c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71f202c8fd502a286ef5c2e27564af45a192ef93))
* changing grade updates task stats ([8156aa7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8156aa7a446b283e0b04b5523e635d5267bc3841))
* Check task existance on deadline check ([a278fbe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a278fbe6cfc601704b5b99886f6b79135d8f8423))
* check that tutor exists on add tutorial ([4255d2c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4255d2c7f552322623b4bcc8044aca953f386d9b))
* Close user settings dialog when save is pressed ([a07610a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a07610a0062847f20175ea347fc630ef5d05f8db))
* Comment explaining teaching period state ([f93d1d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f93d1d03fc85cabfd9a4a7ae8eb08f05c3be8f41))
* Comment for external name in teaching period modal ([004bbfc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/004bbfc39d809c261995481099f29b6b9b7a05db))
* Comment for root state in index.coffee ([5ba09cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5ba09cb4b6fe2a478c21ea38c1050c8ca6f242fa))
* Confirmation upon deletion of stream ([4e501fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e501fe8c4f507a34efd4a10c9367d1245abe714))
* Contributors were not being shown ([dc1b2ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dc1b2ca53e29a5f8f3cd9c5db756c995571f4949))
* Correct calculation of radius to use max ([ad023f0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad023f04e34db02ddb8a90f174f195589367e7e5))
* Correct calculation of top task value ([865186e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/865186ee4a1bbb78d947ac98bc7488fbb7c1ac00))
* Correct campus filter and update tutorials list to work with no campus ([26043f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/26043f5680d8f3dc4bb56bb91e69e11a1e1b339a))
* Correct component accessors for templates ([4e9f3be](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e9f3bed124cd06b33bbb76355a3c5fa162ec4d3))
* Correct dates in task list, and tutorial change in unit page ([052e0aa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/052e0aa2774c4f9829b4af9ca35314fe19412adb))
* Correct display of request extension button ([6ee2211](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ee2211bb2b0352b1c482252ee947f7d2bb84eff))
* Correct error in inbox when null task ([374d3a5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/374d3a59ba0de998f50b23cda3eacc75bc2a9a48))
* Correct error message on failed enrol student ([f1beb03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1beb030141e24cbd503d3169fd900e639a895a4))
* Correct group membership on switching groups ([92b462f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/92b462f42adce446e0b85635b3608ee651812583))
* Correct improper mapping of task group set ([ec99bb1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec99bb188445625d0a310cc4929b8ed1fa76fe66))
* Correct invalid timing of status update ([b5094b0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5094b06e8fef8cf9a3fe87ab8ee7e908f56570d))
* Correct issue assigning returned burndown data on submit ([e18e69a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e18e69a405f6b32f030774a6d155343dcc206ded))
* Correct issue where project reloaded unnecessarily ([ddc92c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ddc92c32fc0f4536ea2c54e13ff5a14049bccfe2))
* Correct issue with drag and drop not showing in comments ([0c92b1a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c92b1a772017a55349e6bf7429863aa0fac968d))
* Correct issue with loading Teaching Periods on edit page ([4d3e995](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d3e9952d186953a0cb9b3d17a26f1ede91c7934))
* correct issue with marking task ready to mark on submission tab when no file upload required -- ensure that the task status is not reverted, and that the file uploader is not shown ([dba3562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dba35628b9a58f51a86209058e724d1202bea217))
* Correct issue with plagiarism modal from card ([ca9e510](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca9e51021aecbbab7791af604a40feb8dbc0724c))
* correct issue with student created task alignments ([00427e8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00427e8e18ba64917091462581be4d08723bc986))
* Correct issue with task description on resource download ([e943c8d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e943c8d2ab9caad9cf26d309a2017c929e5df826))
* correct issue with task submission in full screen -- ensure status update triggered ([a9b2677](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a9b26779202bdab8e76a51978144a0b4d4aef7f5))
* Correct issue with timeout redirection and missing alert service ([1b6a978](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1b6a978bb76201c89b672a70e0007b9144b2fa49))
* Correct issue with update in entity service ([0b39724](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b397246d5265ba75a3efaf2ce554595f02fac93))
* Correct issue with use of generated date in task description card ([7e519cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e519cf0d1483df035e9c843398c111a89a41276))
* Correct linking issues with goup editor ([3590f85](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3590f8532fa3af38411b0564d714155325e0b11a))
* Correct missing group set selected attribute ([71fafca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71fafca569cc587f7d11962722830262d3ac3d4c))
* Correct percent in status pie chart ([5b4e9c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5b4e9c5720613e07d9d44b5fed6196bb4a820d38))
* Correct propogation of status in group tasks ([d69d361](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d69d361be7c13e5717fecca1d75f8c2bbdd573b9))
* Correct replace to remove . from task ids ([ffb4887](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffb4887c33694e059f0c9fa3a6441fa12f18cde1))
* Correct rpres file extension ([ae74746](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae74746b3dd8e3d23f188fa17c091259d95e881b))
* Correct scope access in task update ([773c933](https://github.com/doubtfire-lms/doubtfire-deploy/commit/773c93336eacd12d529bcfd2f54934940bb5bd15))
* Correct scope issues identified in deploy ([bbb9261](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bbb9261ed61b3999074a7d21123f3eed0105058b))
* Correct shaddow of the gradeService name ([9c8a62c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c8a62c1d70e8f950f8c72b3a7a48c0d7274f670))
* Correct sort on student table ([1ad5ea4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ad5ea443593db7004b594381b314be1ffa6d71a))
* correct start date on unit creation ([119120d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/119120da7b68348ad1a50146876df7074b9a3399))
* Correct student group filter to limit when in group ([0f9a137](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f9a1373642147cf75455083924f05eb041cc98c))
* Correct student list sort order ([15b77cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/15b77cbd4a7ab08c51ff5826ec1d4a458a1722e2))
* Correct switch tutorial and tutorial list in tutorial select ([9743d5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9743d5b01069433ee45f38d3637a8e2a5e7b307b))
* Correct tag mismatch in new user wizard ([22924bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/22924bd89a454517c9efa083ea293c6cba2e85bd))
* Correct task selection and pagination on task editor ([a624e5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a624e5dc288f45f34624040de0e338a5bc40f74f))
* Correct tooltip on download button ([17529ac](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17529ac9c29ed8e0e75d212be58cdf67184f0868))
* Correct tutorial description to handle no campus ([21606bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/21606bd9b55aaf016cd01422434608e8e822ebb0))
* Correct type of due_date in task ([df69749](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df6974917c8d1f62adac1966dad9e10c5b6f75c6))
* Correct typo in tutorial list ([ab6db05](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab6db05b08a161da2d3a0575d689087b70fde222))
* Correct unit admin page ([b000fe6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b000fe6120b0f25aaf3f959d7793da849e2637c6))
* Correct use of tutor name across filters ([7e89c70](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e89c70f2036cfce4d9411cb22b86569c937b6a0))
* Correct use of tutorial in short tutorial description ([e0cf35d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e0cf35dad0c0975a7de6a412d5833f3d61d4009d))
* Correct use of tutorial in students for group ([ed844cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ed844cd8c47165efac07277f8d15145afa3bc821))
* date pickers on unit update page ([7360294](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7360294203ee38c7b266b5290df3c7078d42e6d9))
* default selection of groups when group set selected ([2f41c35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2f41c3593817100cf38ea545615d6959a9ca2916))
* Default show upload button on uploader ([9349f2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9349f2f6ddbfe77d3a979aaeb101bf9e306b497b))
* Default tooltip to shown ([a0b9048](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a0b90488d1c5615fce70e5a66b0f6f17ce9e870e))
* Deprecate toJson for task-comments ([b70ceb9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b70ceb9c419f85a19b81444f5be08e09362815a4))
* Direct to teaching-period ([0f34fbe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f34fbeca7961a9af7d6c4e1910cb614ced49d67))
* Disable the date button in unit editor ([20dbe97](https://github.com/doubtfire-lms/doubtfire-deploy/commit/20dbe97f0f917161e0ee096640b2eddce4ef124b))
* Disable unit custom date button when Teaching Period ([94f2a73](https://github.com/doubtfire-lms/doubtfire-deploy/commit/94f2a731e74a24f0edb34a5d547ad23698a99978))
* Do not provide default name to groups ([03dcfb9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/03dcfb940eb298ddb4d2e958b3a6bd5b42e083ed))
* Do not show main contributors again ([7c87201](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7c872012f6b087363ce17a131ca2d6682e66544e))
* Dockerfile to install latest node ([db1a6fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db1a6fb43b648da0080394dcaac2848c0b3bbecb))
* Don't cache google analytics ([934b586](https://github.com/doubtfire-lms/doubtfire-deploy/commit/934b586c2cbcb21645b5ba5007ebcfe7b25c3c46))
* Don't load about modal content until modal is shown ([7af54fa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7af54fad0dbbf14518835ea8457bbe826154b322))
* Don't show comment panel when no task selected ([caf4849](https://github.com/doubtfire-lms/doubtfire-deploy/commit/caf4849ec5f2fbc6414b93e098bff684dbed524a))
* drill down for task/tutorial so you can view details of tutorials for a task or visa versa ([c5425e3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c5425e3a78607c7146f68a312b4780b5c30bb1a3))
* Duplicate enrollment on student page ([13d6fe3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/13d6fe36afcd59442d68d4f368d63de92e0db491))
* Duplicate enrollment on student page ([80d3208](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80d32084443455a844930c490df396360bdec540))
* Enable gif file upload on submission ([a1c0423](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a1c042398e028744c5dfc9da5017b0d058907ce7))
* Enhance error message with details for task dates ([23454e0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/23454e0d8494c70e91fe67e57456869bf292758e))
* Ensure [ can be sent as a comment ([9bec02b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bec02bb80d268d8f20dea148d727ac9db924b7a))
* Ensure a minus sign can be in an emoji match ([edeb737](https://github.com/doubtfire-lms/doubtfire-deploy/commit/edeb737a9db7a39110baa7bf8c02b91c6fa7245b))
* Ensure a plus character can be in a colon match ([87fb6a7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87fb6a7f9880735e51741f666630e7451626c948))
* Ensure a single teaching period get is mapped with active func ([ca8f029](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca8f0295bac36bceaea0030eb0400ec7838a176f))
* Ensure afterExtension function is only called if present ([991b8e6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/991b8e68847760dba1c86ebe28230f40855b0222))
* Ensure alert service singleton is returned from factory ([364610d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/364610daef41cee768ad69031a5d77c553bb2a2f))
* Ensure all components are added to the angular.js file ([87252ac](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87252ac6a8d2b36d2d35d0a48fa3778dc751e665))
* Ensure all tasks are included in top tasks calculation ([7e1e408](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1e408c6801dae7240d9425d7756224f99d0cbc))
* Ensure all tutorials have an inbox description ([c02676d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c02676d2333f06c0337c381e11fbf351ccef7e73))
* Ensure api/ data is not cached ([ab5a30a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab5a30aabad2833a9f01653c9373b752ebbc0003))
* Ensure asset fonts are compiled from vendor directory ([d476437](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d476437863c9327ceb97c8d408fe8d0db5e4a52d))
* Ensure audio recorder is wide enough for students ([4f35db4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4f35db4fdd779aadf1dd5cfbc98bfa3abf18b8eb))
* Ensure bind to viewier when ready ([cf5f63a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cf5f63a14e86d16734507de1808445abc3cfcea6))
* Ensure calculated due date shows "day" from server ignoring time zone ([a50bcbb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a50bcbbeafceaace738c49d06c12bc52a50db4de))
* Ensure campus can be sorted in tutorial list ([ab6bb47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ab6bb47cd93893f9fbd85aa4703ffee2f10cf7d6))
* Ensure clickable areas with action buttons are not row ([1dc3593](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1dc3593ed03953c57986fae69c8c766a2a6eb7b2))
* Ensure clicking a student in admin page takes to student project ([7d2eb82](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d2eb82e322b27309b3303801e3b4220d40d8613))
* Ensure comment series takes into account comment types ([0ac3eaf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0ac3eaf49335e4b060220addffb70d6fe7e1da57))
* Ensure comment-reply is positioned correctly ([a472406](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a472406f8cff654e0515e30c8400115c30ba87aa))
* Ensure compound emoji are matched together ([7f1a52a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7f1a52a382a201e4e5dde77a7e3d90c8af3888e3))
* Ensure computed class propogates correctly on status change ([379668c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/379668cd64854d0d1214b5d3cb1346b39afd2fc8))
* Ensure confirm dialog on Delete Task ([7e195c9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e195c9c8edabe5ee33299362ec3a59a1ba72a1d))
* Ensure content is clickable left of alerts ([6fc6f47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6fc6f473dcd7db0877e7a08446700a35bccf9baf))
* Ensure correct error mesage on upload network issues ([3fe6817](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3fe6817ac0e9f671840fc7abbf40899d48fdc6fa))
* Ensure data is available before email ([980af9a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/980af9a4f94eb5a7f72b890ee9d28c0595c20cce))
* Ensure discussion response playback can stop and restart ([469f694](https://github.com/doubtfire-lms/doubtfire-deploy/commit/469f694e71614f794b2ba39b9aeb2a44c1f814e1))
* Ensure due date test checks task def to remove errors ([4687703](https://github.com/doubtfire-lms/doubtfire-deploy/commit/46877031a4cdad1242eee285bb6f0692df75a44f))
* Ensure duplicated task definitions don't get merged into the MBD list ([3a692a8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a692a8da6f370d9cb455c1f7d5db93941c27c7b))
* Ensure dynamic page routing enabled ([a3f58b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3f58b2a7030706ba2a69720e2e8b8705993dd3a))
* Ensure element IDs are unique ([663242a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/663242a66801bf75ebc97d97cefd200f7f575cc9))
* Ensure elements use angular-watched sources for property bindings ([786f6bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/786f6bd605dd50f34748b43f62ba8546629b909b))
* Ensure enrolment modal appears ([7f3c39f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7f3c39f3dd0d0dc9d4ddd0d71418c39c7d79c560))
* Ensure evidence can be re-uploaded ([52cf858](https://github.com/doubtfire-lms/doubtfire-deploy/commit/52cf8588e1ae2b98c0173f34524da18a88e89441))
* Ensure export from student list works ([9feb409](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9feb4092deb0ff1a14ae6599a7b856739842453e))
* Ensure external name is rendered in dom ([b73b678](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b73b678c903c12680951b364d4e34aba70903a2d))
* Ensure grade in task list handles missing grades ([0c9d3a9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c9d3a9ce2da1f1e47ae047b51202f854583daee))
* Ensure gravatar icon is shown if needed ([e8431d8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e8431d85ce390ac7eb3a5bb9ab0bd243d0031782))
* Ensure group filter works for mine and all ([17c2e34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17c2e342c8e593a85c3e8d5170751a5914dd6e6d))
* ensure group filter works with no tutorial, and that filter works correctly on tutor unit page ([1694104](https://github.com/doubtfire-lms/doubtfire-deploy/commit/16941044345bfc8a9b57d4c4a0e000c05ecf274d))
* Ensure group number placeholder is reset after deleted ([c3fc9de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c3fc9ded0a5b3080bbc89754dc03197b9c45ca42))
* Ensure group service always gets group members ([74cd7d6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74cd7d6111944d63a598ac215c8ad291e0c74ded))
* Ensure groups and members sync better ([84c5eb0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/84c5eb04a1acc11ec8da0209be104f565a9fcf76))
* Ensure home has the notification query parameter ([59c1b09](https://github.com/doubtfire-lms/doubtfire-deploy/commit/59c1b09852ca642b730cfa08fb72e3ada05caa93))
* Ensure link to student email on unit enrolment page ([242032b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/242032b7e7dd53db497f2c4dab3180c91b43a738))
* Ensure manifest is always looked for in root ([6c16c4d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c16c4d9dcc58214c3d5f18b742d638ff9bfed0d))
* ensure markers show on progress overview and that graphs within alignment view update when view expanded ([f6f01dd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6f01dd054302a032f293464e9143468b6a4f669))
* Ensure material icons style overrides Roboto in typography file ([5f1a53e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5f1a53e243e9a96efddc0504a3310394f27cc1bb))
* Ensure MatPaginator selector works in dynamic component ([68f23cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68f23cb6ab563cb62379bd9608011a90da936f67))
* Ensure modals are services only ([dc43f49](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dc43f49763c45ccc67941a40b2f702536282a4b5))
* Ensure new users default to true for notifications ([e3b7b54](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3b7b54b836b74b7e45af354b65af315a05389e3))
* Ensure no serving using common.tpl files ([19516d5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19516d5c29f4a49672cf36a9ff6aaee271ee9d46))
* Ensure node-sass is in package ([0b3c5bc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b3c5bc8668a684352d4c840fca43a68687b2f09))
* Ensure notifications trigger on correct query param ([d95f3f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d95f3f8237f53fbdc4f2f53349ba5569f028dc45))
* Ensure order of stats is correct in CSV ([4a83178](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a831784accb2dffcddf90abb25cecb849ddb208))
* Ensure orderBy uses string arg for cross-browser compatibility ([2b47f69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2b47f690fc22a97991a792e0f18266d8e240719a))
* Ensure pdf panel view uses angular syntax ([8d7fe11](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8d7fe11fb23983792bf9c02f1b15954d050a985f))
* Ensure PDF viewer uses object ([d085937](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d085937cc698ac7c4ad4a6be6b87d3f226deff84))
* Ensure plagiarism flag only shown if not dismissed ([ded6d3d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ded6d3d033397b145af038a99bc434aa9b177f5b))
* Ensure plagiarism modal has task in scope ([46ceecd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/46ceecd18dca27c08fe3e9e269de9fa21aeea765))
* Ensure project filter works with empty filters ([c78ee55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c78ee5525ced4caa9e6ad0b4dacd26c5d62cf0cb))
* Ensure properties used in bindings are public ([0b783ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0b783ca523908cf67a0b8d4ec2bdfac3eb7aae39))
* Ensure propogate task status works on student view ([8dbdca8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8dbdca810c9c7eeaa8539951225eae42e1b765f9))
* Ensure Quality points > 0 to show details in task view ([923b653](https://github.com/doubtfire-lms/doubtfire-deploy/commit/923b653e379838d2625a3d269f8035ae8aaee946))
* Ensure redirect to home if project id is missing ([2026579](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2026579e53e5ec9ff0ac2135941a7822b704efb8))
* Ensure regex works in safari ([fd79ce4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd79ce497518e61a7edf9dddc0911aca12e0681b))
* Ensure Roboto is being imported ([d417427](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d417427c6a22821abce6d0d22f7f10bc1a796d4d))
* Ensure safe works for pdf urls ([f201a16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f201a16acb3b3aed7b4b5133083506254d85e228))
* Ensure scroll to task for staff list uses new selector ([6d373b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6d373b120a956d3d2b5ffb0a4cc9017c6bd31695))
* Ensure scss files are importing dependancies ([c298d50](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c298d5023a1f8a07f27a3d784b8253d0ff100a28))
* Ensure serviceworker is registered immediately ([9a36721](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9a36721cc237d1a1fe696cbb5422f0308ae70115))
* Ensure state is resolved when students are clicked ([f4a0a0a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4a0a0a98aeaff7a7b31d25035297dcb5adcc70a))
* Ensure status change when no comment ([9ad76cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9ad76cd6477eeab5cb8081bcd14614675c1a3420))
* Ensure status-icon is downgraded and made available in angularjs ([56b9f4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/56b9f4e1a1dafb9bfa068205af25e4d14d82af9a))
* Ensure student campus function always returns something ([1d642ae](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1d642aea068f208366bc5225f2e0ded7bdb1101d))
* Ensure student filter works on portfolio page ([e30e8e2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e30e8e2dfb2dacfc4f2a816ed72c129426ba9ac5))
* Ensure submission dropdown is appended to body ([f3d5fc2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f3d5fc22c84c456917383ae9a42032e1fb980657))
* Ensure subscription to the put in notification settings ([5d533c9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5d533c9d1bf81dd425a803efdf03b214b9f754af))
* Ensure target date only fetched when description has task def ([6bed291](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bed29102862d03dfe6d2dfa4a6f7256e98dbd01))
* Ensure task assessment info card updated by removing listener ([1db9822](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1db982286c04f86344162ce147f6ba804082050b))
* Ensure task comment "look" updates on delete ([6825e9e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6825e9ede2c6d677a6c57ec580a006b96a4e76ac))
* Ensure task dashboard uses panel for task sheet ([a4e5b5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a4e5b5b6956d9cc304cf57bdbe0c2dcc489bcbd2))
* Ensure task definition id is passed to alignment create API ([650afa0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/650afa08f977ddc0ecd7ef61285577c36062b57c))
* Ensure task ID state parameters are correctly handled ([d1c117a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1c117ae9e231c5bacba390ff22945b5528b4c51))
* Ensure task inbox list CSS applies ([3aa9972](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3aa9972a583564dd0e98c144a91739c34d517984))
* Ensure task list uses portfolio task status on create portfolio task ([0bb2d80](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0bb2d801661b4c2d2c5c802917ad5a85a3c8564b))
* Ensure task resource URLs update on task change ([36f2363](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36f236379760b4e5f5790505f1d68a736df216ea))
* Ensure task sheet can be viewed ([c86d06e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c86d06e9c15bcb3b0ae199bb91fcec62906654a7))
* Ensure task sheet works in native pdf viewer ([fe7d954](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fe7d954a0acaf832870428e69529627c4ab51804))
* Ensure task status can have 0 stars ([a4d83c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a4d83c7ff79de8bf3bc8c0d691b40699b05089c8))
* Ensure task with correct definitions are loaded ([5e2bc94](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5e2bc948ac5ee32be8620edaff3deafebc1bf50d))
* Ensure tasksInTutorials filter uses project for tut id ([ca78bde](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca78bde5bd60efed2ae168a6917fb906b2de4dac))
* ensure that active is updated when units saved ([c2a2a66](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c2a2a665756d639de45d4a19e5171b296395f46e))
* ensure that alignment charts change on student full screen view when student project is changed ([da5123e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da5123e7d98c9dc5828788b2f38871514ab8b1a8))
* Ensure that all groups are returned if no project or groupset ([ae3611b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae3611ba531c82993e87c1add4fbd57872913839))
* ensure that all students filter shows on the task tab by defauly when viewed by a staff member without a tutorial ([e2d4c88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2d4c88c9b27590f4b58e8c410b450f82120b8b9))
* Ensure that campuses are loaded on start ([01de1a7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/01de1a7a207f13e5e1cdf9920251e3f4d70b2256))
* Ensure that entity creation works for tutorials ([072afde](https://github.com/doubtfire-lms/doubtfire-deploy/commit/072afde252d48b39c7880c7f1b9d7eedfe9c59a0))
* Ensure that extensions are shown only when applied ([c00a972](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c00a97272550caa7080988a6f6549fa83bf566f7))
* ensure that grade changes propagate in group tasks ([39a7cc9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39a7cc9f556313f6bb1230cad9601a9c93ffd691))
* ensure that group tutorial changes when updated in group selector ([b6a06eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b6a06eb948f3d45152b14e8c4a110ebad63a64aa))
* Ensure that groups show a message when no groups in the tutorial ([f25986a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f25986ab1fa4d37957c553fa6306698b851bf987))
* ensure that is graded is added to the task on creation ([c780a20](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c780a20217050bc900c2166a42d8dfc6add108dd))
* ensure that new task definitions can be added with default values, and that when added the task is changed to edit mode ([fd3f692](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fd3f692496a2c6467c554c89d166f3b912af3321))
* Ensure that new task definitions include a tutorial stream by default ([282591f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/282591fce02c554ed0edd13f3bb185e1183ddaa6))
* Ensure that old status updates on task change ([a718467](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a718467cea6f3c2d9d67a5298d73126189206d47))
* Ensure that PDF comments can be shown ([d037673](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d037673d7bcf98e97d9e41e2c02e60156e97e564))
* ensure that PDF panel has a height ([be6ea85](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be6ea854652f6401c6f79495847cf643afe1df19))
* Ensure that portfolio view uses submitted grade in grade filter ([2774db6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2774db6cf80e20944116f126eb64c56f5b148a73))
* ensure that project and unit role cache are cleared on logout ([0a6b149](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0a6b1490a35b439655ea86e4fc5a8e3769d118e1))
* ensure that project tasks are always loaded into the project, so they are accessible across the different task views ([3071e8b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3071e8bb68aee8ba60736bfc93f268cd517ef59a))
* Ensure that student can select tasks for portfolios ([cba1a0c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cba1a0cc68dd02286672acd22c2b722fe5174d8e))
* Ensure that task alignments appear on task sheets ([25e8a3f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/25e8a3fc9648fd40ca23676f5f6e1ea9af1e850d))
* Ensure that task description card can handle null tasks/definitions ([9876836](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9876836f39d6533a0c252fda11b5ab6822585566))
* ensure that task status pie is updated on change of grade and task status change -- added events to trigger this. ([f6d5e06](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6d5e06da51114c9311543595957ef6a4f6401c1))
* ensure that task status pie is updated on change of grade and task status change -- added events to trigger this. ([197931b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/197931b2ae5c1ffc0418d6d1525889e19877516b))
* ensure that tasks are loaded once students are loaded for the tutor task view ([0e7c85d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0e7c85df05a824138497bc2551aa5382aff86b59))
* ensure that timeouts work on alerts ([7d83380](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d83380c46e14a3e659076465b6ff17d277daf30))
* Ensure that tutorials list shows tutorials without stream ([3bea291](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3bea29139d63406a7cb1a7aa508a9fe9a402cc99))
* ensure there are error messages on adding tutor to unit ([ad031f8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad031f86d29324217f0b11a6d60774b0b7f4ed55))
* Ensure time exceeded can still be submitted ([4a50deb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a50deb64b207cde4c330a2949416c00ad5780fb))
* Ensure time exceeded does not allow transitions ([af9b7cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/af9b7cdde5372d4c0f9337f20ba2b77b6c1ad671))
* ensure tool top shows on task outcome alignment when hover over task abbreviation ([b3673cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3673cdc8057d02adf78297fb7832963b6826ee3))
* Ensure tooltip is correctly configured ([954c54f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/954c54f36929626a46ef0efc155a7d5a16d1d89a))
* ensure top tasks work if there is no tutorial for the project ([4424a75](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4424a753a5db111491487b86c7c0e128041a63a5))
* Ensure tutor check uses name ([0f7abe6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0f7abe6e1c17ad9ef302001adf7423d5180d694f))
* Ensure tutor name is rendered in legacy tutorial list ([65e0c0d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/65e0c0d137445d07466ee4b97d134d86be833a40))
* Ensure tutor names use unique ([fa6c13e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fa6c13e49902e1f4ccabc72c756724ae0bed65e9))
* Ensure tutorial and task def functions called on init ([5336593](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5336593c8e70b87e7dd737c72468ed27baf87deb))
* Ensure tutorial stream is mapped on update ([e75ed83](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e75ed83bcf798888790cb5bf87224bf522403a83))
* Ensure tutorials with null stream show when stream undefined ([1fa7eeb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1fa7eebb7fd0cada3fe55df8f6cd29ba81dfb030))
* ensure unit role loads early in admin pages, and cater for admin edits in the analytics ([31922b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/31922b98c56c90f62272749af35aba14da30e4b7))
* Ensure unit student plagiarism list is in one root element ([0d92b69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d92b6980c87b6e2e43e2144f803968fb1b657da))
* Ensure upload wizard resets to initial after upload ([17f8890](https://github.com/doubtfire-lms/doubtfire-deploy/commit/17f8890e6bff090c748a9df8e3b4826d2329c565))
* Ensure user-icon gets correct user object ([d242b16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d242b16b414bddb68026f8ec6466fbb65a27634b))
* Ensure user-icon is correct width on modify unit staff page ([31623b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/31623b44311994682cc7f581dd07d006b3d4014d))
* Ensure using tooltip-html-unsafe ([c6d4f46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c6d4f4623c8143170d28240edba344bd3626df09))
* Ensure vendor css files are added to final css file ([044ca27](https://github.com/doubtfire-lms/doubtfire-deploy/commit/044ca27b3d00807a9e47269b5ef85e95ca95fc65))
* Error caused in landing page logo ([6e553e9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6e553e91328918365c9b2d675941a78f6dd8b451))
* error in achievement box plot name ([3669086](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3669086b6138c324d86414be875175470d1c4c26))
* Error message for fetch project/roles ([9fa73c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9fa73c7efb279121d0b3ecbc7faf989b96df1d31))
* Error message on unit details editor ([ec6c455](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec6c45542ca1d6a2d980f5c58414b944fddcab07))
* Expand filter search for task and project filters ([b198e41](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b198e4152fb9cf9e069a41348890d9137a2bceae))
* Explicitly pass user into the user icon inputs ([36b0aeb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36b0aeb8805adda9c2ed152f304b14ae88b2a6dc))
* Export global object for d3 hack ([d1a0c0f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1a0c0fce9c37543736811c5c8f6c79e40e261ab))
* Export tutorial details to CSV from student list ([842faaf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/842faaffd6324c0ea4cf81b3a42521c2c81339d8))
* Expose browsersync port in Dockerfile ([faa2e6e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/faa2e6e1a2ce4e1bc6e699927d4d86d0825dffb1))
* Fetch pdf details and ensure task consistency ([a870cbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a870cbf8c0e5af9d5732cb4dc8c106950c38eef5))
* Fix alignment data mapping on submission upload ([6bbd562](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bbd5624c142a9a7d1866cd367b4be17c806f295))
* Fix all CSS and functional issues with task modules ([55f88b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/55f88b86210c59b0d56226961b01ee8c2a1c20db))
* Fix bower parsing error ([c42666a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c42666abba6f6d89b13efd7c44b6f2c1f00b301c))
* Fix broken filter for non-aggregate tutorial filters ([7a76bcc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7a76bcc348a6fbc748accb086735819e827e4cce))
* Fix broken state navigators from home and unit dropdown ([297044d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/297044dafdd50c3275916decd7c8d4aeaa86ce7a))
* Fix broken url on homepage ([048311c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/048311c456f35b53c3bd539611ce68fac73a589e))
* Fix bug preventing portfolios from being deleted ([4801a87](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4801a875a8502dc2c779e328bd0f3377b214671f))
* Fix bug searching through list including null tutorial ([8abd80f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8abd80fd74e8d142ec38dca487ba33eee016b5b2))
* Fix bugs on deletion of a unit's tasks ([2d9973e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d9973e8cd236755ba227430c87321add87cc5de))
* Fix build order ([60ed2e5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/60ed2e5ed467eb308b39a32028cd580490e573a7))
* Fix card danger class application ([c25af3a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c25af3a5aebeb204a2ae0b099a98012d2425d560))
* Fix comment last read receipt ([1f2c8ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1f2c8eda52105ec616a8e150df8a8ff8998b2fb4))
* Fix comments from not being submitted ([693e01b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/693e01bd1d32f1690edbe2459f70c86387c6cfb3))
* Fix constant redirect cycle issue ([74d92d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/74d92d04c9f9e0040ef95f51dfcf265b3c64e252))
* fix default selected task for tutors ([89bd10e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89bd10ec1312099ba166834a44b0262a337ba8fd))
* Fix dependency errors with task and project service ([3d620ab](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3d620ab6ece236b74cc38d83f9e934c542e6f376))
* Fix directive tag of unit tasks editor ([258e983](https://github.com/doubtfire-lms/doubtfire-deploy/commit/258e983cf70ed7c168fd871142bfcdd0fd21c09c))
* Fix dropdown of state selection being cut off ([af4cb34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/af4cb3485ab2035404f79735c35e8323fd6a12f3))
* Fix duplicate options in ng-options ([7ca727b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7ca727bcf5948bb4fb8f998dcd5855816700fa7e))
* Fix emoji not matching ([42a590d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42a590dfcbb931d2dcbfe406be17f378ed8f575c))
* Fix event capture issues with button on Firefox ([d2cbda9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d2cbda97dc31beb156ac33fa5c34328c951e3841))
* Fix exceeding 12 columns ([d8d3fe7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d8d3fe7e722b09a8c3bc219054eb4250570bc380))
* Fix filter for all task definitions ([0e543a3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0e543a304aecddf200ef99ed3d826a9c9b2e27f6))
* Fix filter trying to lowercase numerical value ([0432a1b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0432a1b236e84a0569a1befe54c041526fe64c43))
* Fix filters to use new staff filter value ([9e5c5b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9e5c5b42da63c8b17802778762d8da4cba1fc604))
* fix function that used async await ([068fa78](https://github.com/doubtfire-lms/doubtfire-deploy/commit/068fa78a30ab14e96cd6897f2a4894b1b4b758b0))
* Fix group contribution percentages ([91d99a6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/91d99a65485421d6d0109c8c22a4720413c03d83))
* Fix group member assignment having not assigned rating ([95dbfe9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/95dbfe97b2973b3d6e0240550e2bddffacd0258d))
* Fix humanize date if no date is provided ([781c8cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/781c8cfd3f515ce12cb6c5f064a00b4dde454130))
* Fix inability to add task comments ([f7322b6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f7322b69a453616eb539b1b63a492cb17d11872a))
* Fix incorrect call to alertService ([ec7ac31](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ec7ac3112f592f3fe8f1c18369f02fed2fb0d1e7))
* Fix incorrect task definitions boolean expression ([87f5d63](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87f5d639f114985b77a693226b2bb0ac091e7002))
* Fix incorrect template for user admin ([e1e9b58](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e1e9b58e90e1fdb79339d1f5058753f3cf2697b3))
* Fix incorrect variable reference in tasksWithName ([9d02c42](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9d02c42547f0ad240978910fd4c1d4f8e1a404e7))
* Fix issue where non-aligned tasks can be included in portfolio ([aa43be7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aa43be7d789c53862517fb4664fd49903443cc43))
* Fix issue where PDF viewers were not showing PDF ([e27beea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e27beea0c10a1a3bf750d3c37ae16e1def68d822))
* Fix issues creating portfolios ([988cdaa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/988cdaa31b9fc4b085da8b18f3bbe4a4eb3596b4))
* Fix lcfirst filter for no input ([e04ef4e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e04ef4e79347b3640a5e3f53cf3b557791a825c4))
* Fix left-hand gutter being stuck to side of viewport ([fdabdc5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdabdc5d765362a6fc8950be57d48e4d9ef55f92))
* Fix logic in task def pipe ([b15e2b4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b15e2b460e2a3cbb91c3ef663b130282613f59d5))
* Fix missing references to main.less ([9c3b3eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c3b3eb329a86d8ddce352bdf8b576b9c0028b67))
* Fix missing references to variables ([708fa3c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/708fa3c4537e820a0f9953c4cc376ed78362fcd3))
* Fix mobile form of status card dropdown ([f79c104](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f79c1048ecb39590301417b5f89b22c1ef0a03df))
* Fix multiple tutorials updating on one tutorial change ([04f2bc9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/04f2bc9662fef7a08e10500791ad8fd7e4fa91a7))
* Fix ng-model attribute update for task def selector ([0d4b125](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d4b12566c9d7e31fab12515c5adb6f404407ef1))
* Fix old selector in scrollDown ([328bfb8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/328bfb8adf7cc678919b70834ca38b9c8d51cbcd))
* Fix package issues ([2e53c00](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2e53c006a660e62411ab356f4e7a129e8a49ad37))
* Fix plagiarism reports not showing for staff/students ([677b497](https://github.com/doubtfire-lms/doubtfire-deploy/commit/677b497e55be5e5ef6bb0cb2f01b7a6f7221445f))
* Fix project portfolio error message when no tasks are included ([09072de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/09072de4bde4dc473c6ab198d54ffcb3b2f93705))
* Fix reference to taskService.gradeableStatuses ([35af7ab](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35af7ab354ddf27f51ebcf0abab8ac9c51db3bde))
* Fix scope issues of serviceWorker ([4e5651b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4e5651b29270f5519f8fe5739cb9685043b00285))
* Fix scoping issue in staff task list ([b47cdbb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b47cdbb53120a898fdc6f2d8695ad016a10d1895))
* Fix SCSS typo ([29b63cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29b63cffad6fd7e08d823da04ca2291e628ac59b))
* Fix setting src for audio to null ([6c38ee1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c38ee1cbbcf93379f5c3798346760aacff06203))
* Fix showing student ID step for staff ([5a52d5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5a52d5dbc72d720ea89cf686a0ac8e77c7c5aaa7))
* Fix state reference for administrator options on home ([270c491](https://github.com/doubtfire-lms/doubtfire-deploy/commit/270c49187fa8fa0df91104400c9d8ace0ed2f515))
* Fix styles not applying for audio comment ([426d9a1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/426d9a122706bd0b2da80da64e505978cbd9f923))
* Fix styling for task sheet view ([833102d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/833102dc06131cf3a05fec3c5d38f671f90a6746))
* Fix styling for vieweing pdfs in task dashboard ([f27fb7e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f27fb7e4b5814f32cc34a6b1bd4f662dd08b85ff))
* Fix syntax issue for api files ([ee81e64](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee81e64894238522e409d5c32ce785ec352cd322))
* Fix task change abstract state callback null task ([3cb1bed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3cb1bed0b88b7b5a642f997ba69b943c0e37ab67))
* Fix task pie charts not working  when switching view mode ([2b3a481](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2b3a481bb743e1c09d41c5d3c51d955e755689ca))
* Fix task pie charts not working  when switching view mode ([664129f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/664129f39887431166c03b36041f5e61af109319))
* Fix template path of the Task ILO alignment viewer directive ([2c26463](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c264630cb896355c3488e323df121acd9e123d6))
* Fix template path of unit staff editor ([685bcca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/685bccab57c83d0ff1f54273bd06308d6d51ac81))
* Fix to use name over tutor name ([fc35499](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc35499a90a501f5c1ff25b2a89e9c551c31e97c))
* Fix tooltip for reply and delete ([82f84b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/82f84b2018aa9055b5d1131500b4f6ef226dc261))
* Fix trimming nullable student ID ([6477946](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64779461ee9be0848c430fa4650db0729c532605))
* Fix tutorial dropdown selector filter ([db09afd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db09afd4374ba0a6f0d86ed5a0113ba9d324cf55))
* Fix typo in Target Grade tpl ([be82707](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be827074cb16ead53eaad28986a08b4606266579))
* Fix typo in unit-role module name ([218f07e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/218f07eb7d25f461d84a7447c95c916e4e27ee14))
* Fix unit dropdown linking to old project state ([a32af8d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a32af8dc03657934b74c26f95bc09445d9d1fca9))
* Fix various messaging with deadlines ([4d94fd7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d94fd744eab14aafa998ccbe98380e4e5e081e6))
* Fix word wrapping between words ([42cb37f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42cb37fcbd7829165065741e1d4cbfff1ac4c27e))
* Fix word wrapping between words ([93d6b43](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93d6b436d2b5af313f46e17c2ed18ccce33aba45))
* fixed the aligmnent of learning outcome (circles) ([b3f812e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3f812e1b2ae00e4567d8d6955fbc439ced1a470))
* Force max quality star ratings to update on task change ([b07829b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b07829b038b569122b391b81af6d17ec2aa8c1e8))
* Force PDF panel view to reload when pdfUrl has changed ([34f979a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/34f979adc2a3b0f4ea030a97ac1b29986249ad5b))
* Get correct active until date in teaching period editor ([53ba516](https://github.com/doubtfire-lms/doubtfire-deploy/commit/53ba516a75c1386484eade1d09ac175f6e4c9737))
* Get modal showing for about dialog ([164165a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/164165a83ec2093c4d98c9c449150f463d0c3ed7))
* Get plagiarism flag working in student list ([e3008f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3008f10c691f4621739205486c4d9a91a7d7c4d))
* Get portfolio viewer working again ([b43e92c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b43e92c2adeae0ab9177f9ad843c2e684e386429))
* Get the teaching period if it is not in loadedPeriods ([a2d1842](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a2d184238c1fe6f2473032153197221e746e51ec))
* Give meaningful names to group by ([39c5f46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39c5f467abc53cfa9df6244b8b9a1c61c53bc408))
* Group count when students move groups ([90f5809](https://github.com/doubtfire-lms/doubtfire-deploy/commit/90f5809323cc87a96cb3491317722c833e519941))
* group set panel width when no group sets exist ([1a429c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a429c739c60656d5d6394ace3e3ba8a9c4f3bf9))
* Group ui changes ([9bce623](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bce6236442e08bae6711146d80910aa6fcbd0cd))
* Group work indicator in the task editor ([0459853](https://github.com/doubtfire-lms/doubtfire-deploy/commit/04598532106b8b6781d7f8d4ced566e99055ce74))
* groupset responsiveness fixes ([16c1a6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/16c1a6f624d7d12af946e69b668a0480c2341613))
* grunt to include map files -- they are not js so wont pass through uglify. At the moment they are only deployed on the development build... ([3385d2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3385d2f20ac3c93dd252da3fe28d208b464b98fb))
* Handle empty tasks with empty projects ([64b0f57](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64b0f57a4a97f309ee916d90af8b6ad2783eb4f7))
* Header of task dashboard when no tasks selected ([0865438](https://github.com/doubtfire-lms/doubtfire-deploy/commit/086543898f68f1c9051793508f4a36ba62b55dd5))
* Height and spacing around the file upload window ([4f42585](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4f42585eebbb6fa77efdbbf2ed17fb1ccc8a1d8d))
* Hide 'select task' warning when task is selected ([e3320b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e3320b81e2ef9f0161765447feb5f9e8ca4423b4))
* Hide "No Data" when data is available for target grade chart ([b12276a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b12276a7d561facc9c6d68d561e758a16717f137))
* Hide internal abbreveations on task list ([6bee280](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6bee280428caa0fd0c258f59f0bb1651f0f471bd))
* Hide spinner once error message has loaded on sign on ([14d2f98](https://github.com/doubtfire-lms/doubtfire-deploy/commit/14d2f98fbd09a02c8eaeeed514964db4370d719a))
* Hide stream as needed in student tutorial list ([35b3ff4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/35b3ff46ae0c9cb05828a6b6a3dcbe52a8bb4a31))
* ilo missing in show ilo modal ([1885669](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1885669926cda1f052bdc6e6f199e87220fe8926))
* ILOs now display if summary mode is enabled ([dbd80ef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dbd80ef5d3620d2ca809b77bf5650b935cf98b84))
* Implement callback for changing selected group set ([4a20718](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4a207181a65e67d7cd2650a73653a6904750979e))
* Implement partially broken features of group selector ([8104ec3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8104ec3802faa7eb78730615ab1a6ef314d2aebf))
* Import style sheet ([d3bd426](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3bd4266e881dc544a5a39625a1eb2a9ce772c0b))
* Imports to TutorialStream ([80de675](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80de675838dad8516dce6e26a128981019bf356f))
* Inactive overides active in all projects list ([4029be1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4029be19586b601ff68cc2e97c6af61a4aefcae7))
* Inactive overides active in drop down list ([a31f1d0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a31f1d0e9a24a63020d68158b7c241a61c92d9b5))
* Inactive overrides active in all units list ([27a9eb4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/27a9eb465317aaabd76163e2ece33185f73f11db))
* Include user settings dialog in providers ([e7cef82](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e7cef82f27eb992b0ba18b4c9f98f8378ed1f5d6))
* Incorrect template URLs for user admin modals ([4c37eed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c37eeddb88634a94d388f393c667a9faf3cf914))
* Inject missing analytics service to task description ([3a71ed7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3a71ed74e5508eab5278b356f04e0febe6484c31))
* Inject missing dependency for UserModalCtrl ([3fcb6cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3fcb6cfe2a06649eaabbec25df05906662f94671))
* Inject missing user settings to basic header controller ([aa7575d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aa7575d48555e4d177304782dcdb2fd344dfdf08))
* Introduces fixes to group control settings in admin ([3ecbad2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3ecbad2ed88baeb2e09d1f72caa3f69838208050))
* issue fetching project details when student selected and has tasks already loaded ([a60a81e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a60a81e7f0e609acbebac9558aad84e048cc998f))
* issue fetching project details when student selected and has tasks already loaded ([4efbb7f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4efbb7fd2a6aa329d9d6e0d0046e47362e2d0f0c))
* issue if tasks arrive before the student project when doing initial load ([30ec82a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30ec82aa687360ec9feaf32953bbb88181d83526))
* issue if tasks arrive before the student project when doing initial load ([88dc97d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/88dc97da27ac9e9acaf0a19fd6cca2478e748fa4))
* Issue with filter due to missing tutor details ([0770354](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0770354318f7e1ede89138d185ae0aea0d7979f9))
* Issue with missing function in portfolio viewer ([849b976](https://github.com/doubtfire-lms/doubtfire-deploy/commit/849b97692abdab801615c716f5b821aeba150a16))
* issue with portfolio not showing on assessment page ([b4b74b9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b4b74b99dd2ec823bfd37b2e15774b8d9a4a727c))
* Issue with set selected task in staff task list ([4c28a10](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c28a103a861c4e958015a345eb0cb2d5f42def7))
* issue with tasks missing and being duplicated for students in front end ([774fae9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/774fae9bbe47afdacc4fe7231e898577b0254ae7))
* issue with tutor filter where students do not have tutorial allocated ([aeb322a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/aeb322a75231b4a49b0fded03c7ed643bac3cf0f))
* issue with updating tasks in the portfolio task selector. ([71c2c92](https://github.com/doubtfire-lms/doubtfire-deploy/commit/71c2c927d301cfdc9c2a27f2888ff08356e9b867))
* issues resulting from the server no longer returning tasks that are not started ([d3185b8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3185b83d653938a00e39c2d47c0b0e380cc15b8))
* issues resulting from the server no longer returning tasks that are not started ([3082556](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30825565fa2f802bf40c5f1d0c051687a5c54192))
* Keep d3 library at exact version ([cdccb35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cdccb357d2fae0382e560226601f2746a76de4ee))
* Limit task feedback to 5 items ([484ee2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/484ee2f067d8b0180f234df6b4d54933bfb9579a))
* link between LO and alignments in unit admin -- ensure new and deleted LO appear correctly ([4c8a2b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c8a2b27d2a735a07aa90e4864ce60b62d033b89))
* Link projects to teaching period ([eee7e63](https://github.com/doubtfire-lms/doubtfire-deploy/commit/eee7e6324f275042a42814a5e981909fc2472d18))
* Load font icons earlier ([da92295](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da92295e0e846592336ceab537224ca8f9954780))
* loading projects and unit roles twice on entry to home ([42825c1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42825c186614b6f8398ff8782c0061efe843abc2))
* Locate tooltip position for alignment bullet chart to mouse ([ae89f78](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ae89f7841d455753a52ed6d69ca73b6e9a735479))
* Make activeUntilOpened false when settings modal is loaded ([ebad21d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ebad21deb39be129f017ae5611fc4abf59dce4ae))
* Make changes to have plagiarism report show for staff ([44ddcd2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/44ddcd2b169c5b09ace75c3d62363366745e90a6))
* Make endOpened false when start date is selected ([064c46e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/064c46efe18b346794d33c964bd00ac225fa0db1))
* Make grade icon responsive to new input grades ([ee55aca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ee55aca4ac43c6540b9f0888bf5fa72ae99dbc45))
* Make loadedUnitRoles null in unit rollover ([10ecda5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/10ecda56bcfaa75331dc40bc6fd4936e0553b36c))
* make project view(s) properly responsive ([19162ce](https://github.com/doubtfire-lms/doubtfire-deploy/commit/19162cebbbae0e901791a5c26a0d7c466eb8ac49))
* Make student search in tasks list case insensitive ([7894766](https://github.com/doubtfire-lms/doubtfire-deploy/commit/78947661da2dad4493e5d62a0eef4e3b515dc1ea))
* Make student Tutorial list work with streams ([f217155](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f2171558b9a49de8e606e4cfe9fa870fb6c0303d))
* Make sure user icon behaves as expexted for new user ([b507fa6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b507fa6abb3ec91223bd13a2dd98154beb289e7b))
* Make task filter more responsive ([40bbd16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/40bbd1663e8a00a97dd24846002263d0d9b4b156))
* make task filter work with search within task + task.project() scope ([2cced2f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2cced2fc7e43b46066cc89ddc8e7f285a35ad8c0))
* message related to task csv upload now using week and day ([571b5c0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/571b5c01edfc239443431cf7fadbaa9c0df21af9))
* Minor changes in calculating top task ([d18ef10](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d18ef10babf1b476bb2ca816310a774c69f24574))
* minor groupset bootstrap usage/alignment ([b196b15](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b196b151f631370d17ee2f7a8cf50f92e1261fd5))
* Missing closing bracket for directive ([0cec5f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0cec5f6682a3f9803ac4bbaa6d8d25e35c8e13f4))
* Modify UI of all units list ([e9c69a8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e9c69a84039521e4b52d35e428c40135c6c35862))
* More manifest tests ([1c2fa8b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c2fa8be54f01f2b6633992fe54a6bf3576102b0))
* Move app controler to ensure it loads ([b8d1431](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b8d1431ed4ac15cd8fdad51b770ce2b5449d3287))
* Move drag CSS selector from panel-body to panel ([0d66c8f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d66c8f554e934e933240fd129847169890e582d))
* move floating "tutor actions" element to fix breadcrumb spacing ([e450f8f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e450f8fb11b44e3d92b7f0619f8e95c319031d7a))
* Move ng-if of replaced unit achievement stats element to div ([e247566](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2475667d7f6bb1b954874c5b39773f8459356bc))
* Move signout logic into auth service ([e6337d6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e6337d63e5c25394a88ab7b16276d355aaaba93e))
* NaN issue on task summary stats page ([c0747af](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c0747af171b50d33e06d75484d166e21f9ecf62c))
* NaN issue on task summary stats page ([4d039cc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4d039cc10c17ea5ff8b88174f62b3851e28bb967))
* Onlt allow form submission when the form is valid ([75aeaf0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/75aeaf0eaf56ec8e2d64db686e21ab55d486603f))
* Only allow plaintext in the comment editor ([7948386](https://github.com/doubtfire-lms/doubtfire-deploy/commit/79483862617a8af00a40b490fe51bd6bd82e29ab))
* Only allow plaintext in the comment editor ([#161](https://github.com/doubtfire-lms/doubtfire-deploy/issues/161)) ([22348ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/22348cac64e70cb86646d3b42dbcb5644b6c8152))
* Only show failure full-screen div on homepage if needed ([abdaca9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/abdaca905969428a521cbf58526da2182687f717))
* Only show unit index template if unitRole loaded ([3e33921](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e339211844ed45f9619b1995a5adde06a561659))
* Organise grading view with pills ([a6cd04e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a6cd04e6c0d5fbcf4e9a7e0802eb388fc8ce94b0))
* outcome alignment update when selecting students -- watch for task changes to ensure project has details when creating charts ([3e20c87](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e20c87b3e93e95eaee3e427d7b579cdf31107f1))
* pagination on grading tab for teacher view ([831af97](https://github.com/doubtfire-lms/doubtfire-deploy/commit/831af97f74af1a9fee8948fe4067aa7f5f2bc547))
* Pass id is from inbox form rather than object ([656e3cb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/656e3cb18697fd1d54c626c0e04ecff0a88fadf1))
* Pie chart will show only relevant tasks by the target grade ([724de99](https://github.com/doubtfire-lms/doubtfire-deploy/commit/724de9918d4281aebfc330777d8e1aea917a5ce7))
* Pie chart will show only relevant tasks by the target grade ([15ad594](https://github.com/doubtfire-lms/doubtfire-deploy/commit/15ad59458837a5472af3aa9aa516185af66c9298))
* Pie chart will show only relevant tasks by the target grade ([926fae7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/926fae72e1ef98392777d98337a28d6fc311df30))
* Pie chart will show only relevant tasks by the target grade ([3dfd2c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3dfd2c812bd22b12f30d56372239ea03c872d7e7))
* placement of notification ([bd61f35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bd61f35841cc0e28899749c0ea2707c143008aa8))
* Plagiarism sort order ([d5c58ad](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d5c58ad53595e2bc66f5f553448abeba5e911b63))
* Pluralisation typo ([a3fe3c6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3fe3c6d1cdeacee9c17d85c00dfbe01c5b432eb))
* Prepare new user setting dialog with new resources ([acb2142](https://github.com/doubtfire-lms/doubtfire-deploy/commit/acb2142f84813bb3b855380235209565b6c20d5e))
* presence of empty tutorials in the task stats -- and block loading of analytics unless selected ([24b8a05](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24b8a05d53f36dc9799438d25767d66999c704ac))
* Prevent auth timeout cycle for unauthorised state ([812e732](https://github.com/doubtfire-lms/doubtfire-deploy/commit/812e7329fb899ef9751cfd9e682ddf046645d13e))
* Prevent clipping of dropdowns in panels ([d57d2f6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d57d2f6e1911ce66659302f9d819b128db696808))
* Prevent compile steps shown in portfolio review ([8745997](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8745997df18e8fa768020293d7f879dca1c3ab5b))
* Prevent highlight of one extra task new comment ([0931387](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0931387729973039fbe0cc7281b0a9fccd38a822))
* Prevent rating alignment hover state changing in readonly mode ([98d8fef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/98d8fefada23480737956a52e25d7ca70bcdcde7))
* Project service addTaskDetailsToProject applying to null array ([e958ad0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e958ad0668b55e66ec9df220385ae243734f1afd))
* project task stats so it combines discuss and demonstrate (ie. no demonstrate in the stats) ([a5def6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a5def6f99a5990a4ff58887da6509c7740630bb2))
* Provide correct user to user settings modal in header ctrl ([9d4edbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9d4edbf4881a4420c886398ef0cbd3b94f9c2481))
* Query Teaching Period to load on refresh ([24d4bdb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24d4bdb43f7434c03bbeef1b2d39019ca3755bd7))
* Reappending tutorial abbreviation ([dd7e6fb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dd7e6fb466d5b476d918e552d95929f6e5ecbd0e))
* Recreation of PDFs ([3df2a47](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3df2a477d9ef026be63cd0d0ac71d288cec122f7))
* Recursive call to state change for single unit users ([dcfd7eb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dcfd7eb32dc500779b42ad9a6608f3a89460cf59))
* Redraw graph when switching to and from visualisation states ([0cee112](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0cee112df550d9c8cfa5ec158105150788d87b7f))
* Redraw graph when switching to and from visualisation states ([63c814b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/63c814b81d5129a4b39a07e74d97eaa473fc5ed8))
* Reduce CPU usage in docker - watch interval ([6b1125a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b1125a41aa7d76063e54bee9064494d8f4acbdd))
* redundant !important ([470672b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/470672b4224f54e680851db91fcb9baaf64ff772))
* Refactor comment modal to use new comment provider ([870aa88](https://github.com/doubtfire-lms/doubtfire-deploy/commit/870aa88518cd91507e5027cb0b3509adfae92b37))
* Refactor elements with col-sm-x and form-control ([9bfa862](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9bfa86241dd366c05a06195da5897638fb624feb))
* Refactor webcal.*id to *guid ([c027890](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c027890f0fcf0ecc7c500ac8d829b426ad605494))
* Reference scope task over missing task variable ([1878697](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1878697cdfcdea4473f7d000ba7b41fdbb98e11f))
* Reference task name in details panel header ([472c99e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/472c99e520341e4dc0961977018ca73c84410819))
* Register service worker after 5s delay ([f93383e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f93383e97d0a6c4fbda6e73307cf89bf0ee8ba6d))
* Register the service worker when successfully signed in ([1ed7d0e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1ed7d0eba5ef1ed3a1eb43506c08e7747c38c39d))
* Reinstate plagiarism tab in tutor view ([b5decd2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5decd20b8ac55c328cfe2d7e5f0510bf6c8ab0b))
* Remove 'partials' from module name of student plagiarism list ([794cf80](https://github.com/doubtfire-lms/doubtfire-deploy/commit/794cf80c7467758fba1a86c3adf38899577ada5d))
* Remove ~ reference in sass use statement ([f18d000](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f18d00069673e770f44efbc26f8a9d8094085de8))
* Remove 2 cases of unreachable code ([8cd1fd9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8cd1fd9addea3c61b411b6088b6bd25e60b296ff))
* Remove ability to add custom items to ILO/Task dropdown ([d10ae55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d10ae55d3c63534c8f00442cf059165327dfc482))
* Remove ability to deselect task from task list ([d3b2dfe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d3b2dfe5459d292574781274052357d45013218e))
* Remove all units list scss ([054de84](https://github.com/doubtfire-lms/doubtfire-deploy/commit/054de84338bc2ccd173feac74790ca8613986e15))
* Remove all uses of tutor_name ([f75c25d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f75c25d06a122b840633d0640390507a0e70e340))
* remove analytics debug, but enable developer mode via config ([f634a45](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f634a454dd9fcde0bd647ed96a1e8b85541d828e))
* Remove bad d3 import in burndown file ([30101d4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30101d4546a1f560985920098625793d6d626929))
* Remove broken mobile state switcher ([b3833f3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b3833f332fdce4c3351d418731cdf5c42d281cf3))
* Remove button from appearing to students ([db121c1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/db121c14f09a7388811c702bc450e936d7ddd857))
* Remove clipping of x axis value for burndown. ([834fd68](https://github.com/doubtfire-lms/doubtfire-deploy/commit/834fd68f77c41844318a29bfac994d43bc2e407d))
* Remove comment added emitter from composer ([d152433](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1524330cd4970fdc17624302443c271efd7ae54))
* Remove comment type from addMediaComment ([fdf34e6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdf34e6ae0b26fcd6f18dcd8b7d4010664c21bcd))
* Remove commented code from group service ([6e02ec6](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6e02ec62786fd55caa204333955d8684e4db6a19))
* Remove console log from privacy policy page ([f8c129c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f8c129c25347d52d5aa6100e8ce6d38ecc91fc0d))
* Remove d3 library from package.json ([3e9fce2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3e9fce2e1cd2738a1ad6cedec73f0b69dc0ca845))
* Remove date in teaching period table heading ([906da65](https://github.com/doubtfire-lms/doubtfire-deploy/commit/906da65f8a28c2973abe7ba4c44109a18d8434a0))
* Remove debug code from task alignment editor ([a94481e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a94481eb1b96c11b292d30afbd551f1730c7300d))
* Remove debug code from task alignment editor ([d6b96bb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d6b96bb4a1c1ca535cd062ef8d189b6c76cfd364))
* Remove dependency on clear menus ([89f13b5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89f13b5fbab9f8ed1452149c747d1ed104a38580))
* Remove deprecated header service from common services ([d9cf15a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d9cf15a535d8b61e10acfbe7b9884405ca1c422a))
* Remove duplicate enrolled students in convenor view ([b54f5f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b54f5f57700fb947c0dc71ff5dee14601f8b4c9d))
* Remove duplicate enrolled students in convenor view ([f1b7e55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1b7e55e8b551b618379d9e7980383c558009f76))
* Remove duplicate staff listing in unit admin ([be67971](https://github.com/doubtfire-lms/doubtfire-deploy/commit/be6797158b5bd886cd739acfdaad91964a731e45))
* Remove duplicate staff listing in unit admin ([b59e014](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b59e0144c661aec20ce297e41b1ba187cc6e0d44))
* Remove existing merge conflict code ([c89f3bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c89f3bfa33fee97734d6c27dc4b27ea3274f2ef0))
* remove export from task list in tutor marking view ([801a86a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/801a86a85c964cc53478f31f33b65648d1eb49fd))
* remove extra close head tag in index.html ([1a6f545](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a6f5455730acc2147526de0ee4de6bfa6fdf71b))
* Remove git merge markers ([0341725](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0341725dc82549c5b3a76dc80f52ce830f90619e))
* Remove icon wrapper ([28e3c73](https://github.com/doubtfire-lms/doubtfire-deploy/commit/28e3c7372738644eb4eb2526bf0b6252145a8337))
* Remove incorrect popover input CSS pointer event ([e4278f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e4278f139bb5c6c6cd4e7509309215b4babebf59))
* Remove issue re-zip on mac as server fixed ([64e6de3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/64e6de358ef8886f0bcf33974c995e4d23c49f5d))
* Remove issue with tooltip being pushed to bottom ([ea025c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea025c882a417bcefa359c2055a72223ff0da79c))
* Remove links to unit page from view all ([d2627cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d2627cd13530b0805c1c69d266e2de3252b7dcfd))
* Remove location for start_url from manifest ([9cee52a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9cee52a0d3ba044bd5cc1eb54691fd0be82ffdca))
* Remove log to task pdf url ([3bc74ee](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3bc74eee4e40bc5881f5f51300874ee187a28845))
* Remove logging from user icon ([319c492](https://github.com/doubtfire-lms/doubtfire-deploy/commit/319c4927334059dce3824237192dd730b1c224aa))
* Remove logging of comment to the Console. ([6ed0e16](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ed0e16068d41ca351a835026549f50623e715c7))
* Remove LSR considered as "extra file" ([7e1b2c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1b2c7197d76f8b7c5c24717eebc398cd9d542c))
* Remove missed deadline warning when the task is in submitted state ([37aa477](https://github.com/doubtfire-lms/doubtfire-deploy/commit/37aa47715de43d7a7fbecf0988d6c34cd746e8e7))
* Remove non-functional fullscreen mode from portfolio marker ([007f548](https://github.com/doubtfire-lms/doubtfire-deploy/commit/007f54843f00fd3c46ff7f25e2d7a28b5003a4a6))
* Remove old audio recorder import ([e2d4986](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2d498678be4b81dae1ac9d48a906ddd85154260))
* Remove old references to fullscreen ([6ba8a69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6ba8a69b2a4b396a86f4dcf33f326b42b9b27ca3))
* Remove periods for querySelector ids ([68e9404](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68e9404536fa9d1e80cd9e2c844e7a608eb41492))
* remove progress values from task stats and convert progress sort to use values from task stats ([26a3b91](https://github.com/doubtfire-lms/doubtfire-deploy/commit/26a3b918079ba8e57fe187bbb12377f364721d81))
* Remove redundant DiscussionComment interface ([5fd91c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5fd91c7e4fae167571a03e3f4effb55f9078cd65))
* remove redundant individual selectors ([c7cccda](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c7cccda911b187baa705c9b7e5a56d8025585dc7))
* Remove reference to coffee user settings ([30fc978](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30fc978e2f004608571d4e7f23491178827c6a8f))
* Remove refresh of groups as removed from server ([518d33e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/518d33ec71d53284b882937a53ce0cfefd8ca20a))
* Remove role authorisation from view all projects ([cfc2ecc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfc2ecca47fd53f7f4608a47089d359fcc327ce7))
* Remove rollover method from unit editor ([134e4d3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/134e4d3b860c1046eae03406cd8f137bfcf84b16))
* Remove scope from showTaskView function ([f1a304c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f1a304cb9c5cd0b212a29f2cdeb1bacfbabaf5ae))
* Remove scope value from web manifest ([b5f9361](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b5f93616df8cee7643f5ef32950593f6aecaa2fa))
* Remove scoping ([c76ba71](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c76ba7196c31e3b0ffc6ae0824a0cda1537f7df2))
* Remove scss file from view all projects ([ea228d4](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ea228d4db2bd01de18a5d3b5caca7640e0df622d))
* remove space from end of comment ([3189f03](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3189f03b68e23e906cdd892efe10f594b320eae6))
* remove space from end of comment ([6585750](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6585750e0cd5813c592ae08cafdfe76b4cb2bf6e))
* Remove status from selector based on task status ([5aef465](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5aef465285782306f9fdf63f8e631ac4ede27136))
* Remove step 0 from portfolio preparation step ([39d2743](https://github.com/doubtfire-lms/doubtfire-deploy/commit/39d2743e61f76209736bf801bb63c1229353a495))
* Remove studentFilter from displaying ([4c55d22](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4c55d22a9a1adcd35d23549502fff1a1eea3ef97))
* Remove tab select on task viewer and update status text ([971a7b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/971a7b11a004b2b95d2422af93e6ea3e3fe11e7c))
* Remove text apperaing on index when loading ([1f10570](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1f105703a3c1d2a4b2beea33b6e7bcfaa733f6d2))
* Remove the console.log statement ([7117aa9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7117aa90fc2517eab24fdb7b693dfb656f96ea8c))
* Remove the showDate from all units list ([68ab328](https://github.com/doubtfire-lms/doubtfire-deploy/commit/68ab328899a52b0f9d6a00335952a52d337f3f15))
* Remove time exceeded from terminal state to allow resubmit ([6b874c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6b874c50ed998a3d687412457f3839eea60c10bc))
* Remove times submitted ([0440a23](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0440a230017a1f1401460b0eb1e767c9aaf9d3a8))
* Remove tutorial check in student filter ([2f254f1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2f254f11f14aff5b75b36cbc2d42a97ce4b0ae09))
* Remove typo in can apply for extension code ([5d79fbf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5d79fbf5d7458bd9c65e04ed736b9ce040ab6f24))
* Remove unnecessary cancel call on cancel button ([763579b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/763579baa56f2728940f9a52989905d1d37ec836))
* Remove unused <div> ([6523446](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6523446f136529cefd8370ca8fc5e12f14076a8e))
* Remove unused call from comment-action.component ([1c7d4fe](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c7d4fe3bd4d818960b8b40d59951cb1ccd3d7b8))
* Remove unused convenors value from unit ([28fff77](https://github.com/doubtfire-lms/doubtfire-deploy/commit/28fff778da43819a3f0b21113752f34386bb8798))
* Remove unused popover logic ([b21f683](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b21f6838a8f756cf5280d0d0f0eaf223ccaa319d))
* remove unused selectors ([52e5644](https://github.com/doubtfire-lms/doubtfire-deploy/commit/52e5644141c6eedf22412e51fec9bc7fe90b81d0))
* Remove unwanted import statement ([ffeb874](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ffeb8746cdcf48ab979e23af9fd48baa1330fd80))
* Remove user icon until clarified ([f43507b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f43507b59f92311c615302fcd1456d2ee450581e))
* Rename comment-bubble-action selector ([0ff3c9e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0ff3c9e763f8f2a2a8dffab654e5f6c2c710929d))
* Rename pdf-viewer selector ([42ff26f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/42ff26f370b675498bf21ea7faff2ca6c981b345))
* Replace buttons with dropdown ([32d981a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/32d981a3fd976cc4b666494081ebfc9193d697b3))
* Replace getGroup for updateGroups ([e19a1bf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e19a1bf126b4e8eaf9d1276914adf2b6c7e0cece))
* Replace image with attachment in task-comment ([9c236f5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9c236f56449e8f83704fdee4f10c2d8083e45ecf))
* Replace input with a in unit editor ([d1555cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d1555cff4ffc610815fbc192560a815e5c28b387))
* Replace references for old csvResultService with new factory ([a3c9f06](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a3c9f06d4a0f2eef06bd1e5dfb98fe0da5b451e0))
* Replace unit details typo with Teaching Period ([81f0ce0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/81f0ce08ea96bf73960f066710db3bfb5205d0dd))
* Replace weeks with days ([1c265d8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1c265d826db693aa6f816ebd0acd091615f48f7f))
* requested changes ([da5a998](https://github.com/doubtfire-lms/doubtfire-deploy/commit/da5a9989e182193cb29888669e56d007ad74e1a3))
* Reset default state of `showHeader` to true ([3094a45](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3094a4567df7c36e5bed6609b3ce0ec3a49498a8))
* Resolve tutorial issue found in 04f2bc9 without hack ([345ffa2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/345ffa21cd05c573ac9e1c3ef456f330f7def611))
* responsiveness on analytics view (student) ([6f00ee3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6f00ee36ab3a2517a3fcbe4caa28daf83c9cdcb1))
* Restrict teaching period rights to Admin ([36c9332](https://github.com/doubtfire-lms/doubtfire-deploy/commit/36c93324205cffba02ec81b2fea8bff772adc055))
* Revert to old status if modal was not presented ([b906d35](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b906d35d4af8aa0269fa35923b3fe90edaa33238))
* Reword contribition rating text for new icons ([a1d2e60](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a1d2e60c08bc53829a842a1a0fbc31495df4c790))
* Rework submission wizard for needs help ([1bfd987](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1bfd987de193dd6efb339be6eb24ef8c6b73e0c6))
* Scroll task into student list on load ([07ef1f9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/07ef1f9ded71210f33c11e31933dd057a91fcb89))
* Select first task that applies to filter ([e77948f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e77948f4520861b683462208b602d1ca871ac48c))
* Select project from 'Select Unit' to use project id ([1a23c07](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1a23c07206c0a25540f2a3ebac538c504b27683d))
* Select student from list uses unitRole ([5128ac3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5128ac35f7d59b9e4141be97a853fe5ef809111d))
* Send non-empty comment when task status changes ([b7ba5b3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b7ba5b31c89b0b8772c12a0e19d91e626cbb11a0))
* Set markdown flavor to be Github ([00643ed](https://github.com/doubtfire-lms/doubtfire-deploy/commit/00643ed4aaeca465c1a83df1a3f426e69724298a))
* Shorten tutorial description using 3 letter day name ([ad011cd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ad011cd78ba348b15ca3e87783727a591709fa37))
* Show  all projects in table format ([df76ecc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/df76ecc9cee66a0fc73b35587fb7438551d2a73e))
* Show active when both are active in rollover list ([276060f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/276060f11cd2c43aff60ed6ebcdf2b51c3f56d7a))
* Show analytics gathering option on edit current user modal ([9f72f7d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9f72f7d4c2c9d598eb431e0af12ea1b6fc14710f))
* Show initials if background image not loaded ([adc9bf8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/adc9bf8d74796309eaf192a19b6553dab887e8fe))
* Show task submission modal for new evidence to upload ([079f56f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/079f56f7bd9950aeb9bc1a89973c9643946c6d8c))
* Show task view on project task list shows view on click ([b69b8de](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b69b8de1a1340fb04d655adde168a8269d7f7d27))
* Show tasks in task definition for group tutorial ([1dd5018](https://github.com/doubtfire-lms/doubtfire-deploy/commit/1dd5018b44ffb737557093f6b91a9d7d6a3a1847))
* Show tasks with students who are not in tutorial ([b47ea95](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b47ea955d7d3c6bf7289785d605473c0e9fd37b3))
* Show visualisation when switching to and from pie chart tab ([4377e0c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4377e0c11b26fda91cbd8f82f538183646bb8367))
* Show visualisation when switching to and from pie chart tab ([78c940b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/78c940bc985ca7078db6dd523d650a953329458e))
* Show year in rolling over unit list ([bc88d5c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bc88d5c28a20aab99f8137201a98eebeea1863b9))
* Show year in unit admin interface ([91e4e67](https://github.com/doubtfire-lms/doubtfire-deploy/commit/91e4e6706e4f07e73d912fd4c3928c47154f2194))
* Show year when choosing teaching period for unit ([a18d606](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a18d6068c82ef3627fbb0b7bca0b27c9f073138a))
* Showdown in bower ([0c17e19](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c17e19fd061a2d8186000d56ec69722e591af05))
* Simplify access of start date in task description card ([f889b0d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f889b0d9cb24be85b64ee9dbbdbfd65cacdbbb57))
* Sorting on students excluding tutorial ([fdd8da5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fdd8da56bbf4c380753c60dc7a498a088738e28c))
* Stop "alert.type | ucfirst" from being shown ([5897806](https://github.com/doubtfire-lms/doubtfire-deploy/commit/589780657d7db1fdcf2402d1669d5f2c50ebaaf9))
* Stop burndown chart pushing time series multiple times ([0d4f305](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0d4f305e5f6ba84fcb073cc33ef8b1074063404a))
* Support Angular 6's build steps in Docker ([780f15b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/780f15b8d74e3a35c39f37653329b4c8b3089cd7))
* Support case for when original message is removed ([7d1b53f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7d1b53f04f38d279b25aa403193ac2e0e8e49aa7))
* Support Docker on Windows ([caa3a59](https://github.com/doubtfire-lms/doubtfire-deploy/commit/caa3a59ba81f4e99a72c9e3d0614e4a7f8741936))
* Support Docker on Windows ([233308a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/233308a1d73ed5cfe86403ff3a8be05658497664))
* Support Docker on Windows ([cfd3194](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfd31947f89d61636c423b05491d4a68ebc22087))
* Support edge case emoji ([e8c979d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e8c979d445ed7fe7a8cf8411b7a819e880215528))
* Support undefined emoji results ([375fa5b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/375fa5bb9c22b38ad631527abc509b3f466a8d99))
* Switch audio comment recorder to use new TaskCommentService ([bf4e4ca](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bf4e4ca03b95c08a1e12a05ff1fd74eb7435ec99))
* Switch back to using $interval instead of $timeout ([beb940a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/beb940ad5ba97cc1bbb9e3ecf7a16e0e814f543f))
* Switch back to using $interval instead of $timeout ([f7de5f9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f7de5f99ce7edde057569b6150c8a1da1e2628ce))
* Switch back to using $interval instead of $timeout ([e35267b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e35267bf6f737a2a3159049490d29ebb5f706424))
* Switch font awesome icon to material icon ([85df19e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/85df19efd4c4127a406a9e0d96994debe78de2cf))
* Switch from using incorrect lodash function in analytics service ([ca62551](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ca62551f4b04171e4af0075093fa751b29114b65))
* Switch from using lodash's fromPairs to underscore's object ([e6fe95e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e6fe95e02ded494730080ae8c3534600ef6db25d))
* Switch from using underscore's .where to lodash's .filter ([b466231](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b466231cb03d3c737560d93a8a2f271f0614f382))
* Switch PDF viewer to use data property and not set type explicitly ([fc39629](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc396292bc62772a832f7f56245bec484913ffcd))
* Switch project dashboard view to wait for unit load ([213179d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/213179d46b85a4c0a1028d405823a963188db19f))
* Switch project tutor name to names ([c8d8827](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c8d88279917b937b0f92ce0dc22107f95d18bb53))
* Switch task URL when clicking next and previous ([198c13a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/198c13aea4c380aba1b8098ad01af4ad2a076314))
* Switch to task composite key over task id ([7e491f0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e491f0714deabec15f4198e658d78e37497b5ff))
* Switch to tutor name rather than tutor.name for tutorials ([4bdd705](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4bdd7054bab62926d820160441956903c974cb47))
* Tab view selector for teacher view ([3cb92c7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3cb92c77a220931c98fc55e3955b9165a50374d5))
* Task PDF import to use new response ([f6fd5c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f6fd5c58098215209fc8492a712a5e16068c4dbe))
* task sort order to include a wider range of task states ([b149e8e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b149e8e26075a646854a91acd19a932f76139a2c))
* Task status bars in portfolio assessment view ([30819bb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/30819bb01f584602f861839dfe69d171dd6c228e))
* task submission url change ([9da613e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9da613ee6ac0eed86d9ad82ddefffde753ab802b))
* Teaching Period create method ([daebeea](https://github.com/doubtfire-lms/doubtfire-deploy/commit/daebeeae55f249276873ab5f1623d975666981f0))
* Teaching Period create/update ([34765df](https://github.com/doubtfire-lms/doubtfire-deploy/commit/34765dfa5c3b4c8275519a96409868ea88dfa044))
* Teaching Period date error ([49ca3a2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/49ca3a21c8bba37b705e0662f15d89002acd8d18))
* Teaching Period get method ([0c1eda9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c1eda9b8351ac3cc4a2e5d08d28b7e75cca1d90))
* Teaching Period icon ([384595d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/384595d3f12d7d0a0b0594da3be0f665411e4eae))
* Teaching Period list in unit editor ([e330171](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e330171039c6784b7090c10636c23020ecdaa201))
* Teaching Period settings modal ([38061cc](https://github.com/doubtfire-lms/doubtfire-deploy/commit/38061ccb1b2c8e7e3d1dc43e7ff17af20f3ee016))
* Teaching Period state in ui-sref ([238e057](https://github.com/doubtfire-lms/doubtfire-deploy/commit/238e05732041eb2b4474e97ac76acd92b768598f))
* Teaching period state indentation ([6da93c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6da93c5cba99632aeb177016eba2a0f6130b2d6a))
* Teaching Period update refresh page error ([158142e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/158142e11dee092853e46b3ff30db3fdf8cde9bd))
* Temporarily fix improper tooltip to use unsafe HTML ([4bcdcfb](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4bcdcfb46edebd80f5453e804ef3487889b6feb8))
* tense on analytics events -- ensure past ([836aed7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/836aed78610836ccf9f68620614c410df2bc53d3))
* Test length of name array in initials ([6a52083](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6a5208348117e6b3dcc5fdfe9bb9b3df89bfb5d0))
* Text and tasks in portfolio wizard ([c3fdc5d](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c3fdc5d589a5b9be643241929b52a66d5baa9736))
* The active until date options in period editor ([2c9848f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c9848f044e33b92a1ebc06a4326c2e0bca7a58e))
* The active_until calendar operations ([c37b7da](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c37b7da5f5b86023b1d578ecb40b2cbf7da149b0))
* The link to teaching period edit from list ([cfedad2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cfedad20458e617ad4725f2fb16197f629a44166))
* The typo in the rollover teaching period ([c61046e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c61046e8e95d66e0ba274d8dbab12cd3edbc8d58))
* top tasks to ensure that future tasks includes those due today, and is ordered by grade ([e414b46](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e414b469ce18d64109261346b4837b71f5a39c3a))
* tutor view visible list points ([c1a115a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/c1a115a54950e7791657f0beceb39d0e13673a96))
* tutorial modal for units. Ensure tutors work on create and edit, add placeholders for required data ([b29cdf8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b29cdf8f96677da0c180ea86c552bf5f72e6ddeb))
* Tutorial use in plagiarism list ([8e15c2b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8e15c2be92711534b6004daa3cf6253b32b3a8fa))
* Tutorial use in tasks in tutorial filter ([f45ace0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f45ace0407f8a555a3ee27d94b3b75c3e0fefc19))
* Tutorials use in portfolio and filter performance ([ccf22a9](https://github.com/doubtfire-lms/doubtfire-deploy/commit/ccf22a95aa9524aab73acc7162d9f643c212bc71))
* Typo ([7e1d0c8](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7e1d0c8d1fba53a018ec4ed39da9eebc79761dbe))
* Typo in task status text ([0c18a64](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c18a6420dd48e80a618b9479a3eabeab43a3e6b))
* Typo in unit grades url ([87e1742](https://github.com/doubtfire-lms/doubtfire-deploy/commit/87e174225dfcf7d76383c32c3e9b123986498d01))
* Unit editor for mutually exclusive dates & Teaching period ([f4ad911](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4ad911c614bd7311f14cc76867c862b4ab1637a))
* Unit editor start and end dates ([bf46492](https://github.com/doubtfire-lms/doubtfire-deploy/commit/bf46492b96a2e320753372790d25fc46de6d00e9))
* Unit grading to include students without portfolios ([d169183](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d169183d185631e5ff67fcd7369f3a60387b190f))
* Update add comment within Task ([62e10be](https://github.com/doubtfire-lms/doubtfire-deploy/commit/62e10bea974f05bd876ce794cbd9b96f670f15e0))
* Update alignment tool to be compatible with admin aligner ([d7af7c5](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d7af7c55b2fbf9af21d8b6317c8d2052466a6386))
* Update colour for status do not resubmit ([70a4ce7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/70a4ce7f8308e3b32cef3e5b3c64a680e8262fb9))
* Update comments and code in Progress Modal ([9faa24a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9faa24a25cf8c1f7dd9c59bcca241752aaa1ffdd))
* Update CSS class in task ILO alignment editor less file ([d88e7c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d88e7c366a6024683d97242bcdb7773fdfef49c2))
* Update directive tags for modified task-ilo directives ([75e0d69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/75e0d69b5bf49ae0e94527d3a1078066d4bab0c9))
* Update Dockerfile for SASS support ([6f5a33a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6f5a33a047642292cdfefee30d28516b6cc495f2))
* Update env to work with new rails ([dcf5409](https://github.com/doubtfire-lms/doubtfire-deploy/commit/dcf5409fd93a40448fb14ca8e5f171df5be9e496))
* Update incorrect grammar in task sheet outcome panel ([242cf0b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/242cf0b04030937bd663b171ba3c5318ca1cadce))
* Update plagiarism/similarity card ([f4b6468](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4b6468839173c1873f0e7fdd2ac81bcf83e1e2f))
* Update portfolio status on compile and delete ([f4844ef](https://github.com/doubtfire-lms/doubtfire-deploy/commit/f4844ef98f6956cbb99b727eeddb64a4c025186b))
* update project task stats to have demonstrate and fail values ([6c36457](https://github.com/doubtfire-lms/doubtfire-deploy/commit/6c36457c757745778bf01599312e3dec37df1f6b))
* Update quality rating after modal assessment ([eda7ad7](https://github.com/doubtfire-lms/doubtfire-deploy/commit/eda7ad7d0d3340f006baabc1f65073919a418a69))
* Update resolve with to use null paramter ([2a21f8a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2a21f8a1033650369e52b8c563ae50f143d17b31))
* Update selector of sign in page h1 DOM element ([2d47983](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2d47983c5a16509a8e31b0fa22e84abe28d78925))
* Update SHA of updated commit in migration guide ([7802544](https://github.com/doubtfire-lms/doubtfire-deploy/commit/780254477ce25042ceddb6c15b21785f8fbfa0c4))
* Update task alignment model to show task name ([d15fc55](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d15fc55a89f0ed27e2616942ba2d2417bdd090ff))
* Update task alignments when selected task is updated ([80564c0](https://github.com/doubtfire-lms/doubtfire-deploy/commit/80564c0f06542d38a2565a4723aac8c13dee1980))
* Update task ilo alignment editor template path ([3b63e2b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/3b63e2b59191b390235fa72d0faf5734d5a4c933))
* Update template path of ILO alignment modal ([b0e2e15](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b0e2e156bb44ed6e9846bd2832c0c04940b956c8))
* update text for average student in ILO charts ([5a06b5e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/5a06b5ed3808ee974fbbd2edc6ddbd98941cbc74))
* Update text in description of target and due dates ([a75cf6f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a75cf6fb59c5e7a66e8309bea2bf6aab22e5c354))
* Update tutorial enrolment success to use returned list ([08f6c69](https://github.com/doubtfire-lms/doubtfire-deploy/commit/08f6c691bd8280c70bfae096f0a0c19ffaa4d170))
* Update user icon to work on new account ([e2b484a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e2b484af2fa7f2f155be6fe50f2892d8b1c2a0b8))
* Update view for plagiarism based on dismissed ([775586c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/775586c1f6ce2e8c6a3e52a123c6e67ff8813348))
* updated to new api name ([2892afd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2892afd397389db7136994f3afaad8b99426de46))
* Upgrade contenteditable usage ([93cb24b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/93cb24b6178d53198fb363ab35e5336b0bfc56d3))
* Use card instead of text ([fc35f98](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc35f9836b301350215dd66b2784caf52138878e))
* Use correct alert type ([47c7a51](https://github.com/doubtfire-lms/doubtfire-deploy/commit/47c7a51a30226bb6e1b92180f408db70de4280d5))
* Use correct payload when deleting and updating Groups ([9ac4adf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/9ac4adf9e7c5f5d402580ae1bf2e0d1617e24701))
* Use correct status for dropdown task status selector ([cc45d30](https://github.com/doubtfire-lms/doubtfire-deploy/commit/cc45d30920cbb7b89f062372fb74278139ed362a))
* Use first tutorial id on student group creation ([b04c3cf](https://github.com/doubtfire-lms/doubtfire-deploy/commit/b04c3cf359596cf4021fc2ea8f46bec2d5b9873c))
* Use function pointer for plagiarism view report ([3191382](https://github.com/doubtfire-lms/doubtfire-deploy/commit/319138269e2b2bca47416794c7a1c5f35f96f67d))
* use new API to access tasks using project and task def rather than task id ([25fef48](https://github.com/doubtfire-lms/doubtfire-deploy/commit/25fef485b923cf8235a8275e393050b5f8e74634))
* use new API to access tasks using project and task def rather than task id ([a67f00e](https://github.com/doubtfire-lms/doubtfire-deploy/commit/a67f00ea9907cc5d0fdd1a9e11d90a288712259a))
* Use new bindings for tcc from student-list ([89af662](https://github.com/doubtfire-lms/doubtfire-deploy/commit/89af66267e1d454ad8642475fdbfb9c4c307f0cf))
* Use portfolio task status in create portfolio list item ([e49f4b1](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e49f4b1f74e164078903e07475689aa05903f611))
* Use project_id and task_def_id for selected task ([fc08389](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fc08389369c7f80480dd98cea0602d412551608c))
* Use project_id on header template ([e46f1bd](https://github.com/doubtfire-lms/doubtfire-deploy/commit/e46f1bdc48cb68ed69de08cff1350eebcd403468))
* use restricted scope in view comments and submission to allow views to appear in tutor task marking view and student task feedback view ([21ec675](https://github.com/doubtfire-lms/doubtfire-deploy/commit/21ec675b9c6fc94e1158ed69b3d9ff3e3f2106b9))
* Use SafePipe instead of bypassUrl function ([8ce59db](https://github.com/doubtfire-lms/doubtfire-deploy/commit/8ce59db157ee5355a62649c9b4a8aa64ba05c131))
* Use student filter in student list ([2c2e610](https://github.com/doubtfire-lms/doubtfire-deploy/commit/2c2e6103c2a2281157d8008284688af7622bcdbc))
* Use switch to tutorial in "project" object ([29ad37a](https://github.com/doubtfire-lms/doubtfire-deploy/commit/29ad37a472786750b812ef5f7a0031b6eb550f54))
* Use target grade name, not index, for target grade analytics ([7cdd92f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/7cdd92fa60e30fb93e09331bf55da50eb54b6098))
* Use teaching period name function in rollover ([0579f6c](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0579f6c31849a6b268119b717ae65b28ae9262ae))
* Use teaching period name function in rollover list ([723ca34](https://github.com/doubtfire-lms/doubtfire-deploy/commit/723ca3460722294a792fbdfb795b1bc5e516c76e))
* Use the correct url for teaching period modal ([fe27627](https://github.com/doubtfire-lms/doubtfire-deploy/commit/fe276276b6a27b828a4c334ee624fafb10ac1e03))
* values in box plot -- adjust range and work with new data from server ([90f32fa](https://github.com/doubtfire-lms/doubtfire-deploy/commit/90f32fa39b1cc314cfec876927867ab291accf3e))
* Visualisations refresh on load ([d6b98c3](https://github.com/doubtfire-lms/doubtfire-deploy/commit/d6b98c3cd37cafb6b64ed5224c6e276107f11dcf))
* Visualisations refresh on load ([0c50c3f](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0c50c3fa362aef7774d800cdd10ea2a87f2830f7))
* Visualise achievement HD target bar use correct data ([24ca40b](https://github.com/doubtfire-lms/doubtfire-deploy/commit/24ca40be2ec87dff0a7a481b3fba1f4bcc3e74a4))
* whitespace and other suggestions ([08270b2](https://github.com/doubtfire-lms/doubtfire-deploy/commit/08270b2a21d6a34efb255b7d2682308b941bb5b2))
* Wrapping of file types in uploader drop zone ([4468584](https://github.com/doubtfire-lms/doubtfire-deploy/commit/4468584abb889fe74f2f0cef1b97b0badfd18a55))
* xl screen sizes and modify breadcrumbs ([0779046](https://github.com/doubtfire-lms/doubtfire-deploy/commit/0779046dea1e60d0fd4ac160059b47f253e02eb9))
