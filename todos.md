# Feature Roadmap - Laravel Time Estimates

## Completed

## Security

### Medium Severity

- [x] **Resend Webhook Missing Signature Verification**
  - **Affected file(s):** `.env.example` (line N/A - missing variable)
  - **Vulnerability:** The Resend email webhook endpoint (`POST /resend/webhook`) is publicly accessible without authentication. The signature verification middleware (`VerifyWebhookSignature`) is only applied when `RESEND_WEBHOOK_SECRET` is configured, but this variable is not included in `.env.example`.
  - **Why it's a problem:** Attackers can send forged webhook payloads to trigger Resend events (EmailBounced, EmailSent, EmailClicked, etc.). While no event listeners currently exist, future code relying on these events could be manipulated. This could also lead to log pollution or trigger rate-limited actions.
  - **Severity:** Medium
  - **How to fix:**
        1. Open `.env.example`
        2. Add the following line after `RESEND_API_KEY=`:

            ```
            RESEND_WEBHOOK_SECRET=
            ```

        3. Add a comment above it explaining its importance:

            ```
            # Required for production: Resend webhook signature verification
            # Get this from your Resend dashboard under Webhooks
            RESEND_WEBHOOK_SECRET=
            ```

        4. Ensure production deployments have this value set from the Resend dashboard

- [x] **MCP Configuration Allows Wildcard OAuth Redirect Domains**
  - **Affected file(s):** `config/mcp.php` (lines 18-21)
  - **Vulnerability:** The `redirect_domains` configuration is set to `['*']`, allowing OAuth clients to redirect to any domain.
  - **Why it's a problem:** If OAuth authentication flows are implemented using this configuration, attackers could craft malicious OAuth redirect URLs pointing to their domain, potentially stealing authorization codes or tokens.
  - **Severity:** Medium
  - **How to fix:**
        1. Open `config/mcp.php`
        2. Replace the wildcard configuration:

            ```php
            'redirect_domains' => [
                '*',
                // 'https://example.com',
            ],
            ```

        3. With specific allowed domains (or empty array if not using OAuth):

            ```php
            'redirect_domains' => [
                'laravel-time-estimates.ddev.site'
            ],
            ```

### Low Severity (Development Only)

- [x] **Laravel Boost Debug Endpoint Exposed**
  - **Affected file(s):** Laravel Boost package (vendor)
  - **Vulnerability:** The `POST /_boost/browser-logs` endpoint has no middleware protection.
  - **Why it's a problem:** In development this is expected behavior. However, if the Laravel Boost MCP server is accidentally started in production, attackers could inject fake log entries.
  - **Severity:** Low (development-only tool)
  - **How to fix:**
        1. Add environment checks to the Boost service provider to prevent registration in production
