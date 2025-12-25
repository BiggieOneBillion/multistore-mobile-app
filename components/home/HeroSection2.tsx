import React from "react";
import { View, Text, StyleSheet, ImageBackground } from "react-native";
import Swiper from "react-native-swiper";

const bgImage1 = require("../../assets/images/herosection/1.jpg");
const bgImage2 = require("../../assets/images/herosection/2.jpg");
const bgImage3 = require("../../assets/images/herosection/3.jpg");

export default function MySwiper() {
  return (
    <Swiper
      className="flex-row gap-10"
      style={styles.wrapper}
      autoplayTimeout={5}
    >
      <View style={styles.slide}>
        <ImageBackground source={bgImage1} style={styles.background} resizeMode="cover">
          <View style={styles.overlay}>
            <Text style={styles.text}>Cool and Bougie</Text>
          </View>
        </ImageBackground>
      </View>
      <View style={styles.slide}>
        <ImageBackground source={bgImage2} style={styles.background} resizeMode="cover">
          <View style={styles.overlay}>
            <Text style={styles.text}>Slide 2</Text>
          </View>
        </ImageBackground>
      </View>
      <View style={styles.slide}>
        <ImageBackground source={bgImage3} style={styles.background} resizeMode="cover">
          <View style={styles.overlay}>
            <Text style={styles.text}>Slide 3</Text>
          </View>
        </ImageBackground>
      </View>
    </Swiper>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 50,
  },
  slide: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    marginHorizontal: 10,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
});
