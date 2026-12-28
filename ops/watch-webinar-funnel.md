# Watch webinar funnel counts

These counts use Beacon's existing first-party analytics only: the self-hosted Umami instance already used by beaconmomentum.com. They do not use Google Analytics, advertising pixels, Meta, or any other third-party tracker.

Events are sent only after a visitor selects **Allow analytics**. Visitors who decline are not counted. If a first-time visitor loads the webinar or checkout page, starts the recording, or reaches enrollment before choosing, those funnel events are held for that visit and sent once if the visitor then allows analytics. A decline drops the held events.

## Event names

| Funnel step | Event name | Page |
| --- | --- | --- |
| Page loads | `watch_webinar_page_load` | `/the-watch/webinar` |
| Video starts | `watch_webinar_video_start` | `/the-watch/webinar` |
| Video completions | `watch_webinar_video_complete` | `/the-watch/webinar` |
| Offer reaches (fallback only) | `watch_webinar_offer_reach` | `/the-watch/webinar` |
| Enrollment starts | `watch_webinar_enrollment_start` | `/the-watch/webinar-checkout` |

The webinar player is a native HTML video element, which reports playback start and completion. Completions are recorded from the player's `ended` event. `watch_webinar_offer_reach` is recorded only when the recording URL is missing and the player therefore cannot report completion. In that case the count is taken when the offer under the player comes into view.

Each event stores only the funnel name and the public path. Names, emails, payment details, and partner codes are not sent.

## Where the counts are stored

Umami stores the events in its own database on Beacon infrastructure. The public site does not keep a separate funnel log or a public counts page.

## How an operator reads the counts

1. Open the private Umami login at `https://beaconmomentum.com/umami/login`.
2. Sign in with the Umami operator account. The dashboard is not public: unauthenticated API reads return unauthorized.
3. Open the Beacon Momentum website in Umami.
4. Open **Events** and set the date range.
5. Read the totals for:
   - `watch_webinar_page_load`
   - `watch_webinar_video_start`
   - `watch_webinar_video_complete`
   - `watch_webinar_enrollment_start`
6. If a date range shows `watch_webinar_offer_reach`, the recording URL was missing for those visits and completion could not be reported by the player.

Do not publish Umami credentials, session exports, or raw event rows. Aggregate event totals are enough to read the funnel. Reading the counts does not expose personal data on a public page.
