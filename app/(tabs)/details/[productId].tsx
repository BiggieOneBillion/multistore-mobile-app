import { useLocalSearchParams } from "expo-router";
import {
  View,
  Text,
  SafeAreaView,
  Image,
  Dimensions,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import BackButton from "@/components/shared/BackButton";
import { FontAwesome, FontAwesome5 } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProductDetails } from "@/services/api/product";
import { Product } from "@/types/product";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  GestureHandlerRootView,
  Pressable,
} from "react-native-gesture-handler";
import { useCartStore } from "@/store/cart-store";
import Recommendation from "@/components/product-details/recommendations";
import CartModal from "@/components/home/cart-modal";
import { useWishList } from "@/hooks/useWishList";
import Toast from "react-native-toast-message";
import { useUserStore } from "@/store/user-store";
import { getUserWishList } from "@/services/api/wishlist";
import { SimpleCart } from "../(account-management)/my-wishlist";

const ProductDetails = () => {
  const { productId } = useLocalSearchParams();
  const { height } = Dimensions.get("window");
  const [btnDisabled, setBtnDisabled] = useState(false);
  const queryClient = useQueryClient();
  const { deleteAWishList } = useWishList();

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = ["50%"];

  const cartBottomSheetRef = useRef<BottomSheetModal>(null);
  const cartSnapPoints = ["100%"];

  const recommendationBottomSheetRef = useRef<BottomSheetModal>(null);
  const recommendationSnapPoints = ["50%"];

  const handleRecommendationModal = useCallback(() => {
    recommendationBottomSheetRef.current?.present();
  }, []);

  const handleCartPresentModal = useCallback(() => {
    cartBottomSheetRef.current?.present();
  }, []);

  const handleCartModalClose = useCallback(() => {
    cartBottomSheetRef.current?.dismiss();
  }, []);

  const handlePresentModal = useCallback(() => {
    bottomSheetRef.current?.present();
  }, []);

  const handleCloseRemmondationModal = useCallback(() => {
    recommendationBottomSheetRef.current?.dismiss();
  }, []);

  const cart = useCartStore();

  const { user } = useUserStore();

  const { createWishList, isCreatingWishList } = useWishList();

  const handleAddToCart = () => {
    cart.addToCart(product as Product);
    setBtnDisabled(true);
    setTimeout(() => {
      setBtnDisabled(false);
    }, 2000);
  };

  const handleAddToWishList = async () => {
    if (!user?.token) {
      Toast.show({
        type: "error",
        text1: "You must be logged in to add to wishlist",
      });
      return;
    }
    try {
      await createWishList({
        token: user?.token!,
        wishList: { productId: productId as string },
      });
      Toast.show({
        type: "success",
        text1: "Product added to wishlist",
      });
      queryClient.invalidateQueries({ queryKey: ["user-wish-list"] });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to add product to wishlist",
      });
    }
  };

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

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["products-details", productId],
    queryFn: async () => await getProductDetails(productId as string),
  });

  const [inWishList, setInWishList] = useState(false);

  const {
    data: wishlist,
    isLoading: isLoadingWishlist,
    isError,
  }: {
    data: SimpleCart | undefined;
    isLoading: boolean;
    isError: boolean;
  } = useQuery({
    queryKey: ["user-wish-list", productId],
    queryFn: async () => await getUserWishList(user?.id!, user?.token!),
  });

  useEffect(() => {
    if (wishlist && wishlist.products.length > 0) {
      const isInWishList = wishlist.products.some((producte) => {
        return producte.product.id === productId;
      });
      setInWishList(isInWishList);
    }
  }, [wishlist, productId]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <BackButton title="Product Details" />
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading product details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <BackButton title="Product Details" />
        <View className="flex-1 justify-center items-center p-6 gap-4">
          <FontAwesome5 name="box-open" size={50} color="#9CA3AF" />
          <Text className="text-xl font-medium text-gray-700 text-center">
            Product Not Found
          </Text>
          <Text className="text-gray-500 text-center">
            Sorry, we couldn't find the product you're looking for.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  console.log("inWishList", inWishList);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "grey" }}>
      <BottomSheetModalProvider>
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between mr-3">
            <BackButton title="Product Details" />
            <Pressable onPress={handleCartPresentModal} className="flex-row">
              <View className="relative flex-row items-center gap-1">
                <FontAwesome5 name="box-open" size={20} color="#9CA3AF" />
                <View className="bg-black h-5 w-5 rounded-full flex items-center justify-center">
                  <Text className="text-white text-sm font-semibold">
                    {cart.cart.length}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
          <View className="flex-1">
            <Image
              source={{ uri: product.images[0] }}
              style={{ height: height * 0.4 }}
              className="w-full"
              resizeMode="cover"
            />

            <View className="p-6 flex-1">
              <View className="flex-row justify-between items-start mb-4">
                <Text className="text-2xl font-semibold flex-1 mr-4">
                  {product.name}
                </Text>
                {/* <Text className="text-xl font-bold text-gray-900">
              ${product.price}
            </Text> */}
              </View>

              <View className="flex-row justify-between items-start">
                <View className="flex-row gap-2 mb-6">
                  <Text className="text-sm border text-gray-700 px-3 py-1 rounded-lg">
                    {product.category.name}
                  </Text>
                  {/* <Text className="text-sm border text-gray-700 px-3 py-1 rounded-lg">
                    {product.tag}
                  </Text> */}
                  {/* Press to show recommended products */}
                  <Pressable onPress={handleRecommendationModal}>
                    <Text className="text-sm border bg-gray-700 text-gray-700y text-white px-3 py-1 rounded-lg">
                      Recommended For You
                    </Text>
                  </Pressable>
                </View>
                {isLoadingWishlist ? ( // if wishlist is loading show the spinner
                  <ActivityIndicator size="small" color="red" />
                ) : (
                  <>
                    {isCreatingWishList ? (
                      <ActivityIndicator size="small" color="gray" />
                    ) : inWishList ? (
                      <TouchableOpacity
                        onPress={() =>
                          handleRemoveFromWishlist(productId as string)
                        }
                      >
                        <FontAwesome name="heart" size={24} color="red" />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity onPress={handleAddToWishList}>
                        <FontAwesome5 name="heart" size={24} color="gray" />
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>

              <View className="px-2 mb-3 py-3 bg-gray-200 bordery border-gray-300 rounded-xl flex-row gap-4 items-center">
                <Text className="text-sm text-gray-700 font-semibold">
                  ${product.price}.00
                </Text>
                <Text className="text-sm text-gray-500">
                  {product.discount?.value}% discount
                </Text>
              </View>

              <View>
                <Text className="text-lg font-medium mb-1">Description</Text>
                <TouchableOpacity onPress={handlePresentModal}>
                  <View className="gap-2">
                    <Text
                      className="text-gray-600 leading-6"
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {product.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                disabled={btnDisabled}
                className="mt-auto disabled:bg-gray-600 bg-black/90 rounded-xl"
                onPress={handleAddToCart}
              >
                <View className=" px-4 py-3  flex-row gap-3 items-center justify-center">
                  <FontAwesome5 name="cart-plus" size={14} color="#fff" />
                  <Text className="text-white">Add to Cart</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
        {/* BOTTOM MODAL FOR THE FULL PRODUCT DESCRIPTION */}
        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPoints}
          backgroundStyle={{ backgroundColor: "#f8f8f8" }}
        >
          <BottomSheetView style={styles.contentContainer}>
            <View className="flex-1 p-6">
              <Text className="text-xl text-gray-700 font-semibold mb-4">
                Product Description
              </Text>
              <Text className="text-gray-600 leading-6 text-sm">
                {product.description} Lorem ipsum dolor sit amet, consectetur
                adipisicing elit. Consectetur veritatis rerum odit deserunt sunt
                nihil ullam blanditiis? Doloremque aspernatur reiciendis
                praesentium sed! Dicta deserunt ut est, illum provident neque
                beatae eius ullam iusto laboriosam architecto hic praesentium,
                corrupti nam perferendis non quo quibusdam eaque ad. Architecto
                necessitatibus iste, illo voluptate nisi et corrupti tempore
                sapiente facilis hic assumenda expedita debitis ipsa atque quos
                doloribus, voluptates alias? Esse veritatis, reprehenderit
                ratione est inventore dignissimos officiis saepe error voluptas
                numquam recusandae ab? Est, ipsa molestiae ullam earum labore
                cupiditate excepturi architecto? Numquam rem reprehenderit quo
                ut nostrum, in commodi quam et nihil.
              </Text>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
        {/* BOTTOM MODAL FOR THE CART  */}
        <BottomSheetModal
          ref={cartBottomSheetRef}
          index={0}
          snapPoints={cartSnapPoints}
          backgroundStyle={{ backgroundColor: "#f8f8f8" }}
        >
          <BottomSheetView className="flex-1 flex-row items-start">
            <CartModal closeModal={handleCartModalClose} />
          </BottomSheetView>
        </BottomSheetModal>
        {/* BOTTOM MODAL FOR PRODUCT RECOMMENDATION   */}
        <BottomSheetModal
          ref={recommendationBottomSheetRef}
          index={0}
          snapPoints={recommendationSnapPoints}
          backgroundStyle={{ backgroundColor: "#f8f8f8" }}
        >
          <BottomSheetView className="flex-1 flex-row items-start">
            <Recommendation
              categoryId={product.category.id}
              productId={product.id}
              closeSheet={handleCloseRemmondationModal}
            />
          </BottomSheetView>
        </BottomSheetModal>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "grey",
  },
  contentContainer: {
    flex: 1,
    alignItems: "center",
  },
});

export default ProductDetails;
