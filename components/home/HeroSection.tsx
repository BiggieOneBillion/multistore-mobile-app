import {
  Dimensions,
  View,
  Text,
  StyleSheet,
  ImageBackground,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

// Use require to import local images

const bgImage1 = require("../../assets/images/herosection/1.jpg");
const bgImage2 = require("../../assets/images/herosection/2.jpg");
const bgImage3 = require("../../assets/images/herosection/3.jpg");

const { width: SCREEN_WIDTH }: { width: number } = Dimensions.get("window");

const mainData = [
  {
    title: "Slide 1",
    bgimg: bgImage1,
  },
  {
    title: "Slide 2",
    bgimg: bgImage2,
  },
  {
    title: "Slide 3",
    bgimg: bgImage3,
  },
];

const HeroSection = () => {
  return (
    <View className="h-[250px] bg-whitey rounded-md p-3y">
      <View className="flex-1 items-center justify-center ">
        <Carousel
          loop
          width={SCREEN_WIDTH * 0.9}
          height={250}
          autoPlay={true}
          data={mainData}
          scrollAnimationDuration={3000}
          renderItem={({ index }) => (
            <View style={[styles.slide]}>
              <ImageBackground
                source={mainData[index].bgimg}
                style={[styles.background]}
                resizeMode="cover"
                imageStyle={{ opacity: 0.6 }}
               
              >
                <View style={styles.overlay}>
                  <Text style={styles.text}>{mainData[index].title}</Text>
                </View>
              </ImageBackground>
            </View>
          )}
        />
      </View>
    </View>
  );
};

const getColor = (index: number) => {
  const colors = ["#FFA07A", "#7B68EE", "#3CB371"];
  return colors[index % colors.length];
};

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 50,
    width: '90%',
    alignSelf: 'center',

  },
  text: {
    fontSize: 30,
    color: "#ffffff",
    fontWeight: "bold",
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  background: {
    flex: 1,
    width: '100%',
    justifyContent: "center",
    backgroundColor: '#000',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HeroSection;
