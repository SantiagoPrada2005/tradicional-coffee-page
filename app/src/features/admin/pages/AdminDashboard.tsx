import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AdminHeader } from '../components/AdminHeader';
import { MetricsView } from '../components/MetricsView';
import type { DateRangeSelection } from '../components/DateRangeFilter';
import { LinkBuilderView, type CampaignLinkItem } from '../components/LinkBuilderView';
import type { MetricsResponse } from '../types/metrics';

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string; details?: string };
    if (body.error && body.details) return `${body.error}: ${body.details}`;
    if (body.error) return body.error;
  } catch {
    // Non-JSON response
  }
  return `${fallback} (HTTP ${res.status})`;
}

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'links'>('metrics');
  const [userEmail, setUserEmail] = useState('admin@tradicional-coffee.shop');
  const [isZeroTrust, setIsZeroTrust] = useState(false);

  const [selection, setSelection] = useState<DateRangeSelection>({
    range: '30d',
    from: '',
    to: '',
  });
  const [metricsData, setMetricsData] = useState<MetricsResponse | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  const [links, setLinks] = useState<CampaignLinkItem[]>([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linksError, setLinksError] = useState<string | null>(null);

  const requestSeqRef = useRef(0);

  const fetchMetrics = useCallback(async (target: DateRangeSelection) => {
    const seq = ++requestSeqRef.current;
    setMetricsLoading(true);
    setMetricsError(null);

    const qs = new URLSearchParams();
    qs.set('range', target.range);
    if (target.range === 'custom') {
      qs.set('from', target.from);
      qs.set('to', target.to);
    }

    try {
      const res = await fetch(`/api/admin/metrics?${qs.toString()}`, {
        cache: 'no-store',
      });
      if (seq !== requestSeqRef.current) return;

      if (!res.ok) {
        const msg = await extractErrorMessage(res, 'Error al consultar Cloudflare D1');
        setMetricsError(msg);
        setMetricsLoading(false);
        return;
      }

      const data = (await res.json()) as MetricsResponse;
      setMetricsData(data);
      setMetricsError(null);
    } catch (e: unknown) {
      if (seq !== requestSeqRef.current) return;
      const detail = e instanceof Error ? e.message : 'Error de red';
      setMetricsError(`No hay conexión con el servidor de métricas (${detail}).`);
    } finally {
      if (seq === requestSeqRef.current) {
        setMetricsLoading(false);
      }
    }
  }, []);

  const fetchLinks = useCallback(async () => {
    setLinksLoading(true);
    setLinksError(null);
    try {
      const res = await fetch('/api/admin/links', { cache: 'no-store' });
      if (!res.ok) {
        const msg = await extractErrorMessage(res, 'Error al cargar enlaces desde D1');
        setLinksError(msg);
        setLinksLoading(false);
        return;
      }
      const data = (await res.json()) as { links?: CampaignLinkItem[] };
      setLinks(Array.isArray(data.links) ? data.links : []);
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : 'Error de red';
      setLinksError(`No se pudieron cargar los enlaces (${detail}).`);
    } finally {
      setLinksLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/me', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then((data: { email?: string; zeroTrustActive?: boolean } | null) => {
        if (!active || !data) return;
        if (data.email) setUserEmail(data.email);
        if (typeof data.zeroTrustActive === 'boolean') setIsZeroTrust(data.zeroTrustActive);
      })
      .catch(() => {
        // Keep default profile label
      });

    fetch('/api/admin/links', { cache: 'no-store' })
      .then(async res => {
        if (!res.ok) {
          const msg = await extractErrorMessage(res, 'Error al cargar enlaces desde D1');
          throw new Error(msg);
        }
        return (await res.json()) as { links?: CampaignLinkItem[] };
      })
      .then(data => {
        if (!active) return;
        setLinks(Array.isArray(data.links) ? data.links : []);
        setLinksError(null);
      })
      .catch((e: unknown) => {
        if (!active) return;
        const detail = e instanceof Error ? e.message : 'Error de red';
        setLinksError(detail);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const seq = ++requestSeqRef.current;
    const qs = new URLSearchParams();
    qs.set('range', selection.range);
    if (selection.range === 'custom') {
      qs.set('from', selection.from);
      qs.set('to', selection.to);
    }

    fetch(`/api/admin/metrics?${qs.toString()}`, { cache: 'no-store' })
      .then(async res => {
        if (!res.ok) {
          const msg = await extractErrorMessage(res, 'Error al consultar Cloudflare D1');
          throw new Error(msg);
        }
        return (await res.json()) as MetricsResponse;
      })
      .then(data => {
        if (seq !== requestSeqRef.current) return;
        setMetricsData(data);
        setMetricsError(null);
        setMetricsLoading(false);
      })
      .catch((e: unknown) => {
        if (seq !== requestSeqRef.current) return;
        const detail = e instanceof Error ? e.message : 'Error de red';
        setMetricsError(detail);
        setMetricsLoading(false);
      });
  }, [selection]);

  const handleCreateLink = async (newLink: Partial<CampaignLinkItem>): Promise<boolean> => {
    setLinksError(null);
    try {
      const res = await fetch('/api/admin/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLink),
      });
      if (!res.ok) {
        const msg = await extractErrorMessage(res, 'No se pudo guardar el enlace en D1');
        setLinksError(msg);
        return false;
      }
      await fetchLinks();
      return true;
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : 'Error de red';
      setLinksError(`No se pudo guardar el enlace (${detail}).`);
      return false;
    }
  };

  const handleUpdateLink = async (updatedLink: CampaignLinkItem): Promise<boolean> => {
    setLinksError(null);
    try {
      const res = await fetch('/api/admin/links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedLink),
      });
      if (!res.ok) {
        const msg = await extractErrorMessage(res, 'No se pudo actualizar el enlace en D1');
        setLinksError(msg);
        return false;
      }
      await fetchLinks();
      return true;
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : 'Error de red';
      setLinksError(`No se pudo actualizar el enlace (${detail}).`);
      return false;
    }
  };

  const handleDeleteLink = async (id: number): Promise<void> => {
    setLinksError(null);
    try {
      const res = await fetch(`/api/admin/links?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const msg = await extractErrorMessage(res, 'No se pudo eliminar el enlace en D1');
        setLinksError(msg);
        return;
      }
      await fetchLinks();
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : 'Error de red';
      setLinksError(`No se pudo eliminar el enlace (${detail}).`);
    }
  };

  return (
    <div className="min-h-screen bg-[#170E08] text-[#F4EDDF] flex flex-col font-['Plus_Jakarta_Sans'] selection:bg-[#C49C64] selection:text-[#2B1B12]">
      <AdminHeader
        userEmail={userEmail}
        isZeroTrust={isZeroTrust}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onRefresh={() => {
          fetchMetrics(selection);
          fetchLinks();
        }}
        isLoading={metricsLoading || linksLoading}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 py-4 sm:p-6 lg:p-8">
        {activeTab === 'metrics' ? (
          <MetricsView
            data={metricsData}
            selection={selection}
            onSelectionChange={next => {
              setMetricsLoading(true);
              setMetricsError(null);
              setSelection(next);
            }}
            isLoading={metricsLoading}
            error={metricsError}
            onRetry={() => fetchMetrics(selection)}
          />
        ) : (
          <div className="space-y-4">
            {linksError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#EF4444]/10 border border-[#EF4444]/35 flex items-start gap-2.5 text-xs text-[#FCA5A5]"
              >
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{linksError}</span>
              </div>
            )}
            <LinkBuilderView
              links={links}
              onCreateLink={handleCreateLink}
              onUpdateLink={handleUpdateLink}
              onDeleteLink={handleDeleteLink}
              isLoading={linksLoading}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
