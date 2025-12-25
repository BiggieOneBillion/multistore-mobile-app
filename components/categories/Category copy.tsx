import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  Dimensions,
} from "react-native";
import { categories } from "./data";

const Category = () => {
  // const cardWidth = (Dimensions.get('window').width - 60) / 2;
  const { width } = Dimensions.get("window");
  const cardWidth = (width * 0.9 - 20) / 2;

  return (
    <View className="flex-col gap-5 py-3">
      <Text className="text-gray-700 font-medium text-lg px-3">Categories</Text>
      <ScrollView
        horizontal={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 15,
          paddingHorizontal: 15,
        }}
      >
        {categories.map((category, index) => (
          <View
            key={index}
            style={{ width: cardWidth }}
            className="h-[150px] overflow-hidden rounded-xl"
          >
            <ImageBackground
              source={{ uri: category.image }}
              className="flex-1 justify-end"
              resizeMode="cover"
            >
              <View className="bg-black/30 p-3">
                <Text className="text-white font-medium text-lg">
                  {category.name}
                </Text>
              </View>
            </ImageBackground>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default Category;
