import { FontAwesome5 } from "@expo/vector-icons";
import { RelativePathString, router } from "expo-router";
import { Pressable, Text, View } from "react-native";

type Props = {
  title?: string;
  route: string;
};

const SimpleBackButtonWithText = ({ title, route }: Props) => {
  return (
    <Pressable onPress={() => router.push(route as RelativePathString)}>
      <View className="py-2 flex-row items-center gap-4 px-4">
        <FontAwesome5 name="chevron-left" size={18} color="black" />
        {title && <Text className="text-black text-xl font-semibold">{title}</Text>}
      </View>
    </Pressable>
  );
};
export default SimpleBackButtonWithText;
