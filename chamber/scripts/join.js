// Set the timestamp when the form is loaded
const applicationForm = document.querySelector(".join-form");

if (applicationForm) {
    const timestampField = document.querySelector("#timestamp");
    timestampField.value = new Date().toISOString();
}


// Open the membership modal
const modalLinks = document.querySelectorAll(".modal-link");

modalLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const modalId = link.dataset.modal;
        const modal = document.getElementById(modalId);

        if (modal) {
            modal.showModal();
        }
    });
});


// Close the membership modal
const closeButtons = document.querySelectorAll(".close-modal");

closeButtons.forEach(button => {
    button.addEventListener("click", () => {
        const modal = button.closest("dialog");

        if (modal) {
            modal.close();
        }
    });
});




// Thank you page

const applicationDetails = document.querySelector("#application-details");

if (applicationDetails) {

    const params = new URLSearchParams(window.location.search);

    // Get the submitted information
    const firstName = params.get("first-name") || "";
    const lastName = params.get("last-name") || "";
    const email = params.get("email") || "";
    const phone = params.get("phone") || "";
    const businessName = params.get("business-name") || "";
    const timestamp = params.get("timestamp") || "";

    // Get and format the timestamp as in the footer
    let formattedDate = "Not available";

    if (timestamp) {
        const submittedDate = new Date(timestamp);

        if (!Number.isNaN(submittedDate.getTime())) {
            formattedDate = submittedDate.toLocaleString("en-US", {
                month: "2-digit",
                day: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }).replace(",", "");
        }
    }

    // Display the collected info
    const details = [
        ["First Name", firstName],
        ["Last Name", lastName],
        ["Email Address", email],
        ["Mobile Phone", phone],
        ["Business Name", businessName],
        ["Application Date", formattedDate]
    ];

    details.forEach(([label, value]) => {

        const paragraph = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;

        const span = document.createElement("span");
        span.textContent = value || "Not provided";

        paragraph.appendChild(strong);
        paragraph.appendChild(span);

        applicationDetails.appendChild(paragraph);
    });
}
