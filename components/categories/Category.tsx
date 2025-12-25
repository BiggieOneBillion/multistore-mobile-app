import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  Dimensions,
  useWindowDimensions,
} from "react-native";
import { categories } from "./data";
import { FontAwesome5 } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ICategory } from "@/types/category";
import { getCategory } from "@/services/api/categories";

const Category = () => {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 400;
  const cardWidth = isSmallScreen
    ? width * 0.9
    : (width * 0.9 - 20) / 2;

  const { data, isLoading, isError } = useQuery<{ results: ICategory[] }>({
    queryKey: ["categories"],
    queryFn: async () => await getCategory(),
  });

  if (isLoading) {
    return (
      <View className="w-[90%] h-20 justify-center">
        <Text className="text-gray-500">Loading categories...</Text>
      </View>
    );
  }

  return (
    <View className="flex-col gap-5 py-3 mb-14">
      <View>
        <View className="flex-row items-center gap-2 px-3">
          <FontAwesome5 name="th-large" size={16} color="#374151" />
          <Text className="text-gray-700 font-medium text-lg">Categories</Text>
        </View>
        <Text className="text-gray-500 font-normal text-sm px-3">
          List of all categories to shop from here.
        </Text>
        <Text className="text-gray-500 font-normal text-sm px-3">
          See the list of product from a category by pressing the buttons.
        </Text>
      </View>
      <ScrollView
        horizontal={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 15,
          paddingHorizontal: 15,
          paddingBottom: 50,
          justifyContent: isSmallScreen ? "center" : "space-between",
        }}
      >
        {data?.results.map((category, index) => (
          <Link key={category.id} href={`/(tabs)/categories/${category.name}`}>
            <View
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
          </Link>
        ))}
      </ScrollView>
    </View>
  );
};

export default Category;
