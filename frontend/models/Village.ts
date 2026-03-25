export type Village = {
  _id?: string;
  name: string;
  description: string;
  mainCrops: string[];
  lifestyle: string;
  nearbyAttractions: string[];
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
};
