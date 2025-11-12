import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { authApi } from "@/lib/api";
import { Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

type Step = 1 | 2 | 3;

export default function ResetPassword() {
  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [serverToken, setServerToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const tipMessages: Record<Step, string> = {
    1: "Enter the email associated with your ProfitStory account to receive a one-time verification code.",
    2: "Check your inbox for the code. Codes expire quickly, so enter it as soon as you receive it.",
    3: "Use a strong password that includes uppercase letters, numbers, and special characters to keep your account secure.",
  };

  // Prefill via token in URL (optional direct link)
  const preToken = searchParams.get("token");
  if (preToken && step === 1 && !serverToken) {
    setServerToken(preToken);
    setStep(3);
  }

  const emailForm = useForm<{ email: string }>();
  const codeForm = useForm<{ code: string }>();
  const passwordForm = useForm<{ password: string; confirmPassword: string }>();

  const handleRequestCode = async ({ email }: { email: string }) => {
    try {
      setIsLoading(true);
      const res = await authApi.requestPasswordReset(email);
      setEmail(email);
      toast({ title: "Request submitted", description: res.message });
      setStep(2);
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Unable to process request";
      toast({ title: "Request failed", description: msg, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      setStep(1);
      toast({
        title: "Email required",
        description: "Please enter your email again to request a new code.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsResending(true);
      const res = await authApi.requestPasswordReset(email);
      toast({
        title: "Code resent",
        description: res.message || "A new verification code has been sent.",
      });
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Unable to resend code.";
      toast({
        title: "Resend failed",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyCode = async ({ code }: { code: string }) => {
    try {
      setIsLoading(true);
      const res = await authApi.verifyResetCode({ email, code });
      if (!res.success || !res.token) {
        throw new Error(res.message || "Invalid code");
      }
      setServerToken(res.token);
      toast({ title: "Code verified", description: res.message || "Please set a new password" });
      // Reset the code form and refresh step
      codeForm.reset();
      setStep(3);
    } catch (error: any) {
      // Better error handling for 401 and other status codes
      let errorMessage = "Invalid or expired code";
      
      if (error?.response) {
        // Handle API error responses
        errorMessage = error.response.data?.message || 
                      error.response.data?.error || 
                      error.response.statusText || 
                      errorMessage;
      } else if (error?.message) {
        // Handle thrown errors
        errorMessage = error.message;
      }
      
      toast({ 
        title: "Verification failed", 
        description: errorMessage, 
        variant: "destructive" 
      });
      // Clear the code input on error
      codeForm.setValue("code", "");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async ({ password, confirmPassword }: { password: string; confirmPassword: string }) => {
    if (password !== confirmPassword) {
      passwordForm.setError("confirmPassword", { message: "Passwords do not match" });
      return;
    }
    try {
      setIsLoading(true);
      const res = await authApi.resetPassword({ token: serverToken, password });
      toast({ title: "Success", description: res.message || "Password reset successful" });
      navigate("/login");
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Unable to reset password";
      toast({ title: "Reset failed", description: msg, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background/70 to-muted p-4">
      <Card className="w-full max-w-xl border-primary/10 shadow-xl">
        <CardHeader className="space-y-4 pb-2">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="space-y-2">
              <CardTitle className="text-2xl sm:text-3xl">Reset your password</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl border border-dashed border-muted-foreground/20 bg-muted/60 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{tipMessages[step]}</p>
            {/* <p className="mt-2 leading-relaxed">
              Need help? Reach out to{" "}
              <a
                href="mailto:support@profitstory.ai"
                className="text-primary underline-offset-4 hover:underline"
              >
                support@profitstory.ai
              </a>
              .
            </p> */}
          </div>

          {step === 1 && (
            <form onSubmit={emailForm.handleSubmit(handleRequestCode)} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  {...emailForm.register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                {emailForm.formState.errors.email && (
                  <p className="text-sm text-destructive">{emailForm.formState.errors.email.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoading}>
                {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>) : ("Send Code")}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full h-11" 
                onClick={() => navigate("/login")}
                disabled={isLoading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Login
              </Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={codeForm.handleSubmit(handleVerifyCode)} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter the code"
                  {...codeForm.register("code", { required: "Code is required", minLength: { value: 4, message: "Code too short" } })}
                />
                {codeForm.formState.errors.code && (
                  <p className="text-sm text-destructive">{codeForm.formState.errors.code.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoading}>
                {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying...</>) : ("Verify Code")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="w-full h-11"
                onClick={handleResendCode}
                disabled={isLoading || isResending}
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resending...
                  </>
                ) : (
                  "Resend Code"
                )}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full" 
                onClick={() => {
                  codeForm.reset();
                  setStep(1);
                }}
                disabled={isLoading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Email
              </Button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={passwordForm.handleSubmit(handleResetPassword)} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a new password"
                    {...passwordForm.register("password", {
                      required: "Password is required",
                      minLength: { value: 6, message: "Password must be at least 6 characters" },
                      pattern: {
                        value: /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\[\]{}\-_=+\\|;:'",.<>\/?`~]).+$/,
                        message: "Password must include 1 uppercase, 1 number, 1 special character",
                      },
                    })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {passwordForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    {...passwordForm.register("confirmPassword", { required: "Please confirm your password" })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoading}>
                {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Resetting...</>) : ("Reset Password")}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full h-11" 
                onClick={() => {
                  passwordForm.reset();
                  setStep(2);
                }}
                disabled={isLoading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Verification
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}




