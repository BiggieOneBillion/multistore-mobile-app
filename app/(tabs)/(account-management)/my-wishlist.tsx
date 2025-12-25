import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import {
  getUserWishList,
  deleteUserWishListItem,
} from "@/services/api/wishlist";
import { useUserStore } from "@/store/user-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FontAwesome5 } from "@expo/vector-icons";
import { useCartStore } from "@/store/cart-store";
import { getProductDetails } from "@/services/api/product";
import Toast from "react-native-toast-message";
import { useWishList } from "@/hooks/useWishList";

export type SimpleProduct = {
  images: string[];
  name: string;
  description: string;
  category: { name: string };
  price: number;
  id: string;
};

export type SimpleCartProduct = {
  _id: string;
  product: SimpleProduct;
  store: string;
  addedAt: string;
};

export type SimpleCart = {
  _id: string;
  user: string;
  products: SimpleCartProduct[];
  createdAt: string;
  updatedAt: string;
  __v: number;
};
const MyWishList = () => {
  const { user } = useUserStore();
  const queryClient = useQueryClient();
  const cart = useCartStore();
  const {
    clearWishList,
    deleteAWishList,
    isClearingWishList,
    isDeletingAWishList,
  } = useWishList();

  const {
    data,
    isLoading,
    isError,
  }: { data: SimpleCart | undefined; isLoading: boolean; isError: boolean } =
    useQuery({
      queryKey: ["user-wish-list"],
      queryFn: async () => await getUserWishList(user?.id!, user?.token!),
    });

  const handleRemoveFromWishlist = async (productId: string) => {
    try {
      await deleteAWishList({ productId, token: user?.token! });
      queryClient.invalidateQueries({ queryKey: ["user-wish-list"] });
      Toast.show({
        type: "success",
        text1: "Product Removed from Wishlist",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error removing from wishlist",
        text2: "Please try again later",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
      console.error("Error removing from wishlist:", error);
    }
  };

  const handleClearWishlist = async () => {
    try {
      await clearWishList(user?.token!);
      queryClient.invalidateQueries({ queryKey: ["user-wish-list"] });
      Toast.show({
        type: "success",
        text1: "Wishlist Cleared",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error clearing wishlist",
        text2: "Please try again later",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
      console.error("Error removing from wishlist:", error);
    }
  };

  const handleAddToCart = async (product: SimpleProduct) => {
    try {
      const res = await getProductDetails(product.id);
      cart.addToCart(res);
      Toast.show({
        type: "success",
        text1: "Product Added to Cart",
        text2: "You can go to cart to checkout",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      Toast.show({
        type: "error",
        text1: "Error adding to cart",
        text2: "Please try again later",
        position: "top",
        visibilityTime: 2000,
        autoHide: true,
        topOffset: 30,
        bottomOffset: 40,
      });
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SimpleBackButtonWithText
          title="My WishList"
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
          title="My WishList"
          route="/(tabs)/(account-management)/my-orders"
        />
        <View className="flex-1 justify-center items-center px-4">
          <FontAwesome5 name="heart-broken" size={50} color="#EF4444" />
          <Text className="text-xl font-semibold text-gray-800 mt-4 text-center">
            Oops! Something went wrong
          </Text>
          <Text className="text-gray-500 text-center mt-2">
            We couldn't load your wishlist at the moment
          </Text>
          <TouchableOpacity
            onPress={() =>
              queryClient.invalidateQueries({ queryKey: ["user-wish-list"] })
            }
            className="mt-6 bg-black px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-medium">Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!data || data.products.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText title="My WishList" route="/(tabs)/account" />
      <View className="flex-1 justify-center items-center px-4">
        <FontAwesome5 name="heart" size={50} color="#d1d5db" />
        <Text className="text-xl font-semibold text-gray-800 mt-4 text-center">
          Your Wishlist is Empty
        </Text>
        <Text className="text-gray-500 text-center mt-2 max-w-[300px]">
          Save items you love in your wishlist and come back to them anytime.
        </Text>
      </View>
    </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText title="My WishList" route="/(tabs)/account" />

      <View className="rounded-md bg-slate-100 flex-row items-center w-full px-5 py-2">
        {/* <FontAwesome5 name="trash" size={16} color="#EF4444" className="mr-2" /> */}
        <Text className="text-sm font-semibold">
          {data?.products.length} Products
        </Text>
        <TouchableOpacity
          onPress={handleClearWishlist}
          disabled={isClearingWishList}
          className="ml-auto mr-2"
        >
          <Text className="text-sm font-semibold text-red-500">
            {isClearingWishList ? "Clearing..." : "Clear Wishlist"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6">
        <View className="flex-row items-center gap-[4%] flex-wrap py-4">
          {data?.products.map((item) => (
            <View
              key={item._id}
              className="bg-white rounded-xl border w-[48%] border-gray-200 overflow-hidden"
            >
              <Image
                source={{ uri: item.product.images[0] }}
                className="w-full h-[100px]"
                resizeMode="cover"
              />

              <View className="p-4">
                <View className="flex-row justify-between items-center">
                  <Text className="text-smy truncate border border-gray-100 px-2 py-1 rounded-md text-xs bg-gray-600 text-white">
                    {item.product.category.name}
                  </Text>

                  <TouchableOpacity
                    onPress={() => handleRemoveFromWishlist(item.product.id)}
                    className="p-2"
                  >
                    <FontAwesome5 name="trash" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                <Text className=" font-semibold text-gray-600 flex-1 mb-4">
                  {item.product.name}
                </Text>

                <Text className="text-base font-semibold mb-2">
                  ${item.product.price}
                </Text>

                {/* <Text className="text-sm text-gray-500 mb-4" numberOfLines={2}>
                  {item.product.description}
                </Text> */}

                <TouchableOpacity
                  onPress={() => handleAddToCart(item.product)}
                  className="bg-black py-3 rounded-lg"
                >
                  <Text className="text-white text-center font-medium">
                    Add to Cart
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default MyWishList;
