# Email

Emails are sent through any SMTP provider, set with `SMTP_URL` and `MAIL_FROM`. Without them nothing is sent, but every message is still kept in the admin area under Emails, so the flow can be tried without a mail server.

| When | To the customer | To the business |
| --- | --- | --- |
| Booking or order confirmed | Summary and private link | Notice with details |
| Status changed by the owner | New status | |
| Cancelled | Confirmation | Notice, if cancelled on the website |
| Newsletter sign-up | Welcome, with an unsubscribe link | |
| Product back in stock | Notice to those who asked | |

Each email is written in HTML and plain text. Customer text is escaped before it goes into the HTML.

If the mail server refuses a message, the booking still goes through. The failure and its reason are shown in the admin area.

Sending has not yet been tried with a real mail server. The code is in `src/server/mail.ts`.
