import { View, Text, FlatList, TouchableOpacity, Image } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getCategory } from "@/services/api/categories";
import { ICategory } from "@/types/category";
import { FontAwesome } from "@expo/vector-icons";
import { Link, router } from "expo-router";

const Category = () => {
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

  const categoryItems = data?.results
    .filter((item) => item.image) // Filter items with images
    .sort(() => Math.random() - 0.5) // Shuffle array
    .slice(0, 4) // Take first 4 items
    .map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image as string,
    }));

  const renderItem = ({
    item,
  }: {
    item: { id: string; name: string; image: string };
  }) => (
    <Link href={`/(tabs)/categories/${item.name}`}>
      <View className="w-[80px] items-center gap-2">
        <View className="h-[80px] w-[80px] rounded-full overflow-hidden border border-gray-100">
          <Image
            source={{ uri: item.image }}
            className="h-full w-full"
            resizeMode="cover"
          />
        </View>
        <Text className="text-xs text-gray-700" numberOfLines={1}>
          {item.name}
        </Text>
      </View>
    </Link>
  );

  return (
    <View className="flex-col gap-3 items-start w-[90%]">
      <View className="flex-row justify-between items-center w-full">
        <Text className="font-medium text-gray-800">Select Category</Text>
        <TouchableOpacity
          className="flex-row items-center gap-2"
          onPress={() => router.push("/(tabs)/categories")}
        >
          <Text className="text-gray-500 text-sm">See all</Text>
          <View className="rounded-full h-5 w-5 flex-row items-center justify-center bg-slate-200">
            <FontAwesome name="chevron-right" size={9} color="gray" />
          </View>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categoryItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 15,
          paddingHorizontal: 5,
          paddingVertical: 5,
        }}
      />
    </View>
  );
};

export default Category;
