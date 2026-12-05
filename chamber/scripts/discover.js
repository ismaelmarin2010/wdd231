import places from "../data/locations.mjs";

// CARDS

// const named "cards" selects the HTML div element with an id value of "discover-layout".
const cards = document.querySelector('#discover-layout');

const displayLocations = (places) => {
    places.forEach((place, index) => {
        // Create elements to add to the div.discover-layout element
        const card = document.createElement('section'); // Create the card
        const locationName = document.createElement('h2'); // Location name
        const figure = document.createElement('figure'); // Image container
        const portrait = document.createElement('img'); // Location image
        const address = document.createElement('address'); // Location address
        const description = document.createElement('p'); // Location description
        const button = document.createElement('button'); // Learn more button

        // Need to add classes to the tags for better CSS...
        card.classList.add('discover-card');
        card.classList.add(`card-${index + 1}`);
        figure.classList.add('discover-image');
        button.classList.add('button', 'button-full')

        // Build the card content
        locationName.textContent = place.name;
        address.textContent = `Find it at ${place.address}`;
        description.textContent = place.description;
        button.textContent = 'Learn More';

        // Build the image by setting all the relevant attributes
        portrait.setAttribute('src', place.image);
        portrait.setAttribute('alt', `View of ${place.name}`);
        portrait.setAttribute('width', '300');
        portrait.setAttribute('height', '200');
        portrait.setAttribute('fetchpriority', 'high');

        // Set loading priority for the first two images
        // if (index <= 2) {
        //     portrait.setAttribute('fetchpriority', 'high');
        // } else {
        //     portrait.setAttribute('loading', 'lazy');
        // }

        // Append the image to the figure element
        figure.appendChild(portrait);

        // Append the section(card) with the created elements
        card.appendChild(locationName);
        card.appendChild(figure);
        card.appendChild(address);
        card.appendChild(description);
        card.appendChild(button);

        cards.appendChild(card);
    });
};


// Display the locations
displayLocations(places);



// VISITOR MESSAGE

// Select the div element where the message will be displayed
const visitMessage = document.querySelector('#visit-message');

// Get the current date (ms)
const currentDate = Date.now();

// Get the last visit date from localStorage
const lastVisit = localStorage.getItem('lastVisit');

// Check if this is the first visit...
if (lastVisit === null) {
    visitMessage.textContent = 'Welcome! Let us know if you have any questions.';
} else {
    // Calculate how long from the previous visit
    const timeDifference = currentDate - Number(lastVisit);

    // Convert the time difference to days
    const daysBetweenVisits = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    // Display message depending on the time from visits
    if (daysBetweenVisits < 1) {
        visitMessage.textContent = 'Back so soon! Awesome!';
    } else if (daysBetweenVisits === 1) {
        visitMessage.textContent = 'You last visited 1 day ago.';
    } else {
        visitMessage.textContent = `You last visited ${daysBetweenVisits} days ago.`;
    }
}

// Store the current visit date in localStorage for the next visit:
localStorage.setItem('lastVisit', currentDate);