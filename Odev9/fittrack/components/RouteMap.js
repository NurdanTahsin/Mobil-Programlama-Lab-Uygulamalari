import React from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Colors } from '../constants/theme';

export default function RouteMap({ route, style }) {
  if (!route?.length) return null;
  const lastPoint = route[route.length - 1];
  const region = {
    ...lastPoint,
    latitudeDelta: 0.012,
    longitudeDelta: 0.012,
  };

  return (
    <MapView
      accessibilityLabel="Aktivite GPS rotası"
      initialRegion={region}
      region={region}
      rotateEnabled={false}
      style={style}
      toolbarEnabled={false}
    >
      <Marker coordinate={route[0]} title="Başlangıç" />
      {route.length > 1 ? (
        <>
          <Polyline coordinates={route} strokeColor={Colors.primary} strokeWidth={4} />
          <Marker coordinate={lastPoint} title="Bitiş" pinColor={Colors.success} />
        </>
      ) : null}
    </MapView>
  );
}
