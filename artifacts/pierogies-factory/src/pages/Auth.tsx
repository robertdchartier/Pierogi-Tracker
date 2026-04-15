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
    loginMutation.mutate({ data }, {
      onSuccess: () => { window.location.href = "/"; },
      onError: (err: any) => toast({
        title: "Login failed",
        description: err?.data?.error || "Invalid email or password",
        variant: "destructive",
      }),
    });
  };

  const onSignup = (data: z.infer<typeof signupSchema>) => {
    registerMutation.mutate({ data }, {
      onSuccess: () => { window.location.href = "/"; },
      onError: (err: any) => toast({
        title: "Sign up failed",
        description: err?.data?.error || "Could not create account",
        variant: "destructive",
      }),
    });
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10" style={{ background: "#F7F1E8" }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <img src={logoSrc} alt="Pierogies Factory" className="h-20 w-20 object-contain mb-3" />
          <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: "#8B2C2C" }}>
            Pierogies Factory
          </h1>
          <p className="text-xs uppercase tracking-widest mt-1" style={{ color: "#6B6B6B" }}>Denver, Colorado</p>
        </div>

        <div className="rounded-2xl shadow-md px-6 py-8" style={{ background: "#FFFFFF" }}>
          <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}>
            {isSignup ? "Create Account" : "Sign In"}
          </h2>
          <p className="text-sm mb-6" style={{ color: "#6B6B6B" }}>
            {isSignup ? "Join the loyalty club and earn rewards" : "Welcome back — sign in to your account"}
          </p>

          {isSignup ? (
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-4">
                <FormField control={signupForm.control} name="displayName" render={({ field }) => (
                  <FormItem>
                    <FormLabel style={{ color: "#1F1F1F" }}>Full Name</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="Jan Kowalski" autoComplete="name" data-testid="input-display-name"
                        style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={signupForm.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel style={{ color: "#1F1F1F" }}>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="jan@example.com" autoComplete="email" data-testid="input-email-signup"
                        style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={signupForm.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel style={{ color: "#1F1F1F" }}>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="At least 6 characters" autoComplete="new-password" data-testid="input-password-signup"
                        style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full h-11 font-bold rounded-lg mt-2"
                  style={{ background: "#8B2C2C", color: "#FFFFFF" }} disabled={isPending} data-testid="button-signup-submit">
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <FormField control={loginForm.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel style={{ color: "#1F1F1F" }}>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="jan@example.com" autoComplete="email" data-testid="input-email-login"
                        style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={loginForm.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel style={{ color: "#1F1F1F" }}>Password</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="current-password" data-testid="input-password-login"
                        style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full h-11 font-bold rounded-lg mt-2"
                  style={{ background: "#8B2C2C", color: "#FFFFFF" }} disabled={isPending} data-testid="button-login-submit">
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
            </Form>
          )}

          <p className="text-sm text-center mt-6" style={{ color: "#6B6B6B" }}>
            {isSignup ? "Already have an account? " : "New here? "}
            <button type="button" className="font-bold hover:underline" style={{ color: "#8B2C2C" }}
              onClick={() => setLocation(isSignup ? "/login" : "/signup")} data-testid="link-auth-toggle">
              {isSignup ? "Sign in" : "Join the loyalty club"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
