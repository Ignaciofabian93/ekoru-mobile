import IconButton from "@/components/Primitives/Button/IconButton";
import { colors } from "@/design/tokens";
import useTabBarRoom from "@/hooks/useTabBarRoom";
import {
  Map as BaseMap,
  Camera,
  GeoJSONSource,
  Images,
  Layer,
  useCurrentPosition,
  UserLocation,
  type CameraRef,
} from "@maplibre/maplibre-react-native";
import { Navigation } from "lucide-react-native";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { LatLng, RecyclePoint } from "../types";
import { areaAround } from "../utils/area";

/** OpenStreetMap in light grays, from a public server that asks for no key. */
const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";

const IMAGES = { pin: require("@/assets/images/recycle-pin.png") };

/** Room for what floats over the map, besides the tab bar. */
const PADDING = { top: 116, right: 16, bottom: 40, left: 16 };

interface RecycleMapProps {
  location: LatLng;
  radius: number;
  points: RecyclePoint[];
  selected: RecyclePoint | null;
  onSelect: (point: RecyclePoint | null) => void;
  /** At the bottom of the map, e.g. the card of the picked point. */
  children?: ReactNode;
}

/** The points around, as pins; it moves to fit the radius each time another is picked. */
export default function RecycleMap({
  location,
  radius,
  points,
  selected,
  onSelect,
  children,
}: RecycleMapProps) {
  const { t } = useTranslation(NAMESPACE);
  const camera = useRef<CameraRef>(null);
  const position = useCurrentPosition();
  const tabBarRoom = useTabBarRoom();

  const area = useMemo(() => areaAround(location, radius), [location, radius]);
  const padding = useMemo(() => ({ ...PADDING, bottom: PADDING.bottom + tabBarRoom }), [tabBarRoom]);
  const initialView = useRef({ bounds: area.bounds, padding });
  const shownBounds = useRef(area.bounds);

  useEffect(() => {
    if (shownBounds.current === area.bounds) return;
    shownBounds.current = area.bounds;
    camera.current?.fitBounds(area.bounds, { padding, duration: 500 });
  }, [area.bounds, padding]);

  const pins = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: points.map(({ id, coordinate: { longitude, latitude } }) => ({
        type: "Feature",
        // As text: these ids don't fit in 32 bits
        properties: { id: String(id) },
        geometry: { type: "Point", coordinates: [longitude, latitude] },
      })),
    }),
    [points],
  );

  const centerOnMe = () => {
    const { longitude, latitude } = position?.coords ?? location;
    camera.current?.flyTo({ center: [longitude, latitude], zoom: 15, duration: 500 });
  };

  return (
    <>
      <BaseMap
        style={{ flex: 1 }}
        mapStyle={MAP_STYLE}
        logo={false}
        compass={false}
        touchPitch={false}
        touchRotate={false}
        attributionPosition={{ bottom: tabBarRoom + 8, left: 8 }}
        tintColor={colors.primary}
        onPress={() => onSelect(null)}
      >
        <Camera ref={camera} initialViewState={initialView.current} />
        <Images images={IMAGES} />
        <GeoJSONSource
          id="area"
          data={{
            type: "Feature",
            properties: {},
            geometry: { type: "Polygon", coordinates: [area.ring] },
          }}
        >
          <Layer type="fill" id="area-fill" paint={{ "fill-color": colors.primary, "fill-opacity": 0.08 }} />
          <Layer
            type="line"
            id="area-line"
            paint={{ "line-color": colors.primary, "line-width": 1.5, "line-dasharray": [4, 3] }}
          />
        </GeoJSONSource>
        <GeoJSONSource
          id="points"
          data={pins}
          onPress={(event) => {
            event.stopPropagation();
            const id = event.nativeEvent.features[0]?.properties?.id;
            onSelect(points.find((point) => String(point.id) === id) ?? null);
          }}
        >
          <Layer
            type="symbol"
            id="points-pins"
            layout={{
              "icon-image": "pin",
              "icon-allow-overlap": true,
              "icon-size": ["case", ["==", ["get", "id"], String(selected?.id)], 1.3, 1],
            }}
          />
        </GeoJSONSource>
        <UserLocation />
      </BaseMap>
      <View
        className="pointer-events-box-none absolute inset-x-3.5 flex flex-col gap-3"
        style={{ bottom: tabBarRoom + 12 }}
      >
        <IconButton
          icon={Navigation}
          label={t("map.centerOnMe")}
          variant="surface"
          size="lg"
          iconColor={colors.primary}
          onPress={centerOnMe}
          className="self-end"
        />
        {children}
      </View>
    </>
  );
}
