export type UserContext = {
  clerkUserId: string;
  email: string;
  phone_number?: string,
  name: string;
  role: 'user' | 'admin';
  isAdmin?: boolean
};
