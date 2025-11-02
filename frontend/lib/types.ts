export interface User {
  id: number;
  email: string;
  name: string;
  age?: number;
  bio?: string;
  red_flag: string;
  picture?: string;
  photos?: string[];
  badge?: string;
  created_at: string;
  liked_you?: boolean; // True if this user already liked you
}

export interface Token {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SwipeData {
  swiped_id: number;
  direction: boolean;
}

export interface Match {
  id: number;
  user1_id: number;
  user2_id: number;
  created_at: string;
  user1?: User;
  user2?: User;
}

export interface Message {
  id: number;
  match_id: number;
  sender_id: number;
  content: string;
  read: boolean;
  created_at: string;
  sender?: User;
}
