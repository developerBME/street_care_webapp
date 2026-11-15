# Interaction Log Form — Backend Handoff

## Handoff status

The redesigned frontend is implemented at `/profile/interactionlogs`. The legacy form remains at `/profile/interactionLogForm` and must remain available for rollback.

The frontend writes directly to Firebase Cloud Firestore; there is no separate backend API layer for this flow. Backend work should therefore focus on Firestore rules, schema compatibility, admin consumption, and end-to-end payload verification.

## Current frontend contract

The new form:

1. Collects outreach-level details.
2. Optionally collects individual interactions.
3. Optionally collects standalone help requests.
4. Saves the outreach document.
5. Saves each help request as its own document.
6. Links requests to the parent outreach document.
7. Updates the parent with request IDs and count when requests exist.

The configured collection names come from:

- `REACT_APP_INTERACTION_LOG_COLLECTION`
- `REACT_APP_HELP_REQUEST_COLLECTION`

Development variants are configured through the corresponding `_DEV` environment variables in `src/utils/firestoreCollections.js`.

## Firestore field mapping

### Outreach document

Preserve these existing fields:

| Frontend value | Firestore field |
|---|---|
| Outreach support categories | `listOfSupportsProvided` |
| Outreach support rows | `supportDetails` |
| Total people helped | `numPeopleHelped` |
| Total items given | `carePackagesDistributed` |
| Item descriptions | `carePackageContents` |
| Outreach date | `interactionDate` |
| Start time | `startTimestamp` |
| End time | `endTimestamp` |
| Location address | `addr1`, `addr2`, `city`, `state`, `zipcode`, `country` |
| Volunteer details | `firstName`, `lastName`, `email`, `phoneNumber` |
| Consent | `isPublic` |

The frontend writes date and time values as Firestore `Timestamp` values.

### Help-request document

Preserve these existing fields:

| Frontend value | Firestore field |
|---|---|
| Provided support categories | `helpProvidedCategory` |
| Requested support categories | `furtherHelpCategory` |
| Requested support rows | `furtherHelpDetails` |
| Follow-up date/time | `followUpTimestamp` |
| Additional notes | `additionalDetails` |
| Landmark | `locationLandmark` |
| Parent outreach ID | `interactionLogDocId` |

New fields:

| Field | Allowed values / behavior |
|---|---|
| `requestType` | `individual` or `standalone` |
| `priority` | `low`, `high`, or `urgent` |

Optional values are stored as empty strings, empty arrays, or `null` according to the existing frontend payload shape. Do not invent placeholder values for missing individual-only fields on standalone requests.

## Parent-child relationship

When help requests are created, the frontend updates the parent outreach document with:

- `helpRequestDocIds`: array of created help-request document IDs
- `helpRequestCount`: number of created help-request documents

When no help requests are submitted, the parent currently retains the existing frontend behavior and does not receive request document IDs.

Every help-request document must contain the parent ID in `interactionLogDocId`. Standalone requests use the parent outreach ID even though they are not tied to an individual interaction record.

## Validation and data-quality expectations

The new frontend blocks submission unless it has:

- Outreach date
- Start time
- End time
- Address 1, city, state, and ZIP Code
- At least one meaningful activity
- A support category and priority for each non-empty help request

The backend/admin layer should still defensively handle malformed or older documents. Do not rely on frontend validation as a security boundary.

Backend verification should include:

- Rejecting unauthorized writes.
- Confirming users cannot write arbitrary ownership or administrative fields.
- Confirming allowed values for `requestType` and `priority`.
- Handling missing Stage 2 fields on legacy documents.
- Preserving timestamps as Firestore timestamps.
- Preventing or identifying orphaned help-request documents.
- Confirming duplicate submissions do not create unintended duplicate records.

## Admin compatibility

Review all admin queries, cards, tables, and filters that consume interaction logs or help requests.

Admin views should:

- Continue displaying legacy documents without `requestType` or `priority`.
- Display `requestType` when available.
- Display `priority` when available.
- Display requested support from `furtherHelpCategory` and `furtherHelpDetails`.
- Link standalone requests to their parent outreach.
- Handle missing `followUpTimestamp` without rendering an invalid date.
- Avoid exposing unnecessary personal information.

## Required backend test scenarios

Test against the development Firebase environment first:

1. Outreach with support provided and no help requests.
2. Outreach with one individual interaction and no further help.
3. Outreach with an individual help request.
4. Outreach with one standalone help request.
5. Outreach with multiple standalone requests and different priorities.
6. A standalone request without a name or phone number.
7. A request with an optional follow-up date/time.
8. Legacy documents missing all Stage 2 fields.
9. Unauthorized or malformed writes.
10. Repeated submission attempts.

For each successful case, inspect the actual Firestore documents and verify:

- Correct collection.
- Correct parent ID.
- Correct request type.
- Correct priority.
- Correct timestamp types.
- Correct parent request IDs and count.
- No empty help-request document.

## Security and operations checklist

- Review Firestore rules for both configured collections.
- Confirm authentication is required.
- Confirm users can only create or update records permitted by the application’s existing ownership model.
- Check whether new fields require indexes for admin queries.
- Confirm production and development collection environment variables point to the intended collections.
- Confirm admin screens tolerate old and new document shapes.
- Add monitoring or logging for failed writes and orphaned requests if available.

## Scope boundaries

Do not add these features as part of this handoff:

- Help-request assignment or status workflows.
- Draft saving.
- Expenses or receipt uploads.
- Cash-assistance accounting.
- Multiple locations per outreach.
- Group interaction records.
- Dashboard or insight reporting.

Those features belong to the separate Interaction Logs v2 roadmap.

## Handoff acceptance criteria

Backend handoff is complete when:

- Firestore rules are reviewed and tested.
- All listed payload scenarios pass in development.
- Legacy and new documents are both readable by admin views.
- Parent-child request links are correct.
- Timestamp and enum validation is confirmed.
- No orphaned or empty request documents are produced during normal use.
- Production configuration is reviewed before promotion.
