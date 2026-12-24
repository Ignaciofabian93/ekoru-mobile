import { CARD_HEIGHT } from "@/components/Layout/settings";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { View } from "react-native";
import { BUSINESS_CARD_WIDTH } from "../constants/settings";

/** A business card's shape, shown while it loads. */
export default function BusinessCardSkeleton() {
  return (
    <View
      className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm"
      style={{ width: BUSINESS_CARD_WIDTH, height: CARD_HEIGHT }}
    >
      <View className="flex flex-1 flex-col overflow-hidden rounded-2xl">
        <Skeleton className="h-auto flex-1 rounded-none" />
        <Skeleton className="-mt-10 ml-5 size-20 rounded-xl border-4 border-white" />
        <View className="flex flex-col gap-2 px-5 pt-3 pb-4">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-3.5" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="mt-10 h-3.5 w-2/5 self-end" />
        </View>
      </View>
    </View>
  );
}
