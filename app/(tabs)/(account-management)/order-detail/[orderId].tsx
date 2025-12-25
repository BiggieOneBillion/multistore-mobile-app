import { getSingleOrder } from "@/services/api/order";
import { useUserStore } from "@/store/user-store";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import {
  View,
  Text,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import { FontAwesome5 } from "@expo/vector-icons";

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

const OrderDetails = () => {
  const { orderId } = useLocalSearchParams();
  const { user } = useUserStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () =>
      await getSingleOrder({ token: user?.token!, orderId: orderId as string }),
  });

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText
          title="Order Details"
          route="/(tabs)/(account-management)/my-orders"
        />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#000" />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText
          title="Order Details"
          route="/(tabs)/(account-management)/my-orders"
        />
        <View className="flex-1 justify-center items-center">
          <Text className="text-red-500">Error loading order details</Text>
        </View>
      </SafeAreaView>
    );
  }

  const order = data[0] as Order;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText
        title="Order Details"
        route="/(tabs)/(account-management)/my-orders"
      />

      <ScrollView className="flex-1 px-4">
        {/* Order Status Card */}
        <View className="mb-4 px-5 py-5 mt-5 border border-gray-200 rounded-lg bg-gray-100">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-5">
              <FontAwesome5 name="shopping-basket" size={16} color="black" />
              <View className="flex-col gap-1">
                <Text className="font-medium text-blue-600 text-xs">
                  Order Status
                </Text>
                <Text className="font-medium text-black capitalize">
                  {order?.status}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row items-center justify-between mt-5">
            <View className="flex-row items-center gap-5">
              <FontAwesome5 name="tag" size={16} color="gray" />
              <View>
                <Text className="font-medium text-gray-400 text-xs">
                  Order ID
                </Text>
                <Text className="font-medium text-gray-700">
                  {order?.id.slice(-7)}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-5">
              <FontAwesome5 name="calendar" size={16} color="gray" />
              <View>
                <Text className="font-medium text-gray-400 text-xs">
                  Order Date
                </Text>
                <Text className="font-medium text-gray-700">
                  {new Date(order?.payment.paymentDate).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Payment Details Card */}
        <View className="mb-4 px-5 py-5 border border-gray-200 rounded-lg bg-gray-100">
          <Text className="font-semibold text-lg mb-4">Payment Details</Text>
          <View className="flex-col gap-3">
            <View className="flex-row justify-between">
              <Text className="text-gray-500">Payment Method</Text>
              <Text className="font-medium capitalize">
                {order?.payment.gateway}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-500">Payment Status</Text>
              <Text className="font-medium capitalize">
                {order?.payment.status}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-500">Total Amount</Text>
              <Text className="font-medium">${order?.payment.amount}</Text>
            </View>
          </View>
        </View>

        {/* Order Items Card */}
        <View className="mb-4 px-5 py-5 border border-gray-200 rounded-lg bg-gray-100">
          <Text className="font-semibold text-lg mb-4">Order Items</Text>
          <View className="space-y-4">
            {order?.items.map((item: OrderItem) => (
              <View
                key={item._id}
                className="flex-row gap-3 border-b border-gray-200 pb-4"
              >
                <Image
                  source={{ uri: item.product.images[0] }}
                  className="w-20 h-20 rounded-lg"
                  resizeMode="cover"
                />
                <View className="flex-1 justify-between">
                  <Text className="font-medium text-base">
                    {item.product.name}
                  </Text>
                  <View className="flex-row justify-between items-center mt-2">
                    <Text className="text-gray-500">Qty: {item.quantity}</Text>
                    <Text className="font-medium">${item.price}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Order Total */}
          <View className="mt-4 pt-4 border-t border-gray-200">
            <View className="flex-row justify-between items-center">
              <Text className="font-semibold text-lg">Total</Text>
              <Text className="font-semibold text-lg">${order?.total}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderDetails;
