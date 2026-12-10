
import { lookupDNS } from './dns-lookup.mjs';

// COMMON DKIM SELECTORS
const dkimSelectors = [
    'default',
    'google',
    'selector1',
    'selector2',
    'k1',
    's1',
    's2'
];

// EXTRACT A DMARC OR SPF TAG
const getTag = (record, tag) => {
    const match = record.match(
        new RegExp(`(?:^|;)\\s*${tag}=([^;]+)`, 'i')
    );

    return match ? match[1].trim() : 'Not configured';
};

// CHECK SPOOFING PROTECTION
export const checkSpoofing = async (domain) => {

    try {
        // LOOK UP SPF AND DMARC
        const [domainTXT, dmarcTXT] = await Promise.all([
            lookupDNS(domain, 'TXT'),
            lookupDNS(`_dmarc.${domain}`, 'TXT')
        ]);

        // EXTRACT TXT RECORDS
        const domainRecords = domainTXT.answers.map(answer => answer.data);
        const dmarcRecords = dmarcTXT.answers.map(answer => answer.data);

        // CHECK SPF
        const spfRecords = domainRecords.filter(record =>
            record.toLowerCase().startsWith('v=spf1')
        );

        const spfRecord = spfRecords[0] || '';

        const spfMechanisms = spfRecord
            .split(/\s+/)
            .slice(1);

        const spfLookups = spfMechanisms.filter(mechanism =>
            /^(include:|a(?::|\/|$)|mx(?::|\/|$)|exists:|redirect=)/i.test(mechanism)
        );

        const spf = {
            found: spfRecords.length > 0,
            valid: spfRecords.length === 1,
            hasDuplicates: spfRecords.length > 1,
            lookups: spfLookups.length,
            allMechanism: /(?:^|\s)-all(?:\s|$)/i.test(spfRecord),
            mechanisms: spfMechanisms.join(', ') || 'Not configured',
            policy: spfRecord.match(/(?:^|\s)([~?+-]?all)(?:\s|$)/i)?.[1] || 'Not configured',
            record: spfRecord || 'No SPF record found'
        };

        // CHECK DMARC
        const dmarcRecord = dmarcRecords.find(record =>
            record.toLowerCase().startsWith('v=dmarc1')
        ) || '';

        const policy = getTag(dmarcRecord, 'p');

        const dmarc = {
            found: Boolean(dmarcRecord),
            valid: Boolean(dmarcRecord) &&
                policy !== 'Not configured',
            policy,
            enforcement: policy === 'reject'
                ? 'Full enforcement'
                : policy === 'quarantine'
                    ? 'Partial enforcement'
                    : policy === 'none'
                        ? 'Monitoring only'
                        : 'Not configured',
            rua: getTag(dmarcRecord, 'rua'),
            ruf: getTag(dmarcRecord, 'ruf'),
            record: dmarcRecord || 'No DMARC record found'
        };

        // CHECK DKIM SELECTORS
        const dkimResults = await Promise.all(
            dkimSelectors.map(async selector => {

                try {
                    const result = await lookupDNS(
                        `${selector}._domainkey.${domain}`,
                        'TXT'
                    );

                    const record = result.answers
                        .map(answer => answer.data)
                        .find(value => value.toLowerCase().includes('p='));

                    if (!record) {
                        return null;
                    }

                    const publicKey = getTag(record, 'p');

                    return {
                        selector,
                        found: true,
                        valid: publicKey !== 'Not configured' &&
                            publicKey.length > 0,
                        record
                    };

                } catch {
                    return null;
                }
            })
        );

        const keysFound = dkimResults.filter(result => result !== null);

        const dkim = {
            found: keysFound.length > 0,
            keysFound,
            strength: keysFound.length > 0
                ? `${keysFound.length} DKIM selector(s) found`
                : 'No DKIM selectors found',
            records: keysFound.map(key => key.record)
        };

        // CHECK MX RECORDS
        const mxResult = await lookupDNS(domain, 'MX');

        const mxRecords = mxResult.answers.map(answer => answer.data);

        // RETURN RESULTS
        return {
            domain,
            dmarc,
            spf,
            dkim,
            mxRecords
        };

    } catch (error) {
        throw new Error(`Spoofing check failed: ${error.message}`);
    }
};
