document.addEventListener('DOMContentLoaded', () => {
    // Phone Validation Logic
    const countrySelect = document.getElementById('countryCode');
    const phoneInput = document.getElementById('phone');

    if (countrySelect && phoneInput) {
        // Function to get limit
        const getLimit = () => {
            const selectedOption = countrySelect.options[countrySelect.selectedIndex];
            return parseInt(selectedOption.getAttribute('data-limit') || 10);
        };

        // Update placeholder or logic on change
        countrySelect.addEventListener('change', () => {
            phoneInput.value = ''; // Clear input to avoid invalid state
            clearError('phone');
        });

        // Validation on Input
        phoneInput.addEventListener('input', (e) => {
            const limit = getLimit();
            // Remove non-numeric chars
            let value = e.target.value.replace(/\D/g, '');

            // Truncate to limit
            if (value.length > limit) {
                value = value.slice(0, limit);
            }

            e.target.value = value;

            // Clear error on valid input
            if (value.length > 0) {
                clearError('phone');
            }
        });
    }

    // Inline Form Validation
    const form = document.getElementById('enrollForm');
    const modal = document.getElementById('successModal');

    // Validation functions
    function showError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorSpan = document.getElementById(`${fieldId}-error`);

        if (field) {
            field.classList.add('error');
            if (field.closest('.phone-input-unified')) {
                field.closest('.phone-input-unified').classList.add('error');
            }
        }
        if (errorSpan) {
            errorSpan.textContent = message;
        }
    }

    function clearError(fieldId) {
        const field = document.getElementById(fieldId);
        const errorSpan = document.getElementById(`${fieldId}-error`);

        if (field) {
            field.classList.remove('error');
            if (field.closest('.phone-input-unified')) {
                field.closest('.phone-input-unified').classList.remove('error');
            }
        }
        if (errorSpan) {
            errorSpan.textContent = '';
        }
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validateField(field) {
        const value = field.value.trim();
        const fieldId = field.id;

        switch (fieldId) {
            case 'fullName':
                if (!value) {
                    showError(fieldId, 'Please enter your full name');
                    return false;
                } else if (value.length < 2) {
                    showError(fieldId, 'Name must be at least 2 characters');
                    return false;
                }
                clearError(fieldId);
                return true;

            case 'email':
                if (!value) {
                    showError(fieldId, 'Please enter your email address');
                    return false;
                } else if (!validateEmail(value)) {
                    showError(fieldId, 'Please enter a valid email address');
                    return false;
                }
                clearError(fieldId);
                return true;

            case 'phone':
                if (!value) {
                    showError(fieldId, 'Please enter your phone number');
                    return false;
                } else if (value.length < 6) {
                    showError(fieldId, 'Please enter a valid phone number');
                    return false;
                }
                clearError(fieldId);
                return true;

            case 'linkedin':
                // LinkedIn is optional, but if provided, validate URL format
                if (value && !value.includes('linkedin.com')) {
                    showError(fieldId, 'Please enter a valid LinkedIn URL');
                    return false;
                }
                clearError(fieldId);
                return true;

            default:
                return true;
        }
    }

    // Add blur validation to required fields
    const requiredFields = ['fullName', 'email', 'phone'];
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => {
                if (field.classList.contains('error')) {
                    validateField(field);
                }
            });
        }
    });

    // LinkedIn field validation
    const linkedinField = document.getElementById('linkedin');
    if (linkedinField) {
        linkedinField.addEventListener('blur', () => validateField(linkedinField));
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Validate all fields
            let isValid = true;
            requiredFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                if (field && !validateField(field)) {
                    isValid = false;
                }
            });

            // Also validate linkedin if it has a value
            if (linkedinField && linkedinField.value.trim()) {
                if (!validateField(linkedinField)) {
                    isValid = false;
                }
            }

            if (!isValid) {
                // Focus first error field
                const firstError = form.querySelector('.error');
                if (firstError) {
                    firstError.focus();
                }
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;

            // Show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Securing...';

            try {
                const formData = new FormData(form);
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    // Show success modal
                    openModal();
                    form.reset();
                    // Clear any remaining errors
                    requiredFields.forEach(fieldId => clearError(fieldId));
                    clearError('linkedin');
                } else {
                    // Show user-friendly error
                    showSubmissionError('Something went wrong. Please try again or contact us directly.');
                }
            } catch (error) {
                showSubmissionError('Connection error. Please check your internet and try again.');
            } finally {
                // Reset button state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }
        });
    }

    // Show submission error banner
    function showSubmissionError(message) {
        // Check if error banner already exists
        let errorBanner = document.querySelector('.form-submission-error');
        if (!errorBanner) {
            errorBanner = document.createElement('div');
            errorBanner.className = 'form-submission-error';
            form.insertBefore(errorBanner, form.firstChild);
        }
        errorBanner.textContent = message;
        errorBanner.style.display = 'block';

        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorBanner.style.display = 'none';
        }, 5000);
    }
});

// Modal Functions
function openModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'flex';
        // Small delay to allow display:flex to apply before adding opacity class for transition
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }
}

function closeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300); // Wait for transition
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('successModal');
    if (e.target === modal) {
        closeModal();
    }
});
