export interface User {
  _id: string;
  username: string;
  email: string;
}

// what register and login send back
export interface AuthResponse {
  token: string;
  user: User;
}

// a Project is shown as a "List" in the app
export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
}
