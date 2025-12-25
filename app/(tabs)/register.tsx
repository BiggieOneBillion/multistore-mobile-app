import { View, Text, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Link, router } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import SimpleBackButton from '@/components/shared/SimpleBackButton';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterSchema = z.infer<typeof registerSchema>;

const RegisterScreen = () => {
  const { control, handleSubmit, formState: { errors } } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: RegisterSchema) => {
    console.log('Form data:', data);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-6 flex-col gap-5">
       <SimpleBackButton />

        <View className="mb-5">
          <Text className="text-3xl font-bold text-gray-800">Create Account</Text>
          <Text className="text-gray-500 mt-2">Sign up to get started</Text>
        </View>

        <View className="flex-col gap-5">
          <View>
            <Text className="text-gray-700 mb-2">Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`bg-gray-50 p-4 rounded-xl ${errors.email ? 'border-2 border-red-500' : ''}`}
                  placeholder="Enter your email"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
            {errors.email && (
              <Text className="text-red-500 text-sm mt-1">{errors.email.message}</Text>
            )}
          </View>

          <View>
            <Text className="text-gray-700 mb-2">Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`bg-gray-50 p-4 rounded-xl ${errors.password ? 'border-2 border-red-500' : ''}`}
                  placeholder="Enter your password"
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry
                />
              )}
            />
            {errors.password && (
              <Text className="text-red-500 text-sm mt-1">{errors.password.message}</Text>
            )}
          </View>

          <View>
            <Text className="text-gray-700 mb-2">Confirm Password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`bg-gray-50 p-4 rounded-xl ${errors.confirmPassword ? 'border-2 border-red-500' : ''}`}
                  placeholder="Confirm your password"
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry
                />
              )}
            />
            {errors.confirmPassword && (
              <Text className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</Text>
            )}
          </View>

          <TouchableOpacity 
            onPress={handleSubmit(onSubmit)}
            className="bg-black py-4 rounded-xl mt-6"
          >
            <Text className="text-white text-center font-semibold">
              Create Account
            </Text>
          </TouchableOpacity>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-600">Already have an account? </Text>
            <Link href="/(tabs)/auth" className="text-black font-semibold">
              Sign In
            </Link>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default RegisterScreen;