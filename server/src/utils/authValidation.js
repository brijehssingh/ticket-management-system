export function validateRegistration({ name, email, password }) {
  if (!name?.trim() || !email?.trim() || !password) {
    return "Name, email and password are required";
  }

  if (name.trim().length < 2) {
    return "Name must contain at least 2 characters";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) {
    return "Please enter a valid email address";
  }

  if (password.length < 6) {
    return "Password must contain at least 6 characters";
  }

  return null;
}
