import { supabase } from './supabase';

export type AdStatus = 'pending' | 'approved' | 'rejected';
export type AdType = 'sale' | 'request' | 'rental';

export interface Ad {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  custom_category: string | null;
  price: number;
  location: string;
  phone: string;
  photos: string[];
  is_approved: boolean;
  is_vip: boolean;
  is_urgent: boolean;
  is_urgent_until?: string | null;
  status: AdStatus;
  rejection_note: string | null;
  created_at: string;
  type: AdType;
  supply_type: string | null;
  budget_range: string | null;
  has_operator: boolean | null;
  rental_period: string | null;
  equipment_type: string | null;
}

export interface AdWithProfile extends Ad {
  profiles: { name: string; phone: string } | null;
}
// custom_category is already inherited from Ad

const CATEGORIES = [
  'Taxıl və dənli bitkilər',
  'Meyvə və tərəvəz',
  'Heyvandarlıq',
  'Quşçuluq',
  'Süd məhsulları',
  'Kənd təsərrüfatı texnikası',
  'Gübrə və kimyəvi maddələr',
  'Torpaq və icarə',
  'Digər',
];

export { CATEGORIES };

const MAX_WIDTH = 1200;
const JPEG_QUALITY = 0.7;

// Compress + resize to max 1200px wide, encode as JPEG at 70% quality.
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > MAX_WIDTH ? MAX_WIDTH / bitmap.width : 1;
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
  return new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('Canvas toBlob failed'))), 'image/jpeg', JPEG_QUALITY)
  );
}

// Normalise any mobile image format and compress before upload.
async function normaliseImage(file: File): Promise<{ blob: Blob; ext: string; mime: string }> {
  const heicTypes = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];
  const nameExt = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isHeic = heicTypes.includes(file.type) || nameExt === 'heic' || nameExt === 'heif';

  // GIFs are not re-encoded (compression would lose animation)
  if (!isHeic && (file.type === 'image/gif' || nameExt === 'gif')) {
    return { blob: file, ext: 'gif', mime: 'image/gif' };
  }

  // All other formats: decode, resize to max 1200px, encode as JPEG at 70%
  const blob = await compressImage(file);
  return { blob, ext: 'jpg', mime: 'image/jpeg' };
}

export async function uploadPhoto(file: File, adId: string): Promise<string> {
  const MAX_MB = 10;
  if (file.size > MAX_MB * 1024 * 1024) {
    throw new Error(`Şəkil həcmi çox böyükdür (maks. ${MAX_MB} MB): ${file.name}`);
  }

  let blob: Blob, ext: string, mime: string;
  try {
    ({ blob, ext, mime } = await normaliseImage(file));
  } catch (normErr) {
    console.error('[uploadPhoto] normalise error:', normErr);
    // Fall back to uploading the original file unchanged
    blob = file;
    ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    mime = file.type || 'image/jpeg';
  }

  const path = `${adId}/${Date.now()}.${ext}`;
  console.log('[uploadPhoto] uploading', path, mime, blob.size, 'bytes');

  const { error } = await supabase.storage
    .from('ad-photos')
    .upload(path, blob, { contentType: mime, upsert: true });

  if (error) {
    console.error('[uploadPhoto] storage error:', error);
    throw new Error(`Şəkil yüklənmədi (${file.name}): ${error.message}`);
  }

  const { data } = supabase.storage.from('ad-photos').getPublicUrl(path);
  return data.publicUrl;
}

export async function getCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('name')
    .order('name');
  if (error) throw error;
  return (data ?? []).map((r) => r.name);
}

export async function adminAddCategory(name: string): Promise<void> {
  const { error } = await supabase.rpc('admin_add_category', { category_name: name });
  if (error) throw new Error(`Kateqoriya əlavə edilmədi: ${error.message}`);
}

export async function adminDeleteCategory(name: string): Promise<void> {
  const { error } = await supabase.rpc('admin_delete_category', { category_name: name });
  if (error) throw new Error(`Kateqoriya silinmədi: ${error.message}`);
}

