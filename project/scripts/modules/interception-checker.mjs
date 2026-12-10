
import { lookupDNS } from './dns-lookup.mjs';

// CHECK EMAIL INTERCEPTION PROTECTION
export const checkInterception = async (domain) => {

    try {
        // LOOK UP TLS-RPT AND MTA-STS
        const [tlsResult, mtaResult] = await Promise.all([
            lookupDNS(`_smtp._tls.${domain}`, 'TXT'),
            lookupDNS(`_mta-sts.${domain}`, 'TXT')
        ]);

        // EXTRACT DNS RECORDS
        const tlsRecords = tlsResult.answers.map(answer => answer.data);
        const mtaRecords = mtaResult.answers.map(answer => answer.data);

        // CHECK TLS-RPT
        const tlsRecord = tlsRecords.find(record =>
            record.toLowerCase().startsWith('v=tlsrptv1')
        ) || '';

        const tlsRpt = {
            found: Boolean(tlsRecord),
            rua: tlsRecord.match(/rua=([^;]+)/i)?.[1]?.trim() || 'Not configured',
            record: tlsRecord || 'No TLS-RPT record found'
        };

        // CHECK MTA-STS DNS RECORD
        const mtaRecord = mtaRecords.find(record =>
            record.toLowerCase().startsWith('v=stsv1')
        ) || '';

        const mtaId = mtaRecord.match(/id=([^;]+)/i)?.[1]?.trim() || 'Not configured';

        const mtaSts = {
            found: Boolean(mtaRecord),
            id: mtaId,
            mode: 'Not available',
            maxAge: 'Not available',
            version: 'Not available',
            mx: [],
            record: mtaRecord || 'No MTA-STS record found',
            policy: null
        };

        // RETRIEVE THE MTA-STS POLICY FILE
        if (mtaSts.found) {

            try {
                const policyURL =
                    `https://mta-sts.${domain}/.well-known/mta-sts.txt`;

                const response = await fetch(policyURL);

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const policyText = await response.text();

                // EXTRACT POLICY VALUES
                const getPolicyValue = (key) => {
                    const match = policyText.match(
                        new RegExp(`^${key}:\\s*(.+)$`, 'im')
                    );

                    return match ? match[1].trim() : 'Not configured';
                };

                const version = getPolicyValue('version');
                const mode = getPolicyValue('mode');
                const maxAge = getPolicyValue('max_age');

                const mx = [...policyText.matchAll(/^mx:\s*(.+)$/gim)]
                    .map(match => match[1].trim());

                // VALIDATE POLICY
                const valid =
                    version === 'STSv1' &&
                    ['enforce', 'testing', 'none'].includes(mode) &&
                    maxAge !== 'Not configured' &&
                    Number.isInteger(Number(maxAge)) &&
                    Number(maxAge) >= 0 &&
                    mx.length > 0;

                mtaSts.version = version;
                mtaSts.mode = mode;
                mtaSts.maxAge = maxAge;
                mtaSts.mx = mx;

                mtaSts.policy = {
                    accessible: true,
                    valid,
                    content: policyText,
                    error: null
                };

            } catch (error) {

                mtaSts.policy = {
                    accessible: false,
                    valid: false,
                    content: null,
                    error: error.message
                };
            }
        }

        // RETURN RESULTS
        return {
            domain,
            tlsRpt,
            mtaSts
        };

    } catch (error) {
        throw new Error(`Interception check failed: ${error.message}`);
    }
};
