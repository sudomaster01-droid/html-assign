const FORM_KEY = "PUT_MY_KEY_HERE";

const form = document.querySelector("#contact-form");

if (form) {
    const nameField = form.querySelector("#visitor-name");
    const emailField = form.querySelector("#visitor-email");
    const messageField = form.querySelector("#visitor-message");
    const copyField = form.querySelector("#email-copy");
    const sendButton = form.querySelector(".send-button");
    const responseMessage = document.querySelector("#form-response");
    const fields = [nameField, emailField, messageField];

    function setFieldError(field, message) {
        const error = document.querySelector(`#${field.getAttribute("aria-describedby")}`);
        error.textContent = message;
        field.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateField(field) {
        const value = field.value.trim();
        let error = "";

        if (field === nameField && !value) {
            error = "Please enter your name.";
        } else if (field === emailField && !value) {
            error = "Please enter your email address.";
        } else if (field === emailField && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            error = "Please enter a valid email address, like name@example.com.";
        } else if (field === messageField && !value) {
            error = "Please type your message.";
        }

        setFieldError(field, error);
        return !error;
    }

    fields.forEach((field) => {
        field.addEventListener("input", () => {
            if (field.getAttribute("aria-invalid") === "true") {
                validateField(field);
            }
        });
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        responseMessage.hidden = true;
        responseMessage.textContent = "";

        const firstInvalidField = fields.find((field) => !validateField(field));
        if (firstInvalidField) {
            firstInvalidField.focus();
            return;
        }

        if (form.querySelector("#botcheck").checked) {
            return;
        }

        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        const formData = new FormData(form);
        formData.set("access_key", FORM_KEY);
        formData.set("from_name", nameField.value.trim());
        if (!formData.get("subject")) {
            formData.set("subject", "Contact form message");
        }
        if (copyField.checked) {
            formData.set("ccemail", emailField.value.trim());
        } else {
            formData.delete("ccemail");
        }

        try {
            if (FORM_KEY === "PUT_MY_KEY_HERE") {
                throw new Error("Add a Web3Forms access key before sending.");
            }

            const result = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData
            }).then((response) => {
                if (!response.ok) {
                    throw new Error("The form service returned an error.");
                }
                return response.json();
            });

            if (!result.success) {
                throw new Error("The form service did not accept the message.");
            }

            responseMessage.textContent = "Thank you. Your message has been sent.";
            responseMessage.hidden = false;
            form.reset();
            fields.forEach((field) => setFieldError(field, ""));
        } catch (error) {
            responseMessage.textContent = "Sorry, your message was not sent. Please check your internet connection and try again.";
            responseMessage.hidden = false;
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = "Send";
        }
    });
}
