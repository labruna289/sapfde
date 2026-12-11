#!/usr/bin/env bash
# Marks sapfde's conversion events as GA4 key events through the Analytics Admin API.
# Run once in Cloud Shell, after the service account sapfde-report has been given the
# Editor role on the GA4 property (Admin > Property access management). Afterwards set it
# back to Viewer.
#
#   bash scripts/analytics/ga-keyevents.sh
#
# It lets your own Google account act as sapfde-report for the duration of the script
# (Service Account Token Creator), and removes that permission again at the end.
set -euo pipefail

P="${P:-sapfde-analytics}"
PROPERTY="${GA4_PROPERTY_ID:-569286487}"
SA="sapfde-report@$P.iam.gserviceaccount.com"
ME=$(gcloud config get-value account 2>/dev/null)

cleanup() {
  gcloud iam service-accounts remove-iam-policy-binding "$SA" -q \
    --role=roles/iam.serviceAccountTokenCreator --member="user:$ME" >/dev/null 2>&1 || true
}
trap cleanup EXIT

gcloud iam service-accounts add-iam-policy-binding "$SA" -q \
  --role=roles/iam.serviceAccountTokenCreator --member="user:$ME" >/dev/null
echo "Waiting for the permission to propagate..."
for i in $(seq 1 12); do
  if TOKEN=$(gcloud auth print-access-token --impersonate-service-account="$SA" \
      --scopes=https://www.googleapis.com/auth/analytics.edit 2>/dev/null); then break; fi
  sleep 10
done
[ -n "${TOKEN:-}" ] || { echo "Could not act as $SA yet. Run the script again in a minute."; exit 1; }

API="https://analyticsadmin.googleapis.com/v1beta/properties/$PROPERTY/keyEvents"
existing=$(curl -sf -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $P" "$API" || true)
for ev in newsletter_signup job_apply_click roadmap_completed; do
  if grep -q "\"eventName\": \"$ev\"" <<<"$existing"; then echo "$ev: already a key event"; continue; fi
  code=$(curl -s -o /tmp/ke.json -w '%{http_code}' -X POST -H "Authorization: Bearer $TOKEN" \
    -H "x-goog-user-project: $P" -H 'Content-Type: application/json' \
    -d "{\"eventName\":\"$ev\",\"countingMethod\":\"ONCE_PER_EVENT\"}" "$API")
  if [ "$code" = 200 ]; then echo "$ev: key event created"; else echo "$ev: HTTP $code"; sed -n 1,8p /tmp/ke.json; fi
done
echo "KEYEVENTS_DONE"
