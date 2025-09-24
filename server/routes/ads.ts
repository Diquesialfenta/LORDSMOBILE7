import { Router } from 'express';
import multer from 'multer';
import supabaseAdmin from '../supabase';
import { requireAdmin } from './admin';
import { v4 as uuidv4 } from 'uuid';

const upload = multer({ storage: multer.memoryStorage(), limits: { files: 20, fileSize: 10 * 1024 * 1024 } });
const router = Router();
const BUCKET = process.env.SUPABASE_BUCKET || 'ads-images';

// Create ad (protected) - accepts multipart/form-data
router.post('/', requireAdmin, upload.array('images', 20), async (req, res) => {
  try {
    const {
      title,
      description,
      power,
      realm,
      price,
      commission,
      category,
      treasures,
      heroes_11k,
      mythic_pieces,
      baron_jewels,
      p2p_heroes,
      army_jewels,
      guild_info,
      frame_event,
      vinculations
    } = req.body;

    // upload images
    const files = req.files as Express.Multer.File[] | undefined;
    const uploadedPaths: string[] = [];

    if (files && files.length) {
      for (const file of files) {
        const id = uuidv4();
        const ext = file.originalname.split('.').pop() || 'jpg';
        const path = `ads/${id}.${ext}`;
        const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, file.buffer, { upsert: false, contentType: file.mimetype });
        if (error) {
          console.error('Upload error', error);
          return res.status(500).json({ error: error.message });
        }
        uploadedPaths.push(path);
      }
    }

    const ad = {
      title,
      description,
      power: power ? Number(power) : null,
      realm,
      price: price ? Number(price) : null,
      commission,
      category,
      treasures: treasures ? JSON.parse(treasures) : null,
      heroes_11k: heroes_11k ? Number(heroes_11k) : null,
      mythic_pieces: mythic_pieces ? Number(mythic_pieces) : null,
      baron_jewels: baron_jewels ? Number(baron_jewels) : null,
      p2p_heroes: p2p_heroes ? Number(p2p_heroes) : null,
      army_jewels: army_jewels ? Number(army_jewels) : null,
      guild_info: guild_info ? JSON.parse(guild_info) : null,
      frame_event,
      vinculations: vinculations ? (Array.isArray(vinculations) ? vinculations : JSON.parse(vinculations)) : null,
      images: uploadedPaths,
      created_by: req.admin?.id || null
    };

    const { data, error } = await supabaseAdmin.from('ads').insert([ad]).select('*').single();
    if (error) {
      console.error('Insert ad error', error);
      return res.status(500).json({ error: error.message });
    }

    return res.json({ ok: true, ad: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Delete ad
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { data: ad, error: fetchErr } = await supabaseAdmin.from('ads').select('*').eq('id', id).maybeSingle();
    if (fetchErr) return res.status(500).json({ error: fetchErr.message });
    if (!ad) return res.status(404).json({ error: 'Ad not found' });

    // delete images
    if (ad.images && Array.isArray(ad.images)) {
      for (const path of ad.images) {
        await supabaseAdmin.storage.from(BUCKET).remove([path]).catch(() => {});
      }
    }

    const { error } = await supabaseAdmin.from('ads').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Helper: convert storage paths to signed URLs (1 day)
async function signedUrlsForImages(paths: string[] | null) {
  if (!paths || !paths.length) return [] as string[];
  const urls: string[] = [];
  for (const p of paths) {
    try {
      const { data } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(p, 60 * 60 * 24);
      if (data && data.signedURL) urls.push(data.signedURL);
    } catch (e) {
      // fallback to public url
      urls.push(`${process.env.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${p}`);
    }
  }
  return urls;
}

// List ads (public)
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('ads').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    const ads = await Promise.all((data || []).map(async (ad: any) => ({
      ...ad,
      images: await signedUrlsForImages(ad.images || [])
    })));
    return res.json({ ads });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get ad
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { data, error } = await supabaseAdmin.from('ads').select('*').eq('id', id).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Not found' });
    data.images = await signedUrlsForImages(data.images || []);
    return res.json({ ad: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
