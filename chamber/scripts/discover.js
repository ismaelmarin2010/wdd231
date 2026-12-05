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
        portrait.setAttribute('loading', 'lazy');
        portrait.setAttribute('width', '300');
        portrait.setAttribute('height', '200');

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