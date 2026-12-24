import { CARD_HEIGHT, CARD_WIDTH } from "@/components/Layout/settings";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { View } from "react-native";

/** A product card's shape, shown while it loads. */
export default function CardSkeleton() {
  return (
    <View
      className="flex flex-col rounded-2xl border border-slate-400/40 bg-surface p-1 shadow-md"
      style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
    >
      <Skeleton className="h-auto flex-1 rounded-xl" />
      <View className="flex flex-col gap-2 px-2 pt-3 pb-2.5">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-2/3" />
        <View className="mt-1 flex flex-row justify-end border-t border-slate-200/80 pt-3">
          <Skeleton className="h-3.5 w-2/5" />
        </View>
      </View>
    </View>
  );
}
