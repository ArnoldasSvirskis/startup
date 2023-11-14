import { useEffect, useRef, useState } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapMarker } from '../hooks/useMapData';
import { renderToString } from 'react-dom/server';
import { BuildingMarkerPopup } from './BuildingMarkerPopup';

interface BuildingMapProps {
  markers: MapMarker[];
  mapboxToken: string;
}

export function BuildingMap({ markers, mapboxToken }: BuildingMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const mapboxRef = useRef<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  // Initialize map (dynamic import to avoid bundling issues if mapbox-gl is missing)
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    let cancelled = false;

    (async () => {
      try {
        console.log('Initializing Mapbox with token:', mapboxToken?.substring(0, 20) + '...');
        const mod = (await import('mapbox-gl')).default as any;
        if (cancelled) return;
        
        mapboxRef.current = mod;
        mod.accessToken = mapboxToken;

        // Debug container size
        if (mapContainer.current) {
          console.log('Map container size:', {
            w: mapContainer.current.offsetWidth,
            h: mapContainer.current.offsetHeight,
          });
        }

        console.log('Creating Mapbox instance...');
        map.current = new mod.Map({
          container: mapContainer.current!,
          style: 'mapbox://styles/mapbox/streets-v12',
          center: [24.0, 55.3],
          zoom: 6.5,
          pitch: 0,
        });

        console.log('Mapbox instance created, adding listeners...');

        map.current.on('load', () => {
          console.log('✅ Mapbox: load event fired');
          setIsMapLoaded(true);
        });
        
        map.current.on('styledata', () => console.log('Mapbox: styledata event'));
        
        map.current.on('error', (e: any) => {
          console.error('❌ Mapbox error:', e?.error || e);
          setMapError(e?.error?.message || 'Map initialization failed');
        });

        map.current.addControl(
          new mod.NavigationControl({
            visualizePitch: true,
          }),
          'top-right'
        );

      } catch (err) {
        console.error('❌ Failed to initialize mapbox-gl:', err);
        setMapError(err instanceof Error ? err.message : 'Failed to load map');
      }
    })();

    return () => {
      cancelled = true;
      try { map.current?.remove(); } catch {}
      map.current = null;
      setIsMapLoaded(false);
    };
  }, [mapboxToken]);

  // Update markers when data changes and persist across style reloads
  useEffect(() => {
    if (!map.current || !isMapLoaded) {
      console.log('Skipping marker update:', { hasMap: !!map.current, isMapLoaded, markersCount: markers.length });
      return;
    }

    const ensureLayers = () => {
      if (!map.current) return;

      // Build GeoJSON from markers (allow empty dataset to keep layer alive)
      const features = markers.map((marker) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [marker.longitude, marker.latitude] },
        properties: {
          id: marker.id,
          buildingName: marker.buildingName,
          address: marker.address,
          consumption: marker.consumption,
          radius: marker.radius,
          color: marker.color,
        },
      }));

      const geojson: GeoJSON.FeatureCollection<GeoJSON.Point> = {
        type: 'FeatureCollection',
        features,
      };

      const source = map.current.getSource('buildings') as any | undefined;
      if (source && typeof source.setData === 'function') {
        source.setData(geojson);
        console.log('Updated existing buildings source with', markers.length, 'markers');
      } else {
        console.log('Adding buildings source/layer with', markers.length, 'markers');
        map.current.addSource('buildings', { type: 'geojson', data: geojson });
        map.current.addLayer({
          id: 'buildings',
          type: 'circle',
          source: 'buildings',
          paint: {
            'circle-radius': ['get', 'radius'],
            'circle-color': ['get', 'color'],
            'circle-opacity': 0.7,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
            'circle-stroke-opacity': 0.8,
          },
        });

        // Pointer cursor interactions
        map.current.on('mouseenter', 'buildings', () => {
          map.current?.getCanvas().style && (map.current.getCanvas().style.cursor = 'pointer');
        });
        map.current.on('mouseleave', 'buildings', () => {
          map.current?.getCanvas().style && (map.current.getCanvas().style.cursor = '');
        });

        // Popup on click
        map.current.on('click', 'buildings', (e: any) => {
          if (!e.features || e.features.length === 0) return;
          const feature = e.features[0];
          const props = feature.properties;
          if (!props) return;

          const popupContent = renderToString(
            <BuildingMarkerPopup
              buildingName={props.buildingName}
              address={props.address}
              consumption={props.consumption}
            />
          );

          new (mapboxRef.current as any).Popup()
            .setLngLat(e.lngLat)
            .setHTML(popupContent)
            .addTo(map.current!);
        });
      }
    };

    // Ensure layers now that the map has reported load
    ensureLayers();

    // Re-apply after any style reloads (which clears sources/layers)
    const onStyle = () => {
      console.log('Style changed - ensuring buildings layer exists');
      ensureLayers();
    };
    map.current.on('styledata', onStyle);
    map.current.on('style.load', onStyle);

    return () => {
      if (!map.current) return;
      map.current.off('styledata', onStyle);
      map.current.off('style.load', onStyle);
    };
  }, [markers, isMapLoaded]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg" />
      {mapError && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg max-w-md">
          <p className="font-semibold mb-1">Map Error</p>
          <p className="text-sm">{mapError}</p>
        </div>
      )}
      <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm p-4 rounded-lg shadow-lg max-w-xs">
        <h3 className="font-semibold text-sm mb-2">Energy Consumption Map</h3>
        <p className="text-xs text-muted-foreground mb-3">
          Circle sizes represent annual electricity consumption across Lithuanian buildings.
        </p>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
            <span className="text-muted-foreground">Low consumption</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#eab308]" />
            <span className="text-muted-foreground">Medium consumption</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#f59e0b]" />
            <span className="text-muted-foreground">Medium-high consumption</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
            <span className="text-muted-foreground">High consumption</span>
          </div>
        </div>
      </div>
    </div>
  );
}
