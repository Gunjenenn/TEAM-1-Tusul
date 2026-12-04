"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Signup() {
  const router = useRouter();
  const [handle, setHandle] = useState({
    username: "",
    email: "",
    password: "",
  });

  const HandleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHandle({
      ...handle,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(handle),
      });
      const data = await response.json();
      console.log("Login successful", data);
     

    localStorage.setItem("token", data);

    router.push("/dashboard");
    } catch (error) {
      console.log("Login error:", error);
    }
    
  };
  return (
    <div>
      <h1>Login</h1>
      <input
        name="username"
        placeholder="Username"
        value={handle.username}
        onChange={HandleInput}
      />
      <input
        name="email"
        type="email"
        placeholder="Email"
        value={handle.email}
        onChange={HandleInput}
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={handle.password}
        onChange={HandleInput}
      />
      <button onClick={handleLogin}>Signup</button>
    </div>
  );
}
