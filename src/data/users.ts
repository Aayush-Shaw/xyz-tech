import type { User } from "@/types";

export const users: User[] = [
  { id: 1, name: "Ravi Sharma", username: "ravi", password: "manager123", role: "manager" },
  { id: 2, name: "Priya Nair", username: "priya", password: "emp123", role: "employee" },
  { id: 3, name: "Amit Verma", username: "amit", password: "emp123", role: "employee" },
  { id: 4, name: "Sneha Rao", username: "sneha", password: "emp123", role: "employee" },
  { id: 5, name: "Karan Mehta", username: "karan", password: "emp123", role: "employee" },
  { id: 6, name: "Divya Iyer", username: "divya", password: "emp123", role: "employee" },
  { id: 7, name: "Rohan Gupta", username: "rohan", password: "emp123", role: "employee" },
  { id: 8, name: "Ananya Das", username: "ananya", password: "emp123", role: "employee" },
  { id: 9, name: "Vikram Singh", username: "vikram", password: "emp123", role: "employee" },
  { id: 10, name: "Meera Joshi", username: "meera", password: "emp123", role: "employee" },
];

export function getEmployees(): User[] {
  return users
    .filter((user) => user.role === "employee")
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getUserById(id: number): User | undefined {
  return users.find((user) => user.id === id);
}

export function findUser(username: string, password: string): User | undefined {
  const normalized = username.trim().toLowerCase();
  return users.find(
    (user) => user.username.toLowerCase() === normalized && user.password === password,
  );
}
