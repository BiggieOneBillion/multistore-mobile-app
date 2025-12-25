import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome from "@expo/vector-icons/FontAwesome5";
import { title } from "process";
import { Icon } from "@expo/vector-icons/build/createIconSet";

interface ITabProps {
  color: string;
  focused?: boolean;
}

const navConfig = [
  {
    name: "index",
    title: "Home",
    iconName: "home",
  },
  {
    name: "categories",
    title: "Categories",
    iconName: "th-large",
  },
  {
    name: "shop",
    title: "Shop",
    iconName: "store",
  },
  {
    name: "cart",
    title: "Cart",
    iconName: "shopping-cart",
  },
  {
    name: "account",
    title: "Account",
    iconName: "user-alt",
  },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActivity: "#ffd33d",
      }}
    >
      {navConfig.map((el, index) => (
        <Tabs.Screen
          key={index}
          name={el.name}
          options={{
            title: "",
            tabBarIcon: ({ color, focused }: ITabProps) => (
              <FontAwesome size={20} name={el.iconName as any} color={color} />
            ),
            headerShown: false,
          }}
        />
      ))}
      <Tabs.Screen
        name="categories/[category]"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="details/[productId]"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="checkout"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="auth"
        options={{
          href: null,
          headerShown: false,
        }}
      />
       <Tabs.Screen
        name="auth-re-login"
        options={{
          href: null,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          href: null,
          headerShown: false,
        }}
      />
        <Tabs.Screen
        name="(account-management)/my-account"
        options={{
          href: null,
          headerShown: false,
        }}
      />
        <Tabs.Screen
        name="(account-management)/my-orders"
        options={{
          href: null,
          headerShown: false,
        }}
      />
        <Tabs.Screen
        name="(account-management)/my-wishlist"
        options={{
          href: null,
          headerShown: false,
        }}
      />
        <Tabs.Screen
        name="(account-management)/help-and-services"
        options={{
          href: null,
          headerShown: false,
        }}
      />
       <Tabs.Screen
        name="(account-management)/order-detail/[orderId]"
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
