import { View, Text, SafeAreaView, ScrollView, Pressable } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { RelativePathString, router } from "expo-router";
import { useUserStore } from "@/store/user-store";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useCallback, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AuthModal from "@/components/shared/AuthModal";

const routeConfig = [
  {
    icon: "cog",
    name: "My Account",
    link: `/(tabs)/(account-management)/my-account`,
  },
  {
    icon: "buromobelexperte",
    name: "My Orders",
    link: `/(tabs)/(account-management)/my-orders`,
  },
  {
    icon: "heart",
    name: "My Wishlist",
    link: `/(tabs)/(account-management)/my-wishlist`,
  },
  {
    icon: "question-circle",
    name: "Get Help and Support",
    link: `/(tabs)/(account-management)/help-and-services`,
  },
];

const Account = () => {
  const user = useUserStore();

  const AuthBottomSheetRef = useRef<BottomSheetModal>(null);
  const AuthSnapPoints = ["100%"];

  const handleAuthModal = useCallback(() => {
    AuthBottomSheetRef.current?.present();
  }, []);

  const handleCloseAuthModal = useCallback(() => {
    AuthBottomSheetRef.current?.dismiss();
  }, []);

  const handlePress = (route: RelativePathString) => {
    if (!user.user) {
      handleAuthModal();
      return;
    }
    router.push(route);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "grey" }}>
      <BottomSheetModalProvider>
        <SafeAreaView className="flex-1 bg-white">
          <View className="p-4 border-b border-gray-200">
            <Text className="text-xl font-semibold">Account Settings</Text>
          </View>

          <ScrollView className="flex-1">
            <View className="p-4">
              {routeConfig.map((route, index) => (
                <Pressable
                  key={index}
                  onPress={() => handlePress(route.link as RelativePathString)}
                  className="flex-row items-center p-4 bg-gray-50 rounded-xl mb-3"
                >
                  <View className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center">
                    <FontAwesome5 name={route.icon} size={18} color="#374151" />
                  </View>
                  <Text className="ml-4 text-base font-medium text-gray-700">
                    {route.name}
                  </Text>
                  <FontAwesome5
                    name="chevron-right"
                    size={14}
                    color="#9CA3AF"
                    style={{ marginLeft: "auto" }}
                  />
                </Pressable>
              ))}
            </View>
          </ScrollView>
          <BottomSheetModal
            ref={AuthBottomSheetRef}
            index={0}
            snapPoints={AuthSnapPoints}
            backgroundStyle={{ backgroundColor: "#f8f8f8" }}
          >
            <BottomSheetView className="flex-1 flex-row items-start">
              <AuthModal closeModal={handleCloseAuthModal} />
            </BottomSheetView>
          </BottomSheetModal>
        </SafeAreaView>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default Account;
