export const calculateSpoofingRisk = (data) => {

    const dmarc = data?.dmarc;

    // No DMARC record or no policy

    if (!dmarc || !dmarc.found) {
        return 'high';
    }

    const policy = (dmarc.policy || '')
        .toLowerCase()
        .replace(/^p=/, '')
        .trim();

    switch (policy) {

        case 'reject':
            return 'low';

        case 'quarantine':
            return 'medium';

        case 'none':
        default:
            return 'high';

    }

};


/* INTERCEPTION RISK */

// Evaluate TLS-RPT and MTA-STS configuration

export const calculateInterceptionRisk = (data) => {

    const { tlsRpt = {}, mtaSts = {} } = data || {};

    // Neither record is published

    if (!tlsRpt.found && !mtaSts.found) {
        return 'high';
    }

    // MTA-STS enforcement is active

    const mode = (mtaSts.mode || '')
        .toLowerCase()
        .trim();

    if (mtaSts.found && mode === 'enforce') {
        return 'low';
    }


    return 'medium';

};


/* INFECTION RISK */

export const calculateInfectionRisk = (data) => {

    if (!data) {
        return null;
    }

    const threats = data.threats;

    // Numeric threat 

    if (typeof threats === 'number') {
        return threats > 0 ? 'high' : 'low';
    }

    // Array of detected threats

    if (Array.isArray(threats)) {
        return threats.length > 0 ? 'high' : 'low';
    }

    // Numeric threat count

    if (
        typeof threats === 'string' &&
        threats.trim() !== '' &&
        !Number.isNaN(Number(threats))
    ) {
        return Number(threats) > 0 ? 'high' : 'low';
    }

    // Interpret the scan result

    const status = String(data.status || '')
        .toLowerCase()
        .trim();

    if (/clean|safe|no threats|no malware/.test(status)) {
        return 'low';
    }

    if (/infected|malicious|threat|unsafe|detected/.test(status)) {
        return 'high';
    }

    if (/infected|malicious|threat|unsafe|detected/.test(status)) {
        return 'high';
    }

    return null;

};


/* TOTAL SCORE */

const riskValues = {
    low: 100,
    medium: 50,
    high: 0
};


// Calculate weighted total score

export const calculateTotalScore = (risks) => {

    const spoofing = riskValues[risks.spoofing] ?? 0;

    const interception = riskValues[risks.interception] ?? 0;

    const infection = riskValues[risks.infection] ?? 0;

    const total = (
        (spoofing * 0.50) +
        (interception * 0.30) +
        (infection * 0.20)
    );

    return Math.round(total);

};
