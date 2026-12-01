// Base URL of our FastAPI backend.
//
// import.meta.env.VITE_API_URL:
// Vite lets us read frontend environment variables through import.meta.env.
const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000";


// RequestInit is the built-in type for fetch() options: method, headers, body, etc.
//
// & combines RequestInit with our own option.
//
// ? means this property is optional.
type ApiOptions = RequestInit & {
  requiresAuth?: boolean;
};


// Reusable function for sending requests to our FastAPI backend.
//
// <T> is a generic:
// T represents the type we expect the backend to return.
//
// Example:
// apiRequest<User>("/auth/me")
// T = User
//
// Promise<T> means:
// this async function will eventually return data of type T.
export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {

  // Destructure values from options.
  //
  // requiresAuth = true:
  // protected request by default.
  //
  // headers:
  // get any headers the caller provided.
  //
  // ...requestOptions:
  // collect everything else such as method and body.
  const {
    requiresAuth = true,
    headers,
    ...requestOptions
  } = options;


  // Headers is a browser object used to build/manage HTTP headers.
  const requestHeaders = new Headers(headers);

  // Tell FastAPI that the request body is JSON.
  requestHeaders.set("Content-Type", "application/json");


  // Get the JWT access token that we previously saved
  // in the browser's localStorage.
  const token = localStorage.getItem("access_token");


  // If this endpoint requires authentication AND we have a JWT,
  // add it to the HTTP request header.
  //
  // FastAPI receives:
  // Authorization: Bearer <JWT>
  //
  // oauth2_scheme on our backend extracts this token.
  if (requiresAuth && token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }


  // fetch() sends the actual HTTP request to FastAPI.
  //
  // Example:
  // API_URL = http://localhost:8000
  // path = /auth/me
  //
  // Request goes to:
  // http://localhost:8000/auth/me
  const response = await fetch(`${API_URL}${path}`, {

    // Spread the caller's options here.
    // Example: method: "POST", body: ...
    ...requestOptions,

    // Use the headers we created above.
    headers: requestHeaders,
  });


  // response.ok is true when HTTP status is 200-299.
  //
  //
  // this runs when FastAPI returned an error
  if (!response.ok) {

    // Try to read FastAPI's error response as JSON.
    //
    // Example:
    // {"detail": "Invalid credentials"}
    //
    // If there is no JSON body, catch() gives us {} instead.
    const errorData = await response.json().catch(() => ({}));


    // Throw a frontend JavaScript error.
    //
    // is null or undefined.
    //
    // So use FastAPI's "detail" message if available.
    throw new Error(
      errorData.detail ?? "An API request failed",
    );
  }


  // HTTP 204 means the request succeeded,
  // but the backend intentionally returned no body.
  //
  // "as T" is a TypeScript type assertion:
  // treat this result as the expected return type.
  if (response.status === 204) {
    return undefined as T;
  }


  // Convert FastAPI's JSON response into JavaScript data
  // and return it to whoever called apiRequest().
  return response.json() as Promise<T>;
}