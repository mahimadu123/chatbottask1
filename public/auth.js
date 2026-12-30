const API_BASE_URL = 'http://localhost:3000/api/auth';

const messageEl = document.getElementById('message');

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.className = isError ? 'status-message error' : 'status-message success';
}

// Handle Sign Up
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userData = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      password: document.getElementById('password').value
    };

    try {
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || 'Signup failed. Please try again.', true);
        return;
      }

      showMessage('Account created successfully! Redirecting to login...', false);
      signupForm.reset();
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
    } catch (error) {
      console.error('Signup Error:', error);
      showMessage('Unable to connect to the server.', true);
    }
  });
}

// Handle Login (Email or Phone Number)
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const loginData = {
      identifier: document.getElementById('identifier').value.trim(),
      password: document.getElementById('password').value
    };

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || 'Invalid credentials.', true);
        return;
      }

      // Save JWT token for authenticated chat requests
      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      showMessage('Login successful! Redirecting...', false);
      loginForm.reset();
      // Update redirect target once your main chat page is built
      // window.location.href = 'chat.html';
    } catch (error) {
      console.error('Login Error:', error);
      showMessage('Unable to connect to the server.', true);
    }
  });
}