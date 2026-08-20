# Google Contacts Birthday Sync

Google no longer syncs contact birthdays into Google Calendar for users in Germany due to a regulatory agreement, so this script recreates that feature manually.

## Setup

1. Go to [script.google.com](https://script.google.com) and create a new project, then paste in the contents of `syncBirthdays.gs`.
2. In the left sidebar, click **Services** (+) and add the **People API** (Google's built-in `People` service).
3. Set `CALENDAR_NAME`, `EVENT_TITLE_SUFFIX`, `MAX_CONTACT_COUNT`, and `YEARS_AHEAD` under **Project Settings → Script Properties** if you want values other than the defaults.
4. Run `syncBirthdaysToCalendar` once manually and authorize the requested permissions (Contacts + Calendar access).
5. Click the **clock icon** (Triggers) in the sidebar → **Add Trigger** → select `syncBirthdaysToCalendar` → choose **Time-driven** → pick a daily/weekly schedule.
6. Check Google Calendar for a new calendar matching `CALENDAR_NAME` containing your contacts' birthdays.
