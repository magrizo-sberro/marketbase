import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

// This hook returns the auth context value and centralizes context consumption.
export const useAuth = () => useContext(AuthContext);
