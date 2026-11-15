# Interaction Log Form Implementation Plan

## Status

Draft for review. Stage 2 implementation is complete in the working branch; production release is pending QA, payload verification, and admin compatibility review.

## Product roadmap

The interaction-log work is divided into three clear stages so the current UI improvement can ship without prematurely expanding the form into a full expense and case-management system.

### Stage 1: Legacy interaction logs (current old UI)

The legacy form currently supports:

- Outreach date and time
- One primary outreach location
- Number of people helped and people who joined
- Summary support categories
- Basic item totals and item descriptions
- Optional individual interaction records
- Help requests linked to individual interactions
- Privacy consent and Firebase submission

The legacy UI has these known limitations:

- Support is difficult to scan and enter efficiently.
- Individual and outreach-level information are not clearly separated.
- Help requests are tightly coupled to individual interactions.
- There is no independent standalone help-request flow.
- There is no priority or clear follow-up-by date language.
- Expenses, cash assistance, volunteer hours, receipts, and employer matching are not represented.
- Multiple locations and group interactions are difficult to capture accurately.

### Stage 2: Current interaction-log UI revamp

This is the current implementation scope and should remain focused on usability improvements without changing the product into Interaction Logs v2.

The new UI will:

- Improve page hierarchy, spacing, labels, and responsive behavior.
- Separate outreach-level information from individual interactions.
- Use structured support tables for outreach-level and individual support provided.
- Keep `People helped` only on the outreach-level summary table.
- Use category-specific examples in every support table.
- Keep the further-help question attached to individual interaction records.
- Remove people-count columns from individual support and help-request tables.
- Infer help-request categories from entered values instead of displaying selection checkboxes.
- Add an independent standalone help-request section.
- Support multiple standalone help-request cards.
- Add optional name or identifier fields.
- Add Low, High, and Urgent priority.
- Rename the date field to `Follow up by (optional)`.
- Preserve existing Firestore fields and submission compatibility.
- Add request-type metadata so individual and standalone requests can be distinguished.
- Pre-fill the signed-in volunteer's available email, name, and phone details on the new route.
- Leave any profile field blank when Firebase does not provide that value, and do not overwrite values the volunteer has entered.

The current revamp is intended to make the existing workflow clearer and faster. It will not attempt to capture every detail from a complex outreach narrative.

### Stage 3: Interaction Logs v2

Interaction Logs v2 will expand the data model for richer outreach reporting and operational follow-up.

#### V2 feature roadmap

##### A. Multiple outreach locations

- Support multiple outreach stops in one log.
- Capture a location for each individual or group interaction.
- Preserve a primary outreach location for summary and backward compatibility.

##### B. Individual and group interaction records

- Support named, pseudonymous, anonymous, and group records.
- Capture an optional identifier.
- Capture the number of people represented by a group record.
- Link support, expenses, and help requests to the appropriate person or group.
- Avoid requiring names or unnecessary personal information.

##### C. Detailed support delivered

- Keep the summary support table for fast totals.
- Add detailed entries for high-value or recipient-specific support.
- Support goods, services, referrals, and cash assistance distinctly.
- Add a dedicated `Cash assistance` category rather than forcing cash into `Other`.

##### D. Expense and receipt tracking

Add an optional repeatable expense section with:

- Description
- Amount
- Expense type
- Person or group supported
- Location
- Receipt status
- Notes

Receipt upload should be considered separately because it introduces storage, permissions, privacy, and moderation requirements.

##### E. Volunteer contribution tracking

Add an optional section for:

- Volunteer hours
- Employer matching program
- Expected matching amount, when known

The application should record volunteer-reported values but should not guarantee employer donations or calculate external Benevity contributions as confirmed funds.

##### F. Help-request operations

Extend help requests with:

- Priority
- Follow-up-by date
- Request type
- Request status
- Assignment
- Resolution notes
- Activity history

The status and assignment workflow should be designed with the admin experience rather than added only to the volunteer form.

