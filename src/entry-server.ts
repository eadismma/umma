import { createSSRApp } from 'vue';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { renderToString } from 'vue/server-renderer';
import App from './App.vue';
import { routes } from './router/routes';
import { useCatalogStore, type CatalogSnapshot } from './stores/catalog';
import { getPageSeo, renderHead } from './seo';

export { SITE_URL } from './seo';

export async function render(url: string, snapshot?: CatalogSnapshot) {
  const app = createSSRApp(App);
  const pinia = createPinia();
  const router = createRouter({ history: createMemoryHistory(), routes });
  app.use(pinia);
  app.use(router);
  const catalog = useCatalogStore(pinia);
  if (snapshot) catalog.applySnapshot(snapshot);
  await router.push(url);
  await router.isReady();
  const route = router.currentRoute.value;
  const course = catalog.getCourseBySlug(String(route.params.slug || ''));
  const html = await renderToString(app);
  const head = renderHead(getPageSeo(String(route.name), route.path, course, catalog.settings));
  return { html, head, slugs: catalog.publishedCourses.map((c) => c.slug) };
}
