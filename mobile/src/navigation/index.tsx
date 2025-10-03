import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { AuthStackParamList, HomeStackParamList } from './types';

// Importar pantallas
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ProfessorHomeScreen from '../screens/ProfessorHomeScreen';
import StudentHomeScreen from '../screens/StudentHomeScreen';
import CreateTaskScreen from '../screens/CreateTaskScreen';
import SubmitTaskScreen from '../screens/SubmitTaskScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

/**
 * Navegador principal de la aplicación
 * Usa @react-navigation/native con native-stack
 * Si token existe => muestra HomeStack, sino => muestra AuthStack
 */
export default function AppNavigator() {
  const { token, loading, user } = useAuth();

  // Mostrar SplashScreen hasta que los datos estén listos
  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {token ? (
        // Si token existe => mostrar pantalla según el rol del usuario
            <HomeStack.Navigator
              screenOptions={{
                headerShown: false, // Ocultar header porque cada pantalla maneja su propio header
              }}
            >
              {user?.role === 'profesor' ? (
                <>
                  <HomeStack.Screen 
                    name="ProfessorHome" 
                    component={ProfessorHomeScreen}
                  />
                  <HomeStack.Screen 
                    name="CreateTask" 
                    component={CreateTaskScreen}
                  />
                </>
              ) : (
                <>
                  <HomeStack.Screen 
                    name="StudentHome" 
                    component={StudentHomeScreen}
                  />
                  <HomeStack.Screen 
                    name="SubmitTask" 
                    component={SubmitTaskScreen}
                  />
                </>
              )}
            </HomeStack.Navigator>
      ) : (
        // Si no hay token => mostrar AuthStack con LoginScreen y RegisterScreen
        <AuthStack.Navigator
          screenOptions={{
            headerShown: false,
            presentation: 'card',
          }}
        >
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
