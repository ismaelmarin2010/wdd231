import { checkSpoofing } from './modules/spoofing-checker.mjs';
import { checkInterception } from './modules/interception-checker.mjs';
import { checkInfection } from './modules/infection-checker.mjs';
import {
    calculateSpoofingRisk,
    calculateInterceptionRisk,
    calculateInfectionRisk,
    calculateTotalScore
} from './modules/risk-calculator.mjs';


// Domain form

const domainForm = document.querySelector('#domain-form');
const domainInput = document.querySelector('#domain-input');
const analysisMessage = document.querySelector('#analysis-message');
const submitButton = domainForm.querySelector('button');


// Score elements

const scoreElements = {
    general: {
        score: '#general-score',
        risk: '#general-risk'
    },

    spoofing: {
        score: '#spoofing-score',
        risk: '#spoofing-risk'
    },

    interception: {
        score: '#interception-score',
        risk: '#interception-risk'
    },

    infection: {
        score: '#infection-score',
        risk: '#infection-risk'
    }
};


/* HELPER FUNCTIONS */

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


// Save domain in local storage

const saveDomain = (domain) => {

    localStorage.setItem('selectedDomain', domain);

};


// Display analysis message

const showMessage = (message, type) => {

    analysisMessage.textContent = message;

    analysisMessage.className = `analysis-message is-${type}`;

};


// Display score

const displayScore = (id, value) => {

    const element = document.querySelector(id);

    if (!element) return;

    const score = element.querySelector('span');

    if (score) {
        score.textContent = value;
    }

    element.classList.remove('score-placeholder');

};


// Display risk level

const displayRisk = (id, risk) => {

    const element = document.querySelector(id);

    if (!element) return;

    const card = element.closest('.score-card');


    card.classList.remove(
        'risk-high',
        'risk-medium',
        'risk-low'
    );

    element.classList.remove(
        'risk-high',
        'risk-medium',
        'risk-low'
    );

    if (!risk) {

        element.textContent = '--';

        return;

    }

    element.textContent = `${risk.toUpperCase()} RISK`;

    card.classList.add(`risk-${risk}`);

    element.classList.add(`risk-${risk}`);

};


// Display all four cards.

const displayResults = (risks, totalScore) => {

    // TOTAL

    displayScore(
        scoreElements.general.score,
        totalScore
    );


    // TOTAL

    const generalRisk = document.querySelector(
        scoreElements.general.risk
    );

    generalRisk.textContent = 'Weighted security score';


    // SPOOFING

    displayRisk(
        scoreElements.spoofing.risk,
        risks.spoofing
    );

    // INTERCEPTION

    displayRisk(
        scoreElements.interception.risk,
        risks.interception
    );

    // INFECTION

    displayRisk(
        scoreElements.infection.risk,
        risks.infection
    );

};


// Reset cards before starting a new analysis

const resetCards = () => {

    Object.values(scoreElements).forEach((element) => {

        const scoreElement = document.querySelector(element.score);

        if (scoreElement) {

            const score = scoreElement.querySelector('span');

            if (score) {
                score.textContent = '--';
            }

            scoreElement.classList.add('score-placeholder');

            const card = scoreElement.closest('.score-card');

            if (card) {
                card.classList.remove(
                    'risk-high',
                    'risk-medium',
                    'risk-low'
                );
            }

        }

        const riskElement = document.querySelector(element.risk);

        if (riskElement) {
            riskElement.textContent = '--';
            riskElement.classList.remove(
                'risk-high',
                'risk-medium',
                'risk-low'
            );
        }

    });

};


/* SECURITY CHECKS */

const runCheck = async (checkFunction, domain, section) => {

    try {

        return await checkFunction(domain);

    } catch (error) {

        console.error(`${section} check failed:`, error);

        return null;

    }

};


/* FORM */


domainForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const domain = domainInput.value.trim().toLowerCase();


    // Validate domain
    if (!validateDomain(domain)) {

        showMessage(
            'Please enter a valid domain name.',
            'error'
        );

        domainInput.focus();

        return;

    }

    saveDomain(domain);


    // Update form

    submitButton.disabled = true;

    submitButton.textContent = 'Analyzing...';

    showMessage(
        `Analyzing security configuration for ${domain}...`,
        'loading'
    );


    // Reset previous results

    resetCards();


    const [spoofingData, interceptionData, infectionData] =
        await Promise.all([

            runCheck(
                checkSpoofing,
                domain,
                'Spoofing'
            ),

            runCheck(
                checkInterception,
                domain,
                'Interception'
            ),

            runCheck(
                checkInfection,
                domain,
                'Infection'
            )

        ]);


    // Calculate individual risks

    const risks = {

        spoofing: spoofingData
            ? calculateSpoofingRisk(spoofingData)
            : null,

        interception: interceptionData
            ? calculateInterceptionRisk(interceptionData)
            : null,

        infection: infectionData
            ? calculateInfectionRisk(infectionData)
            : null

    };


    // Calculate total score

    const totalScore = calculateTotalScore(risks);


    // Display results

    displayResults(risks, totalScore);


    const successfulChecks = Object.values(risks)
        .filter(risk => risk !== null).length;


    // Display final message

    if (successfulChecks === 3) {

        showMessage(
            `Analysis completed for ${domain}.`,
            'success'
        );

    } else {

        showMessage(
            `${successfulChecks} of 3 security checks completed successfully. Unavailable checks were assigned 0 points.`,
            'error'
        );

    }


    // Restore submit button

    submitButton.disabled = false;

    submitButton.textContent = 'Get Score';

});
