import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://localhost:5000";

export async function apiRequest(
  endpoint: string,
  method: string = "GET",
  body?: object
) {
  const token = await AsyncStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}