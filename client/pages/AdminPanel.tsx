import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export default function AdminPanel(){
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    const t = async () => {
      try {
        setLoading(true);
        const res = await apiFetch('/ads');
        setAds(res.ads || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    t();
  }, []);

  if (!localStorage.getItem('admin_token')){
    nav('/admin/login');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create New Ad</CardTitle>
            </CardHeader>
            <CardContent>
              <AdForm onCreated={(ad) => setAds(prev => [ad, ...prev])} />
            </CardContent>
          </Card>

          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-3">Existing Ads</h2>
            <div className="space-y-4">
              {ads.map(a => (
                <Card key={a.id} className="p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="text-sm text-muted-foreground">{a.price ? `$${a.price}` : '—'}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={async () => {
                        if (!confirm('Delete this ad?')) return;
                        try {
                          await apiFetch(`//ads/${a.id}`, { method: 'DELETE' });
                          setAds(prev => prev.filter(x => x.id !== a.id));
                        } catch(e){ alert('Delete failed'); }
                      }}>Delete</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Admin Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">Logged as: <strong>{localStorage.getItem('admin_email') || 'admin'}</strong></div>
              <div className="mt-3">
                <Button onClick={() => { localStorage.removeItem('admin_token'); localStorage.removeItem('admin_email'); nav('/admin/login'); }}>Logout</Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function AdForm({ onCreated }: { onCreated?: (ad: any) => void }){
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [power,setPower] = useState('');
  const [realm,setRealm] = useState('');
  const [price,setPrice] = useState('');
  const [commission,setCommission] = useState('');
  const [category,setCategory] = useState('');
  const [treasures,setTreasures] = useState('');
  const [heroes11k,setHeroes11k] = useState('');
  const [mythicPieces,setMythicPieces] = useState('');
  const [baronJewels,setBaronJewels] = useState('');
  const [p2pHeroes,setP2PHeroes] = useState('');
  const [armyJewels,setArmyJewels] = useState('');
  const [guildRealm,setGuildRealm] = useState('');
  const [frameEvent,setFrameEvent] = useState('');
  const [vinculations,setVinculations] = useState<string[]>([]);
  const [images,setImages] = useState<File[]>([]);
  const [submitting,setSubmitting] = useState(false);

  const toggleVinc = (name: string) => {
    setVinculations(prev => prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]);
  };

  const submit = async (e: any) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('power', power);
      fd.append('realm', realm);
      fd.append('price', price);
      fd.append('commission', commission);
      fd.append('category', category);

      // details
      fd.append('treasures', JSON.stringify({ raw: treasures }));
      fd.append('heroes_11k', heroes11k);
      fd.append('mythic_pieces', mythicPieces);
      fd.append('baron_jewels', baronJewels);
      fd.append('p2p_heroes', p2pHeroes);
      fd.append('army_jewels', armyJewels);

      // guild info
      fd.append('guild_info', JSON.stringify({ realm: guildRealm }));
      fd.append('frame_event', frameEvent);

      // vinculations
      fd.append('vinculations', JSON.stringify(vinculations));

      if (images.length) images.forEach(f => fd.append('images', f, f.name));

      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/ads', { method: 'POST', body: fd, headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      const body = await res.json();
      if (!res.ok) throw body;
      onCreated?.(body.ad);
      alert('Ad created');
      // reset
      setTitle(''); setDescription(''); setPower(''); setRealm(''); setPrice(''); setCommission(''); setCategory(''); setImages([]);
      setTreasures(''); setHeroes11k(''); setMythicPieces(''); setBaronJewels(''); setP2PHeroes(''); setArmyJewels(''); setGuildRealm(''); setFrameEvent(''); setVinculations([]);
    } catch (err:any){
      alert(err?.error || 'Create failed');
    } finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="text-sm">Título del Anuncio *</label>
        <Input value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="text-sm">Descripción *</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full rounded-md border p-2 bg-background text-foreground" rows={5} />
        <div className="text-xs text-muted-foreground">Aviso: No incluyas datos personales, nombres de cuentas, gremios o información de contacto.</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Poder (M)</label>
          <Input value={power} onChange={e => setPower(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Reino</label>
          <Input value={realm} onChange={e => setRealm(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Precio (USD) *</label>
          <Input value={price} onChange={e => setPrice(e.target.value)} required />
        </div>
        <div>
          <label className="text-sm">Comisión</label>
          <Input value={commission} onChange={e => setCommission(e.target.value)} placeholder="Incluida o + MM" />
        </div>
      </div>

      <div>
        <label className="text-sm">Categoría</label>
        <Select value={category} onValueChange={(v) => setCategory(v)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecciona una categoría" />
          </SelectTrigger>
          <SelectContent>
            {[
              'Emperor','Full Champ','Semi Champ','Low Might','Full Mythic','Semi RL','Rally Trap','Filler T5','Filler T4','Hyper','Guild'
            ].map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Tesoros e Ítems Especiales (descripción)</label>
          <Input value={treasures} onChange={e => setTreasures(e.target.value)} placeholder="Ej: Caja legendaria, cofre raro..." />
        </div>
        <div>
          <label className="text-sm">Héroes 11K</label>
          <Input value={heroes11k} onChange={e => setHeroes11k(e.target.value)} placeholder="Cantidad" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-sm">Piezas Champ Míticas</label>
          <Input value={mythicPieces} onChange={e => setMythicPieces(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Joyas de Barón</label>
          <Input value={baronJewels} onChange={e => setBaronJewels(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Héroes P2P Dorados</label>
          <Input value={p2pHeroes} onChange={e => setP2PHeroes(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <label className="text-sm">Joyas de Ejército</label>
          <Input value={armyJewels} onChange={e => setArmyJewels(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Reino del Gremio (si aplica)</label>
          <Input value={guildRealm} onChange={e => setGuildRealm(e.target.value)} />
        </div>
      </div>

      <div className="mt-2">
        <label className="text-sm">Marco de Evento (si aplica)</label>
        <Input value={frameEvent} onChange={e => setFrameEvent(e.target.value)} placeholder="Ej: Marco de San Valentín" />
      </div>

      <div className="mt-2">
        <label className="text-sm">Vinculaciones activas</label>
        <div className="grid grid-cols-2 gap-2 mt-1">
          {['Gmail','Google Play','Facebook','Game Center','Huawei AppGallery','Amazon','WeChat','Steam','IGG Account'].map((v) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={vinculations.includes(v)} onChange={() => toggleVinc(v)} />
              <span>{v}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm">Imágenes (máx 20)</label>
        <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files || []))} />
        <div className="text-xs text-muted-foreground">Haz clic en una imagen previsualizada para marcarla como principal (no implementado en la demo).</div>
      </div>

      <div>
        <Button type="submit" disabled={submitting}>{submitting ? 'Uploading...' : 'Publicar anuncio'}</Button>
      </div>
    </form>
  );
}
