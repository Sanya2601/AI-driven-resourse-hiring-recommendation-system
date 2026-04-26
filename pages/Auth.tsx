import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Brain } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {

  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStep, setForgotStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [registerRole, setRegisterRole] =
    useState<"candidate" | "recruiter">("candidate");


  /* ================= AUTO REDIRECT ================= */

  useEffect(() => {

    const storedUser = localStorage.getItem("user");

    if (storedUser) {

      const user = JSON.parse(storedUser);
      const validRoles = ["candidate", "recruiter", "admin"];

      if (user?.role && validRoles.includes(user.role)) {
        window.location.href = `/${user.role}`;
      } else {
        // corrupt/invalid role — clear and force re-login
        localStorage.clear();
      }

    }

  }, []);



  /* ================= LOGIN ================= */

  const handleLogin = async (e: React.FormEvent) => {

    e.preventDefault();
    setIsSubmitting(true);

    try {

      let apiURL = "";

      /* 🔹 Detect Admin login */

      if (loginEmail === "admin@gmail.com") {

        apiURL = "http://localhost:3000/admin/login";

      } else {

        apiURL = "http://localhost:3000/users/login";

      }

      const res = await fetch(apiURL, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),

      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      /* 🔹 Admin Login */

      if (loginEmail === "admin@gmail.com") {

        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("token", data.token);

        localStorage.setItem(
          "user",
          JSON.stringify({
            role: "admin",
            email: data.admin.email,
            name: data.admin.name,
          })
        );

        window.location.href = "/admin";

      }

      /* 🔹 Candidate / Recruiter Login */

      else {

        const role = data.user.role;
        const validRoles = ["candidate", "recruiter"];
        const redirectRole = validRoles.includes(role) ? role : "candidate";

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify({ ...data.user, role: redirectRole }));

        window.location.href = `/${redirectRole}`;

      }

    }

    catch (error: any) {

      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });

    }

    finally {

      setIsSubmitting(false);

    }

  };



  /* ================= REGISTER ================= */

  const handleRegister = async (e: React.FormEvent) => {

    e.preventDefault();

    if (registerPassword !== registerConfirmPassword) {

      toast({
        title: "Passwords do not match",
        variant: "destructive",
      });

      return;

    }

    setIsSubmitting(true);

    try {

      const res = await fetch("http://localhost:3000/users/register", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({

          name: registerName,
          email: registerEmail,
          phone: registerPhone,
          password: registerPassword,
          role: registerRole,

        }),

      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      toast({
        title: "Registration successful",
        description: "Please login now",
      });

      setIsRegister(false);

    }

    catch (error: any) {

      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });

    }

    finally {

      setIsSubmitting(false);

    }

  };



  /* ================= FORGOT PASSWORD HANDLERS ================= */

  const handleForgotPasswordStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!forgotEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:3000/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to send OTP");
      }
      toast({
        title: "OTP Sent ✅",
        description: data.debug_otp
          ? `Check your email (${forgotEmail}) for OTP code. OTP: ${data.debug_otp}`
          : `Check your email (${forgotEmail}) for OTP code`,
        duration: 10000,
      });
      setForgotStep(2);
    } catch (error: any) {
      toast({
        title: "Failed",
        description: error.message || "Could not send OTP",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!forgotOtp.trim()) {
      toast({
        title: "OTP required",
        description: "Please enter the 6-digit OTP sent to your email",
        variant: "destructive",
      });
      return;
    }

    if (forgotOtp.trim().length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "OTP must be 6 digits",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:3000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail, otp: forgotOtp }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Invalid OTP");
      }
      toast({
        title: "OTP Verified ✅",
        description: "Now enter your new password",
      });
      setForgotStep(3);
    } catch (error: any) {
      toast({
        title: "Invalid OTP",
        description: error.message || "OTP verification failed",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (forgotNewPassword !== forgotConfirmPassword) {
      toast({
        title: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (forgotNewPassword.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          newPassword: forgotNewPassword,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to reset password");
      }
      toast({
        title: "Password Reset Successfully ✅",
        description: "You can now login with your new password",
      });
      
      // Reset form and go back to login
      setShowForgotPassword(false);
      setForgotStep(1);
      setForgotEmail("");
      setForgotOtp("");
      setForgotNewPassword("");
      setForgotConfirmPassword("");
      setLoginEmail("");
      setLoginPassword("");
    } catch (error: any) {
      toast({
        title: "Failed to reset password",
        description: error.message || "Password reset failed",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotStep(1);
    setForgotEmail("");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
  };



  /* ================= UI ================= */

  return (

    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage: "url('/background.png')",
      }}
    >

      <div className="w-full max-w-md px-4">

        <div className="flex flex-col items-center mb-6 text-white">

          <Brain className="h-12 w-12 mb-2" />

          <h1 className="text-3xl font-bold">
            HireAI
          </h1>

          <p className="text-sm">
            AI Driven Resource Hiring System
          </p>

        </div>


        <Card className="bg-white shadow-xl">

          <CardHeader>
            <h2 className="text-xl font-semibold text-center">
              {isRegister ? "Register" : "Login"}
            </h2>
          </CardHeader>


          <CardContent>

            {!isRegister ? (

              <form onSubmit={handleLogin} className="space-y-4">

                <Input
                  placeholder="Email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />

                <Input
                  type="password"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />

                <Button className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Logging in..." : "Login"}
                </Button>

                <div className="flex justify-between items-center text-sm">
                  <span
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setShowForgotPassword(true)}
                  >
                    Forgot Password?
                  </span>
                  <span
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setIsRegister(true)}
                  >
                    Register
                  </span>
                </div>

              </form>

            ) : (

              <form onSubmit={handleRegister} className="space-y-4">

                <Input
                  placeholder="Full Name"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                />

                <Input
                  placeholder="Email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                />

                <Input
                  placeholder="Phone"
                  value={registerPhone}
                  onChange={(e) => setRegisterPhone(e.target.value)}
                />

                <Select
                  value={registerRole}
                  onValueChange={(v) =>
                    setRegisterRole(v as "candidate" | "recruiter")
                  }
                >

                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>

                    <SelectItem value="candidate">
                      Job Seeker
                    </SelectItem>

                    <SelectItem value="recruiter">
                      Recruiter
                    </SelectItem>

                  </SelectContent>

                </Select>

                <Input
                  type="password"
                  placeholder="Password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                />

                <Input
                  type="password"
                  placeholder="Confirm Password"
                  value={registerConfirmPassword}
                  onChange={(e) =>
                    setRegisterConfirmPassword(e.target.value)
                  }
                />

                <Button className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Registering..." : "Register"}
                </Button>

                <p className="text-center text-sm">

                  Already have account?{" "}

                  <span
                    className="text-blue-600 cursor-pointer"
                    onClick={() => setIsRegister(false)}
                  >
                    Login
                  </span>

                </p>

              </form>

            )}

          </CardContent>

        </Card>

      </div>

      {/* ================= FORGOT PASSWORD MODAL ================= */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <Card className="bg-white shadow-xl w-full max-w-md">
            <CardHeader>
              <h2 className="text-xl font-semibold text-center">Reset Password</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {forgotStep === 1 && (
                <form onSubmit={handleForgotPasswordStep1} className="space-y-4">
                  <p className="text-sm text-gray-600">Step 1: Enter your email address</p>
                  <Input
                    type="email"
                    placeholder="Email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                  />
                  <Button className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Sending..." : "Send OTP"}
                  </Button>
                </form>
              )}

              {forgotStep === 2 && (
                <form onSubmit={handleForgotPasswordStep2} className="space-y-4">
                  <p className="text-sm text-gray-600">Step 2: Enter OTP sent to your email</p>
                  <Input
                    placeholder="Enter OTP (e.g., 1234)"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                  />
                  <Button className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Verifying..." : "Verify OTP"}
                  </Button>
                </form>
              )}

              {forgotStep === 3 && (
                <form onSubmit={handleForgotPasswordStep3} className="space-y-4">
                  <p className="text-sm text-gray-600">Step 3: Enter your new password</p>
                  <Input
                    type="password"
                    placeholder="New Password"
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="Confirm Password"
                    value={forgotConfirmPassword}
                    onChange={(e) => setForgotConfirmPassword(e.target.value)}
                  />
                  <Button className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Resetting..." : "Reset Password"}
                  </Button>
                </form>
              )}

              <button
                onClick={resetForgotPassword}
                className="w-full text-sm text-gray-600 hover:text-gray-800 mt-4"
              >
                Back to Login
              </button>
            </CardContent>
          </Card>
        </div>
      )}

    </div>

  );

}