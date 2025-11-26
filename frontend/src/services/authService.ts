import api from './api';

export interface LoginRequest {
  employeeId: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  employee: {
    employeeId: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'EMPLOYEE';
  };
}

export interface Employee {
  employeeId: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
}

export const authService = {
  login: async (employeeId: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', {
      employeeId,
      password,
    });
    return response.data;
  },

  getAllEmployees: async (): Promise<Employee[]> => {
    const response = await api.get<Employee[]>('/auth/employees');
    return response.data;
  },

  register: async (employeeData: {
    employeeId: string;
    name: string;
    email: string;
    password: string;
    role: 'ADMIN' | 'EMPLOYEE';
  }): Promise<Employee> => {
    const response = await api.post<Employee>('/auth/register', employeeData);
    return response.data;
  },
};
