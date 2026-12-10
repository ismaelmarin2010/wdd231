
const DNS_API = 'https://dns.google/resolve';

export const lookupDNS = async (domain, type = 'TXT') => {

    try {
        const url = new URL(DNS_API);

        url.searchParams.set('name', domain);
        url.searchParams.set('type', type);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`DNS API returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data.Status !== 0 && data.Status !== 3) {
            throw new Error(`DNS query failed. Status: ${data.Status}`);
        }

        const answers = (data.Answer || []).map(answer => {

            let recordData = answer.data;

            if (type.toUpperCase() === 'TXT') {
                const matches = recordData.matchAll(/"((?:\\.|[^"])*)"/g);

                const parts = [...matches].map(match => {
                    return match[1].replace(/\\"/g, '"');
                });

                if (parts.length > 0) {
                    recordData = parts.join('');
                }
            }

            return {
                name: answer.name,
                type: answer.type,
                ttl: answer.TTL,
                data: recordData
            };
        });

        return {
            domain,
            type,
            status: data.Status,
            answers
        };

    } catch (error) {
        throw new Error(`DNS lookup failed for ${domain}: ${error.message}`);
    }
};
