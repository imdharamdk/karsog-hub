export type User = {
  _id?: string;
  uid: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  photoURL?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};
