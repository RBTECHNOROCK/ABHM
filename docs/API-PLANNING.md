# API Planning (No API Implemented Yet)

Suggested version prefix: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Admin/member login |
| POST | `/auth/logout` | End session |
| GET | `/public/notices` | Published notices |
| GET | `/public/events` | Public events |
| GET | `/public/gallery` | Approved gallery |
| GET | `/public/organization` | Public organization profile |
| POST | `/membership/applications` | Submit membership application |
| GET | `/admin/members` | Scoped member search |
| POST | `/admin/members` | Create member |
| PATCH | `/admin/members/:id` | Update permitted member fields |
| POST | `/admin/notices` | Create notice |
| PATCH | `/admin/notices/:id/publish` | Publish notice |
| POST | `/donations/orders` | Create pending donation order |
| POST | `/webhooks/payments/:provider` | Verify gateway events |
| GET | `/members/me/id-card` | Retrieve own ID card |
| GET | `/public/id-card/verify/:token` | Minimal public ID verification |
| GET | `/admin/reports/donations` | Authorized donation report |

## API design requirements
- Validate request and response schemas.
- Return consistent error objects and HTTP status codes.
- Add pagination, filtering and sorting to list endpoints.
- Use idempotency keys for payment order creation where supported.
- Never accept payment success solely from client-side input.
- Avoid returning private member fields in public endpoints.
- Add audit logging for privileged writes.
