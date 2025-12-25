import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  Image,
  Touchable,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllStoreProducts } from "@/services/api/product";
import { Product } from "@/types/product";
import { Link } from "expo-router";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useCallback, useRef } from "react";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useState } from "react";
import Toast from "react-native-toast-message";

export default function Shop() {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = ["50%"];

  // Add filter states
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string>("");

  // pull to refresh
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const onRefreshing = useCallback(() => {
    setRefreshing(true);
    queryClient
      .invalidateQueries({ queryKey: ["products"] })
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Products Up-To-Date",
          visibilityTime: 2000,
          topOffset: 100,
          bottomOffset: 40,
        });
      })
      .catch(() => {
        Toast.show({
          type: "error",
          text1: "Try again later",
          visibilityTime: 2000,
          topOffset: 100,
          bottomOffset: 40,
        });
      }).finally(()=> setRefreshing(false));
  }, []);

  const { data, isLoading, isError, error } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => await getAllStoreProducts(),
  });

  // Get unique categories and tags
  const categories = [
    ...new Set(data?.map((product) => product.category.name) || []),
  ];
  const tags = [...new Set(data?.map((product) => product.tag) || [])];

  // Filter products based on selected filters
  const filteredProducts = data?.filter((product) => {
    const matchCategory = selectedCategory
      ? product.category.name === selectedCategory
      : true;
    const matchTag = selectedTag ? product.tag === selectedTag : true;
    return matchCategory && matchTag;
  });

  const handleClearFilters = () => {
    setSelectedCategory("");
    setSelectedTag("");
    bottomSheetRef.current?.dismiss();
  };

  const handlePresentModal = useCallback(() => {
    bottomSheetRef.current?.present();
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading products...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-red-500 text-center">
            Error loading products: {error.message}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data?.length) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center p-6 gap-4">
          <FontAwesome5 name="shopping-bag" size={50} color="#9CA3AF" />
          <Text className="text-xl font-medium text-gray-700 text-center">
            No Products Available
          </Text>
          <Text className="text-gray-500 text-center">
            Check back later for new products.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <BottomSheetModalProvider>
        <SafeAreaView className="flex-1 bg-white">
          <View className="p-4 border-b border-gray-200">
            <Text className="text-xl font-semibold text-gray-800">
              All Products
            </Text>
          </View>

          <ScrollView
            className="flex-1 p-4 mb-2"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefreshing}
              />
            }
          >
            <TouchableOpacity onPress={handlePresentModal}>
              <View className="flex-row items-center justify-center gap-2 py-2 bg-slate-100 rounded-xl mb-5">
                <Ionicons name="filter" size={14} color="gray" />
                <Text className="font-medium text-gray-600">
                  Filters {(selectedCategory || selectedTag) && "(Active)"}
                </Text>
              </View>
            </TouchableOpacity>

            {filteredProducts?.length === 0 ? (
              <View className="flex-1 justify-center items-center p-6 gap-4">
                <FontAwesome5 name="search" size={40} color="#9CA3AF" />
                <Text className="text-xl font-medium text-gray-700 text-center">
                  No Matches Found
                </Text>
                <Text className="text-gray-500 text-center">
                  No products match the selected filters.{"\n"}
                  Try adjusting your filter criteria.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-4 justify-between">
                {filteredProducts?.map((product) => (
                  <Link
                    key={product.id}
                    href={`/(tabs)/details/${product.id}`}
                    className="w-[48%]"
                  >
                    <View className="w-full h-[280px] rounded-xl overflow-hidden border border-gray-200 mb-4">
                      <Image
                        source={{ uri: product.images[0] }}
                        className="w-full h-[150px]"
                        resizeMode="cover"
                      />
                      <View className="p-3">
                        <View className="flex-row justify-between items-start mb-2">
                          <Text className="text-xs text-white px-2 py-1 bg-gray-700 rounded-full">
                            {product.category.name}
                          </Text>
                        </View>
                        <Text
                          className="text-sm font-medium mb-1"
                          numberOfLines={1}
                        >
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
            )}
          </ScrollView>
        </SafeAreaView>

        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPoints}
          backgroundStyle={{ backgroundColor: "#CFCFCD" }}
        >
          <BottomSheetView className="flex-1 p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-semibold text-gray-800">
                Filter Products
              </Text>
              <TouchableOpacity onPress={handleClearFilters}>
                <Text className="text-blue-500">Clear All</Text>
              </TouchableOpacity>
            </View>

            <View className="mb-6">
              <Text className="text-base font-medium mb-3">Categories</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category}
                      onPress={() => setSelectedCategory(category)}
                    >
                      <View
                        className={`px-4 py-2 rounded-full border ${
                          selectedCategory === category
                            ? "bg-black border-black"
                            : "border-gray-400"
                        }`}
                      >
                        <Text
                          className={`${
                            selectedCategory === category
                              ? "text-white"
                              : "text-gray-700"
                          }`}
                        >
                          {category}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View>
              <Text className="text-base font-medium mb-3">Tags</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {tags.map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      onPress={() => setSelectedTag(tag)}
                    >
                      <View
                        className={`px-4 py-2 rounded-full border ${
                          selectedTag === tag
                            ? "bg-black border-black"
                            : "border-gray-400"
                        }`}
                      >
                        <Text
                          className={`${
                            selectedTag === tag ? "text-white" : "text-gray-700"
                          }`}
                        >
                          {tag}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
