export interface Investor {
  id: string;
  name: string;
  username: string;
  strategy: 'growth' | 'value';
  bio: string;
}