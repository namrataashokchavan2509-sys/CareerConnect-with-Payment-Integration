# CareerConnect — Testing and Results

## Test record
Fill this document with the actual results from the final version of the project. Do not mark a test as passed unless it was run.

| No. | Test scenario | Expected result | Actual result | Status |
|---:|---|---|---|---|
| 1 | Student registration | Account is created and awaits approval |  |  |
| 2 | Login before approval | Login is rejected with approval message |  |  |
| 3 | Admin approves account | Account becomes approved and active |  |  |
| 4 | Approved student login | Login succeeds |  |  |
| 5 | Student browses opportunities | Available opportunities are displayed |  |  |
| 6 | Student submits application | Application is saved |  |  |
| 7 | Recruiter creates posting | Posting is saved under recruiter |  |  |
| 8 | Recruiter manages own posting | Authorized update is successful |  |  |
| 9 | Recruiter views applicants | Applicants for own posting are shown |  |  |
| 10 | Admin suspends account | Account becomes inactive |  |  |
| 11 | Suspended account uses existing token | Protected role-based request is rejected |  |  |
| 12 | Delete account with linked records | Deletion is blocked safely |  |  |
| 13 | Resume access authorization | Only permitted users can access the file |  |  |
| 14 | Frontend production build | Vite build completes successfully |  |  |

## Automated tests
Record the exact command and output from the final test run, for example:
```powershell
python -m pytest
```

## Manual testing evidence
Add screenshots of important successful workflows. Hide email addresses, phone numbers, resume contents, tokens and other personal information.
