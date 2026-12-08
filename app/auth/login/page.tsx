"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from "react";
import * as faceapi from 'face-api.js';
import { ScanFace, Camera, Loader2 } from "lucide-react";

type BiometricStatus = "idle" | "scanning" | "processing" | "failed";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const autoScanRef = useRef<NodeJS.Timeout[]>([]);
  const autoScanRunningRef = useRef(false);
  const [biometricStatus, setBiometricStatus] = useState<BiometricStatus>("idle");
  const [scanSession, setScanSession] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [showBiometric, setShowBiometric] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("error");
    if (authError === "google_oauth_not_configured") {
      setError("Google OAuth is not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.");
    } else if (authError === "google_auth_failed") {
      setError("Google sign-in failed. Please try again.");
    }
  }, []);


  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";

      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

      setModelsLoaded(true);
    };

    loadModels();
  }, []);

  const startCamera = async () => {
    if (!videoRef.current) {
      alert("Video element not mounted");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      setCameraReady(true);
    } catch (err) {
      console.error(err);
      alert("Camera permission denied or failed");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach(track => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  };

  useEffect(() => {
    if (!showBiometric) return;

    requestAnimationFrame(() => {
      startCamera();
    });
  }, [showBiometric, scanSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      router.push("/dashboard");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const scanOnce = async (): Promise<boolean> => {
    if (!videoRef.current || videoRef.current.readyState !== 4) return false;
    setBiometricStatus("scanning");

    try {
      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 416,
            scoreThreshold: 0.4,
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setBiometricStatus("scanning");
        return false;
      }
      setBiometricStatus("processing");
      const res = await fetch("/api/auth/face-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          descriptor: Array.from(detection.descriptor),
        }),
      });

      if (res.ok) {
        stopCamera();
        router.push("/dashboard");
        return true;
      }

      return false;
    } catch (err) {
      console.error("Scan error:", err);
      return false;
    }
  };

  useEffect(() => {
    if (!showBiometric || !cameraReady) return;
    if (autoScanRunningRef.current) return;

    autoScanRunningRef.current = true;

    const delays = [1500, 5000, 5000]; // ms
    let attempt = 0;

    const runScan = async () => {
      if (!showBiometric) return;

      const success = await scanOnce();
      if (success) return;

      attempt++;
      if (attempt >= delays.length) {
        autoScanRunningRef.current = false;
        stopCamera();
        setBiometricStatus("failed");
        return;
      }


      const timeout = setTimeout(runScan, delays[attempt]);
      autoScanRef.current.push(timeout);
    };

    const firstTimeout = setTimeout(runScan, delays[0]);
    autoScanRef.current.push(firstTimeout);

    return () => {
      autoScanRef.current.forEach(clearTimeout);
      autoScanRef.current = [];
      autoScanRunningRef.current = false;
    };
  }, [showBiometric, cameraReady, scanSession]);


  useEffect(() => {
    if (!showBiometric) {
      stopCamera();
      setBiometricStatus("idle");
    }
  }, [showBiometric]);



  return (
    <div className="w-full max-w-md">
      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>
            Login to your Personal Finance Tracker
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* OR DIVIDER */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium text-muted-foreground">OR</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
          </div>


          {/* GOOGLE & BIOMETRIC LOGIN */}
          <div className="mt-4 space-y-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                window.location.href = "/api/auth/google";
              }}
              className="w-full flex items-center justify-center gap-2"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </Button>

            {!showBiometric && (
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setShowBiometric(true);
                  setBiometricStatus("scanning");
                  setScanSession(s => s + 1);
                }}
                disabled={!modelsLoaded}
                className="w-full flex items-center justify-center gap-2"
              >
                <ScanFace className="h-4 w-4" />
                {!modelsLoaded ? "Preparing Face Login…" : "Use Face ID"}
              </Button>
            )}

            {showBiometric && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                {/* Camera View */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black border">
                  {!cameraReady && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                      <Camera className="h-8 w-8 mb-2 opacity-50" />

                    </div>
                  )}

                  <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    playsInline
                  />

                  {/* STATUS OVERLAY (only when active) */}
                  {cameraReady && (biometricStatus === "scanning" ||
                    biometricStatus === "processing") && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white text-sm">
                        <Loader2 className="h-5 w-5 animate-spin mb-2" />
                        {biometricStatus === "scanning"
                          ? "Scanning your face…"
                          : "Verifying identity…"}
                      </div>
                    )}
                </div>
                {biometricStatus === "failed" && (
                  <div className="space-y-3 text-center">
                    <p className="text-sm text-muted-foreground">
                      Face verification failed. Please try again.
                    </p>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          autoScanRef.current.forEach(clearTimeout);
                          autoScanRef.current = [];
                          autoScanRunningRef.current = false;

                          stopCamera();
                          setShowBiometric(false);
                          setBiometricStatus("idle");
                        }}
                      >
                        Cancel
                      </Button>

                      <Button
                        className="flex-1"
                        onClick={() => {
                          stopCamera();

                          autoScanRef.current.forEach(clearTimeout);
                          autoScanRef.current = [];
                          autoScanRunningRef.current = false;

                          setBiometricStatus("scanning");
                          setScanSession(s => s + 1); // 🔥 triggers camera + autoscan
                        }}
                      >
                        Retry Face ID
                      </Button>
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>

          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/auth/sign-up" className="text-blue-600 hover:underline dark:text-blue-400">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
