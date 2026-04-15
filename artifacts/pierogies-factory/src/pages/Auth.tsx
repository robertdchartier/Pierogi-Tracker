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
    <div className="min-h-screen flex flex-col bg-background">
      {/* Brand header */}
      <div className="bg-primary text-primary-foreground pt-14 pb-12 px-6 text-center">
        <div className="inline-block mb-3">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
            <span className="font-serif text-2xl font-bold text-secondary-foreground">PF</span>
          </div>
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-wider uppercase mb-1">
          Pierogies Factory
        </h1>
        <p className="text-primary-foreground/75 text-sm uppercase tracking-widest font-medium">
          Authentic Polish Cuisine
        </p>
      </div>

      {/* Form card */}
      <div className="flex-1 px-6 -mt-6 relative z-10">
        <div className="bg-card rounded-t-3xl shadow-xl pt-8 pb-10 px-6 min-h-full border-0">
          <h2 className="font-serif text-xl font-bold text-center mb-1 uppercase tracking-wide">
            {isSignup ? "Join Our Loyalty Club" : "Welcome Back"}
          </h2>
          <p className="text-muted-foreground text-sm text-center mb-8">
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
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Jan Kowalski"
                          autoComplete="name"
                          data-testid="input-display-name"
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
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          inputMode="email"
                          autoComplete="email"
                          placeholder="jan@example.com"
                          data-testid="input-email-signup"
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
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider">
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
                          placeholder="At least 6 characters"
                          data-testid="input-password-signup"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full mt-6 h-12 text-base font-serif font-bold uppercase tracking-wider rounded-lg bg-primary hover:bg-primary/90"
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
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          inputMode="email"
                          autoComplete="email"
                          placeholder="jan@example.com"
                          data-testid="input-email-login"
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
                      <FormLabel className="font-semibold text-xs uppercase tracking-wider">
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="current-password"
                          data-testid="input-password-login"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full mt-6 h-12 text-base font-serif font-bold uppercase tracking-wider rounded-lg bg-primary hover:bg-primary/90"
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
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-3 text-muted-foreground tracking-wider">or</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {isSignup ? "Already have an account? " : "New to Pierogies Factory? "}
              <button
                type="button"
                className="font-bold text-primary underline-offset-4 hover:underline"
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
