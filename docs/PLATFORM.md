# BloodJunction Platform Reference

BloodJunction is an India-focused blood donation coordination platform. It helps patients and caregivers find donors or blood banks, publish and share a blood request, and contact people who may be able to help. It gives donors a way to register, manage their availability, and see recorded donations. Blood banks get a separate workspace for stock, individual blood bags, camps, requests, receipts, and branch administration.

**Reference date:** 30 November 2026 · **Scope:** Current repository implementation, including working-tree changes. This reference describes product behavior implemented in the code. Production rollout, live stock, delivery of external alerts, and actual coverage depend on the deployment and participating branches.

## Contents

1. [Platform at a glance](#1-platform-at-a-glance)
2. [People and permissions](#2-people-and-permissions)
3. [Public website and discovery](#3-public-website-and-discovery)
4. [Donor registration and account](#4-donor-registration-and-account)
5. [Blood requests from posting to closure](#5-blood-requests-from-posting-to-closure)
6. [Blood bank registration and branch access](#6-blood-bank-registration-and-branch-access)
7. [Blood bank workspace](#7-blood-bank-workspace)
8. [Bag collection stock and issue](#8-bag-collection-stock-and-issue)
9. [Camps events and community publishing](#9-camps-events-and-community-publishing)
10. [Platform administration](#10-platform-administration)
11. [Notifications languages and platform services](#11-notifications-languages-and-platform-services)
12. [Marketing and partner communication](#12-marketing-and-partner-communication)
13. [Technical reference](#13-technical-reference)
14. [API directory](#14-api-directory)
15. [Operations and walkthrough checks](#15-operations-and-walkthrough-checks)
16. [Glossary](#16-glossary)

## 1 Platform at a glance

| Need | Start here | What BloodJunction provides |
| --- | --- | --- |
| Someone needs blood | `/request-blood` | A public request with blood group, units, hospital, needed date, priority, and contact, plus a shareable link |
| Someone needs to reach a donor | `/find-blood` | Donor search by blood group and location, with contact where available |
| Someone wants to check bank stock | `/blood-bank` | Approved bank listings, branch contact/location, and recorded stock by blood group |
| Someone wants to help | `/donate-blood` | Donor registration for oneself or a family member, with permission and availability |
| Someone wants to attend a drive | `/camps` or `/event` | Camp schedules and venue/contact information, plus community event listings |
| A blood bank wants to operate online | `/add-bloodbank` then `/bloodbank-panel` | Branch onboarding and a workspace covering inventory, donors, camps, requests, issue receipts, reports, and expenses |
| Someone wants to contribute information | `/add-blog`, `/add-news`, or `/add-event` | Signed-in submissions with publication status in the contributor's dashboard |

A donor registration records a willingness to be contacted. A donation record represents a collection entered by a blood bank. A blood request represents a stated need. A tracked bag represents a specific physical unit in a bank's records. Each has its own status, and the app links them where the workflow calls for it.

## 2 People and permissions

| Person | Main actions | Access |
| --- | --- | --- |
| Visitor | Browse donors, blood banks, open requests, events, camps, educational material, and contact/support pages | Public pages and selected public fields |
| Signed-in account holder | Submit a request, enroll donors, submit content or a bank listing, and manage personal records and notifications | User JWT and ownership checks for personal actions |
| Request owner | Track the request and mark an open request fulfilled or cancelled | Only their own request while it remains open |
| Donor or family registrant | Manage availability on donor records linked to the account, view recorded donations and access certificates | Linked user profile |
| Branch registrant | Operate an approved branch and link a branch they registered to an organization they own | Branch ownership and approval checks |
| Organization owner | Create/manage organization access, link eligible branches and assign roles to existing user accounts | Organization ownership |
| Organization manager or staff | Operate accessible approved branches linked to the organization and participate in camp work | Organization staff membership, branch checks, and action-specific restrictions |
| Platform administrator | Review publications, oversee donors and requests, read support messages, change approval settings, inspect activity | Separate HTTP Basic Auth on the admin panel and protected moderation APIs |

The organization name in a public listing identifies a branch or facility. The multi-branch organization in Settings groups branch records and staff access. Public approval and staff membership are different checks.

## 3 Public website and discovery

### Home and directories

- **Home** brings together Request Blood, Find a Donor, Blood Banks, and Donate Blood, plus current open requests, donor counts by blood group, and links to other resources. Published metrics count database records under specific rules. An available-donor count counts records with availability enabled.
- **Find Blood** searches donor records using the eight supported groups, A+, A−, B+, B−, AB+, AB−, O+, and O−. Regional filters include state, district, and city/taluka. Nearby searches use a selected location and distance. Records need stored coordinates to appear in the public radius results. Donor details can include a call action and WhatsApp sharing.
- **Blood Banks** lists approved branches and supports location and blood-group stock filters. A branch profile can show its address, map, contact numbers, email, website, service hours, group-wise stock and stock update information. It can link to other branches and offers WhatsApp sharing. The public URL can use a readable slug, with the record ID as a fallback. Contact the branch to confirm stock before travel.
- **Open blood requests** surface on the home page. An open request link uses `/?requestId=<id>` and opens a site-wide detail dialog. If the request is claimed, fulfilled, cancelled, or missing, the public detail is unavailable through that link.
- **Blood Groups** offers educational group and compatibility information. A blood group search or compatibility display supports discovery and education. Blood bank staff handle donor screening, testing, matching and issue decisions in their operating process.
- **FAQ, About, Privacy Policy, Terms of Service, and Contact** provide public explanations and support. The contact form stores the sender's name, email, subject and message for admin review. The legacy `/donation` route redirects to `/donate-blood`.

### Location and contact tools

Forms and searches can use typed place suggestions, browser location where allowed, and a map/address selection where provided. Structured fields such as state, district, city/taluka, PIN and locality help when coordinates are missing. A radius search measures straight-line distance. Phone links help visitors contact the donor, branch or posted requester directly. Public bank contact details and donor/request contact details are displayed according to the individual route.

Donor search needs at least a group or a location. The directory can show up to 60 results at a time and prompts users to narrow broad searches. Home shows up to 30 open request records. The public camp API lists up to 100 visible drives ordered by start time.

## 4 Donor registration and account

### Account and donor registration

1. Sign up or sign in at `/login`. The account carries a name, email and profile information. The account and donor profile are separate records.
2. Open `/donate-blood` and select **Myself** or **Family member**. Enter donor details and confirm consent before submitting.
3. The registration captures name, blood group, contact, gender, date of birth, weight, region and locality, and can capture email, last donation date, address, map coordinates and alert preference.
4. Open **My dashboard → Donations** to view linked donors and manage their availability. Public donor discovery uses the availability flag. Families should use contact details and consent appropriate for the donor.
5. When a participating bank records a bag linked to the donor, the bank workflow attempts to update the last-donation date, switches the donor's availability off on a successful sync, and attempts to increment the linked account's donation count. Recorded donations in the profile can have downloadable certificates.

The password recovery screen requests an email reset link. The reset token is time-limited to 30 minutes and validated by the server before the password is changed. Wrong, expired and used tokens require a fresh reset request.

### What the profile contains

| Section | What the account holder can see or do |
| --- | --- |
| Account | View or update profile details, including name, username and blood group where supported |
| Donations | View linked donor records, change availability, review branch-recorded collections and download certificates where available |
| Requests | See owned requests and their status or recorded unit progress, share active requests, and close eligible open requests |
| Blood banks | Submit a branch, view review status, open approved public profiles, and launch the bank workspace when access exists |
| Events, News, Blogs | Open submission forms, see publication status and follow an approved item to its public page |
| Notifications | Read account alerts from the notification menu and follow their links. Access the Telegram alerts channel from profile or the site footer |

The donation recognition helper defines Bronze at 1, Silver at 5 and Gold at 10 attributed donations. The legacy self-report donation endpoint has been retired. Counts and certificates depend on collections that can be linked to the account.

**Source:** [Donor registration](../src/app/donate-blood/DonateBloodClient.tsx) · [Profile](../src/app/profile/ProfileClient.tsx) · [Donation metrics](../src/lib/user-donation-metrics.ts) · [Password reset](../src/lib/password-reset.ts)

## 5 Blood requests from posting to closure

### Create and share

1. A signed-in user opens `/request-blood`. Required server fields include patient name, valid blood group, valid contact number, hospital, state/district/city, a needed date on or after today in India, and 1–100 units. The form offers **Urgent** and **Normal**. Additional data can include doctor, PIN, email, note, full address and coordinates.
2. The request is created as `OPEN` and publicly visible. The internal legacy status `PENDING` here represents an active request. Bank and content moderation use the same word with a different meaning.
3. The requester receives an in-app publication confirmation. Donor matching for this notification uses the same blood group, state, district and city, an enabled availability flag, and alert preference. The requester is skipped in donor fan-out. Matching account IDs and email addresses are deduplicated for delivery.
4. Urgent requests also initiate Telegram and matching-donor email sends when configured. The publish action can succeed even when an external notification fails.
5. Share the public request through the generated link, copied request text, WhatsApp, or a downloadable PNG card with a QR code. The public request view can show patient name, group, units, hospital, city/district, needed date, priority and contact number. Use those details only where publication and circulation are authorized.

### Bank claim and fulfillment

| Stage | Meaning and next action |
| --- | --- |
| `OPEN` | Visible publicly. The owner can close it as fulfilled or cancelled. An eligible bank branch in the request's state and district can claim it. |
| `CLAIMED` | The assigned branch coordinates fulfillment. It can issue matching bags, see remaining units and unclaim before it has issued units. The public open-request view stops showing it. |
| `FULFILLED` | Closed by the owner while open, or by the assigned branch through its issue/fulfillment workflow. Bank fulfillment checks the issued quantity where a requested quantity is known. |
| `CANCELLED` | The owner or platform admin cancels an eligible open request. It leaves the public list. |

The branch queue shows local open requests, branch-claimed requests and fulfillment history. Distance filtering is available when the branch has coordinates. The requests view can retain same-district rows with missing coordinates and show nearest district results when the requested radius yields none. An issue linked to a claimed request tracks **requested / issued / remaining**. A request for three units can remain active after one is issued and close after the remaining units are recorded. Concurrent changes, such as another branch claiming the same request, prompt a reload.

**Source:** [Request publication and alerts](../src/app/api/requestblood/route.ts) · [Owner status updates](../src/app/api/bloodrequest/[id]/route.ts) · [Branch claim and closure](../src/app/api/bloodrequest/[id]/bank/route.ts) · [Shared request image and messaging](../src/components/custom/ShareRequestDialog.tsx)

## 6 Blood bank registration and branch access

1. A signed-in user submits a branch at `/add-bloodbank`. The form captures the facility/organization name, region, address, contact information and relevant facility details. It supports an image and map location. The branch form may also collect operating hours, website and alternate phone.
2. The branch follows the configured publication rule. Review mode starts it as pending. Automatic approval may publish new submissions immediately when enabled. Profile shows the submission status.
3. Once approved, the branch can appear in public search, has a public details page, and eligible operators have access to its operating workflows. A pending branch can appear in the registrant's workspace with a pending notice.
4. For multi-branch operations, create an organization in Settings, link branches you registered, and assign an existing BloodJunction account as **Manager** or **Staff** using its registered email. Membership applies across linked branches. The branch switcher keeps activities scoped to the active branch.
5. Configure the branch's friendly public URL and defaults for issue receipt language and print layout where permitted.

**Source:** [Bank registration](../src/app/add-bloodbank/page.tsx) · [Branch access](../src/lib/bloodbank-access.ts) · [Branch settings](../src/app/bloodbank-panel/tabs/SettingsTab.tsx) · [Organizations API](../src/app/api/bloodbank/organizations/route.ts)

## 7 Blood bank workspace

The branch switcher in `/bloodbank-panel` sets the context for stock, donor outreach, requests, camps and financial records.

| Tab | Tools operators use |
| --- | --- |
| Dashboard | Stock by group, bag activity, work queue for testing and issues, upcoming camps, open/claimed requests, expiry and low-stock cues, and shortcuts into filtered work |
| Inventory | Switch between manual counts and bag-derived counts, see group totals and update history, and edit group counts in Manual mode |
| Units | Search by barcode, donor, group or status; filter by camp, group, status and expiry; scan a barcode with supported camera access; record units; manage test/expiry/status; inspect issued details |
| Donors | Review donors in the branch area, filter by group and distance, distinguish available/ready and cooling-off records, view donor details and contact matches |
| Requests | Browse new local requests, claim or unclaim eligible requests, call contacts, see unit progress and record an issue from a claim |
| Camps | Schedule, reschedule, complete or cancel drives; manage banner, venue, notes, timing and optional staff assignments; view linked bag activity |
| Reports | Review totals, group stock, collection/issue activity, requests and upcoming camps; open the issue receipt archive and bulk PDF export |
| Expenses | Record date, title, category, INR amount and optional notes; see the branch expense history and total; delete an entry through confirmation |
| Settings | Organize branches and staff, set the public URL slug, and configure default receipt language and layout |

The workspace marks low stock at two units or fewer in its dashboard cues and identifies units expiring within seven days. The collected and issued activity uses branch-recorded dates. Staff access, data freshness, collection records and external communications depend on the configured branch and deployment.

**Source:** [Workspace layout](../src/app/bloodbank-panel/BloodBankPanelLayout.tsx) · [Workspace state](../src/app/bloodbank-panel/useBloodBankPanelState.ts) · [Reports](../src/app/api/bloodbank/[id]/reports/route.ts)

## 8 Bag collection stock and issue

### Manual stock and tracked bags

| Mode | Stock source | Operator workflow |
| --- | --- | --- |
| **Manual** | Eight stored group counts | Update each group's count in Inventory. Changes are recorded in inventory history. |
| **Units** | Tracked bags that are available, passed, and unexpired | Record individual bags and advance their state. Stock is calculated from qualifying units and the counts reflect changes as bags become available or are issued/discarded. |

A branch can maintain bag records and its selected stock mode. Manual counts describe aggregate stock and omit per-bag traceability. The issue workflow uses individually tracked bags with recorded release details.

### Donor lookup and collection

- Start with the donor registry for the branch's area. Group, name, email, phone, username and geographic information help distinguish records. Lookups for recording a bag can show all matches, ready donors or donors eligible soon for outreach.
- The bank-side readiness calculation uses both the donor's availability flag and the configured whole-blood spacing rule where relevant. Its default is 90 days. Missing or unparseable donation history can leave the interval check open. This is an application scheduling flag. Clinical eligibility is assessed by the bank.
- Use **Walk-in donor** to capture a donor missing from the registry. Depending on the entered details, the flow can link a registered account, create an account when applicable, or retain a donor record without an account. Configured email can send account setup or linkage information.
- Select an existing donor or save a walk-in before recording a new bag. When the donor and branch both have a state on file, the states must match. Record the blood group, collection time, optional barcode and optional initial expiry. Supplied barcodes must be unique. Collection can be tagged to a camp or recorded against the branch alone.

### Release and terminal states

| Current state | Allowed next states |
| --- | --- |
| `COLLECTED` | `TESTING`, `AVAILABLE` if release conditions are met, or `DISCARDED` |
| `TESTING` | `AVAILABLE` if release conditions are met, or `DISCARDED` |
| `AVAILABLE` | `ISSUED` or `DISCARDED` |
| `ISSUED` or `DISCARDED` | Terminal within the normal workflow |

Test status is separate and can be **Pending**, **Passed**, or **Failed**. A passed result and a valid future expiry are required for availability or issue. Expired and failed-test bags are excluded from issue-ready stock. Discarded bags leave the active workflow.

### Issues and receipts

1. Start **Issue blood** from the unit workflow or a claimed request. Select suitable available bags from the active branch and enter recipient/patient and issue details. A linked request enforces the assigned branch, the request group and remaining quantity.
2. The issue operation records the selected bags as issued and creates a numbered receipt. For linked requests it updates the outstanding quantity and can finish the request once the required units have been issued.
3. Preview or print the receipt or download it as a PDF. Receipts support Gujarati, Hindi and English, with one page per bag or a single receipt layout containing its bags. Branch defaults can be overridden for the issue output where offered.
4. In Reports, use date/search filters, sort the receipt list, select entries and export a combined PDF. The bulk endpoint accepts up to 200 receipts per export. The government receipt export is a document output for recordkeeping and submission workflows. Any authority's acceptance requirements are a separate operational matter.

**Source:** [Inventory rules](../src/lib/bloodbank-inventory.ts) · [Unit release rules](../src/lib/blood-unit-status.ts) · [Issue transaction](../src/lib/blood-issue.ts) · [Receipt export](../src/components/custom/GovernmentReceiptExport.tsx)

## 9 Camps events and community publishing

| Feature | Creator | What people see |
| --- | --- | --- |
| Blood bank camp | Authorized branch operator | Camp date/time, venue, address, contact, banner and branch information for the publicly listed drive |
| Community event | Signed-in contributor, subject to publication rules | Approved event with title, schedule, venue, description and available contact/location information |
| News | Signed-in contributor, subject to publication rules | Approved news item with headline, author/cover where entered, and body |
| Blog | Signed-in contributor, subject to publication rules | Approved blog with headline, author/cover where entered, and body |

### Blood bank camp operations

Create the drive from **Camps**, set the title, start date/time and optional end time, select the venue or use branch location, add notes, and upload a banner or use default artwork. Assign up to 24 eligible branch or organization team members where needed. Assigned staff can receive in-app notices and email when configured. Use the camp workspace to see its bags and manage follow-up. A camp can be rescheduled while active and can be marked completed or cancelled. An approved branch's scheduled camp appears publicly if its start is upcoming or its end has yet to pass. The private branch workspace keeps operational history. Use the public camp link, listed contact and venue information when promoting attendance.

### Community submissions

Content forms capture title, author/contact details, optional cover art, and rich-text description. Event submissions add date/time, venue and location information. Signed-in contributors can also reach the forms from the dashboard. Approval status is visible on the profile. Public content pages display approved records and include list/detail navigation, with contact, location or sharing actions where applicable.

**Source:** [Camp workspace](../src/app/bloodbank-panel/tabs/CampsTab.tsx) · [Public camp API](../src/app/api/camps/public/route.ts) · [Content forms](../src/lib/content-submission-fields.ts) · [Public article view](../src/components/custom/PublicArticle.tsx)

## 10 Platform administration

- **Review queues** handle blood banks, events, news and blogs. Operators can inspect submissions and act on publication status. Pending items awaiting review are separate from the public listings.
- **Automatic approval** is an independent setting for each of those four categories. The default is manual review. Enabling a rule applies the automatic decision to new submissions in that category. Existing submissions can be handled in the review queue.
- **Donors** provides administrative visibility into registered donor records, and **Blood requests** provides oversight of public requests and applicable closure actions.
- **Support messages** shows records collected by the contact form.
- **Settings** supports the notification recipient configuration for review workflows alongside publication controls.
- **Activity log** displays publication-related activity, including manual and automatic outcomes and setting changes when logged. Operators can filter by category, action and source. The log's scope is publication workflows.
- **Dashboard counts** summarize account, donor, request and published/pending/rejected content or branch records.

**Source:** [Admin workspace](../src/app/admin/page.tsx) · [Review queue](../src/app/admin/ReviewQueue.tsx) · [Activity log](../src/app/admin/ActivityLog.tsx) · [Approval settings](../src/lib/submission-approval-server.ts)

## 11 Notifications languages and platform services

| Service | Behavior and dependency |
| --- | --- |
| In-app notifications | Saved per account for supported triggers such as request confirmation, matching donor alerts, applicable branch decisions, and camp assignments. The menu reads up to 20 recent notices and supports marking individual notifications read. |
| Email | SMTP-backed messages include password reset, urgent donor alerts, bank submission/review communication, applicable walk-in account messages, camp assignments and donation reminders. Delivery depends on configured SMTP and usable recipients. |
| Telegram | Urgent requests can send a channel message with group, city and a public request link when bot and chat settings are configured. The bank submission workflow can also send a pending-review message. The site links to its alerts channel. |
| Donation reminders | A protected scheduler endpoint can send emails for records with a parseable last donation date at the job's 90-day threshold. This job is separate from the configurable bank-side donor search spacing. |
| Sharing | Request links open the public request dialog. WhatsApp sharing and downloadable image/QR support forwarding a request. Some donor, camp, bank and article pages also expose shareable direct URLs or sharing controls. |
| Languages | The site offers English, Gujarati and Hindi. UI text uses locale dictionaries and fallbacks. User-entered titles, addresses and descriptions retain their original text. Receipt language is a separate branch/issue setting. |
| Mobile and installation | Responsive pages and a PWA manifest support installation in compatible browsers. The service worker passes normal network requests through, so lookup and posting require a connection. Barcode scanning and browser location depend on device permissions. |
| Images and maps | UploadThing accepts one authenticated image up to 8 MB per upload for camp or content use. Location tools use Leaflet and configured geocoding, with OpenStreetMap/Nominatim as the default location provider and optional Mapbox support. |
| Search and previews | Page metadata, Open Graph assets, structured home data, a sitemap and robots rules support discovery and link previews. |

**Source:** [Notifications](../src/app/api/notifications/route.ts) · [Email messages](../src/lib/email.ts) · [Reminders](../src/app/api/cron/reminders/route.ts) · [Locale context](../src/context/LanguageContext.tsx) · [PWA manifest](../public/manifest.json)

## 12 Marketing and partner communication

### Copy to reuse

**English, one line.** BloodJunction connects blood donors, people who need blood, and blood banks in one place.

**ગુજરાતી, એક વાક્ય.** BloodJunction પર રક્તદાતા અને બ્લડ બેન્ક શોધો, રક્તની જરૂરિયાત શેર કરો અથવા રક્તદાતા તરીકે નોંધણી કરો.

**हिन्दी, एक पंक्ति।** BloodJunction पर रक्तदाता और ब्लड बैंक खोजें, रक्त की ज़रूरत साझा करें या रक्तदाता के रूप में पंजीकरण करें।

**Short public introduction.** BloodJunction helps patients and families find blood donors and blood banks, post blood requests, and share them with their community. Donors can register, update their availability, and see donations recorded by participating blood banks.

**Short blood bank introduction.** BloodJunction gives blood banks a branch workspace for stock, individual blood bags, donation camps, local requests, issue receipts, reports, and expense records. Teams can track the process from donor intake and bag collection through screening status, stock availability, and issue.

**ગુજરાતીમાં સમજાવવા માટે.** BloodJunction બે રીતે કામ કરે છે. દર્દી કે પરિવાર બ્લડ ગ્રુપ અને લોકેશન પ્રમાણે રક્તદાતા કે બ્લડ બેન્ક શોધી શકે, અને હોસ્પિટલ તથા સંપર્કની વિગતો સાથે રક્તની વિનંતી શેર કરી શકે. બ્લડ બેન્ક પોતાની શાખામાં રક્તનો સ્ટોક, દરેક બેગ, ડોનેશન કેમ્પ, વિનંતી અને ઇશ્યૂ રસીદ એક જ પેનલમાં સંભાળી શકે.

### Banner and campaign copy

The paths below are relative to the site's deployment. The canonical domain used in site metadata is `www.bloodjunction.com`.

| Audience | Headline | Supporting line | CTA and destination |
| --- | --- | --- | --- |
| General public | Find a blood donor near you | Search by blood group and location. | **Find a donor** · `/find-blood` |
| Patients and caregivers | Need blood? Share your request. | Include the blood group, hospital and needed date so people know how to help. | **Request blood** · `/request-blood` |
| Potential donors | તમારું રક્ત કોઈને મદદ કરી શકે છે | તમારા બ્લડ ગ્રુપ અને વિસ્તાર સાથે રક્તદાતા તરીકે નોંધણી કરો. | **રક્તદાતા બનો** · `/donate-blood` |
| Families looking for a bank | Find blood banks in your area | Check recorded stock and call the branch to confirm. | **Find a blood bank** · `/blood-bank` |
| Local community | Find a blood donation camp near you | Check the date, venue and contact before you go. | **Explore camps** · `/camps` |
| Camp promotion | Donate blood at [Camp name] | [Date and time] · [Venue, city] · [Organizer] | **View camp details** · `/camp/<id>` |
| Blood bank recruitment | Manage blood bank operations in one place | Track stock and bags, coordinate requests, and issue receipts from your branch workspace. | **Register your blood bank** · `/add-bloodbank` |
| Community contributors | Share blood donation news and events | Submit a community update or an event for publication. | **Submit an event** · `/add-event` |

For a public campaign, choose one audience and one action. Keep the CTA close to the QR code or URL and use the destination that completes the promised action. For a camp poster, add confirmed date/time, venue, organizer, public contact and camp link. For request sharing, use the request share card or link with only the details authorized for publication.

### Claims and assets

- **Feature claims** can say users can search donors, find listed banks, check recorded stock, post requests, share links, and view scheduled drives. A bank pitch can describe tracked bags, stock modes, camps, handled requests, receipt output, reports and branch staff access.
- **Conditions that affect the message** include the last stock update, donor/branch confirmation, review status, availability of a camp, and whether alert integrations are configured. Donor search availability is a registration flag. The bank's stock and screening decisions determine whether it can issue a unit.
- **Impact figures** should name the metric, period and evidence. An account total, a registered donor total, a recorded collection total and a fulfilled request total measure different things. Use dated live records for coverage, partner totals and other impact claims. Medical outcomes, government endorsement, delivery times and emergency service availability require independent verification before use in marketing.
- **Existing assets** include [Open Graph banner](../public/og-banner.png), [app icon](../public/icon-512.png), [donation centre image](../public/images/donation-centre.jpg), and [default camp art](../public/camp-banners/banner-a.svg). Use the camp's authorized banner or the app's generated request card for a specific drive or request.

## 13 Technical reference

### Architecture and source map

| Area | Implementation |
| --- | --- |
| Web application | Next.js 14 App Router, React 18, TypeScript, server-rendered pages and client interactions |
| UI | Tailwind CSS, shadcn/ui/Radix primitives, shared public and workspace components |
| Data | MongoDB through Prisma 5. Transactional request publication and issue operations require a MongoDB deployment supporting transactions. |
| User access | JWT signed using `JWT_SECRET` with a seven-day expiration. Server handlers check the user and resource ownership or bank access where needed. Passwords are stored as hashes. |
| Admin access | HTTP Basic Auth protected by middleware and admin-specific handlers. Protected responses are marked private/no-store and noindex. |
| Maps and scanning | Leaflet, geocoder and browser device APIs, with ZXing for camera barcode scanning |
| Analytics and presentation | Recharts for branch charts, QR generation and HTML-to-image for share materials, jsPDF for printable artifacts |
| Files and integrations | UploadThing, Nodemailer SMTP, Telegram bot API, manifest and service worker |
| Source layout | `src/app` for pages/APIs, `src/components/custom` for shared product UI, `src/lib` for rules and integrations, `src/context` and `src/locales` for translations, `prisma/schema.prisma` for models |

### Data models

| Models | What they represent |
| --- | --- |
| `User`, `BloodDonors` | Account/authentication fields and donor records. Donor records can be linked to an account, with contact, location, availability and last donation information. |
| `BloodBank`, `BloodBankOrganization`, `BloodBankStaff` | Individual physical branches, branch ownership and public status, organizations, and members/roles across branches |
| `BloodRequest`, `BloodUnit`, `BloodIssueReceipt` | Need and assignment, individual traceable bags, and issue records linking recipient/transaction detail with bags and optionally a request |
| `BloodBankInventoryLog`, `BloodBankCamp`, `BloodBankExpense` | Group count history, branch-run donation drives and assigned staff, operating expenses |
| `BlogBlock`, `NewsBlock`, `EventBlock` | Contributor content with publication state |
| `Notification`, `Contact`, `AdminActivity`, `SystemSetting` | In-app notices, contact submissions, publication audit activity, admin configuration |

### Configuration reference

| Variables | What they control |
| --- | --- |
| `DATABASE_URL`, `JWT_SECRET` | MongoDB connection and JWT signing |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Platform administrator Basic Auth |
| `DOMAIN_NAME`, `NEXT_PUBLIC_SITE_URL` | Generated email/public link origin and canonical-site metadata, according to the calling feature |
| `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SUPPORT_PHONE` | Public support or contact metadata where used |
| `EMAIL_USER`, `EMAIL_PASS`, `ADMIN_NOTIFY_EMAIL` | SMTP authentication and default admin notification recipients. A saved admin setting can override the notification address. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional Telegram alerts |
| `UPLOADTHING_TOKEN` | Image uploads |
| `CRON_SECRET` | Authentication for the donation reminder endpoint |
| `DONOR_REST_DAYS`, `SOON_ELIGIBLE_DAYS` | Bank-side donor spacing and eligible-soon search window |
| `NEXT_PUBLIC_LOCATION_PROVIDER`, `NEXT_PUBLIC_MAPBOX_TOKEN` | Location search provider and optional Mapbox configuration |

**Source:** [Dependencies and scripts](../package.json) · [Prisma schema](../prisma/schema.prisma) · [Environment example](../.env.example) · [Middleware](../src/middleware.ts)

## 14 API directory

This index uses the file-based route names as implemented, including legacy spellings. Bracketed segments stand for record IDs. See the route handler for payload validation, response shape, access checks and per-method query parameters. These routes support the application workflows and are listed here as a code reference.

### Public and personal endpoints

| Endpoint | Method | Purpose and access |
| --- | --- | --- |
| `/api/user/register` | POST, GET, PUT | Create an account, fetch the signed-in dashboard data, update the signed-in profile |
| `/api/user/login` | POST | Sign in |
| `/api/user/reset_password` | POST | Initiate password recovery by email |
| `/api/user/reset_tokan` | POST | Check reset token status |
| `/api/user/upadete_password` | PUT | Apply a new password using a valid reset token |
| `/api/user/donation` | POST | Retired self-report endpoint, returns HTTP 410 |
| `/api/doner` | GET, POST | Public filtered donor search and authenticated donor registration. The administrative listing requires Basic Auth. |
| `/api/doner/livedonar` | GET | Public available donor list or an available donor by `donarId` |
| `/api/doner/relativedonar` | GET | Public available donors in a specified blood group |
| `/api/doner/availability` | PATCH | Change an owned donor record's availability |
| `/api/requestblood` | GET, POST | Public open requests or details by ID, plus authenticated request creation |
| `/api/bloodrequest/[id]` | PATCH | Request owner closes an eligible open request |
| `/api/bloodbank` | GET, POST | Public blood bank directory/detail and authenticated branch submission |
| `/api/camps/public` | GET | Public scheduled camps or one visible camp by ID |
| `/api/event`, `/api/news`, `/api/blogs` | GET, POST | Read published content. Signed-in users can submit items. |
| `/api/contact` | POST, GET | Submit a support message. Administrative access is required to read messages. |
| `/api/notifications` | GET | Read signed-in account notices |
| `/api/notifications/mark-read` | POST | Mark signed-in account notices read |
| `/api/stats` | GET | Aggregate counts for public and administrative UI |
| `/api/uploadthing` | GET, POST | UploadThing route handler. Camp banner and content upload procedures require a signed-in user. |

### Blood bank and organization endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/bloodbank/accessible` | GET | Approved branches accessible by ownership or organization membership |
| `/api/bloodbank/organizations` | GET, POST | List owned organizations or create one |
| `/api/bloodbank/organizations/[id]/staff` | GET, POST | Organization owner lists staff or adds/updates membership by registered email |
| `/api/bloodbank/[id]` | PATCH | Update allowed branch settings, such as slug, organization, stock mode or receipt defaults |
| `/api/bloodbank/[id]/inventory` | PATCH | Update manual group counts |
| `/api/bloodbank/[id]/inventory/live` | GET | Read calculated unit counts |
| `/api/bloodbank/[id]/inventory/history` | GET | Read group count history |
| `/api/bloodbank/[id]/units` | GET, POST | Filter and list branch bags or record a bag |
| `/api/bloodunit/[id]` | PATCH | Update a bag's lifecycle or release details under applicable rules |
| `/api/bloodbank/[id]/donors` | GET | Branch-area donor list |
| `/api/bloodbank/[id]/donors/search` | GET | Donor lookup for collection |
| `/api/bloodbank/[id]/donors/[donorId]` | GET | Donor details for authorized branch use |
| `/api/bloodbank/[id]/donors/walkin` | POST | Register or link a walk-in donor |
| `/api/bloodbank/[id]/requests` | GET | Local and assigned requests with progress |
| `/api/bloodrequest/[id]/bank` | PATCH | Claim, unclaim, or fulfill a request as the branch |
| `/api/bloodbank/[id]/camps` | GET, POST | List or create branch camps |
| `/api/bloodbank/[id]/camp-assignees` | GET | List eligible staff for camp assignment |
| `/api/bloodbank/[id]/camps/[campId]/units` | GET | Read bags associated with a camp |
| `/api/bloodbankcamp/[id]` | PATCH | Update camp details, schedule or status |
| `/api/bloodbank/[id]/issue-receipt` | GET, POST | List issue receipts or issue blood and create a receipt |
| `/api/bloodbank/[id]/issue-receipt/[receiptId]` | GET | Read one branch receipt and its printable data |
| `/api/bloodbank/[id]/issue-receipt/bulk` | POST | Load selected branch receipts for bulk export |
| `/api/bloodbank/[id]/reports` | GET | Read branch operational metrics |
| `/api/bloodbank/[id]/expenses` | GET, POST | List or add branch expenses |
| `/api/bloodbank/[id]/expenses/[expenseId]` | DELETE | Delete a branch expense |

### Administrative and scheduled endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/bloodbank/status`, `/api/event/status`, `/api/news/status`, `/api/blogs/status` | GET, PUT | Read moderation records and update publication state under admin authentication |
| `/api/admin/bloodrequest` | GET, PATCH | List requests under admin authentication and fulfill or cancel an eligible open request |
| `/api/admin/settings` | GET, PATCH, POST | Read and update automatic approval and admin notification settings |
| `/api/admin/activity` | GET | Read publication activity with filters and pagination |
| `/api/cron/reminders` | GET | Run the protected donation reminder job when invoked by a configured scheduler |

**Source:** [API handlers](../src/app/api) · [Prisma schema](../prisma/schema.prisma)

## 15 Operations and walkthrough checks

### Local setup

Use one package manager consistently. This example uses npm and the repository's npm lockfile. From the repository root in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
```

Set a development MongoDB connection string, JWT secret, admin credentials and the relevant integration settings in `.env`. Use a development database that supports transactions. Confirm the database target before running the schema command:

```powershell
npm run db:push
npm run dev
```

Open `http://localhost:3000`. The package provides `npm run lint` for linting, `npm run build` for Prisma generation and a production build, and `npm start` to serve that build. The existing deployment notes describe Vercel. Set environment variables in the target deployment, use the deployed HTTPS origin for shared links, and configure the scheduler separately if donation reminders are required. The optional `npm run db:backfill-slugs` script operates on the database configured for that command.

### Page directory

| Group | Routes |
| --- | --- |
| Public information | `/`, `/about`, `/faq`, `/contact`, `/privacy-policy`, `/term-of-service`, `/bloodgroup` |
| Donor and requests | `/donate-blood`, legacy redirect `/donation`, `/find-blood`, `/find-blood/[bloodDetails]`, `/request-blood`, `/?requestId=<id>` |
| Branches and drives | `/blood-bank`, `/blood-bank/[bloodBankDetails]`, `/camps`, `/camp/[id]` |
| Content | `/event`, `/event/[eventDetails]`, `/news`, `/news/[newsDetails]`, `/blogs`, `/blogs/[blogDetails]` |
| Sign-in and recovery | `/login`, `/login/resetPassword`, `/login/resetPassword/[password]` |
| Account and forms | `/profile`, `/add-bloodbank`, `/add-event`, `/add-news`, `/add-blog` |
| Workspaces | `/bloodbank-panel`, `/admin` |

### Demo and acceptance paths

| Walkthrough | Expected behavior |
| --- | --- |
| Donor registration and discovery | Register a consented example donor, search by group and area, check the phone/share actions, then switch availability off in Profile and verify public visibility changes. |
| Open request and sharing | Create an example open request, verify the share link and request dialog, copy or download its share card, then close it from the owner dashboard. Confirm that the public open detail is unavailable afterward. |
| Branch review and access | Register an example branch with manual review enabled, confirm pending status, approve it from admin, then check the public profile and workspace access. Try the same flow with automatic approval on a separate example submission. |
| Branch collection and stock | Link a donor or add a walk-in, record a bag, view it in Units, record the passed test and future expiry, make it available, and check the group total in Units mode. |
| Multi-unit request and issue | Claim a test request for multiple units, issue only part of the requested quantity, verify remaining units, issue the balance, and confirm closure and receipt output. |
| Camp and team | Link an approved branch to an organization, assign a registered staff account, schedule a camp, verify its public details and test linking a bag to the camp. |
| Reports and expenses | Check bag and request activity, export selected receipts in the chosen language and layout, and verify an example expense appears in branch history. |
| Alerts and mobile | Check in-app delivery separately from SMTP or Telegram. Verify your deployment's installation, location and camera permission behavior on a supported phone. |

Use synthetic people and contact details in demonstrations and screenshots. External delivery, branch stock and published claims can be verified on the target deployment using its own approved test configuration.

## 16 Glossary

| Term | Meaning inside BloodJunction |
| --- | --- |
| Donor record | A person who has been registered in the donor directory. There may be multiple linked donor records under one account. |
| Available donor | A donor record whose availability flag is on |
| Ready to contact | An operational filter that combines availability and the configured donation-spacing calculation where used |
| Branch | One blood bank facility with its own stock, bags, camps, requests and receipts |
| Organization | A grouping for branches and staff access |
| Unit or bag | One individually tracked collection record under a branch |
| Stock | Stored group counts or counts calculated from eligible tracked bags, according to the branch's selected mode |
| Claimed request | A request assigned to a bank branch for coordination |
| Issue | A branch action that records selected tracked units leaving stock for a recipient |
| Receipt | The numbered printable record of an issue, with its associated bag and recipient details |
| Camp | A branch-run blood donation drive with schedule, venue and operational records |
| Event | A community content listing with a schedule and venue |
| Pending | Awaiting review for a branch or content item. For a request, `PENDING` is the legacy status used with its active stage. |
