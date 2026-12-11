#!/usr/bin/env bash
# Google Cloud setup for the read-only weekly report, without service account keys.
# Run in Cloud Shell (or anywhere gcloud is signed in as the project owner):
#
#   bash scripts/analytics/gcp-setup.sh
#
# Creates, only if missing (idempotent, deletes nothing):
#   - the APIs the report needs, in project sapfde-analytics
#   - service account sapfde-report (no keys, no project roles)
#   - Workload Identity pool "github" + OIDC provider "sapfde-repo", restricted to
#     labruna289/sapfde on refs/heads/main
#   - permission for that repository's GitHub Actions runs to act as sapfde-report
# Access to GA4 and Search Console is granted separately, in their own interfaces.
set -euo pipefail

P="${P:-sapfde-analytics}"
REPO="${REPO:-labruna289/sapfde}"
SA_NAME=sapfde-report
SA="$SA_NAME@$P.iam.gserviceaccount.com"

gcloud config set project "$P" -q >/dev/null

need=()
enabled=$(gcloud services list --enabled --format='value(config.name)')
for s in iam iamcredentials sts analyticsdata analyticsadmin searchconsole siteverification; do
  grep -qx "$s.googleapis.com" <<<"$enabled" || need+=("$s.googleapis.com")
done
if ((${#need[@]})); then
  echo "Enabling: ${need[*]}"
  gcloud services enable "${need[@]}"
fi

gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 \
  || gcloud iam service-accounts create "$SA_NAME" --display-name="sapfde weekly report (read-only)"

gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 \
  || gcloud iam workload-identity-pools create github --location=global --display-name="GitHub Actions"

gcloud iam workload-identity-pools providers describe sapfde-repo --location=global --workload-identity-pool=github >/dev/null 2>&1 \
  || gcloud iam workload-identity-pools providers create-oidc sapfde-repo \
       --location=global --workload-identity-pool=github --display-name="$REPO" \
       --issuer-uri=https://token.actions.githubusercontent.com \
       --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref \
       --attribute-condition="assertion.repository=='$REPO' && assertion.ref=='refs/heads/main'"

PN=$(gcloud projects describe "$P" --format='value(projectNumber)')
gcloud iam service-accounts add-iam-policy-binding "$SA" -q \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$PN/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" \
  >/dev/null

echo
echo "GCP_WIF_PROVIDER=projects/$PN/locations/global/workloadIdentityPools/github/providers/sapfde-repo"
echo "GCP_REPORT_SA=$SA"
echo "SETUP_OK"
