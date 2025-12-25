import { Link } from "expo-router";
import { View, Text, Image, Dimensions } from "react-native";
import { Product } from "@/types/product";

type Prop = {
  sectionTitle: string;
  data: Product[];
};

const ProductDisplaySections = ({ sectionTitle, data }: Prop) => {
  const { width } = Dimensions.get("window");
  const cardWidth = (width * 0.9 - 15) / 2;

  const renderProduct = (item: Product) => (
    <Link key={item.id} href={`/(tabs)/details/${item.id}`}>
      <View
        className="mb-4 rounded-2xl bg-white overflow-hidden"
        style={{ width: cardWidth }}
      >
        <View className="relative">
          <Image
            source={{ uri: item.images[0] }}
            className="w-full h-[200px]"
            resizeMode="cover"
          />
          <View className="absolute top-2 left-2 flex-row gap-2">
            {item.discount?.value! > 0 && (
              <View className="bg-red-500 px-2 py-1 rounded-full">
                <Text className="text-white text-xs">
                  -{item.discount?.value}%
                </Text>
              </View>
            )}
            <View className="bg-black/70 px-2 py-1 rounded-full">
              <Text className="text-white text-xs">{item.tag}</Text>
            </View>
          </View>
        </View>

        <View className="p-3 gap-1">
          <Text className="text-xs text-gray-500">{item.category.name}</Text>
          <Text className="text-sm font-medium" numberOfLines={1}>
            {item.name}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-sm font-semibold">
              ${(item.price * (1 - item.discount?.value! / 100)).toFixed(2)}
            </Text>
            {item.discount?.value! > 0 && (
              <Text className="text-xs text-gray-400 line-through">
                ${item.price.toFixed(2)}
              </Text>
            )}
          </View>
        </View>
      </View>
    </Link>
  );

  return (
    <View className="flex-col w-[90%] mx-auto gap-5">
      <Text className="font-semibold text-xl text-black">{sectionTitle}</Text>
      <View className="flex-row flex-wrap justify-between">
        {data.map(renderProduct)}
      </View>
    </View>
  );
};

export default ProductDisplaySections;
