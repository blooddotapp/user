import { apiGetJson } from '@/api/client';
import type { BannerItem } from '@/types/api';

export async function fetchBanners(): Promise<BannerItem[]> {
  return apiGetJson<BannerItem[]>('/banners');
}
