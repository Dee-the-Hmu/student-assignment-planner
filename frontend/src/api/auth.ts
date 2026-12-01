import { apiRequest } from "./client";

// Data sent when registering a new user
export type RegisterData = {
  sjsu_id: string;
  name: string;
  email: string;
  password: string;
};

// Data sent when logging in
export type LoginData = {
  email: string;
  password: string;
};

// User data returned by the backend
export type User = {
  id: number;
  sjsu_id: string;
  name: string;
  email: string;
};

// Login response returned by FastAPI
export type LoginResponse = {
  access_token: string;
  token_type: string;
};


// Calls POST /auth/register
export function registerUser(data: RegisterData) {
  return apiRequest<User>("/auth/register", {
    method: "POST",
    requiresAuth: false,
    body: JSON.stringify(data),
  });
}


// Calls POST /auth/login
export function loginUser(data: LoginData) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    requiresAuth: false,
    body: JSON.stringify(data),
  });
}


// Calls GET /auth/me using the saved JWT token
export function getCurrentUser() {
  return apiRequest<User>("/auth/me");
}


// JWT logout only requires deleting the saved token
export function logoutUser() {
  localStorage.removeItem("access_token");
}