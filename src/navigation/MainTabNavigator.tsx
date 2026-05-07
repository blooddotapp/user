import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '@/context/AuthContext';
import AccountScreen from '@/screens/account/AccountScreen';
import DonorListScreen from '@/screens/donor/DonorListScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import BloodRequestScreen from '@/screens/request/BloodRequestScreen';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const capitalizeFirstLetter = (value: string) =>
  value.length > 0 ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : value;

export default function MainTabNavigator() {
  const { session } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        headerTitleAlign: 'center',
        tabBarActiveTintColor: '#b91c1c',
        tabBarInactiveTintColor: '#737373',
        headerStyle: { backgroundColor: '#ffffff' },
        tabBarStyle: { backgroundColor: '#ffffff', borderTopColor: '#e5e7eb' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
          headerTitle: session ? `Welcome ${capitalizeFirstLetter(session.name.trim())}` : 'Welcome',
          headerTitleAlign: 'left',
          headerStyle: { backgroundColor: '#b91c1c' },
          headerTitleStyle: { color: '#ffffff', fontWeight: '700' },
          headerTitleContainerStyle: { paddingLeft: 10 },
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Donors"
        component={DonorListScreen}
        options={{
          title: 'Donate',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Request"
        component={BloodRequestScreen}
        options={{
          title: 'Request',
          tabBarIcon: ({ color, size }) => <Ionicons name="water-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          title: 'My Profile',
          headerStyle: { backgroundColor: '#b91c1c' },
          headerTitleStyle: { color: '#ffffff', fontWeight: '700' },
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
