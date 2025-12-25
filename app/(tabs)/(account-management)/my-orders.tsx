// Import necessary components and hooks
import React, { useCallback, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getUsersOrder } from "@/services/api/order";
import { useUserStore } from "@/store/user-store";
import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import { FontAwesome5 } from "@expo/vector-icons";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

// Define TypeScript interfaces for order data structure
interface OrderItem {
  _id: string;
  product: {
    images: string[];
    name: string;
    description: string;
    price: number;
    id: string;
  };
  store: null;
  quantity: number;
  price: number;
}

interface Order {
  payment: {
    status: string;
    gateway: string;
    amount: number;
    paymentDate: string;
  };
  status: string;
  items: OrderItem[];
  total: number;
  id: string;
}

export default function MyOrders() {
  // Get user data from global store
  const { user } = useUserStore();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const onRefreshing = useCallback(() => {
    setRefreshing(true);
    queryClient
      .invalidateQueries({ queryKey: ["user-orders"] })
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Orders Up-To-Date",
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
      })
      .finally(() => setRefreshing(false));
  }, []);

  // Fetch orders data using React Query
  const {
    data: orders,
    isLoading,
    isError,
    error,
  } = useQuery<Order[]>({
    queryKey: ["user-orders"],
    queryFn: async () =>
      await getUsersOrder({ userId: user?.id!, token: user?.token! }),
  });

  // loading state
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText title="My Orders" route="/(tabs)/account" />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#000" />
        </View>
      </SafeAreaView>
    );
  }

  // error state
  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText title="My Orders" route="/(tabs)/account" />
        <View className="flex-1 justify-center items-center px-4">
          <FontAwesome5 name="shopping-bag" size={50} color="#EF4444" />
          <Text className="text-xl font-semibold text-gray-800 mt-4 text-center">
            Unable to Load Orders
          </Text>
          <Text className="text-gray-500 text-center mt-2">
            We're having trouble fetching your orders. Please check your
            connection and try again.
          </Text>
          <TouchableOpacity
            onPress={() =>
              queryClient.invalidateQueries({ queryKey: ["user-orders"] })
            }
            className="mt-6 bg-black px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-medium">Refresh Orders</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText title="My Orders" route="/(tabs)/account" />
        <View className="flex-1 justify-center items-center px-4">
          <FontAwesome5 name="shopping-basket" size={50} color="#d1d5db" />
          <Text className="text-xl font-semibold text-gray-800 mt-4 text-center">
            No Orders Yet
          </Text>
          <Text className="text-gray-500 text-center mt-2 max-w-[300px]">
            Start shopping and your order history will appear here. Track your
            purchases and reorder your favorite items.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Sort orders by payment date (most recent first)
  const sortedOrders = orders?.slice().sort((a, b) => {
    return (
      new Date(b.payment.paymentDate).getTime() -
      new Date(a.payment.paymentDate).getTime()
    );
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText title="My Orders" route="/(tabs)/account" />

      <Text className="text-sm font-medium text-gray-500 px-4 mt-2">
        Your orders are sorted by most recent first.
      </Text>

      <View className="flex-1 px-4 mt-5">
        <ScrollView
          className=""
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefreshing} />
          }
        >
          {/* Map through orders and render each order card */}
          {sortedOrders?.map((order) => (
            <View
              key={order.id}
              className="mb-4 px-5 py-5 border border-gray-200 rounded-lg bg-gray-100"
            >
              {/* date created */}
              <View className="flex-row items-center gap-5 mb-3">
                <FontAwesome5 name="calendar" size={16} color="gray" />
                <Text className="text-sm text-gray-500">
                  {new Date(order.payment.paymentDate).toLocaleDateString()}
                </Text>
              </View>
              {/* Order status section */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-5">
                  <FontAwesome5
                    name="shopping-basket"
                    size={16}
                    color="black"
                  />
                  <View className="flex-col gap-1">
                    <Text className="font-medium text-blue-600 text-xs ">
                      order status
                    </Text>
                    <Text className="font-medium text-black capitalize">
                      {order.status}
                    </Text>
                  </View>
                </View>
                {/* Navigation indicator */}
                <FontAwesome5
                  name="chevron-right"
                  size={16}
                  color="gray"
                  onPress={() =>
                    router.push(
                      `/(tabs)/(account-management)/order-detail/${order.id}`
                    )
                  }
                />
              </View>

              {/* Order details section */}
              <View className="flex-row items-center justify-between mt-5">
                {/* Order ID display */}
                <View className="flex-row items-center gap-5">
                  <FontAwesome5 name="tag" size={16} color="gray" />
                  <View>
                    <Text className="font-medium text-gray-400 text-xs">
                      Order
                    </Text>
                    <Text className="font-medium text-gray-700 capitalize">
                      {/* Show last 7 characters of order ID */}
                      {order.id.slice(-7)}
                    </Text>
                  </View>
                </View>

                {/* Payment status display */}
                <View className="flex-row items-center gap-5">
                  <FontAwesome5 name="money-check" size={16} color="gray" />
                  <View>
                    <Text className="font-medium text-gray-400 text-xs">
                      Payment status
                    </Text>
                    <Text className="font-medium text-gray-700 capitalize">
                      {order.payment.status}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
