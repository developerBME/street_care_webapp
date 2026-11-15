# Interaction Log Form — Executive Brief

## Purpose

We are improving the interaction-log form so Street Care volunteers can record outreach activity more quickly and so future help requests are easier for the team to act on.

This work is being delivered in two stages:

- **Current UI revamp:** Improve the existing experience without disrupting current data.
- **Interaction Logs v2:** Expand what the system can capture for complex outreach activity.

## What we had before

The old form could capture:

- Basic outreach date, time, and location
- Volunteer information
- Total people helped
- General support categories
- Basic item counts
- Optional individual interaction records
- Help requests connected to individual records

The old experience had several challenges:

- The form was visually cluttered.
- Information about the outreach and information about individuals were mixed together.
- Support tables were harder to scan and complete.
- Help requests could not be recorded independently from individual interactions.
- There was no simple priority level for help requests.
- It was difficult to clearly distinguish support already provided from support still needed.
- Expenses, cash assistance, volunteer hours, and multiple locations were not captured in a structured way.

## What we changed

### A clearer form structure

The form now separates:

1. Outreach details
2. Support provided
3. Individual interactions
4. Help requests
5. Consent and submission

### Less repetitive volunteer entry

When available, the signed-in volunteer's email, name, and phone number are filled in automatically. If a value is not available from the login profile, the field remains blank for the volunteer to complete. Volunteers can review or edit the populated values before submitting.

### A simpler support experience

- Support information is organized into structured tables.
- The outreach summary includes the total number of people helped.
- Individual support tables no longer ask for a people count because they already represent one person or interaction.
- Table headers and fields are aligned consistently.
- Examples are tailored to each support category, such as:
  - Food and Drink: water, pizza
  - Clothing: jacket, blankets
  - Hygiene Products: soap, toothbrushes
  - Medical Help: medication, first-aid supplies

### Better help requests

Help requests can now be recorded in two ways:

1. **Connected to an individual interaction**
   - The volunteer can indicate whether that person needs further help.

2. **Standalone request**
   - The volunteer can record a person who needs help even when there is no individual interaction record.
   - Multiple standalone requests can be added in one outreach.

Each help request can include:

- Optional name or identifier
- Support needed
- Priority: Low, High, or Urgent
- Optional “Follow up by” date
- Landmark
- Additional notes

The experience avoids unnecessary selection checkboxes and uses the information entered in each support row to identify the requested categories.

### Data protection and compatibility

The current changes preserve existing information fields and continue using the existing Firestore collections. New request information is marked so the system can distinguish individual requests from standalone requests.

## What is pending before production

The current UI is implemented in the working branch, but it should not be released to production until the following checks are complete:

### User testing

- Test the form as an authenticated volunteer.
- Confirm available email, name, and phone details are pre-filled correctly.
- Confirm unavailable profile details remain blank and can be entered manually.
- Test outreach details without help requests.
- Test individual interactions with and without further help.
- Test one and multiple standalone help requests.
- Test Low, High, and Urgent priorities.
- Test desktop and mobile layouts.

### Data verification

- Confirm every field is saved to the correct Firestore field.
- Confirm existing outreach totals still work.
- Confirm individual and standalone requests link to the correct outreach.
- Confirm new priority and follow-up information is saved.

### Admin verification

- Confirm existing admin screens continue to load old and new records.
- Confirm priority, request type, and detailed support information can be reviewed where needed.

### Delivery

- Review the final code changes.
- Commit and push the branch.
- Open and review a focused pull request.
- Manually test the approved promotion sequence before production release.

## What is planned for Interaction Logs v2

The current revamp improves the experience, but it intentionally does not try to capture every detail from a complex outreach narrative.

Interaction Logs v2 is planned to support:

