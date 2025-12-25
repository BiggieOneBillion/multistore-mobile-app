import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
} from "react-native";
import { Link, router } from "expo-router";
import { FontAwesome5 } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BackButton from "@/components/shared/BackButton";
import SimpleBackButton from "@/components/shared/SimpleBackButton";
import { useAuth } from "@/hooks/useAuth";
import { useUserStore } from "@/store/user-store";
import Toast from "react-native-toast-message";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginSchema = z.infer<typeof loginSchema>;

type Props = {
  closeModal: () => void;
};

const AuthModal = ({ closeModal }: Props) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { isLoggingIn, login, loginError } = useAuth();

  const { setUser } = useUserStore();

  const onSubmit = async (data: LoginSchema) => {
    console.log("Form data:", data);
    try {
      const res = await login({
        ...data,
      });
      setUser({
        id: res.user.id,
        name: res.user.name,
        role: res.user.role,
        email: res.user.email,
        token: res.tokens.access.token,
        refreshToken: res.tokens.refresh.token,
      });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Logged in successfully 👌",
      });
      setTimeout(() => {
        closeModal();
      }, 1500);
    } catch (error) {
      console.log("Login failed:", error);
      console.log("Login error:", loginError);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Unable to fetch data 😞",
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-6 flex-col gap-5">
        <View className="flex-row items-center justify-between">
          {/* <SimpleBackButton /> */}
          <Pressable onPress={closeModal}>
            <View className="flex-row items-center justify-end w-full gap-1">
              <FontAwesome5 name="window-close" size={18} color="black" />
              <Text className="font-medium">close</Text>
            </View>
          </Pressable>
        </View>
        <View className="mb-5">
          <Text className="text-3xl font-bold text-gray-800">Welcome Back</Text>
          <Text className="text-gray-500 mt-2">
            Sign in to continue shopping
          </Text>
        </View>

        <View className="flex-col gap-5">
          <View>
            <Text className="text-gray-700 mb-2">Email</Text>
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

          <View>
            <Text className="text-gray-700 mb-2">Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <View className="relative">
                  <TextInput
                    className={`bg-gray-50 p-4 rounded-xl pr-12 ${
                      errors.password ? "border-2 border-red-500" : ""
                    }`}
                    placeholder="Enter your password"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                  />
                </View>
              )}
            />
            {errors.password && (
              <Text className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            className="bg-black py-4 rounded-xl mt-6"
            disabled={isLoggingIn}
          >
            <Text className="text-white text-center font-semibold">
              {isLoggingIn ? "...Signing in" : "Sign In"}
            </Text>
          </TouchableOpacity>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-600">Don't have an account? </Text>
            <Link href="/(tabs)/register" className="text-black font-semibold">
              Register
            </Link>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AuthModal;
