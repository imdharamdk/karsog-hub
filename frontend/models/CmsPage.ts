export type CmsPageStatus = 'draft' | 'published';

export type CmsPage = {
  _id?: string;
  title: string;
  slug: string;
  summary?: string;
  content: string;
  heroImage?: string;
  status: CmsPageStatus;
  createdAt?: Date;
  updatedAt?: Date;
};
