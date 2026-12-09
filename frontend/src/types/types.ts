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
