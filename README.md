# How to Scrape IrishJobs.ie and Jobs.ie: Irish Job Postings with Company, County, Euro Salary and Contract Type, Two Sites in One Dataset (Irish Jobs API)

> **Run it now, no code: [ireland-jobs-scraper on the Apify Store](https://apify.com/bibian/ireland-jobs-scraper)** &nbsp;|&nbsp; $0.002 per job posting ($2.00 per 1,000) &nbsp;|&nbsp; no login, no proxy to set up

IrishJobs.ie and Jobs.ie scraper: Irish jobs with company, county, euro salary, contract type, remote mode and dates, from both boards in one format, as JSON, CSV or Excel, with no login. [IrishJobs.ie](https://www.irishjobs.ie) listed about 6,900 live postings on 27 November 2026 and [Jobs.ie](https://www.jobs.ie) about 3,200: two of Ireland's biggest job boards. They show their postings as searchable lists, not as a file you can download. This guide shows how to export them as a clean dataset instead of writing a scraper: one row per posting with the employer, the town, county and country, the salary in euros when the employer prints it (a range, hourly, daily, monthly or yearly), the publication and expiry dates and the apply page, and, when you ask for full descriptions, the text, the contract type, the working time, the work-from-home mode, the industry, the province and the map position. **One Actor covers both sites**: a `source` field and an `id` that cannot clash tell the postings apart. It uses a free-to-try Apify Actor, from the console or from code, with no login and nothing to configure.

Searches this page answers: IrishJobs.ie scraper, Jobs.ie scraper, irishjobs.ie scraper, jobs.ie API, Irish job postings dataset, Ireland salaries by role, jobs in Dublin and Cork data, how to scrape IrishJobs.ie, how to scrape Jobs.ie, Irish job market data, monitor new Irish jobs daily.

## What you get from the Ireland jobs scraper

- **Two job boards, one schema.** IrishJobs.ie and Jobs.ie in the same dataset, with the same field names as the other job scrapers in this series (schema.org `JobPosting`), a `source` field (`irishjobs.ie` or `jobs.ie`) and an `id` that carries the site (`irishjobs.ie:108394560`). The `sources` input picks one board or both (the default).
- **Search like on the sites, or paste a page.** With nothing typed in, the run reads both boards. Add keywords, one or several counties, cities or towns, a job type (permanent, contract, part time, temporary, work from home), a publication window and the employer type (direct employer or recruitment agency), or paste an IrishJobs.ie or Jobs.ie search page: each URL is read on its own site.
- **Salary in euros when the employer prints it.** `salaryMin`, `salaryMax`, `salaryCurrency` and `salaryPeriod` (`year`, `month`, `day`, `hour`) come from the printed line (`€34,881 - €48,434 per annum`), which is kept in `salaryText`. 11 of the 36 postings of the test runs below carried one, all in `EUR`; for the others the four fields are `null`.
- **Cheap by default, deep on request.** The list pages carry 25 postings with title, company, place, salary and dates, so no posting page is opened unless you tick `includeDescriptions`, which adds the full text, the contract type and working time, the work-from-home mode (`remote`), the industry, the province and the map position.
- **A daily watch that charges only for what is new.** Tick `onlyNew` and schedule the Actor: each run delivers, and bills, only the postings no earlier run of that search delivered, without even opening the ones it already knows.
- **No personal data.** An employer named like a private person is left out; e-mail addresses, phone numbers and named contacts are removed from descriptions and summaries.

Export the dataset as JSON, CSV or Excel, or read it through the Apify API. A real sample (five postings from a live run on 28 November 2026, 06:39 UTC, no personal data) is in [`sample-output.json`](sample-output.json). It is the pre-filled run with the list pages only, so its rows carry a `summary` (the start of the text) and no `description`; the tests below with `includeDescriptions` on add one.

## Output fields

The unified job fields come first; the fields specific to these two boards come after them.

| Field | What it is |
|---|---|
| `id`, `sourceId`, `source` | Stable identifier (`irishjobs.ie:<number>` or `jobs.ie:<number>`), the number the site gives the posting, and `irishjobs.ie` or `jobs.ie` |
| `url`, `title` | The posting page on the site (the link to cite) and its title as published |
| `companyName`, `confidentialCompany`, `companyUrl` | The employer, `null` with `true` when it is hidden or named like a private person, and its jobs page on the site |
| `locationLabel`, `city`, `region`, `postalCode`, `country` | The place as the site prints it (`Naas, Kildare`), the town, the county written `County Kildare`, `null` (the sites give no postal code), and `IE` (`GB` for the six counties of Northern Ireland) |
| `county`, `province` | The county (`Kildare`) and, with descriptions on, the province (`Leinster`) |
| `latitude`, `longitude` | The map position of the posting (with descriptions on) |
| `remote` | `remote`, `hybrid`, `onsite` or `unknown`; read from the posting page, so filled with descriptions on |
| `employmentType` | `full_time`, `part_time`, `contract`, `temporary`, `internship`, `freelance`, `apprenticeship` or `unknown`; filled when you filter on a job type, or with descriptions on |
| `employmentTypes`, `contractType`, `workType` | Every type the posting ticks (`["contract", "full_time"]`), the site's own line (`Permanent Contract; Hybrid`) and its working time (`Part Time`), all with descriptions on |
| `salaryMin`, `salaryMax`, `salaryCurrency`, `salaryPeriod`, `salaryText` | The published pay as numbers, `EUR` (or `GBP`), `hour`, `day`, `month` or `year`, and the line as printed; `null` when the employer states none |
| `datePosted`, `validThrough` | The publication date the site shows and the expiry date (ISO 8601, UTC) |
| `experienceLevel`, `industry`, `skills` | `null` (the sites state no level), the employer's industry (with descriptions on), and `[]` |
| `applyUrl`, `summary` | The posting page, where the employer's own application starts (the Actor never logs in or applies), and the start of the text (about 300 characters) |
| `searchUrl`, `scrapedAt` | The pasted search the row came from, and the extraction time |
| `description` | The posting as plain text, personal contact data removed; only with `includeDescriptions` on |

Five real rows from the sample run:

| Site | Title | Employer | Place | Pay | Posted |
|---|---|---|---|---|---|
| irishjobs.ie | Software Engineer II | Bentley Systems | Dublin, County Dublin | - | 2026-11-22 |
| irishjobs.ie | Software Engineer- Energy Modelling | GHL Recruitment | Dublin, County Dublin | €76,202 / year | 2026-11-04 |
| jobs.ie | Relief Nurse | Trinity Care | County Dublin | - | 2026-11-27 |
| jobs.ie | Nurse - Annabeg Nursing home | Trinity Care | County Dublin | - | 2026-11-24 |
| jobs.ie | Nurse | Mount Sackville Nursing Home | Dublin, County Dublin | €25.00 / hour | 2026-11-11 |

With `includeDescriptions` on, a 5-posting test run of the same two searches (28 November, 06:42 UTC) filled `remote` (3 `hybrid`, 2 `onsite`), `employmentType` (5 `full_time`; the site's line reads `Permanent Contract; Hybrid` or `Permanent Contract; On-site`), the industry (`IT, IT-Software Development`, `Health, Health-Nursing`), the province, the map position and a description of 1,000 to 5,800 characters on every row.

## Use cases

- **Watch hiring in Ireland.** Which employers, roles and counties are hiring, day after day, across two boards at once, with the publication and expiry dates on every posting.
- **Benchmark pay in euros.** The postings that print a salary give a minimum, a maximum, a currency and a period as the employer wrote them. A minority print one, see the notes below.
- **Track agencies and contract work.** Filter on `employerType` (agencies or direct employers) and `jobType` (contract, temporary, part time, work from home).
- **Feed a job alert or an aggregator.** A stable `id`, the publication date and the posting page (`url`) on every row, both sites in one dataset, and `onlyNew` so each scheduled run only pays for fresh postings.
- **Copy a page from the sites.** Run a search on irishjobs.ie or jobs.ie, copy the address bar into **Search URLs** and get what the page lists.

## Input

| Field | What it does |
|---|---|
| `searchUrls` | Search pages of irishjobs.ie or jobs.ie: `irishjobs.ie/jobs/nurse/in-cork`, `jobs.ie/jobs/contract?postedWithin=7`, or the address the site's search box produces (`irishjobs.ie/jobs?q=nurse`). Each URL is read on its own site; its keyword, place, job type and the date and employer filters are applied; the page number is ignored. A single posting, a company page or another site is refused. |
| `sources` | Which boards the fields below search: `["irishjobs.ie", "jobs.ie"]` (the default), or one of them. A pasted search URL is always read on its own site, whatever `sources` says. |
| `keywords` | A job title or skill (`accountant`, `software engineer`). Several, separated by commas (`nurse, midwife`), make one search each, merged without duplicates. |
| `location` | A county, a city or a town: `Dublin`, `Cork`, `County Kerry`, `Athlone`. Several, separated by commas, make one search each. Empty means the whole of Ireland. |
| `jobType` | `any`, `permanent`, `contract`, `part_time`, `temporary` or `work_from_home`. It is also written in `employmentType` for every posting of the run, without opening the posting pages. |
| `postedWithin` | `any`, `1` (24 hours), `3`, `7` or `14` days. |
| `employerType` | `any`, `direct_employer` or `agency` (recruitment agencies). |
| `sortBy` | `date` (newest first, the default, best for scheduled runs and `onlyNew`) or `relevance` (the sites' own order). |
| `maxItems` | The run stops once this many postings are saved (default 50, at most 50,000). With several searches (both sites, several keywords or places) each one takes an equal share. |
| `onlyNew` | For scheduled runs: skip postings an earlier run of this same search already delivered. The memory is a key-value store in your own Apify account. |
| `includeDescriptions` | Open every posting page (one request per second) to add the full description, the contract type, the working time, the work-from-home mode, the industry, the province and the map position. Off by default. |

The fields make a search of their own when you fill them in; they do not narrow a pasted URL. Leave everything empty to read both boards.

Ready-to-copy inputs. The searches below were run on the Apify cloud on 28 November 2026 (06:37 to 06:39 UTC) with `maxItems` lowered to 10 and nothing else changed (`onlyNew` included), at 2 GB of run memory. They returned 10, 10 and 6 postings, in 33, 4 and 8 seconds, for $0.025, $0.025 and $0.017 each at the free-plan price (two start events of $0.0025, plus $0.002 per posting).

Accountants in Cork, on both sites at once (the 10 test postings split 5 and 5; 4 of them print a yearly salary in euros):

```json
{
  "keywords": "accountant",
  "location": "Cork",
  "maxItems": 100
}
```

A wider export from one site: the contract postings of the last week on IrishJobs.ie, listing fields only. The `contract` job type fills `employmentType` on every row without opening a posting page (10 of 10 in the test). The test read 10 postings; the notes below say what happens beyond 100 per search:

```json
{
  "sources": ["irishjobs.ie"],
  "jobType": "contract",
  "postedWithin": "7",
  "maxItems": 500
}
```

A daily watch on software engineers in Dublin, charged only for what is new (set it on a daily schedule; 100 is a safety cap). The test returned 6 postings (5 from IrishJobs.ie, 1 from Jobs.ie) because it was capped at 10 for two sites, see the notes; a second run with the same input delivered 5 other postings and none twice:

```json
{
  "keywords": "software engineer",
  "location": "Dublin",
  "postedWithin": "1",
  "onlyNew": true,
  "maxItems": 100
}
```

Exactly the postings of two search pages, one per site (this is the pre-filled input of the Actor, and the run behind [`sample-output.json`](sample-output.json), tested with `maxItems` lowered to 10 to keep the residential-connection runs short: 10 postings, 19 seconds):

```json
{
  "searchUrls": [
    "https://www.irishjobs.ie/jobs/software-engineer",
    "https://www.jobs.ie/jobs/nurse"
  ],
  "maxItems": 50
}
```

## Three ways to use it

### 1. Apify console, no code

1. Open [the Actor page](https://apify.com/bibian/ireland-jobs-scraper) and click **Try for free** (a free Apify account is enough). The form is already filled with a software-engineer search on IrishJobs.ie, a nurse search on Jobs.ie and 50 postings; clear the list and the run reads both boards.
2. Add keywords and a county or a town, pick one site in **Sites** if you want one, choose a job type or a publication window, or paste a search page address, then click **Start**.
3. When the run finishes, open the **Output** tab, then **Export** as CSV, Excel or JSON.
4. For a daily watch, open **Schedules**, create a daily schedule for the Actor, and tick **Only new results** with **Published within** set to the last 24 hours in the input.

### 2. Apify API with JavaScript

Nothing to install: Node 18 or later has `fetch`.

```bash
export APIFY_TOKEN="your token from Apify console, Settings, Integrations"
node examples/run.js
```

```js
// Minimal example: run the ireland-jobs-scraper Actor (IrishJobs.ie and Jobs.ie) on the Apify API and print five job postings.
// Usage: APIFY_TOKEN=... node run.js   (Node 18 or later, no dependency: it uses the built-in fetch)
const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Set the APIFY_TOKEN environment variable first.');
    process.exit(1);
}

const API = 'https://api.apify.com/v2';
const ACTOR = 'bibian~ireland-jobs-scraper'; // the API writes owner~name
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

// Accountants in Cork, on both sites at once (add `sources: ['jobs.ie']` to read one of them).
// Five postings keep this test quick and cheap: raise maxItems for a real export.
const input = {
    keywords: 'accountant',
    location: 'Cork',
    maxItems: 5,
};

async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, { headers, ...options });
    if (!response.ok) {
        throw new Error(`Apify API answered ${response.status} for ${path}: ${(await response.text()).slice(0, 200)}`);
    }
    return response.json();
}

async function main() {
    // 2048 MB leaves room for the browser the Actor starts when a site refuses its fast path; the start fee is $0.0025 per GB.
    let { data: run } = await api(`/acts/${ACTOR}/runs?memory=2048`, { method: 'POST', body: JSON.stringify(input) });
    console.log(`Run ${run.id} started`);

    // The API holds each of these requests for up to 60 seconds while the run is going.
    const finished = ['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'];
    while (!finished.includes(run.status)) {
        ({ data: run } = await api(`/actor-runs/${run.id}?waitForFinish=60`));
    }
    if (run.status !== 'SUCCEEDED') {
        throw new Error(`Run ${run.id} ended with status ${run.status}`);
    }

    const jobs = await api(`/datasets/${run.defaultDatasetId}/items?clean=true&limit=5`);
    console.log(`${jobs.length} job postings`);
    for (const job of jobs) {
        const range = job.salaryMax && job.salaryMax !== job.salaryMin ? `${job.salaryMin}-${job.salaryMax}` : `${job.salaryMin}`;
        const pay = job.salaryMin ? `${range} ${job.salaryCurrency}/${job.salaryPeriod}` : 'pay not stated';
        const posted = (job.datePosted ?? '').slice(0, 10) || 'date not stated';
        console.log(`${job.source} | ${job.title} | ${job.companyName ?? 'confidential'} | ${job.locationLabel} | ${pay} | ${posted}`);
    }
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
```

The same file is [`examples/run.js`](examples/run.js). If you prefer a client library, the official `apify-client` package does the start and the wait in one call.

### 3. Apify API with Python

```bash
pip install requests
export APIFY_TOKEN="your token from Apify console, Settings, Integrations"
python examples/run.py
```

```python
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
```

The same file is [`examples/run.py`](examples/run.py). Never put your token in the code: read it from the `APIFY_TOKEN` environment variable as above. On Windows, the file switches the console output to UTF-8, because some posting titles hold characters its default code page cannot print.

## Pricing

Pay per result: **$0.002 per job posting** ($2.00 per 1,000 postings), plus a start fee of $0.0025 per GB of run memory, with no monthly subscription. These are the free-plan prices; paid Apify plans get lower ones (the Store page shows the lowest tier, from $1.60 per 1,000). A run that saves 100 postings costs about $0.20 plus the start fee. The Actor's default memory is 4 GB, which counts four start events ($0.01) when you start it from the console without changing it; the API examples above ask for 2 GB, two start events ($0.005): the test runs peaked at 387 MB, and the extra room is for the real browser the Actor starts when a deep search needs it. There is no proxy to set up or pay for on your side. Apify's free plan includes monthly credits, enough to try it. Prices are those the Apify API returned when this guide was written (28 November 2026); the [Store page](https://apify.com/bibian/ireland-jobs-scraper) is the reference.

## Limits and honest notes

- **Both sites protect their pages against automated clients.** The Actor reads the search pages through an Irish residential connection that Apify provides; you do not set up a proxy. In the test runs a plain request was refused with a 403 at the start of every run (the log says so), and the residential connection then read every page; the browser was not needed. If a site refuses that too, the Actor falls back to a real browser, which is slower to start (the first page can take 20 seconds), and a rare refusal ends the run with the postings already read and a "Partial result" message.
- **The first four pages of a search come first and fast; deeper ones use the browser.** A search page holds 25 postings, so up to about 100 postings per search stay on the fast path. Beyond that the Actor starts a real browser once (about 10 seconds) and reads on, to the last page: IrishJobs.ie holds about 6,900 postings and Jobs.ie about 3,200. This is how the Actor's own notes describe it; the runs behind this guide read at most 10 postings, so the deep path was not exercised here.
- **With several searches, each takes an equal share of `maxItems`.** Both sites, several keywords or several places each count as one search. A run capped below one page per search can stop short: the daily-watch test above, capped at 10 for two sites, saved 5 + 1 postings and ended, and the next run found 5 more from IrishJobs.ie. Keep `maxItems` at 50 or more when you search both sites (the inputs above say 100 or more).
- **Speed.** The list pages hold 25 postings each: the pre-filled run took 19 seconds for 10 postings, and 10 postings from one site took 4 seconds. With descriptions on the Actor opens one posting page per second: 5 postings took 11 seconds.
- **Salary is a minority.** 11 of the 36 postings of the four list-page test runs (4 of 10 in Cork, 3 of 10 contract postings, 2 of 6 in Dublin, 2 of 10 in the pre-filled run); all in `EUR`, 10 a year and 1 an hour. A pay in a unit the Actor does not know (`per week`) is left empty in the numbers and kept in `salaryText`.
- **`remote` and `employmentType` need a filter or descriptions.** The list pages do not state them: `employmentType` is `unknown` and `remote` is `unknown` on every row of the list-page runs, except where a **Job type** filter sets `employmentType`. With descriptions on they come from the posting page.
- **`county` can be `null`.** When the site prints a town alone (`Athlone`, `Swords`), the county stays `null`: the site does not say, and the Actor does not guess.
- **The sites' location search is wide.** `Cork` returns postings in and around Cork, so a row can carry a nearby county; the `county` field says which.
- **Dates and order.** `datePosted` is the publication date the site shows, and **Published within** is applied to it. Rows come in the order the sites serve them, which is not strictly by date (the pre-filled run's postings run from 30 October to 27 November); sort the dataset yourself if you need a strict order.
- **The same job can appear on both boards** under two different numbers; the `id` carries the site, so each is kept.
- **Northern Ireland.** Postings in the six counties of Northern Ireland, when a search reaches them, have `country: "GB"`.
- **Contact data is removed on a best-effort basis.** E-mail addresses, phone numbers and named contacts are removed from descriptions and summaries. The five rows of the sample were checked by hand and by pattern, and hold none.
- **Credit.** IrishJobs.ie and Jobs.ie are sites of their own owners. The `url` field is the link to the posting on the site.
- **Polite by design.** At most one request per second, and the Actor stops at the last page the site announces.
- This is an unofficial tool, not affiliated with IrishJobs.ie or Jobs.ie. Check the rules that apply to your use of the data, for example data protection law.

## FAQ

**Do I need an account, cookies or a proxy for IrishJobs.ie or Jobs.ie?**
No. The Actor reads publicly visible pages and picks its own connection: an Irish residential one that Apify provides.

**Does one Actor really cover both sites?**
Yes. Both boards run on the same platform, so the postings come in one format, tagged by `source`. Use `sources` to read only one, or paste a search page of either site.

**Can I paste a search from the sites?**
Yes: `irishjobs.ie/jobs/nurse/in-cork`, `jobs.ie/jobs/contract?postedWithin=7`, or the address the search box produces. A single posting, a company page and any other site are refused with a message.

**How do I get only new postings every day?**
Set `postedWithin` to `1`, tick `onlyNew` and schedule the Actor daily. Each run delivers, and charges, only what no earlier run of the same search already delivered.

**Can I get the full description?**
Yes: tick `includeDescriptions`. It opens each posting page, one per second, so a run is slower.

**Why are `remote` and `employmentType` `unknown`?**
The list pages of the sites do not state them. Filter on `jobType`, or tick `includeDescriptions`.

**Does it apply to jobs for me?**
No. `applyUrl` is the posting page, where the employer's own application starts; the Actor never logs in or applies.

**Can I export to Excel or a database?**
Yes: JSON, CSV, Excel and XML downloads, the Apify API, or integrations such as Google Sheets, webhooks and Zapier.

## Related Actors

- [Technojobs Scraper · UK Tech Jobs, No Login](https://apify.com/bibian/technojobs-jobs-scraper): UK tech postings with a published salary, in the same one-schema approach.
- [Remote Jobs Worldwide · 8 Boards, One Schema](https://apify.com/bibian/remote-jobs-worldwide-scraper): remote postings from eight boards in one run.
- [Europe Jobs Scraper · 12 Boards, 7 Countries, One Schema](https://apify.com/bibian/europe-jobs-scraper): several European boards in one run.

## Feedback

Need another site, filter or field? Open an issue in the Issues tab of the Actor on Apify and say what you need: requests are read, and the most asked ones are built next.