##### G. Review, privacy, and recovery

- Add a review summary before submission.
- Highlight urgent requests.
- Add stronger privacy guidance around names, diagnoses, and sensitive notes.
- Consider draft saving and recovery after authentication, permissions, and retention rules are defined.

##### H. Insights and dashboards

Create role-appropriate views for volunteers, coordinators, and administrators.

Help-request insights should include:

- Open requests by priority
- Requests approaching or past their follow-up date
- Requests by support category and location
- New, assigned, in-progress, waiting, resolved, and closed requests
- Average time from submission to first action
- Unresolved urgent requests
- Follow-up completion rate

Interaction-log insights should include:

- Outreach activity over time
- Number of outreaches, people helped, and volunteer hours
- Support categories and item totals
- Activity by location or outreach stop
- Individual versus group interactions
- Trends in recurring help needs
- Support provided compared with open help requests

Dashboard principles:

- Prioritize action queues over high-level totals.
- Make urgent and overdue work immediately visible.
- Allow filtering by date, location, priority, category, and status.
- Preserve privacy by limiting unnecessary personal details in summary views.
- Define metric ownership and data-quality rules before publishing reports.

#### V2 example coverage

The volunteer example that motivated this roadmap would be represented in V2 as:

- One outreach log with multiple locations.
- A named individual record for Joseph.
- A group record for three anonymous men.
- Named or pseudonymous records for Sandra and Alan where appropriate.
- Support entries for tent, phone/service, food, medical supplies, water, and cash.
- Expense records for purchased goods and direct cash assistance.
- Four volunteer hours and optional employer-match information.
- Separate help requests with priority and follow-up dates when needed.

## Objective

Improve the current interaction-log UI while establishing a roadmap for richer future data collection. The immediate work should help volunteers quickly record:

1. What happened during an outreach.
2. What support was provided.
3. Help requests connected to people recorded in individual interactions.
4. Standalone help requests from people who were not recorded as individual interactions.

The form should remain approachable for volunteers while producing actionable, triage-ready help-request data for the Street Care team.

The future V2 model should additionally support complex outreach narratives involving multiple locations, people or groups, itemized support, expenses, cash assistance, and volunteer contributions.

## Product decisions

### Outreach-level information

Keep the existing outreach-level section for:

- Volunteer and outreach details
- Date and time
- Location
- Number of people who joined
- Summary of support provided

### Individual interactions

Keep the optional individual-interaction flow.

Each individual interaction will contain:

- Optional name or identifier
- Approximate interaction time
- Support provided
- `Does this person need further help?`
- Conditional help-request details when the answer is yes

The individual help-request UI will:

- Remove the `People needing help` column.
- Use a help-needed table with:
  - Support needed
  - Items needed
  - Items requested
- Keep the request linked to that individual interaction.
- Include priority, optional identifier context, landmark, notes, and follow-up date where appropriate.

### Standalone help requests

Add a separate section below individual interactions. This section must be independent of whether the volunteer chooses to add individual interaction records.

Suggested prompt:

> Did you meet anyone else who needs further help?

When enabled, the volunteer can create one or more standalone help-request cards.

Each card will include:

- Optional name or identifier
- Priority: Low, High, or Urgent
- `Follow up by` date, optional
- Help-needed table without a people column
- Landmark or location context
- Additional details
- Remove-card control when more than one request exists

The initial experience should show one request card only after the volunteer answers yes. Additional cards are created with `Add another help request`.

### Priority

Priority is required for each help request and should not default to Urgent.

Definitions shown in the UI:

- **Low:** Can be handled when capacity allows.
- **High:** Should be addressed soon.
- **Urgent:** Immediate safety, health, shelter, or essential-needs concern.

### Follow-up date

Use one date field rather than separate deadline and follow-up fields.

Recommended label:

> Follow up by (optional)

Helper text:

> When would support be most helpful?

The existing `followUpTimestamp` field should be reused to avoid unnecessary data duplication.

