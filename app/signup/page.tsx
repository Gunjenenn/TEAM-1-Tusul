"use client";
import { useState } from "react";
export default function Signup() {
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

  const handleSignup = async () => {
    try {
      const response = await fetch("http://localhost:8080/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(handle),
      });
      const data = await response.json();
      console.log("Signup successful", data);
    } catch (error) {
      console.log("Signup error:", error);
    }
  };
  return (
    <div>
      <h1>Signup</h1>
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
      <button onClick={handleSignup}>Signup</button>
    </div>
  );
}
