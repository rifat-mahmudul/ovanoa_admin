"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, getErrorMessage } from "@/lib/axios";
import { useAuth } from "@/providers/auth-provider";

type Step = "login" | "forgot" | "otp" | "reset";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setAuthSession } = useAuth();
  const [step, setStep] = useState<Step>("login");
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const { accessToken, user } = res.data.data;
      if (user.role !== "admin") {
        toast.error("This account does not have administrator privileges.");
        return;
      }
      setAuthSession(accessToken, user);
      toast.success("Welcome back, Admin!");
      router.push( "/");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      toast.success("OTP sent if this email exists.");
      setStep("otp");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-email", { email, otp });
      setSetupToken(res.data.data.setupToken);
      toast.success("OTP verified!");
      setStep("reset");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email,
        newPassword,
        setupToken,
      });
      toast.success("Password reset successfully!");
      setStep("login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#DBEEFF] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-blue-100 p-8 sm:p-10 w-full max-w-[440px] space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2.5 justify-center">
            <span className="h-9 w-9 rounded-xl bg-primary text-white font-black text-xl flex items-center justify-center shadow-sm">
              O
            </span>
            <span className="text-2xl font-bold tracking-tight text-[#0b467e]">
              Ovanoa
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {step === "login"
              ? "Admin Login"
              : step === "forgot"
                ? "Forgot Password"
                : step === "otp"
                  ? "Enter OTP"
                  : "Reset Password"}
          </h1>
        </div>

        {step === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
            />
            <Input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12"
            />
            <div className="text-right">
              <button
                type="button"
                onClick={() => setStep("forgot")}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12">
              {loading ? "Signing in..." : "Login"}
            </Button>
          </form>
        )}

        {step === "forgot" && (
          <form onSubmit={handleForgot} className="space-y-4">
            <Input
              type="email"
              required
              placeholder="Admin Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
            />
            <Button type="submit" disabled={loading} className="w-full h-12">
              {loading ? "Sending..." : "Send OTP"}
            </Button>
            <button
              type="button"
              onClick={() => setStep("login")}
              className="w-full text-xs text-gray-500 hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <Input
              required
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="h-12 text-center tracking-widest text-lg"
            />
            <Button type="submit" disabled={loading} className="w-full h-12">
              {loading ? "Verifying..." : "Verify"}
            </Button>
            <button
              type="button"
              onClick={handleForgot}
              className="w-full text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              RESEND OTP
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              type="password"
              required
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-12"
            />
            <Input
              type="password"
              required
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-12"
            />
            <Button type="submit" disabled={loading} className="w-full h-12">
              {loading ? "Saving..." : "Continue"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