## Data and compatibility plan

### Existing fields to preserve

Do not remove or rename existing fields used by current Firestore documents or admin views, including:

- `listOfSupportsProvided`
- `supportDetails`
- `numPeopleHelped`
- `carePackagesDistributed`
- `carePackageContents`
- `helpProvidedCategory`
- `furtherHelpCategory`
- `furtherHelpDetails`
- `followUpTimestamp`
- `additionalDetails`
- `locationLandmark`
- `interactionLogDocId`

### New help-request metadata

Add fields to newly created help-request documents:

- `requestType`: `individual` or `standalone`
- `priority`: `low`, `high`, or `urgent`
- Optional identifier/context field if needed by the final UI

Both request types should remain linked to the parent interaction log through `interactionLogDocId`.

For individual requests, preserve the existing individual interaction context. For standalone requests, use the parent outreach link and leave individual-only fields empty rather than inventing placeholder values.

### Frontend-to-Firestore mapping

The application writes directly to Firestore, so the current mapping is implemented in the form components and submission handler rather than a separate API layer.

Outreach-level support maps as follows:

- Support categories -> `listOfSupportsProvided`
- Support detail rows -> `supportDetails`
- People totals -> `numPeopleHelped`
- Item totals -> `carePackagesDistributed`
- Item descriptions -> `carePackageContents`

Individual interaction and help-request fields map as follows:

- Provided support categories -> `helpProvidedCategory`
- Requested support categories -> `furtherHelpCategory`
- Structured requested support -> `furtherHelpDetails`
- Priority -> `priority`
- Follow-up date/time -> `followUpTimestamp`
- Individual versus standalone origin -> `requestType`
- Parent outreach link -> `interactionLogDocId`

The submission handler converts date values to Firestore timestamps, preserves legacy fields, and updates the parent outreach document with created request IDs and counts when a parent outreach document exists.

### Submission behavior

The submission flow should:

1. Save the outreach log when outreach-level data exists.
2. Save individual help requests linked to their individual interaction data.
3. Save standalone help requests independently of the individual-interaction toggle.
4. Update the parent interaction log with all created help-request document IDs and the total count.
5. Avoid creating empty help-request documents.

## UI and UX implementation phases

### Phase 1: Restructure help-request flows

- Remove people-count columns from individual support and help-request tables.
- Align table headers and rows using the same grid structure.
- Add category-specific examples to table inputs.
- Remove help-request category checkboxes and infer categories from entered values.
- Keep the question about further help on individual interaction records.
- Add the independent standalone help-request section.
- Support adding and removing multiple standalone request cards.
- Add priority and the `Follow up by` field.
- Add request-type metadata while preserving legacy fields.

### Phase 2: Validation and submission feedback

- Add field-level validation near the relevant field.
- Confirm authenticated profile values are pre-filled only when available.
- Require a support category and priority for each non-empty request.
- Prevent follow-up dates in the past.
- Keep form values after validation errors.
- Disable submission while Firebase writes are in progress.
- Show an explicit success or failure state.

### Phase 3: Responsive and accessibility refinement

- Keep the desktop table layout.
- Use stacked support-category cards on narrow screens where horizontal scrolling harms usability.
- Verify keyboard navigation and visible focus states.
- Ensure every input has an accessible label.
- Ensure errors are understandable without relying on color alone.

### Phase 4: Review and operational improvements

- Add a compact review summary before submission.
- Show the number of urgent requests before final submission.
- Add request status handling in the admin workflow separately from outreach submission status.
- Consider draft saving only after the core flow is stable.

## Interaction Logs v2 delivery plan

V2 should be delivered as a sequence of smaller releases rather than one large form rewrite.

### V2.1: Data model and compatibility

- Define person, group, location, support, expense, and help-request relationships.
- Define request status and priority values.
- Add migration/read compatibility for existing help-request documents.
- Confirm admin queries and indexes before changing submission payloads.

