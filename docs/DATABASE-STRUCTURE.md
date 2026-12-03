# Database Structure (Logical Proposal)

Choose the database after confirming hosting, expected scale, reporting requirements and operational ownership. A relational database such as PostgreSQL is a strong fit for hierarchical membership, financial records and auditability. A document database can also work, but financial consistency and reporting must be designed carefully.

## Core entities

| Entity | Important fields (logical) |
|---|---|
| users | id, name, email/phone, password_hash, status, created_at |
| roles | id, role_key, name |
| permissions | id, permission_key, description |
| user_role_assignments | user_id, role_id, scope_type, scope_id |
| members | id, membership_no, name, contact, address, status |
| membership_applications | id, applicant_data, requested_unit, status, reviewed_by |
| organization_units | id, name, unit_type, parent_unit_id |
| notices | id, title, body, document_url, status, published_at |
| events | id, title, description, venue, starts_at, ends_at, status |
| campaigns | id, title, description, location, start_date, status |
| gallery_items | id, media_url, caption, category, moderation_status |
| donation_orders | id, donor_reference, amount, currency, status, gateway_reference |
| donation_receipts | id, donation_order_id, receipt_no, issued_at |
| appointment_letters | id, member_id, appointment_role, unit_id, document_url, status |
| id_cards | id, member_id, card_number, qr_token_hash, issued_at, revoked_at |
| audit_logs | id, actor_user_id, action, entity_type, entity_id, created_at |

## Relationship notes
- Organization units form a tree: national → state → district → block.
- A user can have more than one role assignment, each with a defined scope.
- A member may be assigned to an organization unit.
- Membership applications should retain review history.
- Donation orders and receipts must be separate; a receipt is issued only after confirmed payment.
- ID card verification tokens should be random, non-guessable and revocable.
- Audit records should be append-only for ordinary administrators.

This is a logical starting point, not a final migration/schema.
