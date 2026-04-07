import { createContext, useReducer, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

const initialState = {
  user: JSON.parse(localStorage.getItem("user")) || null,
  isAuthenticated: !!localStorage.getItem("token"),
  loading: false,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case "AUTH_START":
      return { ...state, loading: true, error: null };
    case "AUTH_SUCCESS":
      localStorage.setItem("user", JSON.stringify(action.payload.user));
      localStorage.setItem("token", action.payload.token);
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
      };
    case "AUTH_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "LOGOUT":
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return { ...state, user: null, isAuthenticated: false };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const restoreSession = async () => {
      if (!localStorage.getItem("token")) {
        return;
      }

      try {
        const response = await api.get("/auth/profile");
        const user = response.data;

        dispatch({
          type: "AUTH_SUCCESS",
          payload: {
            user: {
              _id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              expertiseKeywords: user.expertiseKeywords || [],
            },
            token: localStorage.getItem("token"),
          },
        });
      } catch (error) {
        dispatch({ type: "LOGOUT" });
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    dispatch({ type: "AUTH_START" });
    try {
      const res = await api.post("/auth/login", { email, password });
      dispatch({
        type: "AUTH_SUCCESS",
        payload: {
          user: {
            _id: res.data._id,
            name: res.data.name,
            email: res.data.email,
            role: res.data.role,
            expertiseKeywords: res.data.expertiseKeywords || [],
          },
          token: res.data.token,
        },
      });
      return true;
    } catch (err) {
      dispatch({
        type: "AUTH_ERROR",
        payload: err.response?.data?.message || "Login failed",
      });
      return false;
    }
  };

  const register = async (userData) => {
    dispatch({ type: "AUTH_START" });
    try {
      const res = await api.post("/auth/register", userData);
      dispatch({
        type: "AUTH_SUCCESS",
        payload: {
          user: {
            _id: res.data._id,
            name: res.data.name,
            email: res.data.email,
            role: res.data.role,
            expertiseKeywords: res.data.expertiseKeywords || [],
          },
          token: res.data.token,
        },
      });
      return true;
    } catch (err) {
      dispatch({
        type: "AUTH_ERROR",
        payload: err.response?.data?.message || "Registration failed",
      });
      return false;
    }
  };

  const logout = () => dispatch({ type: "LOGOUT" });

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
