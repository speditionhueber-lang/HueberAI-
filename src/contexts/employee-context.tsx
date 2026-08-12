import React, { createContext, useContext, useState, useEffect } from 'react';
import { employees as initialEmployees, Employee } from '@/src/lib/mitarbeiter-data';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (emp: Employee) => void;
  deleteEmployee: (id: string) => void;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("app_employees");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialEmployees;
  });

  useEffect(() => {
    localStorage.setItem("app_employees", JSON.stringify(employees));
  }, [employees]);

  const addEmployee = (emp: Employee) => {
    setEmployees(prev => [...prev, emp]);
  };

  const deleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
  };

  return (
    <EmployeeContext.Provider value={{ employees, addEmployee, deleteEmployee }}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployee = () => {
  const context = useContext(EmployeeContext);
  if (context === undefined) {
    throw new Error('useEmployee must be used within an EmployeeProvider');
  }
  return context;
};
