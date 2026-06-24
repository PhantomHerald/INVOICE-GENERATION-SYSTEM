export const SERVICE_CATEGORIES = [
  'Software Development',
  'Graphic Design',
  'Brand Design & Development',
  'Logo Design',
  'Flyer/Banner Design',
  'Motion Design (Video Animation)',
  'Website & Web App Development',
  'UI/UX Design',
  'Mobile App Design',
  'Systems Design',
  'IT Services',
  'Event Planning',
  'Other',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];
