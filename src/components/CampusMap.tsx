import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface CampusMapProps {
  address: string;
  phone: string;
  officeHours: string;
}

const ANYIGBA_CENTER = { lat: 7.4934, lng: 7.1734 };

const AnyigbaCampusMarker: React.FC<CampusMapProps> = ({ address, phone, officeHours }) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={ANYIGBA_CENTER}
        title="ET (Educational Training) — Anyigba, Kogi State"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#D4A843"
          borderColor="#0B1730"
          glyphColor="#060B16"
          scale={1.25}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm text-[#0B1730]">ET — Educational Training</p>
            <p className="mt-1 text-xs text-slate-600">{address}</p>
            <p className="mt-1 text-xs text-slate-600">{officeHours}</p>
            <p className="mt-1 text-xs font-medium text-slate-800">{phone}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${ANYIGBA_CENTER.lat},${ANYIGBA_CENTER.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0B1730] underline"
            >
              Open Directions
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const CampusMap: React.FC<CampusMapProps> = ({ address, phone, officeHours }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="flex h-[380px] w-full flex-col justify-between rounded-xl border border-slate-800 bg-[#0B1428] p-6">
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h4 className="font-display text-base font-semibold text-white">
              Anyigba Training Campus
            </h4>
            <p className="mt-1 text-sm text-slate-300">{address}</p>
            <p className="mt-1 text-xs text-slate-400">{officeHours}</p>
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#070D1C] p-4 text-xs text-slate-400">
          Coordinates: 7.4934° N, 7.1734° E (Anyigba, Dekina LGA, Kogi State, Nigeria).
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${ANYIGBA_CENTER.lat},${ANYIGBA_CENTER.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16] transition-colors hover:bg-amber-300"
        >
          <span>View Anyigba on Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1428]">
      <div className="h-[380px] w-full">
        <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="NG">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={ANYIGBA_CENTER}
            defaultZoom={14}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          >
            <AnyigbaCampusMarker address={address} phone={phone} officeHours={officeHours} />
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
};