export async function createAd(
  ad: Omit<Ad, 'id' | 'user_id' | 'is_approved' | 'is_vip' | 'created_at' | 'photos'>,
  photoFiles: File[],
  preUploadedUrls: string[] = [],
): Promise<Ad> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Autentifikasiya xətası: ${authError.message}`);
  if (!user) throw new Error('Daxil olmamısınız. Zəhmət olmasa hesabınıza girin.');

  const { data, error: insertError } = await supabase
    .from('ads')
    .insert({ ...ad, user_id: user.id, photos: [] })
    .select()
    .maybeSingle();
  if (insertError) {
    console.error('[createAd] insert error:', insertError);
    throw new Error(`Elan saxlanılmadı: ${insertError.message} (kod: ${insertError.code})`);
  }
  if (!data) throw new Error('Elan saxlanılmadı: serverdən cavab gəlmədi.');

  // Combine any pre-uploaded URLs with any remaining files to upload now
  let urls: string[] = [...preUploadedUrls];

  if (photoFiles.length > 0) {
    try {
      const newUrls = await Promise.all(photoFiles.map((f) => uploadPhoto(f, data.id)));
      urls = [...urls, ...newUrls];
    } catch (uploadErr) {
      console.error('[createAd] photo upload error:', uploadErr);
      throw new Error(`Şəkil yüklənmədi: ${uploadErr instanceof Error ? uploadErr.message : String(uploadErr)}`);
    }
  }

  if (urls.length > 0) {
    const { data: saved, error: rpcError } = await supabase.rpc('save_ad_photos', {
      ad_id: data.id,
      photo_urls: urls,
    });
    if (rpcError) {
      console.error('[createAd] save_ad_photos rpc error:', rpcError);
      throw new Error(`Şəkillər qeyd edilmədi: ${rpcError.message}`);
    }
    if (!saved) {
      throw new Error('Şəkillər qeyd edilmədi: sətir tapılmadı.');
    }
    data.photos = urls;
  }

  return data as Ad;
}

export async function getApprovedAds(): Promise<Ad[]> {
  const { data, error } = await supabase
    .from('ads')
    .select('*')
    .eq('status', 'approved')
    .order('is_vip', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Ad[];
}

export async function getMyAds(): Promise<Ad[]> {
  const { data, error } = await supabase
    .from('ads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Ad[];
}

export async function bumpMyAd(id: string): Promise<void> {
  const { data, error } = await supabase.rpc('bump_ad', { ad_id: id });
  if (error) throw new Error(`Qabağa çəkmə xətası: ${error.message}`);
  if (!data) throw new Error('Elan tapılmadı.');
}

export async function deleteMyAd(id: string): Promise<void> {
  const { data, error } = await supabase.rpc('user_delete_ad', { ad_id: id });
  if (error) throw new Error(`Silmə xətası: ${error.message}`);
  if (!data) throw new Error('Elan tapılmadı.');
}

export async function updateMyAd(
  id: string,
  fields: { title: string; description: string; category: string; price: number; location: string; phone: string }
): Promise<void> {
  const { data, error } = await supabase.rpc('user_update_ad', {
    ad_id: id,
    new_title: fields.title,
    new_description: fields.description,
    new_category: fields.category,
    new_price: fields.price,
    new_location: fields.location,
    new_phone: fields.phone,
  });
  if (error) throw new Error(`Yeniləmə xətası: ${error.message}`);
  if (!data) throw new Error('Elan tapılmadı.');
}

export async function adminBumpAd(id: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_bump_ad', { ad_id: id });
  if (error) throw new Error(`Qabağa çəkmə xətası: ${error.message}`);
  if (!data) throw new Error('Elan tapılmadı.');
}

// Admin functions — requires is_admin = true in profiles
export async function getAllAds(): Promise<AdWithProfile[]> {
  const { data, error } = await supabase
    .from('ads')
    .select('*, profiles(name, phone)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as AdWithProfile[];
}

export async function approveAd(id: string, approved: boolean): Promise<void> {
  const { data, error } = await supabase.rpc('admin_approve_ad', {
    ad_id: id,
    approved,
  });
  if (error) {
    console.error('[approveAd] rpc error:', error);
    throw new Error(`Təsdiqləmə xətası: ${error.message}`);
  }
  if (!data) throw new Error('Təsdiqləmə alınmadı: elan tapılmadı.');
}

export async function rejectAd(id: string, note?: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_reject_ad', {
    ad_id: id,
    note: note ?? null,
  });
  if (error) {
    console.error('[rejectAd] rpc error:', error);
    throw new Error(`Rədd etmə xətası: ${error.message}`);
  }
  if (!data) throw new Error('Rədd etmə alınmadı: elan tapılmadı.');
}

export async function toggleUrgent(id: string, urgent: boolean): Promise<void> {
  const { data, error } = await supabase.rpc('admin_toggle_urgent', {
    ad_id: id,
    urgent,
  });
  if (error) {
    console.error('[toggleUrgent] rpc error:', error);
    throw new Error(`Təcili xətası: ${error.message}`);
  }
  if (!data) throw new Error('Təcili dəyişdirilmədi: elan tapılmadı.');
}

export async function toggleVip(id: string, vip: boolean): Promise<void> {
  const { data, error } = await supabase.rpc('admin_toggle_vip', {
    ad_id: id,
    vip,
  });
  if (error) {
    console.error('[toggleVip] rpc error:', error);
    throw new Error(`VIP xətası: ${error.message}`);
  }
  if (!data) throw new Error('VIP dəyişdirilmədi: elan tapılmadı.');
}

export async function deleteAd(id: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_delete_ad', { ad_id: id });
  if (error) {
    console.error('[deleteAd] rpc error:', error);
    throw new Error(`Silmə xətası: ${error.message}`);
  }
  if (!data) throw new Error('Silmə alınmadı: elan tapılmadı.');
}

export async function getProfile(): Promise<{ name: string; phone: string; is_admin: boolean } | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('name, phone, is_admin')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertProfile(
  name: string,
  phone: string,
  extra?: { business_name?: string; voen?: string; address?: string },
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, name, phone, ...(extra ?? {}) });
  if (error) throw error;
}

// ── Finance ────────────────────────────────────────────────────────────────

export interface PricingConfig {
  vip_daily_price: number;
  announcement_bump_price: number;
  premium_subscription_monthly: number;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  service_type: string;
  description: string;
  created_at: string;
  user_name: string;
  user_phone: string;
}

export async function getPricingConfig(): Promise<PricingConfig> {
  const { data, error } = await supabase
    .from('pricing_config')
    .select('key, value');
  if (error) throw new Error(`Qiymət konfiqurasiyası yüklənmədi: ${error.message}`);
  const map: Record<string, number> = {};
  (data ?? []).forEach((r: { key: string; value: number }) => { map[r.key] = r.value; });
  return {
    vip_daily_price: map['vip_daily_price'] ?? 5,
    announcement_bump_price: map['announcement_bump_price'] ?? 2,
    premium_subscription_monthly: map['premium_subscription_monthly'] ?? 25,
  };
}

export async function savePricingConfig(key: string, value: number): Promise<void> {
  const { error } = await supabase.rpc('admin_set_pricing_config', {
    config_key: key,
    config_value: value,
  });
  if (error) throw new Error(`Qiymət saxlanılmadı: ${error.message}`);
}

export async function getAdminTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase.rpc('admin_get_transactions');
  if (error) throw new Error(`Əməliyyatlar yüklənmədi: ${error.message}`);
  return (data ?? []) as Transaction[];
}

export async function getUserBalance(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;
  const { data, error } = await supabase
    .from('profiles')
    .select('balance')
    .eq('id', user.id)
    .maybeSingle();
  if (error) return 0;
  return (data?.balance as number) ?? 0;
}

export async function topUpBalance(amount: number): Promise<number> {
  const { data, error } = await supabase.rpc('topup_balance', { amount });
  if (error) throw new Error(`Balans artırılmadı: ${error.message}`);
  return data as number;
}

export async function purchasePromotion(
  adId: string,
  type: 'vip' | 'bump',
  price: number,
): Promise<number> {
  const { data, error } = await supabase.rpc('purchase_promotion', {
    p_ad_id: adId,
    p_type: type,
    p_price: price,
  });
  if (error) throw new Error(error.message);
  return data as number;
}

export interface UserProfile {
  balance: number;
  is_premium: boolean;
  premium_until: string | null;
  is_admin: boolean;
  name: string | null;
  phone: string | null;
}

export async function getMyProfile(): Promise<UserProfile | null> {
  const { data, error } = await supabase.rpc('get_my_profile');
  if (error || !data || data.length === 0) return null;
  const row = data[0] as UserProfile;
  // Expire premium client-side if the server date has passed
  if (row.is_premium && row.premium_until && new Date(row.premium_until) < new Date()) {
    row.is_premium = false;
  }
  return row;
}

export async function purchaseSubscription(price: number): Promise<number> {
  const { data, error } = await supabase.rpc('purchase_subscription', { p_price: price });
  if (error) throw new Error(error.message);
  return data as number;
}
