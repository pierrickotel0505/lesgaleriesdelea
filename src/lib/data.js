import site from '../data/site.json';

export const SITE_NAME = 'Les Galeries de Léa';
export const SITE_URL = 'https://lesgaleriesdelea.fr';
export const { photos, shoots, models, private: privateAlbums, tipeee, oldSite } = site;

export const photoBySlug = Object.fromEntries(photos.map((p) => [p.slug, p]));
export const shootBySlug = Object.fromEntries(shoots.map((s) => [s.slug, s]));
export const modelSlug = (name) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const thumb = (p) => `/img/thumb/${p.img}.webp`;
export const full = (p) => `/img/full/${p.img}.webp`;
export const photoUrl = (slug) => `/photo/${slug}/`;

export function describe(p) {
  if (p.desc) return p.desc;
  const who = p.models.length ? p.models.join(' et ') : 'Une silhouette';
  return `${who} dans le shooting « ${p.shoot} ». Photo éditoriale de mode, création IA des Galeries de Léa.`;
}

export const affLabel = (url) => {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    if (h.includes('amazon')) return 'Amazon';
    return h.split('.')[0].replace(/^./, (c) => c.toUpperCase());
  } catch { return 'la boutique'; }
};

import privatePhotosData from '../data/private_photos.json';
export const privatePhotos = privatePhotosData;
export const isMigrated = (slug) => Object.prototype.hasOwnProperty.call(privatePhotosData, slug);
