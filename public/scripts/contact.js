/**
 * contact.js — Client-side form validation and AJAX submission
 */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var nameInput    = document.getElementById('contact-name');
  var emailInput   = document.getElementById('contact-email');
  var subjectInput = document.getElementById('contact-subject');
  var messageInput = document.getElementById('contact-message');
  var submitBtn    = document.getElementById('contact-submit-btn');
  var responseDiv  = document.getElementById('form-response');

  var nameError    = document.getElementById('name-error');
  var emailError   = document.getElementById('email-error');
  var subjectError = document.getElementById('subject-error');
  var messageError = document.getElementById('message-error');

  /* ---- Validation helpers ---- */
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function showError(inputEl, errorEl, message) {
    inputEl.classList.add('error');
    errorEl.textContent = message;
  }

  function clearError(inputEl, errorEl) {
    inputEl.classList.remove('error');
    errorEl.textContent = '';
  }

  function validateField(inputEl, errorEl) {
    var val = inputEl.value.trim();

    if (inputEl === emailInput) {
      if (!val) { showError(inputEl, errorEl, 'Email address is required.'); return false; }
      if (!validateEmail(val)) { showError(inputEl, errorEl, 'Please enter a valid email address.'); return false; }
    } else if (inputEl === messageInput) {
      if (!val) { showError(inputEl, errorEl, 'Message is required.'); return false; }
      if (val.length < 10) { showError(inputEl, errorEl, 'Message must be at least 10 characters.'); return false; }
    } else {
      if (!val) {
        var label = inputEl.closest('.form-group').querySelector('label').textContent.replace('*', '').trim();
        showError(inputEl, errorEl, label + ' is required.');
        return false;
      }
    }
    clearError(inputEl, errorEl);
    return true;
  }

  /* ---- Live validation on blur ---- */
  nameInput.addEventListener('blur',    function () { validateField(nameInput, nameError); });
  emailInput.addEventListener('blur',   function () { validateField(emailInput, emailError); });
  subjectInput.addEventListener('blur', function () { validateField(subjectInput, subjectError); });
  messageInput.addEventListener('blur', function () { validateField(messageInput, messageError); });

  /* ---- Form submission (AJAX) ---- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Validate all fields
    var valid =
      validateField(nameInput, nameError) &
      validateField(emailInput, emailError) &
      validateField(subjectInput, subjectError) &
      validateField(messageInput, messageError);

    if (!valid) return;

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').hidden = true;
    submitBtn.querySelector('.btn-loading').hidden = false;
    responseDiv.className = '';
    responseDiv.textContent = '';

    var formData = {
      name:    nameInput.value.trim(),
      email:   emailInput.value.trim(),
      subject: subjectInput.value.trim(),
      message: messageInput.value.trim()
    };

    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/contact', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

    xhr.onload = function () {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-text').hidden = false;
      submitBtn.querySelector('.btn-loading').hidden = true;

      try {
        var data = JSON.parse(xhr.responseText);
        if (data.success) {
          form.reset();
          responseDiv.className = 'success-msg';
          responseDiv.innerHTML = '<span aria-hidden="true">✅</span> <strong>Message sent!</strong> Thank you for contacting us. We\'ll be in touch soon.';
          responseDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          responseDiv.className = 'error-msg';
          responseDiv.innerHTML = '<span aria-hidden="true">⚠️</span> ' + (data.error || 'Something went wrong. Please try again.');
        }
      } catch (err) {
        responseDiv.className = 'error-msg';
        responseDiv.innerHTML = '<span aria-hidden="true">⚠️</span> Something went wrong. Please try again.';
      }
    };

    xhr.onerror = function () {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-text').hidden = false;
      submitBtn.querySelector('.btn-loading').hidden = true;
      responseDiv.className = 'error-msg';
      responseDiv.innerHTML = '<span aria-hidden="true">⚠️</span> Network error. Please check your connection.';
    };

    xhr.send(JSON.stringify(formData));
  });

}());