### V2.2: Rich outreach capture

- Add repeatable locations.
- Add individual and group records.
- Add recipient-linked support details.
- Add cash assistance as a distinct support type.

### V2.3: Expenses and volunteer contributions

- Add repeatable expense entries.
- Add receipt status.
- Add volunteer hours and employer-match fields.
- Validate totals and currency handling.

### V2.4: Help-request operations

- Add assignment and status fields.
- Add admin filtering and sorting by priority and follow-up date.
- Add resolution notes and activity history.
- Ensure urgent requests are visible without exposing unnecessary personal information.

### V2.5: Recovery and reporting

- Add review summary and stronger submission recovery.
- Evaluate authenticated draft saving.
- Add reporting for support categories, expenses, hours, and unresolved requests.

### V2.6: Insights and dashboards

- Define dashboard audiences and permission levels.
- Establish metric definitions and data-quality checks.
- Build a help-request action queue for urgent and overdue requests.
- Add trend views for outreach activity, support delivered, and recurring needs.
- Add filters for date, location, support category, priority, and request status.
- Validate dashboard results against source interaction logs and help-request records.

Each V2 release should have a focused data contract, targeted manual test scenarios, and an admin verification pass before promotion.

## Acceptance criteria

### Individual help requests

- A volunteer can answer yes to further help for an individual.
- The request is visibly associated with that individual.
- The help-needed table does not ask for a people count.
- Priority and follow-up date can be recorded.
- Existing individual help-request data remains compatible with current admin views.

### Standalone help requests

- A volunteer can create standalone requests without adding individual interaction records.
- A volunteer can create multiple standalone requests in one outreach.
- Each request has independent support details, priority, notes, and follow-up date.
- Each request can be removed before submission.
- Empty standalone request cards are not submitted.

### Submission and compatibility

- Outreach logs continue to submit successfully.
- Existing support totals remain correct.
- Individual and standalone help requests are linked to the correct parent outreach log.
- Existing legacy fields continue to be populated where expected.
- New request fields are written with the correct request type and priority.
- Existing admin views continue to load documents that do not contain the new fields.
- Build and lint checks pass, excluding documented pre-existing warnings.

## Release readiness

### Completed

- Stage 2 UI implementation is complete in the working branch.
- Production build passes.
- Signed-in email, display name, and phone values are used as optional form defaults on the new route.
- Missing profile values remain blank and do not block the volunteer from entering them manually.
- Focused lint checks pass for the new table and standalone-request components.
- Whitespace validation passes.
- Local application responds successfully.

### Pending before production

- Authenticated manual QA on desktop and mobile.
- Confirm the individual support table has no `People helped` column.
- Confirm all table headers align with their input columns.
- Confirm category-specific placeholders display correctly.
- Submit an outreach with no help requests.
- Submit individual interactions with and without further-help requests.
- Submit standalone help requests without individual interactions.
- Submit multiple standalone requests with different priorities.
- Inspect the actual Firestore payload for legacy and new fields.
- Confirm admin screens tolerate and, where needed, display `requestType`, `priority`, and `furtherHelpDetails`.
- Review the complete diff, commit the branch, and open the focused PR.

## Validation plan

Before delivery:

1. Run the production build.
2. Run the smallest available focused test or lint command.
3. Manually test an authenticated submission with:
   - Outreach details only
   - Individual interactions with and without help requests
   - Standalone help requests without individual interactions
   - Multiple standalone requests
   - Low, High, and Urgent priorities
   - Empty and invalid follow-up dates
4. Inspect the result on desktop and mobile widths.
5. Verify the Firebase payload shape and admin display behavior.
6. Review the final diff before committing.
7. Verify the promotion sequence manually after the PR is approved.

## Out of scope for this implementation

- Replacing the Firebase collections.
- Building a full help-request assignment workflow.
- Adding draft persistence.
- Redesigning unrelated profile or admin pages.
- Changing existing support categories without product approval.
