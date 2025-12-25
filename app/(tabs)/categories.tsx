import Category from "@/components/categories/Category";
import { View, SafeAreaView } from "react-native";
const categories = () => {
  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 flex-col items-centery gap-5 px-2">
        <Category />
      </View>
    </SafeAreaView>
  );
};
export default categories;