- Multiple locations or outreach stops
- Individual, anonymous, and group records
- Number of people represented by a group
- Detailed support linked to a person or group
- Cash assistance as a distinct support type
- Expense tracking
- Receipt status and possible receipt uploads
- Volunteer hours
- Employer matching information
- Help-request assignment and status
- Admin filtering by priority and follow-up date
- Resolution notes and activity history
- Review summaries before submission
- Stronger privacy guidance
- Draft saving and recovery, subject to privacy and retention decisions
- Insights and dashboards for outreach impact and help-request follow-up

### V2 insights and dashboard direction

The future dashboard should help the team decide what to do next, not just report how much activity occurred.

For help requests, it could show:

- Urgent and high-priority requests needing attention
- Requests that are overdue for follow-up
- Requests grouped by location, support type, and status
- How long requests have been waiting for action
- Follow-up completion and unresolved-request trends

For interaction logs, it could show:

- Outreach activity over time
- People helped and volunteer hours
- Types of support provided
- Locations receiving the most or least outreach
- Recurring needs in the community
- The relationship between support already provided and new help requests

Different people should see different levels of detail:

- **Volunteers:** Their submitted outreach logs and assigned follow-ups
- **Coordinators:** Action queues, priorities, locations, and follow-up progress
- **Leadership:** Trends, recurring needs, and overall program impact

The dashboard should prioritize urgent and overdue work, include clear filters, and avoid exposing unnecessary personal information.

## Example dashboard questions

V2 insights should help answer practical questions such as:

- Which urgent requests have not been assigned?
- Which requests are due for follow-up this week?
- What support needs are increasing in a particular area?
- How many people did volunteers help this month?
- Which support categories are most frequently provided?
- Are outreach efforts generating more unresolved requests in certain locations?
- How quickly are help requests receiving their first action?

### Example V2 use cases

#### 1. One outreach, several locations

A volunteer spends an afternoon visiting a Walmart parking lot, a busy intersection, and a pharmacy. V2 would allow each stop to be recorded separately while keeping them under one outreach log.

This would help the team understand where support was delivered and where future follow-up is needed.

#### 2. Support for a named individual

A volunteer helps Joseph with a tent, a phone, food, and transportation information. V2 would allow the volunteer to record:

- Joseph as an optional identifier
- The support provided
- The location
- Any additional help Joseph still needs
- Expenses related to the support

The volunteer would not need to put all of this into one general notes field.

#### 3. Support for an anonymous group

A volunteer gives water, protein bars, and cash assistance to three people at an intersection, without knowing their names. V2 would allow a group record such as:

> Three people at the RT1 and Harbor City Boulevard intersection

The volunteer could record the number of people, support provided, and total cash or item amounts without collecting unnecessary personal information.

#### 4. Medical-related support with privacy safeguards

A volunteer purchases basic medical supplies for someone they regularly see. V2 would allow the support and expense to be recorded while encouraging the volunteer to avoid unnecessary diagnoses or sensitive personal details.

This gives the team useful operational information without turning the form into a medical record.

#### 5. Expense and receipt tracking

A volunteer purchases a tent for $34.92, a phone and service for $86.27, and supplies for $14. V2 would allow each expense to be recorded with:

- Amount
- What was purchased
- Who or which group benefited
- Whether a receipt is available

This would improve transparency and make reimbursement or reporting easier.

#### 6. Volunteer hours and employer matching

A volunteer records four hours of outreach and expects an employer matching contribution. V2 would capture the volunteer-reported hours and matching information separately from direct support expenses, making both types of contribution easier to report accurately.

#### 7. Help-request follow-up

A volunteer meets someone who needs housing support but does not receive direct assistance during that outreach. V2 would allow the request to be recorded as a standalone help request with priority, a follow-up date, location context, and a clear status for the team.

## Executive summary

The current work is a focused usability and workflow improvement. It makes the form clearer for volunteers, separates support provided from help still needed, and introduces standalone help requests without replacing the existing data foundation.

The next version will turn the form into a richer outreach-recording and help-request operations tool, but that expansion should follow a separate data-model and admin-workflow project.
