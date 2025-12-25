import { TouchableOpacity, View, Text } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { router } from "expo-router";

interface BackButtonProps {
  title?: string;
}

const BackButton = ({ title }: BackButtonProps) => {
  return (
    <View className="flex-row items-center p-4 border-b border-gray-200">
      <TouchableOpacity onPress={() => router.back()} className="p-2">
        <FontAwesome name="arrow-left" size={18} color="#374151" />
      </TouchableOpacity>
      {title && (
        <Text className="text-lg font-medium ml-4 text-gray-800">
          {title}
        </Text>
      )}
    </View>
  );
};

export default BackButton;