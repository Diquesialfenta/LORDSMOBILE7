import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Grid3X3,
  List,
  Crown
} from "lucide-react";
import AccountCard from "@/components/AccountCard";

// No example accounts — production data should come from an API or database
const categories = ["Emperor", "Full Champ", "Semi Champ", "Low Might", "Full Mythic", "Semi RL", "Rally Trap", "Filler T5", "Filler T4", "Hyper", "Guild"];
const intermediaries = ["TrustedGaming", "EliteTraders", "SafeGaming", "QuickSale", "BuildTrade", "NewTrade", "StartGaming", "FreshStart", "GrowthGaming", "BeginnerHelp"];
const sortOptions = [
  { value: "dateDesc", label: "Newest First" },
  { value: "dateAsc", label: "Oldest First" },
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "powerAsc", label: "Power: Low to High" },
  { value: "powerDesc", label: "Power: High to Low" },
];

export default function AccountsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State for filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState("dateDesc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [accounts, setAccounts] = useState<any[]>([]);

  // Advanced filters
  const [selectedCategory, setSelectedCategory] = useState<string>(() => searchParams.get('category') ?? 'ALL');
  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');
  const [powerMin, setPowerMin] = useState<string>('');
  const [powerMax, setPowerMax] = useState<string>('');
  const [realmFilter, setRealmFilter] = useState<string>('');

  // Fetch accounts from API
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const body = await (await import('@/lib/api')).apiFetch('/ads');
        if (mounted) setAccounts(body.ads || []);
      } catch (err) {
        console.error('Failed to load ads', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filteredAccounts = useMemo(() => {
    let list = accounts.slice();
    const params = Object.fromEntries(searchParams.entries());
    // apply category filter if present
    if (params.category && params.category !== 'ALL') {
      list = list.filter(a => (a.category || '') === params.category);
    }

    // price range
    const pMin = Number(priceMin || 0);
    const pMax = Number(priceMax || Infinity);
    if (!isNaN(pMin) || !isNaN(pMax)) {
      list = list.filter(a => {
        const price = Number(a.price || 0);
        if (priceMin && price < pMin) return false;
        if (priceMax && price > pMax) return false;
        return true;
      });
    }

    // power range (M)
    const powMin = Number(powerMin || 0);
    const powMax = Number(powerMax || Infinity);
    if (!isNaN(powMin) || !isNaN(powMax)) {
      list = list.filter(a => {
        const power = Number(a.power || 0);
        if (powerMin && power < powMin) return false;
        if (powerMax && power > powMax) return false;
        return true;
      });
    }

    // realm filter
    if (realmFilter) {
      list = list.filter(a => String(a.realm || '').toLowerCase().includes(realmFilter.toLowerCase()));
    }

    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase();
    return list.filter((a) =>
      (a.title || '').toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q) || (String(a.power || '') || '').toLowerCase().includes(q)
    );
  }, [searchQuery, accounts, searchParams, priceMin, priceMax, powerMin, powerMax, realmFilter, selectedCategory]);

  const clearFilters = () => {
    setSearchQuery("");
    setSearchParams({});
  };

  const activeFiltersCount = 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-cinzel mb-2">All Accounts</h1>
        <p className="text-muted-foreground">
          Browse and filter Lords Mobile accounts by category, power, realm, and more.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1">
          <div className="p-4 border border-border rounded-md bg-card">
            <h3 className="text-lg font-semibold mb-4">Filtros</h3>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Ordenar por</div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Rango de precio (USD)</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Rango de poder (en millones)</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={powerMin} onChange={(e) => setPowerMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={powerMax} onChange={(e) => setPowerMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Estado del reino</div>
              <input className="w-full rounded-md border p-2 bg-background text-foreground mt-2" placeholder="Reino" value={realmFilter} onChange={(e) => setRealmFilter(e.target.value)} />
            </div>

            <div className="flex gap-2 mt-4">
              <Button className="flex-1" onClick={() => { /* filters are reactive */ }}>Aplicar filtros</Button>
              <Button variant="outline" className="flex-1" onClick={() => { setPriceMin(''); setPriceMax(''); setPowerMin(''); setPowerMax(''); setRealmFilter(''); setSelectedCategory('ALL'); setSearchParams({}); }}>Limpiar filtros</Button>
            </div>
          </div>

          <div className="mt-6 p-4 border border-border rounded-md bg-card">
            <h3 className="text-lg font-semibold mb-3">Categorías</h3>
            <ul className="space-y-2 text-sm">
              {[
                'Emperor','Full Champ','Semi Champ','Low Might','Full Mythic','Semi RL','Rally Trap','Filler T5','Filler T4','Hyper','Guild'
              ].map((c, idx) => (
                <li key={c}>
                  <button className="w-full text-left flex items-center justify-between py-2 px-2 rounded hover:bg-background/5" onClick={() => { setSelectedCategory(c); setSearchParams({ category: c }); }}>
                    <span>{c}</span>
                    <span className="text-muted-foreground">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main results area */}
        <main className="lg:col-span-3">
          <div className="mb-6">
            <p className="text-muted-foreground">Mostrando {filteredAccounts.length} de {accounts.length} cuentas</p>
          </div>

          {/* Accounts Grid/List */}
          {filteredAccounts.length > 0 ? (
            <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" : "space-y-4"}>
              {filteredAccounts.map((account) => (
                <AccountCard key={account.id} {...account} className={viewMode === "list" ? "flex flex-row max-w-none" : ""} />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Crown className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron cuentas</h3>
                <p className="text-muted-foreground mb-4">Intenta otra búsqueda o vuelve más tarde.</p>
                <Button onClick={clearFilters}>Limpiar búsqueda</Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
