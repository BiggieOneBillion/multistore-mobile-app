import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import { Entypo, FontAwesome5 } from "@expo/vector-icons";
import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Touchable,
  BackHandler,
  StyleSheet,
  Modal,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { set, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BottomSheet, {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useRef, useCallback, useMemo, useState, useEffect } from "react";
import {
  GestureHandlerRootView,
  Pressable,
} from "react-native-gesture-handler";
import { Paystack, paystackProps } from "react-native-paystack-webview";
import { Order } from "@/types/orders";
import { useUserStore } from "@/store/user-store";
import { useCartStore } from "@/store/cart-store";
import { useOrder } from "@/hooks/useOrder";
import Toast from "react-native-toast-message";
import { verifyPayment } from "@/services/api/paystack";
import { router } from "expo-router";
import { IUserAddress, useUserAddressStore } from "@/store/user-address-store";
import "react-native-get-random-values";
import { v4 } from "uuid";

const checkoutSchema = z.object({
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  zipCode: z.string().min(1, "Zip code is required"),
  address: z.string().min(1, "Address is required"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  firstname: z.string().min(1, "First name is required"),
  lastname: z.string().min(1, "Last name is required"),
  email: z.string().email().min(1, "email is required"),
});

const formInItValue = {
  state: "",
  city: "",
  country: "",
  zipCode: "",
  address: "",
  phoneNumber: "",
  firstname: "",
  lastname: "",
  email: "",
};

export interface PaymentTransactionRef {
  message: string;
  redirecturl: string;
  reference: string;
  status: string;
  trans: string;
  transaction: string;
  trxref: string;
}

export interface PaymentResponse {
  data?: {
    event: string;
    transactionRef: PaymentTransactionRef;
  };
  status: string;
  transactionRef: PaymentTransactionRef;
}

type CheckoutSchema = z.infer<typeof checkoutSchema>;

const CheckOutScreen = () => {
  const [useDefaultInfo, setUseDefaultInfo] = useState(false);
  const [showPaymentBtn, setShowPaymentBtn] = useState(false);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const { user } = useUserStore();
  const { cart, getTotalPrice } = useCartStore();
  const { createOrderFn, createOrderError } = useOrder();

  const [modalVisible, setModalVisible] = useState(false);
  // payment states
  const userAddressBottomSheetRef = useRef<BottomSheetModal>(null);
  const paystackWebViewRef = useRef<paystackProps.PayStackRef>();
  const snapPoints = useMemo(() => ["70%", "75%"], []);

  const { addAddress, defaultAddress, userAddress, setDefaultAddress } =
    useUserAddressStore();

  const handleAdressSelectionModal = useCallback(() => {
    userAddressBottomSheetRef.current?.expand();
  }, []);

  const handleCheckOutDetailModal = useCallback(() => {
    bottomSheetRef.current?.expand();
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
    getValues,
    setValue,
    reset,
  } = useForm<CheckoutSchema>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: formInItValue,
  });

  const {
    address,
    city,
    country,
    phoneNumber,
    state,
    zipCode,
    email,
    firstname,
    lastname,
  } = getValues();

  const handleCheckOutModalClose = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  const onSubmit = (data: CheckoutSchema) => {
    console.log(data);
    bottomSheetRef.current?.close();
    setShowPaymentBtn(true);
    addAddress(data);
    if (defaultAddress === null) {
      setDefaultAddress(data);
    }
  };

  const handleCreateOrder = async (paymentInfo: {
    authorization_url: string | undefined;
    reference: string | undefined;
    status: string;
    transactionId: string;
  }) => {
    // open modal
    setModalVisible(true);
    const order: Order = {
      buyer: user?.id!,
      items: cart.map((el) => {
        return {
          product: el.id,
          quantity: el.quantity,
        };
      }),
      shippingAddress: {
        city: city,
        country: country,
        state: state,
        street: address,
        zipCode: zipCode,
      },
      payment: {
        lastAttempt: new Date(),
        authorization_url: paymentInfo.authorization_url,
        amount: getTotalPrice(),
        reference: paymentInfo.reference,
        attempts: 1,
        status: paymentInfo.status as "success" | "pending" | "failed",
        paymentDate: new Date(),
        transaction_id: paymentInfo.transactionId,
      },
      status: "processing",
    };

    // setIsLoading(true);
    try {
      const res = await createOrderFn({
        data: order,
        token: user?.token!,
        userId: user?.id!,
      });

      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Order Created 👌",
      });

      console.log(res);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: `Order failed 😢 ${createOrderError?.message}`,
      });
    }
    // setIsLoading(false);
    setTimeout(() => {
      setModalVisible(false);
      router.push("/(tabs)/(account-management)/my-orders");
    }, 3000);
  };

  const handleSuccessfulPayment = async (res: PaymentResponse) => {
    const payment = {
      authorization_url: res.data?.transactionRef.redirecturl,
      reference: res.data?.transactionRef.reference,
      status: res.status,
      transactionId: res.data?.transactionRef.transaction!,
    };

    try {
      // verify the payment
      await verifyPayment(res.data?.transactionRef.reference!);
      // make the request to the backend!!
      // create the order.
      await handleCreateOrder(payment);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSetNewDefault = useCallback((info: IUserAddress) => {
    setDefaultAddress(info);
    userAddressBottomSheetRef.current?.close();
  }, []);

  useEffect(() => {
    if (defaultAddress) {
      reset({
        ...defaultAddress,
      });
    }
  }, [defaultAddress]);

  useEffect(() => {
    const backAction = () => {
      if (modalVisible) {
        // Prevent back button from closing the modal
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [modalVisible]);

  useEffect(() => {
    reset();
  }, [isSubmitSuccessful]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "grey" }}>
      <BottomSheetModalProvider>
        <SafeAreaView className="flex-1 flex-col bg-white">
          <SimpleBackButtonWithText title="Checkout" route="/(tabs)/cart" />
          {/* main container */}
          <View className="px-5 mt-5 flex-col gap-10">
            <View className="flex-row justify-between items-stretch gap-4">
              {/* for stored address */}
              {defaultAddress && userAddress.length > 0 && (
                <View className="flex items-center py-2 rounded-md bg-slate-300 flex-1">
                  <Pressable onPress={handleAdressSelectionModal}>
                    <Text>Your Address</Text>
                  </Pressable>
                </View>
              )}

              <View className="flex items-center py-2 rounded-md bg-slate-300 flex-1">
                <Pressable onPress={handleCheckOutDetailModal}>
                  <Text>Enter details</Text>
                </Pressable>
              </View>
            </View>
            {/* address card */}
            <View className="flex-col gap-4 px-4 py-4 bg-gray-300 rounded-md">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <FontAwesome5 name="address-card" size={18} color="black" />
                  <Text className="text-sm font-semibold">
                    Shipping Address (Add New)
                  </Text>
                </View>
                {/* <TouchableOpacity
                  onPress={() => bottomSheetRef.current?.expand()}
                >
                  <FontAwesome5 name="plus" size={16} color="black" />
                </TouchableOpacity> */}
              </View>
              {/* fields */}
              <View className="flex-col gap-5">
                <View className="flex-row items-center w-full justify-between">
                  <View className="flex-col items-centery gap-1">
                    <Text className="text-sm font-semibold text-gray-600">
                      State:
                    </Text>
                    <Text className="text-smy font-medium">{state}</Text>
                  </View>
                  <View className="flex-col items-end gap-1">
                    <Text className="text-sm font-semibold text-gray-600">
                      City:
                    </Text>
                    <Text className="text-smy font-medium">{city}</Text>
                  </View>
                </View>
                <View className="flex-row items-center w-full justify-between">
                  <View className="flex-col items-centery gap-1">
                    <Text className="text-sm font-semibold text-gray-600">
                      Country:
                    </Text>
                    <Text className="text-smy font-medium">{country}</Text>
                  </View>
                  <View className="flex-col items-centery gap-1">
                    <Text className="text-sm font-semibold text-gray-600">
                      Zip code:
                    </Text>
                    <Text className="text-smy font-medium">{zipCode}</Text>
                  </View>
                </View>
                <View className="flex-col items-centery gap-1">
                  <Text className="text-sm font-semibold text-gray-600">
                    Address:
                  </Text>
                  <Text className="text-smy font-medium">{address}</Text>
                </View>
                <View className="flex-col items-centery gap-1">
                  <Text className="text-sm font-semibold text-gray-600">
                    Phone Number:
                  </Text>
                  <Text className="text-smy font-medium">{phoneNumber}</Text>
                </View>
              </View>
            </View>
            {/* personal card */}
            <View className="flex-col gap-2">
              {/* option to use default personal info */}
              <Pressable onPress={() => setUseDefaultInfo(!useDefaultInfo)}>
                <View className="flex-row items-center gap-2">
                  <View
                    className={`flex-row items-center justify-center p-1 border rounded-md ${
                      useDefaultInfo ? "bg-black" : "bg-inherit"
                    }`}
                  >
                    <FontAwesome5
                      name="check"
                      size={8}
                      color={`${useDefaultInfo ? "white" : "black"}`}
                    />
                  </View>
                  <Text className="text-sm font-medium capitalize">
                    use default Personal info
                  </Text>
                </View>
              </Pressable>
              {/* The personal card */}
              <View className="flex-col gap-4 px-4 py-4 bg-gray-300 rounded-md">
                <View className="flex-row items-center justify-between">
                  <View className="flex-col items-start gap-2">
                    <View className="flex-row gap-2">
                      <FontAwesome5 name="user" size={18} color="black" />
                      <Text className="text-sm font-semibold">
                        Personal Info
                      </Text>
                    </View>
                  </View>
                  {/* <TouchableOpacity
                    onPress={() => bottomSheetRef.current?.expand()}
                  >
                    <FontAwesome5 name="plus" size={16} color="black" />
                  </TouchableOpacity> */}
                </View>
                {/* fields */}
                {!useDefaultInfo && (
                  <View className="flex-col gap-5">
                    <View className="flex-row items-center w-full justify-between">
                      <View className="flex-col items-centery gap-1">
                        <Text className="text-sm font-semibold text-gray-600">
                          Firstname:
                        </Text>
                        <Text className="text-smy font-medium">
                          {firstname}
                        </Text>
                      </View>
                      <View className="flex-col items-end gap-1">
                        <Text className="text-sm font-semibold text-gray-600">
                          Lastname:
                        </Text>
                        <Text className="text-smy font-medium">{lastname}</Text>
                      </View>
                    </View>
                    <View className="flex-row items-center w-full justify-between">
                      <View className="flex-col items-centery gap-1">
                        <Text className="text-sm font-semibold text-gray-600">
                          Email:
                        </Text>
                        <Text className="text-smy font-medium">{email}</Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>
          {/* Bottom Sheet Form */}
          <BottomSheet
            ref={bottomSheetRef}
            snapPoints={snapPoints}
            enablePanDownToClose
            index={-1}
          >
            <BottomSheetView className="flex-1 px-6 pt-10">
              <ScrollView>
                <View className="flex-row items-center justify-between mb-6">
                  <Text className="text-xl font-semibold">
                    Add Shipping Information
                  </Text>
                  <FontAwesome5
                    name="window-close"
                    size={18}
                    color="red"
                    onPress={handleCheckOutModalClose}
                  />
                </View>
                <View className="flex-col gap-4">
                  {/* Personal Information Section */}
                  <Text className="text-lg font-medium text-gray-700 mt-2">
                    Personal Details
                  </Text>

                  <View>
                    <Text className="text-gray-600 mb-2">First Name</Text>
                    <Controller
                      control={control}
                      name="firstname"
                      render={({ field: { onChange, value } }) => (
                        <TextInput
                          className={`bg-gray-50 p-4 rounded-xl ${
                            errors.firstname ? "border-2 border-red-500" : ""
                          }`}
                          placeholder="Enter your first name"
                          value={value}
                          onChangeText={onChange}
                        />
                      )}
                    />
                    {errors.firstname && (
                      <Text className="text-red-500 text-sm mt-1">
                        {errors.firstname.message}
                      </Text>
                    )}
                  </View>

                  <View>
                    <Text className="text-gray-600 mb-2">Last Name</Text>
                    <Controller
                      control={control}
                      name="lastname"
                      render={({ field: { onChange, value } }) => (
                        <TextInput
                          className={`bg-gray-50 p-4 rounded-xl ${
                            errors.lastname ? "border-2 border-red-500" : ""
                          }`}
                          placeholder="Enter your last name"
                          value={value}
                          onChangeText={onChange}
                        />
                      )}
                    />
                    {errors.lastname && (
                      <Text className="text-red-500 text-sm mt-1">
                        {errors.lastname.message}
                      </Text>
                    )}
                  </View>

                  <View>
                    <Text className="text-gray-600 mb-2">Email</Text>
                    <Controller
                      control={control}
                      name="email"
                      render={({ field: { onChange, value } }) => (
                        <TextInput
                          className={`bg-gray-50 p-4 rounded-xl ${
                            errors.email ? "border-2 border-red-500" : ""
                          }`}
                          placeholder="Enter your email"
                          value={value}
                          onChangeText={onChange}
                          keyboardType="email-address"
                          autoCapitalize="none"
                        />
                      )}
                    />
                    {errors.email && (
                      <Text className="text-red-500 text-sm mt-1">
                        {errors.email.message}
                      </Text>
                    )}
                  </View>

                  {/* Shipping Address Section */}
                  <Text className="text-lg font-medium text-gray-700 mt-4">
                    Shipping Address
                  </Text>

                  <View className="flex-col gap-4">
                    <View>
                      <Text className="text-gray-600 mb-2">State</Text>
                      <Controller
                        control={control}
                        name="state"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.state ? "border-2 border-red-500" : ""
                            }`}
                            placeholder="Enter your state"
                            value={value}
                            onChangeText={onChange}
                          />
                        )}
                      />
                      {errors.state && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.state.message}
                        </Text>
                      )}
                    </View>

                    <View>
                      <Text className="text-gray-600 mb-2">City</Text>
                      <Controller
                        control={control}
                        name="city"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.city ? "border-2 border-red-500" : ""
                            }`}
                            placeholder="Enter your city"
                            value={value}
                            onChangeText={onChange}
                          />
                        )}
                      />
                      {errors.city && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.city.message}
                        </Text>
                      )}
                    </View>

                    <View>
                      <Text className="text-gray-600 mb-2">Country</Text>
                      <Controller
                        control={control}
                        name="country"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.country ? "border-2 border-red-500" : ""
                            }`}
                            placeholder="Enter your country"
                            value={value}
                            onChangeText={onChange}
                          />
                        )}
                      />
                      {errors.country && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.country.message}
                        </Text>
                      )}
                    </View>

                    <View>
                      <Text className="text-gray-600 mb-2">Zip Code</Text>
                      <Controller
                        control={control}
                        name="zipCode"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.zipCode ? "border-2 border-red-500" : ""
                            }`}
                            placeholder="Enter zip code"
                            value={value}
                            onChangeText={onChange}
                            keyboardType="numeric"
                          />
                        )}
                      />
                      {errors.zipCode && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.zipCode.message}
                        </Text>
                      )}
                    </View>

                    <View>
                      <Text className="text-gray-600 mb-2">Address</Text>
                      <Controller
                        control={control}
                        name="address"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.address ? "border-2 border-red-500" : ""
                            }`}
                            placeholder="Enter your address"
                            value={value}
                            onChangeText={onChange}
                            multiline
                          />
                        )}
                      />
                      {errors.address && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.address.message}
                        </Text>
                      )}
                    </View>

                    <View>
                      <Text className="text-gray-600 mb-2">Phone Number</Text>
                      <Controller
                        control={control}
                        name="phoneNumber"
                        render={({ field: { onChange, value } }) => (
                          <TextInput
                            className={`bg-gray-50 p-4 rounded-xl ${
                              errors.phoneNumber
                                ? "border-2 border-red-500"
                                : ""
                            }`}
                            placeholder="Enter phone number"
                            value={value}
                            onChangeText={onChange}
                            keyboardType="phone-pad"
                          />
                        )}
                      />
                      {errors.phoneNumber && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.phoneNumber.message}
                        </Text>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit(onSubmit)}
                      className="bg-black py-4 rounded-xl mt-4"
                    >
                      <Text className="text-white text-center font-semibold">
                        Save Address
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </BottomSheetView>
          </BottomSheet>
          {/* bottom sheet for stored address */}
          <BottomSheet
            ref={userAddressBottomSheetRef}
            snapPoints={snapPoints}
            enablePanDownToClose
            index={-1}
            // containerStyle={{ backgroundColor: "gray" }}
          >
            <BottomSheetView className="flex-1 px-6 pt-10 bg-gray-200">
              <ScrollView>
                <View style={{ flex: 1, gap: 10 }}>
                  {userAddress?.map((info) => (
                    <View
                      key={v4()}
                      className="flex-col gap-4 px-4 py-4 bg-gray-300 rounded-md"
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-2">
                          <FontAwesome5
                            name="address-card"
                            size={18}
                            color="black"
                          />
                          <Text className="text-sm font-semibold">
                            Shipping Address
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleSetNewDefault(info)}
                        >
                          {defaultAddress?.email === info.email ? (
                            <FontAwesome5
                              name="check-circle"
                              size={20}
                              color="blue"
                            />
                          ) : (
                            <Entypo name="circle" size={20} color="black" />
                          )}
                        </TouchableOpacity>
                      </View>
                      {/* fields */}
                      <View className="flex-col gap-5">
                        <View className="flex-row items-center w-full justify-between">
                          <View className="flex-col items-centery gap-1">
                            <Text className="text-sm font-semibold text-gray-600">
                              State:
                            </Text>
                            <Text className="text-smy font-medium">
                              {info.state}
                            </Text>
                          </View>
                          <View className="flex-col items-end gap-1">
                            <Text className="text-sm font-semibold text-gray-600">
                              City:
                            </Text>
                            <Text className="text-smy font-medium">
                              {info.city}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-center w-full justify-between">
                          <View className="flex-col items-centery gap-1">
                            <Text className="text-sm font-semibold text-gray-600">
                              Country:
                            </Text>
                            <Text className="text-smy font-medium">
                              {info.country}
                            </Text>
                          </View>
                          <View className="flex-col items-centery gap-1">
                            <Text className="text-sm font-semibold text-gray-600">
                              Zip code:
                            </Text>
                            <Text className="text-smy font-medium">
                              {info.zipCode}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-col items-centery gap-1">
                          <Text className="text-sm font-semibold text-gray-600">
                            Address:
                          </Text>
                          <Text className="text-smy font-medium">
                            {info.address}
                          </Text>
                        </View>
                        <View className="flex-col items-centery gap-1">
                          <Text className="text-sm font-semibold text-gray-600">
                            Phone Number:
                          </Text>
                          <Text className="text-smy font-medium">
                            {info.phoneNumber}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </BottomSheetView>
          </BottomSheet>
          {showPaymentBtn ||
            (defaultAddress && Object.keys(defaultAddress).length > 0 && (
              <Pressable
                className="mt-auto z-0"
                // onPress={handlePaymentModal}
                onPress={() => paystackWebViewRef?.current!.startTransaction()}
              >
                <View className="flex mt-10 mx-5 items-center justify-center py-3 bg-gray-800 text-white rounded-md">
                  <Text className="text-white font-semibold">
                    Proceed To Payment
                  </Text>
                </View>
              </Pressable>
            ))}
          <Modal
            visible={modalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => {
              // Optional: Handle the back press when modal is open
              if (Platform.OS === "android") {
                // Prevent closing on Android back press
                return;
              }
            }}
          >
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <ActivityIndicator size="small" color="#00ff00" />
                <Text>Processing Order...</Text>
              </View>
            </View>
          </Modal>
          <Paystack
            paystackKey="pk_test_d8579d86f0ffcfebe211ff2abec16cc8e6bde758"
            billingEmail={email}
            amount={"25000.00"}
            onCancel={(e) => {
              // handle response here
            }}
            onSuccess={(res) => {
              // handle response here
              handleSuccessfulPayment(res as unknown as PaymentResponse);
            }}
            ref={paystackWebViewRef as any}
          />
        </SafeAreaView>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default CheckOutScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 10,
    elevation: 5,
    width: "80%",
    alignItems: "center",
    justifyContent: "center",
  },
});
