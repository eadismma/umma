import { DONDZA_LOGO_URL } from './data/seedCatalog';
import type { Course, PlatformSettings } from './types/lms';

export const SITE_URL = 'https://dondzaeduc.vercel.app';
const SITE_NAME = 'Dondza Educacional';
// Acrescentar aqui os endereços reais dos perfis (Facebook, Instagram, LinkedIn).
const SOCIAL_PROFILES: string[] = [];

export interface PageSeo {
  title: string;
  description: string;
  path: string;
  index: boolean;
  image: string;
  jsonLd: object[];
}

function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

export function getPageSeo(
  routeName: string,
  path: string,
  course: Course | undefined,
  settings: PlatformSettings
): PageSeo {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: DONDZA_LOGO_URL,
    email: settings.supportEmail,
    telephone: `+${settings.whatsappNumber}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.officeAddress,
      addressLocality: 'Maputo',
      addressCountry: 'MZ'
    },
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {})
  };
  const page = (title: string, description: string, index = true): PageSeo => ({
    title,
    description,
    path,
    index,
    image: DONDZA_LOGO_URL,
    jsonLd: index ? [organization] : []
  });

  switch (routeName) {
    case 'home':
      return page(
        'Dondza Educacional | Cursos online em Moçambique',
        'Cursos online em Moçambique de Higiene e Segurança no Trabalho, Recursos Humanos e normas ISO, com certificado verificável.'
      );
    case 'catalog':
      return page(
        'Catálogo de cursos online | Dondza Educacional',
        'Veja os cursos da Dondza Educacional, os preços em meticais e as duas aulas gratuitas de cada curso.'
      );
    case 'course-detail': {
      if (!course) return page('Curso não encontrado | Dondza Educacional', 'Este curso não existe.', false);
      const seo = page(`${course.title} | Dondza`, clip(course.subtitle));
      seo.image = course.imageUrl || seo.image;
      seo.jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: course.title,
        description: course.description,
        url: `${SITE_URL}${path}`,
        inLanguage: 'pt-MZ',
        provider: { '@id': `${SITE_URL}/#organization` },
        offers: { '@type': 'Offer', price: course.priceMzn, priceCurrency: 'MZN', category: 'Paid' }
      });
      return seo;
    }
    case 'terms':
      return page(
        'Termos de utilização | Dondza Educacional',
        'Regras de contas, inscrições, acesso aos cursos e certificação na Dondza Educacional.'
      );
    case 'privacy':
      return page(
        'Política de privacidade | Dondza Educacional',
        'Que dados a Dondza Educacional recolhe, para que os usa e como os protege.'
      );
    case 'verify-certificate':
      return {
        ...page('Verificar certificado | Dondza Educacional', 'Confirme a autenticidade de um certificado Dondza pelo código.', path === '/verificar')
      };
    case 'not-found':
      return page('Página não encontrada | Dondza Educacional', 'A página que procura não existe.', false);
    default:
      return page('Área do estudante | Dondza Educacional', 'Área reservada da Dondza Educacional.', false);
  }
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderHead(seo: PageSeo): string {
  const url = `${SITE_URL}${seo.path}`;
  const meta = (attr: string, key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" data-seo>`;
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta('name', 'description', seo.description),
    meta('name', 'robots', seo.index ? 'index, follow' : 'noindex'),
    seo.index ? `<link rel="canonical" href="${escapeHtml(url)}" data-seo>` : '',
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', seo.title),
    meta('property', 'og:description', seo.description),
    seo.index ? meta('property', 'og:url', url) : '',
    meta('property', 'og:image', seo.image),
    ...seo.jsonLd.map(
      (d) => `<script type="application/ld+json" data-seo>${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`
    )
  ]
    .filter(Boolean)
    .join('\n  ');
}

export function applyHead(seo: PageSeo): void {
  document.head.querySelectorAll('[data-seo], title').forEach((el) => el.remove());
  document.head.insertAdjacentHTML('beforeend', renderHead(seo));
}
