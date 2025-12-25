import { getRelatedProduct } from "@/services/api/product";
import { Product } from "@/types/product";
import { useQuery } from "@tanstack/react-query";
import {
  View,
  Text,
  FlatList,
  Image,
  Dimensions,
  TouchableHighlight,
} from "react-native";
import { Link, router } from "expo-router";
import { Pressable, ScrollView } from "react-native-gesture-handler";

type Props = {
  productId: string;
  categoryId: string;
  closeSheet: () => void;
};

const Recommendation = ({ productId, categoryId, closeSheet }: Props) => {
  const { width } = Dimensions.get("window");
  const CARD_WIDTH = width * 0.6;

  const {
    data: relatedProducts,
    isLoading,
    isError,
    error,
  } = useQuery<Product[]>({
    queryKey: ["product-recommendation", productId, categoryId],
    queryFn: async () => await getRelatedProduct({ productId, categoryId }),
  });

  if (isLoading) {
    return (
      <View className="p-4">
        <Text className="text-gray-500">Loading recommendations...</Text>
      </View>
    );
  }

  if (isError || !relatedProducts?.length) {
    return null;
  }

  return (
    <View className="py-4 flex-1">
      <Text className="text-lg font-semibold px-4 mb-4">Similar Products</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      >
        {relatedProducts.map((product) => (
          <Pressable
            key={product.id}
            onPress={() => {
              router.push(`/(tabs)/details/${product.id}`);
              closeSheet();
            }}
          >
            <View style={{ width: CARD_WIDTH }}>
              <View className="rounded-xl overflow-hidden border border-gray-200 w-[300px]y">
                <Image
                  source={{ uri: product.images[0] }}
                  className="w-full h-[200px]"
                  resizeMode="cover"
                />
                <View className="p-3">
                  <View className="flex-row justify-between items-start mb-2">
                    {/* <Text className="text-xs text-white px-2 py-1 bg-gray-700 rounded-full">
                    {product.tag}
                  </Text> */}
                  </View>
                  <Text
                    className="text-base text-gray-600 w-full truncate font-mediumy mb-1"
                    numberOfLines={1}
                  >
                    {product.name}
                  </Text>
                  {/* <Text className="text-gray-500 text-xs mb-2" numberOfLines={2}>
                  {product.description}
                </Text> */}
                  <View className="flex-row items-center gap-3">
                    <Text className="text-base font-semibold ">
                      ${product.price}
                    </Text>
                    <Text className="text-sm text-gray-400">
                      {product.discount?.value}% discount
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

export default Recommendation;
