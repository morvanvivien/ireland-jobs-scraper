"""Minimal example: run the ireland-jobs-scraper Actor (IrishJobs.ie and Jobs.ie) on the Apify API and print five job postings.

Usage: APIFY_TOKEN=... python run.py   (pip install requests)
"""
import os
import sys

import requests

token = os.environ.get("APIFY_TOKEN")
if not token:
    sys.exit("Set the APIFY_TOKEN environment variable first.")

API = "https://api.apify.com/v2"
ACTOR = "bibian~ireland-jobs-scraper"  # the API writes owner~name
HEADERS = {"Authorization": f"Bearer {token}"}

# Job titles can hold characters the Windows console code page cannot print: write UTF-8.
sys.stdout.reconfigure(encoding="utf-8")

# Accountants in Cork, on both sites at once (add "sources": ["jobs.ie"] to read one of them).
# Five postings keep this test quick and cheap: raise maxItems for a real export.
run_input = {
    "keywords": "accountant",
    "location": "Cork",
    "maxItems": 5,
}


def api(path, **kwargs):
    response = requests.request(headers=HEADERS, url=f"{API}{path}", timeout=90, **kwargs)
    response.raise_for_status()
    return response.json()


# 2048 MB leaves room for the browser the Actor starts when a site refuses its fast path; the start fee is $0.0025 per GB.
run = api(f"/acts/{ACTOR}/runs?memory=2048", method="POST", json=run_input)["data"]
print(f"Run {run['id']} started")

# The API holds each of these requests for up to 60 seconds while the run is going.
while run["status"] not in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
    run = api(f"/actor-runs/{run['id']}?waitForFinish=60", method="GET")["data"]
if run["status"] != "SUCCEEDED":
    sys.exit(f"Run {run['id']} ended with status {run['status']}")

jobs = api(f"/datasets/{run['defaultDatasetId']}/items?clean=true&limit=5", method="GET")
print(f"{len(jobs)} job postings")
for job in jobs:
    if job.get("salaryMin"):
        high = job.get("salaryMax")
        amount = f"{job['salaryMin']}-{high}" if high and high != job["salaryMin"] else f"{job['salaryMin']}"
        pay = f"{amount} {job['salaryCurrency']}/{job['salaryPeriod']}"
    else:
        pay = "pay not stated"
    posted = (job.get("datePosted") or "")[:10] or "date not stated"
    print(f"{job['source']} | {job['title']} | {job.get('companyName') or 'confidential'} | {job.get('locationLabel')} | {pay} | {posted}")
