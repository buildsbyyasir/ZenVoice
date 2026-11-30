# Security notes

- JWT bearer token is verified server-side.
- Organization scope is derived from the verified JWT claim.
- Record and child-item reads/writes include `orgId` filters.
- Passwords are hashed with bcrypt (cost 12).
- DTO validation rejects unknown request properties.
- Helmet is enabled for HTTP security headers.

Before production: move tokens to secure httpOnly cookies, add refresh/revocation, email verification, password reset, MFA, CSRF protection where applicable, per-user rate limits, secret rotation, database backups, security monitoring, and independent penetration testing.
