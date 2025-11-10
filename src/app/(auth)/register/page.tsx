"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { registerUser } from "@/store/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { status } = useAppSelector((state) => state.auth);
  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedLastname = lastname.trim();

    if (!trimmedName || !trimmedLastname) {
      void Swal.fire({
        icon: "warning",
        title: "Validation error",
        text: "Name and lastname are required.",
      });
      return;
    }
    if (password.length < 8) {
      void Swal.fire({
        icon: "warning",
        title: "Validation error",
        text: "Password must contain at least 8 characters.",
      });
      return;
    }
    try {
      const resultAction = await dispatch(
        registerUser({ name: trimmedName, lastname: trimmedLastname, email, password }),
      );
      if (registerUser.fulfilled.match(resultAction)) {
        void Swal.fire({
          icon: "success",
          title: "Registration successful",
          text: "Your account has been created. Please log in.",
        });
        router.push("/login");
      } else {
        const message =
          resultAction.payload ??
          resultAction.error.message ??
          "Unable to register. Please try again.";
        void Swal.fire({
          icon: "error",
          title: "Registration failed",
          text: String(message),
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected error.";
      void Swal.fire({
        icon: "error",
        title: "Registration failed",
        text: message,
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Start managing products in minutes.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-600">
              Full name
            </label>
            <input
              id="name"
              type="text"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="John Doe"
              required
              minLength={3}
            />
          </div>
          <div>
            <label htmlFor="lastname" className="block text-sm font-medium text-slate-600">
              Lastname
            </label>
            <input
              id="lastname"
              type="text"
              name="lastname"
              value={lastname}
              onChange={(event) => setLastname(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="Smith"
              required
              minLength={3}
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-600">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-600">
              Password
            </label>
            <input
              id="password"
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="••••••••"
              required
              minLength={8}
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-slate-900 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;

