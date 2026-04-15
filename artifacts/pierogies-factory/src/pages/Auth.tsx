import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import logoSrc from "@assets/Pierogies_Logo_1776221793914.JPG";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Auth() {
  const [location, setLocation] = useLocation();
  const isSignup = location === "/signup";
  const { toast } = useToast();

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  const onLogin = (data: z.infer<typeof loginSchema>) => {
    loginMutation.mutate(
      { data },
      {
        onSuccess: () => {
          window.location.href = "/";
        },
        onError: (err: any) =>
          toast({
            title: "Login failed",
            description: err?.data?.error || "Invalid email or password",
            variant: "destructive",
          }),
      }
    );
  };

  const onSignup = (data: z.infer<typeof signupSchema>) => {
    registerMutation.mutate(
      { data },
      {
        onSuccess: () => {
          window.location.href = "/";
        },
        onError: (err: any) =>
          toast({
            title: "Sign up failed",
            description: err?.data?.error || "Could not create account",
            variant: "destructive",
          }),
      }
    );
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#F7F1E8" }}>
      {/* Brand header */}
      <div
        className="flex flex-col items-center justify-end px-6 pt-10 pb-10"
        style={{ background: "#8B2C2C", borderBottom: "3px solid #C89B3C" }}
      >
        <img
          src={logoSrc}
          alt="Pierogies Factory"
          className="h-28 w-auto object-contain"
          style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.4))" }}
        />
        <p className="text-xs uppercase tracking-[0.22em] font-medium mt-3" style={{ color: "rgba(255,255,255,0.65)" }}>
          Denver, Colorado
        </p>
      </div>

      {/* Form card */}
      <div className="flex-1 px-5 -mt-5 relative z-10">
        <div
          className="rounded-t-2xl shadow-xl pt-7 pb-10 px-6 min-h-full"
          style={{ background: "#FFFFFF", boxShadow: "0 -4px 24px rgba(0,0,0,0.10)" }}
        >
          <h2
            className="text-xl font-bold text-center mb-1"
            style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
          >
            {isSignup ? "Join Our Loyalty Club" : "Welcome Back"}
          </h2>
          <p className="text-sm text-center mb-7" style={{ color: "#6B6B6B" }}>
            {isSignup
              ? "Sign up to earn points and get exclusive rewards"
              : "Sign in to your account"}
          </p>

          {isSignup ? (
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-4">
                <FormField
                  control={signupForm.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider" style={{ color: "#1F1F1F" }}>
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Jan Kowalski"
                          autoComplete="name"
                          data-testid="input-display-name"
                          style={{ background: "#F4ECE2", border: "1px solid #E2E2E2", color: "#1F1F1F" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signupForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider" style={{ color: "#1F1F1F" }}>
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="email"
                          placeholder="jan@example.com"
                          data-testid="input-email-signup"
                          style={{ background: "#F4ECE2", border: "1px solid #E2E2E2", color: "#1F1F1F" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider" style={{ color: "#1F1F1F" }}>
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
                          placeholder="At least 6 characters"
                          data-testid="input-password-signup"
                          style={{ background: "#F4ECE2", border: "1px solid #E2E2E2", color: "#1F1F1F" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full mt-5 h-12 text-sm font-bold uppercase tracking-wider rounded-lg"
                  style={{ background: "#8B2C2C", color: "#FFFFFF" }}
                  disabled={isPending}
                  data-testid="button-signup-submit"
                >
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider" style={{ color: "#1F1F1F" }}>
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="email"
                          placeholder="jan@example.com"
                          data-testid="input-email-login"
                          style={{ background: "#F4ECE2", border: "1px solid #E2E2E2", color: "#1F1F1F" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider" style={{ color: "#1F1F1F" }}>
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="current-password"
                          data-testid="input-password-login"
                          style={{ background: "#F4ECE2", border: "1px solid #E2E2E2", color: "#1F1F1F" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full mt-5 h-12 text-sm font-bold uppercase tracking-wider rounded-lg"
                  style={{ background: "#8B2C2C", color: "#FFFFFF" }}
                  disabled={isPending}
                  data-testid="button-login-submit"
                >
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
            </Form>
          )}

          <div className="mt-8 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: "#E2E2E2" }} />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 tracking-wider" style={{ color: "#6B6B6B" }}>or</span>
              </div>
            </div>
            <p className="text-sm" style={{ color: "#6B6B6B" }}>
              {isSignup ? "Already have an account? " : "New to Pierogies Factory? "}
              <button
                type="button"
                className="font-bold underline-offset-4 hover:underline"
                style={{ color: "#8B2C2C" }}
                onClick={() => setLocation(isSignup ? "/login" : "/signup")}
                data-testid="link-auth-toggle"
              >
                {isSignup ? "Sign in" : "Join the loyalty club"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
