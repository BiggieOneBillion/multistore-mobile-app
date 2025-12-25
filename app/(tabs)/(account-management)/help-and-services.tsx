import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import { View, Text, SafeAreaView, ScrollView } from "react-native";
const HelpAndServices = () => {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText title="Help And Services" route="/(tabs)/account" />

      <ScrollView className="flex-1 px-6">

      </ScrollView>
    </SafeAreaView>
  );
};
export default HelpAndServices;
