import { Link } from "expo-router";
import { View, Text, SafeAreaView, Image, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router/build/hooks";
import BackButton from "@/components/shared/BackButton";
import { useQuery } from "@tanstack/react-query";
import { getAllStoreProducts } from "@/services/api/product";
import { Product } from "@/types/product";
import { FontAwesome5 } from "@expo/vector-icons";

const Category = () => {
  const { category } = useLocalSearchParams();

  const { data, isLoading, isError, error } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => await getAllStoreProducts(),
  });

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <BackButton title={category as string} />
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading products...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <BackButton title={category as string} />
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-red-500 text-center">
            Error loading products: {error.message}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const filteredProducts = data?.filter(
    (product) =>
      product.category.name.toLowerCase() === category?.toString().toLowerCase()
  );

  if (!filteredProducts?.length) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <BackButton title={category as string} />
        <View className="flex-1 justify-center items-center p-6 gap-4">
          <FontAwesome5 name="box-open" size={50} color="#9CA3AF" />
          <Text className="text-xl font-medium text-gray-700 text-center">
            No Products Found
          </Text>
          <Text className="text-gray-500 text-center">
            Sorry, we couldn't find any products in the {category} category.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <BackButton title={category as string} />
      <ScrollView className="flex-1 p-4 mb-10">
        <View className="flex-row flex-wrap gap-4 justify-between">
          {filteredProducts?.map((product) => (
            <Link
              key={product.id}
              href={`/(tabs)/details/${product.id}`}
              className="w-[48%]"
            >
              <View className="w-full rounded-xl overflow-hidden border border-gray-200 mb-4">
                <Image
                  source={{ uri: product.images[0] }}
                  className="w-full h-[150px]"
                  resizeMode="cover"
                />
                <View className="p-3 w-full">
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-xs text-white px-2 py-1 bg-gray-700 rounded-full">
                      {product.tag}
                    </Text>
                  </View>
                  <Text className="text-sm font-medium mb-1" numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text
                    className="text-gray-500 text-xs mb-2"
                    numberOfLines={2}
                  >
                    {product.description}
                  </Text>
                  <Text className="text-base font-semibold">
                    ${product.price}
                  </Text>
                </View>
              </View>
            </Link>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Category;
