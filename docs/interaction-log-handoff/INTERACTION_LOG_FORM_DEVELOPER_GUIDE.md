# Interaction Log Form — Developer Guide

## Scope

The redesigned interaction-log form is available at `/profile/interactionlogs`. The legacy form remains available at `/profile/interactionLogForm` and should not be changed as part of this work.

The redesigned flow is a Stage 2 UI and workflow improvement. Interaction Logs v2 features such as expenses, receipts, multiple locations, group records, volunteer hours, and dashboards remain in the roadmap.

## Main components

- `src/component/UserProfile/InteractionLogForm.js`
  - Page shell, route-level state, validation orchestration, Firebase writes, consent, and success state.
- `src/component/UserProfile/GeneralInfoForm.js`
  - Outreach details, date/time, location, team size, and outreach-level support summary.
- `src/component/FormBuilder/DynamicSubsection.js`
  - Optional collection of individual interaction records.
- `src/component/FormBuilder/StaticSubsection.js`
  - One individual interaction, support provided, further-help decision, and linked help-request details.
- `src/component/FormBuilder/StandaloneHelpRequestSection.js`
  - Independent help requests for people not captured in individual interactions.
- `src/component/FormBuilder/SupportProvidedTable.js`
  - Shared table renderer for outreach support, individual support, and help-needed tables.
- `src/component/UserProfile/Legacy*` and `src/component/FormBuilder/Legacy*`
  - Snapshots used only by the legacy route to keep rollback behavior isolated.

## Form flow

1. Outreach details
2. Optional individual interaction records
3. Optional standalone help requests
4. Privacy consent
5. Submit

## Authenticated volunteer defaults

The new form reads optional values from the Firebase authenticated user:

- `email` populates Email when available.
- `displayName` is split into First Name and Last Name when available.
- `phoneNumber` is normalized to the form's 10-digit format when available.

Missing values are left blank. Defaults are applied only to empty form fields, so they do not overwrite values entered by the volunteer. The legacy form remains on its isolated route and does not receive these redesigned defaults.

Individual and standalone help requests are separate concepts:

- Individual requests are linked to a person record.
- Standalone requests are independent of the individual-interaction toggle.

## Data model

### Outreach document

Existing fields remain populated:

- `listOfSupportsProvided`
- `supportDetails`
- `numPeopleHelped`
- `numPeopleJoined`
- `carePackagesDistributed`
- `carePackageContents`
- Existing date, time, location, volunteer, consent, and status fields

### Help-request document

Existing fields remain compatible:

- `firstName`
- `locationLandmark`
- `helpProvidedCategory`
- `supportDetails`
- `furtherHelpCategory`
- `furtherHelpDetails`
- `followUpTimestamp`
- `additionalDetails`
- `interactionLogDocId`

New Stage 2 metadata:

- `requestType`: `individual` or `standalone`
- `priority`: `low`, `high`, or `urgent`

The submission handler converts date values to Firestore timestamps and updates the parent outreach with `helpRequestDocIds` and `helpRequestCount` when a parent document exists.

## Shared support table

`SupportProvidedTable` supports these modes:

- Outreach summary: four columns, including `People helped`.
- Individual support: three columns, without `People helped`.
- Help needed: three columns, without `People helped` and without selection checkboxes.

Headers and rows use the same CSS grid tracks and gap. Category-specific examples are supplied for each row, for example:

- Food and Drink: water, pizza
- Clothing: jacket, blankets
- Hygiene Products: soap, toothbrushes
- Medical Help: medication, first-aid supplies

Non-tangible categories use `N/A` for item quantities in the provided-support table.

## Validation behavior

Validation belongs only to the new route. Required fields should:

- Display an asterisk.
- Show an inline warning after the user leaves an incomplete field.
- Be rechecked on submit.
- Appear in a submit-time validation modal.

Recommended required rules:

- Outreach date
- Start time
- End time
- Address 1, city, and state
- At least one meaningful outreach activity: support provided, individual interaction, or help request
- Help-request support category
- Help-request priority

Optional fields include names/identifiers, phone, address line 2, item descriptions, landmarks, notes, and follow-up date/time.

## Safe change guidelines

- Do not import redesigned components into the legacy route.
- Do not rename legacy Firestore fields without a migration plan.
- Keep new request fields additive.
- Test both routes after changing shared utilities.
- Verify actual Firestore payloads, not just rendered values.
- Keep V2 features out of the Stage 2 implementation unless scope is explicitly reopened.

## Validation checklist for handoff

- Build passes.
- Focused lint passes without new errors.
- Blank submission is blocked even when email is auto-populated.
- Date/time/location validation works.
- Available authenticated profile values are pre-filled without overwriting manual edits.
- Individual and standalone request validation works.
- No empty request documents are written.
- Old route remains visually and functionally unchanged.
- New route writes compatible outreach and help-request documents.
- Admin views tolerate old documents without Stage 2 fields.
