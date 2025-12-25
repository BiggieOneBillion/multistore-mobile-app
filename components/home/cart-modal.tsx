import { useCartStore } from "@/store/cart-store";
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";

type Props = {
  closeModal: () => void;
};

const CartModal = ({ closeModal }: Props) => {
  const cart = useCartStore((state) => state.cart);
  const totalPrice = useCartStore((state) => state.getTotalPrice());
  const totalItems = useCartStore((state) => state.getTotalItems());
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  if (cart.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center p-6 gap-4">
          <FontAwesome5 name="shopping-cart" size={50} color="#9CA3AF" />
          <Text className="text-xl font-medium text-gray-700 text-center">
            Your Cart is Empty
          </Text>
          <Text className="text-gray-500 text-center">
            Add items to start shopping
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="p-4 border-b border-gray-200 mb-4 flex-row items-center justify-between">
        <Text className="text-xl font-semibold">Cart ({totalItems} items)</Text>
        <Pressable onPress={() => closeModal()}>
          <FontAwesome5 name="window-close" size={16} color="#EF4444" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-4 ">
        {cart.map((item) => (
          <View
            key={item.id}
            className="bg-white rounded-xl border border-gray-200 p-4 mb-4"
          >
            <View className="flex-row gap-4">
              <Image
                source={{ uri: item.images[0] }}
                className="w-[100px] h-[100px] rounded-lg"
                resizeMode="cover"
              />

              <View className="flex-1">
                <View className="flex-row justify-between items-start">
                  <Text
                    className="font-medium text-base flex-1 mr-4"
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeFromCart(item.id)}
                    className="p-2"
                  >
                    <FontAwesome5 name="times" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                <Text className="text-gray-500 mb-2">
                  Unit Price: ${item.price}
                </Text>

                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center gap-3 bg-gray-100 rounded-full px-3 py-1">
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <FontAwesome5 name="minus" size={12} />
                    </TouchableOpacity>
                    <Text className="font-medium min-w-[20px] text-center">
                      {item.quantity}
                    </Text>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <FontAwesome5 name="plus" size={12} />
                    </TouchableOpacity>
                  </View>
                  <Text className="font-semibold">
                    Total: ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View className="p-4 border-t border-gray-200 bg-white">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-gray-500">Total Amount</Text>
          <Text className="text-xl font-semibold">
            ${totalPrice.toFixed(2)}
          </Text>
        </View>
        <TouchableOpacity className="bg-black py-4 rounded-xl">
          <Text className="text-white text-center font-medium">
            Proceed to Checkout
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CartModal;
