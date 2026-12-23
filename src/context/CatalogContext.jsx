import { useCallback, useEffect, useState } from 'react';
import { CatalogContext } from './catalogContextInstance';
import {
  fetchAllPaginated,
  getCategoriesApi,
  getFaqsApi,
  getTemplatesApi,
  getTipsApi,
  normalizeApiTemplate,
} from '../lib/authApi';

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCatalog = useCallback(async () => {
    const [rawCats, rawTpls, rawFaqs, rawTips] = await Promise.all([
      fetchAllPaginated(getCategoriesApi, { isActive: true }).catch(() => []),
      fetchAllPaginated(getTemplatesApi, { isActive: true }).catch(() => []),
      fetchAllPaginated(getFaqsApi, { published: true }).catch(() => []),
      fetchAllPaginated(getTipsApi, { isActive: true }).catch(() => []),
    ]);

    return {
      categories: rawCats,
      templates: rawTpls.map(normalizeApiTemplate).filter(Boolean),
      faqs: rawFaqs.map((f) => ({ ...f, q: f.question, a: f.answer })),
      tips: rawTips,
    };
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const next = await loadCatalog();
      setCategories(next.categories);
      setTemplates(next.templates);
      setFaqs(next.faqs);
      setTips(next.tips);
    } finally {
      setLoading(false);
    }
  }, [loadCatalog]);

  useEffect(() => {
    let active = true;
    loadCatalog()
      .then((next) => {
        if (!active) return;
        setCategories(next.categories);
        setTemplates(next.templates);
        setFaqs(next.faqs);
        setTips(next.tips);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadCatalog]);

  return (
    <CatalogContext.Provider value={{ categories, templates, faqs, tips, loading, refreshCatalog }}>
      {children}
    </CatalogContext.Provider>
  );
}
