# Pull Request: Fix Schedule Vote Submission and Event Synchronization

## Summary
This PR fixes a critical 400 Bad Request error when submitting votes in the `ScheduleVoteForm` and enhances the component's ability to synchronize with the backend event status.

## Key Changes

### 1. Vote Submission Fix (400 Error)
- **Problem**: The form was sending `option_id` as a string, but the backend expected an integer.
- **Solution**: Parsed `selectedOption` to an integer before submission.
- **Impact**: Users can now successfully submit votes without encountering API validation errors.

### 2. Event Status Synchronization
- **Feature**: Added `syncEventStatus` using `scheduleApiService`.
- **Benefit**: The component now reflects real-time status updates from the backend (e.g., showing "일정 투표 진행 중" when in the `DATE_VOTING` stage).

### 3. UI/UX Improvements
- **EID Badge**: Added a visual badge showing the connected Event ID.
- **Error Feedback**: Improved inline error messages, specifically for "already voted" scenarios.
- **Sync after Vote**: Automatically refetches latest vote counts after a successful submission.

## Verification
- [x] Verified `option_id` is sent as an integer.
- [x] Verified successful submission on a fresh vote.
- [x] Verified 400 error handling for duplicate votes.
- [x] Verified EID badge and status label visibility.
