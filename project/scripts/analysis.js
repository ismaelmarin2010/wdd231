import { checkSpoofing } from './modules/spoofing-checker.mjs';
import { checkInterception } from './modules/interception-checker.mjs';
import { checkInfection } from './modules/infection-checker.mjs';

/* HTML ELEMENTS */
// Domain form

const domainForm = document.querySelector('#domain-form');
const domainInput = document.querySelector('#domain-input');
const analysisMessage = document.querySelector('#analysis-message');

const submitButton = domainForm.querySelector('button');


// Security sections

const sections = {
    spoofing: {
        card: '#spoofing-section',
        records: ['dmarc', 'spf', 'dkim']
    },

    interception: {
        card: '#interception-section',
        records: ['tls', 'mta']
    },

    infection: {
        card: '#infection-section',
        records: ['infection']
    }
};


/* HELPER FUNCTIONS */
// Update text content

const updateText = (id, value) => {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value ?? '--';
    }

};


// Update record status

const updateStatus = (id, message, status = '') => {

    const element = document.getElementById(id);

    if (!element) return;

    element.textContent = message;

    element.className = 'record-status';

    if (status) {
        element.classList.add(status);
    }

};


// Display DNS record values

const displayRecord = (id, record) => {

    if (Array.isArray(record)) {
        record = record.join('\n');
    }

    if (record && typeof record === 'object') {
        record = JSON.stringify(record);
    }

    updateText(id, record || 'No record found.');

};


// Display analysis message

const showMessage = (message, type) => {

    analysisMessage.textContent = message;

    analysisMessage.className = `analysis-message is-${type}`;

};


// Validate domain

const validateDomain = (domain) => {

    try {

        const url = new URL(`https://${domain}`);

        return (
            url.hostname === domain &&
            domain.includes('.') &&
            !domain.includes(' ')
        );

    } catch {

        return false;

    }

};

// SAVE DOMAIN IN LOCAL STORAGE
const saveDomain = (domain) => {
    localStorage.setItem('selectedDomain', domain);
};

// Reset before starting a new analysis.

const resetSection = (section) => {

    const sectionElement = document.querySelector(section.card);

    if (!sectionElement) return;

    sectionElement.querySelectorAll('.record-status').forEach((status) => {

        status.textContent = 'Checking...';

        status.className = 'record-status status-placeholder';

    });

    sectionElement.querySelectorAll('.record-detail strong').forEach((detail) => {

        detail.textContent = '--';

    });

    sectionElement.querySelectorAll('.record-value code').forEach((record) => {

        record.textContent = 'Checking DNS records...';

    });

};


// Display an error in a specific section of the page

const displaySectionError = (section, message) => {

    const sectionElement = document.querySelector(section.card);

    if (!sectionElement) return;

    sectionElement.querySelectorAll('.record-status').forEach((status) => {

        status.textContent = 'Check failed';

        status.className = 'record-status status-high';

    });

    sectionElement.querySelectorAll('.record-value code').forEach((record) => {

        record.textContent = message;

    });

};


/* SPOOFING */
// Display DMARC, SPF and DKIM results

const displaySpoofing = (data) => {

    const { dmarc = {}, spf = {}, dkim = {} } = data;


    // DMARC

    updateStatus(
        'dmarc-status',
        dmarc.found ? 'Record published' : 'Not found'
    );

    updateText('dmarc-policy', dmarc.policy || 'Not specified');

    updateText(
        'dmarc-enforcement',
        dmarc.enforcement || '--'
    );

    updateText(
        'dmarc-reporting',
        dmarc.rua || 'Not specified'
    );

    updateText(
        'dmarc-failure',
        dmarc.ruf || 'Not specified'
    );

    displayRecord('dmarc-record', dmarc.record);


    // SPF

    updateStatus(
        'spf-status',
        spf.found ? 'Record published' : 'Not found'
    );

    updateText(
        'spf-lookups',
        spf.lookups ?? '--'
    );

    updateText(
        'spf-policy',
        spf.allMechanism || '--'
    );

    updateText(
        'spf-mechanisms',
        Array.isArray(spf.mechanisms)
            ? spf.mechanisms.join(', ')
            : spf.mechanisms || '--'
    );

    displayRecord('spf-record', spf.record);


    // DKIM

    const keys = dkim.keysFound || [];

    updateStatus(
        'dkim-status',
        keys.length > 0 ? 'Keys discovered' : 'No known keys'
    );

    updateText(
        'dkim-keys',
        keys.length
    );

    updateText(
        'dkim-strength',
        dkim.strength || '--'
    );

    displayRecord(
        'dkim-record',
        dkim.records || dkim.record
    );

};


/* INTERCEPTION */
// Display TLS-RPT and MTA-STS results..

const displayInterception = (data) => {

    const { tlsRpt = {}, mtaSts = {} } = data;


    // TLS-RPT

    updateStatus(
        'tls-status',
        tlsRpt.found ? 'Record published' : 'Not found'
    );

    updateText(
        'tls-reporting',
        tlsRpt.rua || 'Not specified'
    );

    displayRecord('tls-record', tlsRpt.record);


    // MTA-STS

    updateStatus(
        'mta-status',
        mtaSts.found ? 'Record published' : 'Not found'
    );

    updateText(
        'mta-mode',
        mtaSts.mode || '--'
    );

    updateText(
        'mta-age',
        mtaSts.maxAge ?? '--'
    );

    updateText(
        'mta-version',
        mtaSts.version || '--'
    );

    displayRecord(
        'mta-record',
        mtaSts.record
    );

};


/* INFECTION */
// Display malware scan results...

const displayInfection = (data) => {

    updateText('infection-status', data.status);
    updateText('infection-scan-status', data.scanStatus);
    updateText('infection-threats', data.threats);
    updateText('infection-date', data.scannedAt);
    updateText('infection-details', data.details);

};

/* SECURITY CHECKS: */


const runCheck = async (checkFunction, displayFunction, section) => {

    try {

        const result = await checkFunction();

        displayFunction(result);

    } catch (error) {

        console.error(`${section} analysis failed:`, error);

        displaySectionError(
            sections[section],
            error.message || 'Unable to complete this security check.'
        );

        throw error;

    }

};


/* FORM */

// Analyze the domain when the form is submitted:

domainForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const domain = domainInput.value.trim().toLowerCase();


    // Validate if domain is valid

    if (!validateDomain(domain)) {

        showMessage('Please enter a valid domain name.', 'error');

        domainInput.focus();

        return;

    }

    saveDomain(domain);

    // Update
    submitButton.disabled = true;

    submitButton.textContent = 'Analyzing...';

    showMessage(
        `Analyzing security configuration for ${domain}...`,
        'loading'
    );


    // Reset]

    Object.values(sections).forEach(resetSection);


    // Run security checks 

    const results = await Promise.allSettled([

        runCheck(
            () => checkSpoofing(domain),
            displaySpoofing,
            'spoofing'
        ),

        runCheck(
            () => checkInterception(domain),
            displayInterception,
            'interception'
        ),

        runCheck(
            () => checkInfection(domain),
            displayInfection,
            'infection'
        )

    ]);


    // Checker

    const successfulChecks = results.filter(
        result => result.status === 'fulfilled'
    ).length;


    // Display final..

    if (successfulChecks === results.length) {

        showMessage(
            `Analysis completed for ${domain}.`,
            'success'
        );

    } else {

        showMessage(
            `${successfulChecks} of ${results.length} security checks completed successfully. Review the sections for errors.`,
            'error'
        );

    }


    // Restore button.

    submitButton.disabled = false;
    submitButton.textContent = 'Analyze Domain';

});


