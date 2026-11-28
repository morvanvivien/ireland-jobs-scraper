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
