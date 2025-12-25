import FontAwesome from "@expo/vector-icons/FontAwesome";
import { RelativePathString, router } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";

type Prop = {
  endpoint: RelativePathString;
};
const SeeMore = ({ endpoint }: Prop) => {
  return (
    <TouchableOpacity
      onPress={() => router.push(endpoint)}
      className="flex-row items-center gap-2"
    >
      <Text className="text-gray-500 text-sm">See all</Text>
      <View className="mt-1y rounded-full h-5 w-5 flex-row items-center justify-center bg-slate-200">
        <FontAwesome name="chevron-right" size={9} color={"gray"} />
      </View>
    </TouchableOpacity>
  );
};
export default SeeMore;
