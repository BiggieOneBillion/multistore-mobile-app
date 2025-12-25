import { FontAwesome5 } from "@expo/vector-icons";
import { router } from "expo-router";
import { View } from "react-native";

const SimpleBackButton = () => {
  return (
    <View className="py-2">
      <FontAwesome5
        name="chevron-left"
        size={16}
        color="black"
        onPress={() => router.back()}
      />
    </View>
  );
};
export default SimpleBackButton;
