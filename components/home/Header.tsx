import FontAwesome from "@expo/vector-icons/FontAwesome";
import React from "react";
import { Pressable, Text, View } from "react-native";

const Header = () => {
  return (
    <View className="h-fit flex-row justify-between py-3 border border-gray-200 px-5 rounded-xl bg-gray-100 w-[90%] ">
      <View className="flex-row gap-1 items-center">
        <FontAwesome name="building" color={"black"} size={16} />
        <Text>Multistore</Text>
      </View>
      <View className="flex-row gap-5">
        <Pressable>
          <FontAwesome name="search" color={"gray"} size={20} />
        </Pressable>
        <Pressable>
          <FontAwesome name="bars" color={"black"} size={20} />
        </Pressable>
      </View>
    </View>
  );
};

export default Header;
