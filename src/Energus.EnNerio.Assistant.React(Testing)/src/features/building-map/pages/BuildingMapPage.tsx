import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BuildingMap } from '../components/BuildingMap';
import { useMapData } from '../hooks/useMapData';
import { useAccountingPeriodSettings } from '@/hooks/useAccountingPeriodSettings';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';

export function BuildingMapPage() {
  const [customerId] = useState(75);
  const { settings } = useAccountingPeriodSettings();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const navigate = useNavigate();

  const { markers, isLoading, isLoadingGeocoding, error, isFallback } = useMapData({
    customerId,
    year: selectedYear,
    mapboxToken: settings?.mapboxToken || '',
  });

  // Generate available years (current year and previous 2 years)
  const availableYears = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);

  const hasToken = Boolean(settings?.mapboxToken?.trim());

  if (!hasToken) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="mt-2 space-y-4">
            <p>
              Please configure your Mapbox access token in Settings to view the building map.
            </p>
            <Button onClick={() => navigate('/settings')} className="w-full">
              Go to Settings
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const isLoadingData = isLoading || isLoadingGeocoding;

  return (
    <div className="relative h-[calc(100vh-4rem)]">
      {/* Year selector overlay */}
      <div className="absolute top-4 right-4 z-10 bg-background/95 backdrop-blur-sm p-3 rounded-lg shadow-lg">
        <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableYears.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Show loading state instead of map */}
      {isLoadingData ? (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
          <LoadingSpinner 
            size="lg" 
            text={isLoading ? 'Loading building data...' : 'Geocoding addresses...'}
          />
        </div>
      ) : (
        <>
          {/* Map container - only render when data is loaded */}
          <BuildingMap markers={markers} mapboxToken={settings.mapboxToken} />

          {markers.length > 0 && (
            <div className="absolute bottom-4 left-4 z-20">
              <div className="bg-green-500/10 border border-green-500/50 text-green-600 dark:text-green-400 px-4 py-2 rounded-lg text-sm backdrop-blur-sm">
                ✓ Showing {markers.length} buildings
              </div>
            </div>
          )}

          {error && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 max-w-md">
              <Alert variant="destructive" className="bg-background/95 backdrop-blur-sm shadow-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="space-y-2">
                  <p className="font-semibold">Energy Data API Error</p>
                  <p className="text-sm">
                    {error.message || 'Failed to load energy consumption data. Check backend logs.'}
                  </p>
                  <p className="text-xs opacity-80">
                    Endpoint: /v1/object/energy-power-imported-data?customerId=75&year={selectedYear}
                  </p>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {markers.length === 0 && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-background/95 backdrop-blur-sm shadow-lg px-6 py-4 rounded-lg text-center max-w-md">
                <p className="text-muted-foreground">No building data available for {selectedYear}</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
