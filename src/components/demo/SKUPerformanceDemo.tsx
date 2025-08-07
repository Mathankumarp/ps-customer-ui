import { useState, useEffect } from 'react';
import { dashboardApi } from '@/lib/api';
import { SKUPerformanceResponse } from '@/types/skuPerformance';
import { EnhancedPerformanceTable } from '@/components/tables/EnhancedPerformanceTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, RefreshCw } from 'lucide-react';

export function SKUPerformanceDemo() {
  const [skuData, setSKUData] = useState<SKUPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchSKUData = async (page: number = 1, search: string = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await dashboardApi.getSKUPerformance({
        page,
        limit: 10,
        search: search || undefined,
        sortBy: 'revenue',
        sortDirection: 'desc'
      });
      setSKUData(response);
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to fetch SKU performance data');
      console.error('Error fetching SKU data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSKUData(1, searchTerm);
  }, []);

  const handlePageChange = (page: number) => {
    fetchSKUData(page, searchTerm);
  };

  const handleSearch = () => {
    fetchSKUData(1, searchTerm);
  };

  const handleRefresh = () => {
    fetchSKUData(currentPage, searchTerm);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Direct SKU Performance API Demo</CardTitle>
          <div className="text-sm text-muted-foreground">
            This demonstrates the new direct API flow: <code>API → EnhancedPerformanceTable</code>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Input
              placeholder="Search SKUs, categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="max-w-sm"
            />
            <Button onClick={handleSearch} disabled={loading}>
              Search
            </Button>
            <Button onClick={handleRefresh} disabled={loading} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Loading SKU performance data...
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 mb-4">
              <p className="text-destructive">{error}</p>
            </div>
          )}

          {skuData && !loading && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Data source: {skuData.isLiveData ? '🟢 Live API' : '🟡 Mock Data Fallback'}
              </div>
              
              <EnhancedPerformanceTable
                data={skuData.data}
                type="sku"
                title="SKU Level Performance"
                showDateFilter={true}
                total={skuData.total}
                currentPage={skuData.page}
                totalPages={skuData.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Response Structure Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Expected API Response Structure</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto">
{`// GET /api/performance/sku?page=1&limit=10&search=...&sortBy=...&sortDirection=...

{
  "data": [
    {
      "sku": "SKU-001-BABY-FOOD",
      "category": "Baby Formula & Food",
      "subCategory": "Organic Formula", 
      "class": "Premium",
      "subClass": "Organic",
      "unitsSold": {
        "current": 245,
        "last": 198,
        "projected": 280,
        "trend": 23.7
      },
      "salesVelocity": "8.2 units/day",
      "revenue": {
        "current": 22050,
        "last": 17820,
        "projected": 25200,
        "trend": 23.7
      },
      "adSpend": {
        "current": 7766.50,
        "last": 6276.60,
        "projected": 8800,
        "trend": 23.7
      },
      "roas": {
        "current": 2.84,
        "last": 2.84,
        "projected": 2.86,
        "trend": 0.7
      },
      "acos": {
        "current": 35.2,
        "last": 35.2,
        "projected": 35.0,
        "trend": -0.6
      },
      "tacos": {
        "current": 35.2,
        "last": 31.7,
        "projected": 35.0,
        "trend": 11.0
      },
      "issues": "High TACOS",
      "stock": "245",
      "badge": "Needs Attention",
      "badgeColor": "red"
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 10,
  "totalPages": 15,
  "isLiveData": true
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}