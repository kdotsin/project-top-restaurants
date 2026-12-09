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

export interface Note {
  _id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

// a Task is shown as a "Restaurant" in the app
export interface Task {
  _id: string;
  name: string;
  project: string;
  source: "manual" | "geoapify";
  placeId?: string;
  address?: string;
  lat?: number;
  lon?: number;
  rating?: number;
  notes: Note[];
  createdAt: string;
  updatedAt: string;
}

// one result from our /api/search route
export interface SearchResult {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lon: number;
  source: "geoapify";
}
