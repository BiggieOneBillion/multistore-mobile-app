import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  Switch,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardTypeOptions,
} from "react-native";
import { useEffect, useState } from "react";
import { useForm, Controller, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import SimpleBackButtonWithText from "@/components/shared/SimpleBackButtonWithText";
import { useQuery } from "@tanstack/react-query";
import { getUser, updateUserDetails } from "@/services/api/user";
import { useUserStore } from "@/store/user-store";
import useUser from "@/hooks/useUser";

const formSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  phoneNumber: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  zipcode: z.string(),
});

type FormData = z.infer<typeof formSchema>;

const MyAccount = () => {
  const { user } = useUserStore();
  const [isEditing, setIsEditing] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["user"],
    queryFn: async () => await getUser(user?.id!, user?.token!),
  });

  const { updateUser, isUpdatingUser } = useUser();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      name: "",
      city: "",
      state: "",
      street: "",
      country: "",
      phoneNumber: "",
      zipcode: "",
    },
  });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        email: data.email,
        phoneNumber: data?.phoneNumber || "",
        street: data?.address?.street || "",
        city: data?.address?.city || "",
        state: data?.address?.state || "",
        zipcode: data?.address?.zipCode || "",
        country: data?.address?.country || "",
      });
    }
  }, [data]);

  const onSubmit = async (values: FormData) => {
    try {
      await updateUser({
        userId: user?.id!,
        data: {
          name: values.name,
          email: values.email,
          phoneNumber: values.phoneNumber,
          address: {
            street: values.street,
            city: values.city,
            state: values.state,
            zipCode: values.zipcode,
            country: values.country,
          },
        },
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Form submission error", error);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#000" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <SimpleBackButtonWithText title="My Account" route="/(tabs)/account" />

      <ScrollView className="flex-1 px-6">
        <View className="flex-row items-center justify-between py-4">
          <Text className="text-sm text-gray-500">Enable editing mode</Text>
          <Switch value={isEditing} onValueChange={setIsEditing} />
        </View>

        <View className="flex-col gap-5 mb-10">
          <FormField
            control={control}
            name="name"
            label="Name"
            placeholder="Enter your name"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="email"
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="phoneNumber"
            label="Phone Number"
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="street"
            label="Street Address"
            placeholder="Enter your street address"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="city"
            label="City"
            placeholder="Enter your city"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="state"
            label="State"
            placeholder="Enter your state"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="country"
            label="Country"
            placeholder="Enter your country"
            disabled={!isEditing}
          />

          <FormField
            control={control}
            name="zipcode"
            label="Zip Code"
            placeholder="Enter your zip code"
            disabled={!isEditing}
          />

          {isEditing && (
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isUpdatingUser}
              className="bg-black py-4 rounded-xl mt-6"
            >
              <Text className="text-white text-center font-semibold">
                {isUpdatingUser ? "Updating..." : "Save Changes"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Reusable form field component
const FormField = ({
  control,
  name,
  label,
  placeholder,
  disabled,
  keyboardType = "default",
}:{
  control:Control<FormData>,
  name: keyof FormData,
  label: string,
  placeholder: string,
  disabled: boolean,
  keyboardType?: KeyboardTypeOptions,
}) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { onChange, value }, fieldState: { error } }) => (
      <View>
        <Text className="text-gray-700 mb-2">{label}</Text>
        <TextInput
          className={`bg-gray-50 p-4 border-2 border-gray-200 rounded-xl ${
            error ? "border-2 border-red-500" : ""
          } ${disabled ? "opacity-50" : ""}`}
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          editable={!disabled}
          keyboardType={keyboardType}
        />
        {error && (
          <Text className="text-red-500 text-sm mt-1">{error.message}</Text>
        )}
      </View>
    )}
  />
);

export default MyAccount;
