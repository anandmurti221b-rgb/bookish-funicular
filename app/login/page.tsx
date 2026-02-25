"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as faceapi from "face-api.js";

type User = {
  name: string;
  image: string;
  descriptor?: Float32Array;
};

const USERS: User[] = [
  { name: "Jhapa", image: "/users/jhapa.JPG" },
  { name: "JHP", image: "/users/jhp.JPG" },
  { name: "ND", image: "/users/nd.JPG" },
  { name: "Rinki", image: "/users/rinki.JPG" },
];

export default function LoginPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [status, setStatus] = useState("Loading models...");
  const [detectedFace, setDetectedFace] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const router = useRouter();
  const userDescriptors = useRef<Map<string, Float32Array>>(new Map());

  // Load face detection models
  useEffect(() => {
    const loadModels = async () => {
      try {
        // Try multiple sources for model loading
        const modelSources = [
          { name: "Local", path: "/models/" },
          { name: "jsDelivr CDN", path: "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js-models@master/" },
        ];

        let loaded = false;
        for (const source of modelSources) {
          try {
            console.log(`Attempting to load models from ${source.name}...`);
            const basePath = source.path;
            
            await Promise.all([
              faceapi.nets.tinyFaceDetector.loadFromUri(basePath + "tiny_face_detector/"),
              faceapi.nets.faceLandmark68Net.loadFromUri(basePath + "face_landmark_68/"),
              faceapi.nets.faceRecognitionNet.loadFromUri(basePath + "face_recognition/"),
              faceapi.nets.faceExpressionNet.loadFromUri(basePath + "face_expression/"),
            ]);
            
            console.log(`Models loaded successfully from ${source.name}`);
            setModelsLoaded(true);
            setStatus("Models loaded. Initializing camera...");
            loaded = true;
            break;
          } catch (err) {
            console.log(`Failed to load from ${source.name}, trying next source...`);
          }
        }

        if (!loaded) {
          throw new Error("Could not load models from any source");
        }
      } catch (error) {
        console.error("Error loading models:", error);
        setStatus("Error loading models. Please ensure model files are in public/models/ directory.");
      }
    };

    loadModels();
  }, []);

  // Initialize camera and load user reference faces
  useEffect(() => {
    if (!modelsLoaded) return;

    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = async () => {
            videoRef.current?.play();
            setStatus("Loading reference faces...");
            await loadUserFaces();
            setStatus("Ready. Show your face to the camera...");
            setLoading(false);
            startFaceDetection();
          };
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setStatus("Camera access denied. Please allow camera access.");
      }
    };

    initCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, [modelsLoaded]);

  // Extract and store face descriptors from reference images
  const loadUserFaces = async () => {
    try {
      for (const user of USERS) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = user.image;

        await new Promise((resolve) => {
          img.onload = async () => {
            const detection = await faceapi
              .detectSingleFace(img)
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (detection) {
              userDescriptors.current.set(user.name, detection.descriptor);
            }
            resolve(null);
          };
        });
      }
    } catch (error) {
      console.error("Error loading user faces:", error);
    }
  };

  // Continuous face detection and recognition
  const startFaceDetection = async () => {
    const detectFace = async () => {
      if (!videoRef.current || !canvasRef.current) return;

      try {
        const detections = await faceapi
          .detectAllFaces(videoRef.current)
          .withFaceLandmarks()
          .withFaceDescriptors();

        const displaySize = {
          width: videoRef.current.width,
          height: videoRef.current.height,
        };

        faceapi.matchDimensions(canvasRef.current, displaySize);
        const resizedDetections = faceapi.resizeResults(
          detections,
          displaySize
        );

        const ctx = canvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, displaySize.width, displaySize.height);

          // Draw detections
          faceapi.draw.drawDetections(canvasRef.current, resizedDetections);
        }

        // Check for face recognition match
        if (detections.length > 0) {
          const currentDescriptor = detections[0].descriptor;
          let bestMatch = { user: null as string | null, distance: 1 };

          // Compare with all stored user descriptors
          userDescriptors.current.forEach((userDescriptor, userName) => {
            const distance = faceapi.euclideanDistance(
              currentDescriptor,
              userDescriptor
            );

            if (distance < bestMatch.distance) {
              bestMatch = { user: userName, distance };
            }
          });

          // Match found if distance is below threshold
          const matchThreshold = 0.5;
          if (
            bestMatch.user &&
            bestMatch.distance < matchThreshold
          ) {
            setDetectedFace(bestMatch.user);
            setConfidence(Math.round((1 - bestMatch.distance) * 100));

            if (bestMatch.distance < 0.4) {
              // Authenticate user
              localStorage.setItem("authenticatedUser", bestMatch.user);
              router.push("/");
            }
          } else {
            setDetectedFace(null);
            setConfidence(0);
          }
        } else {
          setDetectedFace(null);
          setConfidence(0);
        }
      } catch (error) {
        console.error("Error detecting face:", error);
      }

      requestAnimationFrame(detectFace);
    };

    detectFace();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">🔐 Face Login</h1>
          <p className="text-purple-300 text-lg">
            Look at the camera to authenticate
          </p>
        </div>

        {/* Main Container */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Camera Feed */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl">
            {loading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
                  <p className="text-white text-lg">{status}</p>
                </div>
              </div>
            )}

            <video
              ref={videoRef}
              className="w-full aspect-video object-cover bg-black"
              muted
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full"
            />

            {/* Status Badge */}
            <div className="absolute top-4 left-4 bg-black/70 text-white px-4 py-2 rounded-full text-sm font-semibold">
              {detectedFace ? (
                <span className="text-green-400">✓ Face Detected</span>
              ) : (
                <span className="text-yellow-400">⏳ Scanning...</span>
              )}
            </div>
          </div>

          {/* Recognition Results */}
          <div className="space-y-6">
            {/* Match Result Card */}
            {detectedFace ? (
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl text-white">
                <h3 className="text-2xl font-bold mb-4">✓ Match Found!</h3>
                <div className="mb-4">
                  <p className="text-sm opacity-90 mb-1">Recognized User</p>
                  <p className="text-4xl font-bold">{detectedFace}</p>
                </div>
                <div className="mb-4">
                  <p className="text-sm opacity-90 mb-2">Match Confidence</p>
                  <div className="w-full bg-black/30 rounded-full h-3">
                    <div
                      className="bg-white h-3 rounded-full transition-all duration-300"
                      style={{ width: `${confidence}%` }}
                    ></div>
                  </div>
                  <p className="text-sm mt-2 font-semibold">{confidence}%</p>
                </div>
                <p className="text-sm opacity-75">
                  {confidence > 90
                    ? "🎯 Authenticating..."
                    : "Hold steady for better match..."}
                </p>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-6 shadow-xl text-gray-300">
                <h3 className="text-2xl font-bold mb-4">Waiting for Face</h3>
                <p>Position your face in the camera frame to authenticate</p>
              </div>
            )}

            {/* Registered Users */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20">
              <h3 className="text-white font-bold mb-4">📋 Registered Users</h3>
              <div className="grid grid-cols-2 gap-3">
                {USERS.map((user) => (
                  <div
                    key={user.name}
                    className={`p-3 rounded-lg text-center font-semibold transition-all ${
                      detectedFace === user.name
                        ? "bg-green-500 text-white scale-105"
                        : "bg-white/10 text-gray-300"
                    }`}
                  >
                    👤 {user.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-500/20 border border-blue-400 rounded-2xl p-4 text-blue-100">
              <p className="text-sm">
                💡 <strong>Tip:</strong> Ensure good lighting and keep your face
                steady for better recognition accuracy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
