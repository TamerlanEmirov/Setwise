
export type User = {
  id: string;
  clerkId: string;
  email: string | null;
  name: string | null;
  imageUrl: string | null;
  weightUnit: "KG" | "LB";
};

export type SyncUserResponse = {
  status: string;
  message: string;
  user: User;
};
