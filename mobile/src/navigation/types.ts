import { NavigatorScreenParams } from '@react-navigation/native';

// Tipos básicos para las rutas de autenticación
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Tipos para navegación de profesor
export type ProfessorStackParamList = {
  ProfessorHome: undefined;
  CreateTask: undefined;
  TaskDetail: { taskId: string };
  SubmissionsList: { taskId: string };
};

// Tipos para navegación de estudiante
export type StudentStackParamList = {
  StudentHome: undefined;
  TaskDetail: { taskId: string };
  SubmitTask: { taskId: string };
};

// Tipos básicos para las rutas principales (unión de ambos)
export type HomeStackParamList = ProfessorStackParamList & StudentStackParamList;

// Declaración global para TypeScript
declare global {
  namespace ReactNavigation {
    interface RootParamList extends AuthStackParamList {}
  }
}
