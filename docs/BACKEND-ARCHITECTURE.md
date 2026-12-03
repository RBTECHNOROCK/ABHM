# Backend Architecture (Proposal Only)

No backend has been implemented in this delivery. The following is a planning proposal and can be changed after the frontend is approved.

## Suggested modular structure
```text
backend/
  src/
    modules/
      authentication/
      users/
      members/
      membership-applications/
      organizations/
      locations/
      roles-permissions/
      notices/
      events/
      movements/
      gallery/
      donations/
      donation-reports/
      appointments/
      id-cards/
      audit-logs/
    common/
      middleware/
      guards/
      validators/
      utilities/
    config/
    database/
    main.ts
  uploads/
  tests/
```

## Suggested responsibilities
- Authentication: secure login, password reset, session/token lifecycle, optional MFA.
- Users: staff/admin accounts.
- Members: member profiles and status.
- Membership applications: application, review, approval, rejection, renewal.
- Organizations and locations: national/state/district/block structure.
- Roles and permissions: scoped role-based access control.
- Notices/events/movements: publication workflow and attachments.
- Gallery: media metadata and moderation.
- Donations: payment gateway references, verified payment status, refunds.
- Reports: downloadable, permission-scoped reports.
- Appointments: approved appointment-letter templates and PDF generation.
- ID cards: member ID issuance, revocation and QR verification.
- Audit logs: traceable record of privileged actions.

## Security requirements
- Enforce authorization on the server, not only in the UI.
- Scope admin access to assigned organizational units.
- Validate and sanitize all input.
- Store passwords using a modern password hashing algorithm.
- Use secure, HTTP-only cookies or an equivalent secure session strategy.
- Rate-limit authentication, application and payment-related endpoints.
- Verify payment gateway webhooks server-to-server; never trust a browser success redirect.
- Keep payment credentials and secrets in server environment variables.
- Restrict file types and sizes; scan uploads where practical.
- Log sensitive administrative changes.
- Back up the database and test restoration.
- Publish donation details only after organization verification.

## Donation flow proposal
1. Visitor enters contribution details.
2. Backend creates a pending payment/order with a unique reference.
3. Payment gateway processes the payment.
4. Backend verifies signed webhook/event with the gateway.
5. Donation status changes only after server-side verification.
6. Receipt is generated and made available to the donor.
7. Authorized finance roles can view reconciled reports.

## Documents
Appointment letters and ID cards should be generated from approved templates, with unique identifiers, issue/revocation status and audit history. QR verification should expose only the minimum public validation fields.
