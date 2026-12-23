# Contact form — Google Sheet log + instant email

Every form submission does two things at once:

1. **Logged** as a row in a Google Sheet (your permanent archive).
2. **Emailed instantly** to `mohamedaminerahmani6@gmail.com`, with
   Reply-To set to the sender — hit Reply in Gmail to answer directly.

No third-party form service, no monthly fee. The backend is one Google
Apps Script file: [`google-apps-script/Code.gs`](../google-apps-script/Code.gs).

## One-time setup (~5 minutes, in your Google account)

1. Create a new Google Sheet, name it e.g. **Portfolio Messages**.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the default code, paste the full contents of
   [`google-apps-script/Code.gs`](../google-apps-script/Code.gs), save.
4. **Deploy → New deployment → Web app** with exactly:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
5. Authorize when Google asks (it needs Sheets + Gmail send permission —
   this is your own script running as you).
6. Copy the **Web app URL** (ends in `/exec`). Opening it in a browser
   should show `{"ok":true,"service":"portfolio-contact","status":"alive"}`.
7. Give the URL to the site. The live deployment is already the default
   endpoint in `src/App.jsx`, so the form works with zero config on any
   host. To override it (e.g. staging), set `VITE_CONTACT_ENDPOINT` in
   `.env` locally or in the Vercel/Netlify project env settings.

## Test it

Submit the form on the site. Within seconds you should get:

- an email **"Portfolio contact — \<your name\>"** in your Gmail, and
- a new row in the **Messages** tab of the sheet
  (headers are created automatically on first use).

## Notes

- **Spam:** the form has a hidden honeypot field; bots that fill it are
  silently dropped. Fields are length-capped and validated on both sides.
- **Fallback:** if the endpoint were ever unset, the form opens the
  visitor's mail client instead — a message is never lost.
- **Updating the script:** after editing `Code.gs`, use
  **Deploy → Manage deployments → Edit → New version**, otherwise the
  live URL keeps running the old code.
- **Quotas:** Apps Script free quotas (100 emails/day on consumer Gmail)
  are far above portfolio contact volume.
- The endpoint URL is public by design (it ships in the frontend bundle);
  it only accepts contact messages and reveals nothing.
