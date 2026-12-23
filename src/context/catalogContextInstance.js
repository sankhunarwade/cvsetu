import { createContext } from 'react';

export const CatalogContext = createContext({
  categories: [],
  templates: [],
  faqs: [],
  tips: [],
  loading: true,
  refreshCatalog: async () => {},
});
