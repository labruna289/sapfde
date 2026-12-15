#!/usr/bin/env bash
# Gives the read-only service account access to Search Console by letting it verify
# sapfde.com itself (Search Console and GA4 reject new service account emails in their
# "add user" screens). Run in Cloud Shell:
#
#   bash scripts/analytics/gsc-sa-verify.sh
#
# 1. Prints a TXT record for sapfde.com. Add it in Cloudflare DNS (keep the existing one).
# 2. Waits until the record is visible, verifies the domain as the service account and
#    adds the domain property to its Search Console. The weekly report only ever asks
#    for read-only access (webmasters.readonly).
# Your account may act as the service account while the script runs; that permission is
# removed again at the end.
set -euo pipefail

P="${P:-sapfde-analytics}"
SA="sapfde-report@$P.iam.gserviceaccount.com"
DOMAIN=sapfde.com
ME=$(gcloud config get-value account 2>/dev/null)

cleanup() {
  gcloud iam service-accounts remove-iam-policy-binding "$SA" -q \
    --role=roles/iam.serviceAccountTokenCreator --member="user:$ME" >/dev/null 2>&1 || true
}
trap cleanup EXIT

gcloud config set project "$P" -q >/dev/null 2>&1
gcloud services list --enabled --format='value(config.name)' | grep -qx siteverification.googleapis.com \
  || { echo "Enabling siteverification.googleapis.com"; gcloud services enable siteverification.googleapis.com; sleep 20; }

gcloud iam service-accounts add-iam-policy-binding "$SA" -q \
  --role=roles/iam.serviceAccountTokenCreator --member="user:$ME" >/dev/null
TOKEN=""
for i in $(seq 1 12); do
  TOKEN=$(gcloud auth print-access-token --impersonate-service-account="$SA" \
    --scopes=https://www.googleapis.com/auth/siteverification,https://www.googleapis.com/auth/webmasters 2>/dev/null) && break
  echo "Waiting for permission to propagate..."; sleep 10
done
[ -n "$TOKEN" ] || { echo "Could not act as $SA yet. Run the script again in a minute."; exit 1; }
H=(-H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $P" -H "Content-Type: application/json")
SITE="{\"site\":{\"type\":\"INET_DOMAIN\",\"identifier\":\"$DOMAIN\"}"

code=$(curl -s -o /tmp/svt.json -w '%{http_code}' "${H[@]}" -X POST "https://www.googleapis.com/siteVerification/v1/token" \
  -d "$SITE,\"verificationMethod\":\"DNS_TXT\"}")
[ "$code" = 200 ] || { echo "Could not get a verification token (HTTP $code):"; sed -n 1,12p /tmp/svt.json; exit 1; }
TXT=$(python3 -c 'import json;print(json.load(open("/tmp/svt.json"))["token"])')
echo
echo "Add this TXT record for $DOMAIN in Cloudflare DNS (name @), keeping the existing one:"
echo "  $TXT"
echo
echo "Waiting for it to appear in DNS (up to 15 minutes)..."
for i in $(seq 1 90); do
  # dig first (Cloud Shell has it); DNS-over-HTTPS as a fallback. Captured into a variable with
  # failures ignored: under `set -o pipefail` a failing lookup would hide a match in a pipeline.
  ANSWER="$(dig +short TXT "$DOMAIN" 2>/dev/null || true; curl -s -m 5 -H 'accept: application/dns-json' "https://cloudflare-dns.com/dns-query?name=$DOMAIN&type=TXT" 2>/dev/null || true)"
  if [[ "$ANSWER" == *"${TXT#google-site-verification=}"* ]]; then
    echo "TXT record found."; break
  fi
  sleep 10
done

code=$(curl -s -o /tmp/sv.json -w '%{http_code}' "${H[@]}" -X POST \
  "https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT" -d "$SITE}")
[ "$code" = 200 ] || { echo "Verification failed (HTTP $code):"; sed -n 1,10p /tmp/sv.json; exit 1; }
echo "Domain verified for $SA."
code=$(curl -s -o /tmp/sc.json -w '%{http_code}' "${H[@]}" -X PUT "https://searchconsole.googleapis.com/webmasters/v3/sites/sc-domain%3A$DOMAIN")
[ "$code" = 200 ] || [ "$code" = 204 ] || { echo "Adding the property failed (HTTP $code):"; sed -n 1,10p /tmp/sc.json; exit 1; }
echo "Search Console property sc-domain:$DOMAIN added for $SA."
echo "GSC_SA_OK"
