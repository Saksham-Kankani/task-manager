// Client-side validation (the backend validates again - never trust the client)

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Please enter a valid email';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password });
  if (!name.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 100) errors.name = 'Name must be at most 100 characters';

  if (password && (password.length < 6 || password.length > 72)) {
    errors.password = 'Password must be 6-72 characters';
  } else if (password && !(/[A-Za-z]/.test(password) && /\d/.test(password))) {
    errors.password = 'Password must contain a letter and a number';
  }

  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateTask({ title, description }) {
  const errors = {};
  if (!title.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 200) errors.title = 'Title must be at most 200 characters';
  if (description.length > 2000) errors.description = 'Description must be at most 2000 characters';
  return errors;
}
