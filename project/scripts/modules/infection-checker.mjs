
const URLSCAN_API = 'https://urlscan.io/api/v1/search/';

// CHECK DOMAIN REPUTATION
export const checkInfection = async (domain) => {

    try {
        // SEARCH PUBLIC SCAN REPORTS
        const url = new URL(URLSCAN_API);

        url.searchParams.set('q', `domain:${domain}`);
        url.searchParams.set('size', '10');

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`urlscan API returned HTTP ${response.status}`);
        }

        const data = await response.json();

        // KEEP RESULTS FOR THE REQUESTED DOMAIN
        const results = (data.results || []).filter(result => {

            const scannedDomain = (
                result.task?.domain ||
                result.page?.domain ||
                ''
            ).toLowerCase();

            return scannedDomain === domain.toLowerCase() ||
                scannedDomain.endsWith(`.${domain.toLowerCase()}`);
        });

        // EXTRACT MALICIOUS REPORTS
        const threats = results.filter(result =>
            result.verdicts?.malicious === true ||
            result.verdicts?.urlscan?.malicious === true ||
            result.verdicts?.engines?.malicious === true
        );

        // FIND MOST RECENT REPORT
        const latestScan = results[0] || null;

        // DETERMINE SCAN STATUS
        let status = 'unknown';
        let scanStatus = 'No scan reports found';

        if (results.length > 0) {
            status = threats.length > 0 ? 'malicious' : 'no-threat-found';
            scanStatus = 'Historical reports retrieved';
        }

        // RETURN RESULTS
        return {
            domain,
            status,
            scanStatus,
            threats: threats.length,
            totalReports: results.length,
            scannedAt: latestScan?.task?.time || 'Not available',
            details: threats.length > 0
                ? `${threats.length} report(s) contain malicious verdicts.`
                : results.length > 0
                    ? 'No malicious verdicts were found in the retrieved reports.'
                    : 'No public scan reports were found. The domain cannot be classified as clean.',
            reports: results.map(result => ({
                url: result.task?.url || 'Not available',
                date: result.task?.time || 'Not available',
                malicious: result.verdicts?.malicious === true ||
                    result.verdicts?.urlscan?.malicious === true ||
                    result.verdicts?.engines?.malicious === true,
                score: result.verdicts?.score ?? 'Not available',
                categories: result.verdicts?.categories || []
            }))
        };

    } catch (error) {
        throw new Error(`Infection check failed: ${error.message}`);
    }
};
