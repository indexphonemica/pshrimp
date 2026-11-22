import React from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { LatLngTuple } from 'leaflet';

// fix react-leaflet markers - see https://github.com/PaulLeCam/react-leaflet/issues/453#issuecomment-410450387
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow
});

export interface MarkerPoint {
  position: LatLngTuple;
  popupText?: string;
}

function MarkerWithPopup(props: MarkerPoint) {
  const popupText = props.popupText;
  const position = props.position;

  if (popupText) {
    return (
      <Marker position={position}>
        <Popup>
          {popupText}
        </Popup>
      </Marker>
    )
  }

  return <Marker position={position}/>
}

function MarkersMap(props: { data: MarkerPoint[] }) {
  const center: LatLngTuple = [0, 0];
  const zoom = 1;

  // React won't be happy if we pass in two markers that want the same position and popup text,
  // but that shouldn't happen anyway.
  const markers = props.data.map(m => <MarkerWithPopup position={m.position} popupText={m.popupText} key={String(m.position) + m.popupText} />);

  return (
    <MapContainer center={center} zoom={zoom}>
      <TileLayer
        attribution='Thunderforest'
        url='https://{s}.tile.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey=7ee1e377fdd34773b610a69bd8e96e6f'
      />
      {markers}
    </MapContainer>
  );
}

export {MarkersMap};
