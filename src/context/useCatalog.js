import { useContext } from 'react';
import { CatalogContext } from './catalogContextInstance';

export function useCatalog() {
  return useContext(CatalogContext);
}
