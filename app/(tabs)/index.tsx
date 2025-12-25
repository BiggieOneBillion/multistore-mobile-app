import MySwiper from "@/components/home/HeroSection2";
import Header from "@/components/home/Header";
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import Category from "@/components/home/Category";
import ProductDisplaySections from "@/components/shared/ProductDisplaySections";
import { ScrollView } from "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { product1, product2 } from "@/components/home/data";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllStoreProducts } from "@/services/api/product";
import { Product } from "@/types/product";
import { router } from "expo-router";
import { FontAwesome5 } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import Toast from "react-native-toast-message";

export default function Index() {
  const { data, isLoading, isError } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => await getAllStoreProducts(),
  });

  const queryClient = useQueryClient();

  const [refreshing, setRefreshing] = useState(false);

  const onRefreshing = useCallback(() => {
    setRefreshing(true);
    queryClient.invalidateQueries({ queryKey: ["products"] }).then(() => {
      Toast.show({
        type: "success",
        text1: "Store Up-To-Date",
        visibilityTime: 2000,
        topOffset: 100,
        bottomOffset: 40,
      });
    }).catch(() => {
      Toast.show({
        type: "error",
        text1: "Try again later",
        visibilityTime: 2000,
        topOffset: 100,
        bottomOffset: 40,
      });
    }).finally(()=> setRefreshing(false));
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center gap-4">
          <ActivityIndicator size="large" color="#000" />
          <Text className="text-gray-600 font-medium">
            Loading amazing products for you...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-4">
          <FontAwesome5 name="store-alt-slash" size={50} color="#EF4444" />
          <Text className="text-xl font-semibold text-gray-800 mt-4 text-center">
            Oops! Something went wrong
          </Text>
          <Text className="text-gray-500 text-center mt-2 max-w-[300px]">
            We're having trouble loading the products. Please check your
            connection and try again.
          </Text>
          <Pressable
            onPress={() =>
              queryClient.invalidateQueries({ queryKey: ["products"] })
            }
            className="mt-6 bg-black px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-medium">Try Again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Filter featured and latest products
  const featuredProducts = data?.filter(
    (product) => product.tag === "featured"
  );
  const latestProducts = data?.filter((product) => product.tag === "latest");

  return (
    <SafeAreaView className="flex-1">
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1">
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
              paddingBottom: 20,
            }}
            bounces={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefreshing}
              />
            }
          >
            <View style={styles.container}>
              <View className="mx-auto flex-col items-center py-5 gap-5 w-full">
                {/* <Header /> */}
                <View className="h-[150px] w-[90%]">
                  <MySwiper />
                </View>
                <Category />
                <ProductDisplaySections
                  sectionTitle="Featured Products"
                  data={featuredProducts!}
                />
                <ProductDisplaySections
                  sectionTitle="Latest Products"
                  data={latestProducts!}
                />
                <View className="flex items-center justify-center">
                  <Pressable
                    onPress={() => router.push("/(tabs)/shop")}
                    className="bg-black px-3 py-2 rounded-lg"
                  >
                    <Text className="text-sm text-gray-400">
                      View All Products
                    </Text>
                  </Pressable>
                </View>
                <View className="flex items-center justify-center">
                  <Text className="text-sm text-gray-400">
                    Copyright © 2023 All rights reserved.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </GestureHandlerRootView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
