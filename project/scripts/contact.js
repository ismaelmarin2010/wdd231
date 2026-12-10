
/* CONTACT FORM */

// Set the timestamp when the form is loaded

const contactForm = document.querySelector(".contact-form");

if (contactForm) {

    const timestampField = document.querySelector("#timestamp");

    if (timestampField) {
        timestampField.value = new Date().toISOString();
    }

}


/* THANK YOU PAGE */

const contactDetails = document.querySelector("#contact-details");

if (contactDetails) {

    const params = new URLSearchParams(window.location.search);

    // Get the submitted information

    const firstName = params.get("first-name") || "";
    const lastName = params.get("last-name") || "";
    const businessRole = params.get("business-role") || "";
    const email = params.get("email") || "";
    const phone = params.get("phone") || "";
    const companyName = params.get("company-name") || "";
    const timestamp = params.get("timestamp") || "";

    // Display the person's name

    const contactName = document.querySelector("#contact-name");

    if (contactName) {
        contactName.textContent = `${firstName} ${lastName}`.trim() || "Visitor";
    }

    // Get and format the timestamp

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

    // Display the collected information

    const details = [
        ["First Name", firstName],
        ["Last Name", lastName],
        ["Role in the Business", businessRole],
        ["Email Address", email],
        ["Phone", phone],
        ["Company Name", companyName],
        ["Submission Date", formattedDate]
    ];

    details.forEach(([label, value]) => {

        const paragraph = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;

        const span = document.createElement("span");
        span.textContent = value || "Not provided";

        paragraph.appendChild(strong);
        paragraph.appendChild(span);

        contactDetails.appendChild(paragraph);

    });

}
