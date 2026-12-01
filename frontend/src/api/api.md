# about

client.ts = a central helper for the frontend to communicate with our FastAPI backend
- instead of writing fetch() everywhere, the frontend can call "apiRequest("/endpoint-example")
- and remove duplicated API code from all the React components