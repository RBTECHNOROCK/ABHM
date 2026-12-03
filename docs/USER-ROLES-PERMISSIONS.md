# User Roles and Permissions (Proposal)

| Role | Scope | Example permissions |
|---|---|---|
| Super Admin | Entire organization | Manage configuration, users, roles and all units |
| National Admin | National | Manage state units, national notices, reports and appointments |
| State Admin | Assigned state | Manage district units, state notices and state-level members |
| District Admin | Assigned district | Manage block units, district members, local notices |
| Block Admin | Assigned block | Manage local member records and activities |
| Member | Own profile | View/update permitted profile fields, membership status and own ID |
| Public Visitor | Public | Read public pages and submit a membership inquiry/application |

## Authorization rules
1. Every privileged API request must check the user's role and scope.
2. A state administrator must not access another state's private records.
3. A district administrator must not modify parent-level organizational structure.
4. Financial exports must be limited to explicitly authorized finance roles.
5. Appointment letters and ID cards must be issued only by authorized roles.
6. Super-admin access should be limited, monitored and protected with MFA where possible.
7. Role changes and approvals must be written to audit logs.

Final role names and permissions require approval from the organization.
