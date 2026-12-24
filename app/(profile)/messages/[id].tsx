import ChatThreadScreen from "@/features/chat/screens/ChatThreadScreen";
import { useLocalSearchParams } from "expo-router";

export default function ChatThreadRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatThreadScreen key={id} conversationId={Number(id)} />;
}
