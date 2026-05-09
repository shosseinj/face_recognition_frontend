// // components/modals/PersonModal.tsx
// "use client";

// import React, { useState, useEffect, useRef, useCallback } from "react";
// import { useTheme } from "../../providers/ThemeProvider";
// import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
// import ComboBox from "../ui/ComboBox";

// // تایپ‌های جدید
// type ImageSource = "upload" | "webcam";
// type WebcamStep = "front" | "left" | "right" | "up" | "down";
// type StepStatus = "todo" | "active" | "done";

// interface ImageItem {
//   id: string;
//   source: ImageSource;
//   data: string;
//   step?: WebcamStep;
// }

// interface DetectionFrame {
//   id: string;
//   data: string;
//   selected: boolean;
// }

// interface PersonModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSubmit: (formData: FormData) => void;
//   mode: "create" | "edit";
//   initialData?: any;
//   baseUrl?: string;
//   isLogMode?: boolean;
//   selectedLogId?: number | null;
// }

// interface PoseConfig {
//   yaw: [number, number];
//   pitch: [number, number];
// }

// interface GuideConfig {
//   widthRatio: number;
//   heightRatio: number;
//   yOffsetRatio: number;
//   radiusX: number;
//   radiusY: number;
//   centerX: number;
//   centerY: number;
//   tolerance: number;
// }

// interface QualityConfig {
//   minMeanL: number;
//   maxMeanL: number;
//   minVarLap: number;
// }

// interface AutoCaptureConfig {
//   requiredFrames: number;
//   countdownFrames: number;
//   burstSize: number;
// }

// interface TuningConfig {
//   pose: Record<WebcamStep, PoseConfig>;
//   quality: QualityConfig;
//   autoCapture: AutoCaptureConfig;
//   guide: GuideConfig;
// }

// const TUNING: TuningConfig = {
//   pose: {
//     front: { yaw: [-20, 20], pitch: [-15, 15] },
//     left: { yaw: [-60, -25], pitch: [-15, 15] },
//     right: { yaw: [25, 60], pitch: [-15, 15] },
//     up: { yaw: [-15, 15], pitch: [-50, -20] },
//     down: { yaw: [-15, 15], pitch: [20, 50] },
//   },
//   quality: {
//     minMeanL: 70,
//     maxMeanL: 180,
//     minVarLap: 500,
//   },
//   autoCapture: {
//     requiredFrames: 10,
//     countdownFrames: 3,
//     burstSize: 5,
//   },
//   guide: {
//     widthRatio: 0.6,
//     heightRatio: 0.8,
//     yOffsetRatio: 0.1,
//     radiusX: 0.3,
//     radiusY: 0.4,
//     centerX: 0.5,
//     centerY: 0.6,
//     tolerance: 0.2,
//   },
// } as const;

// const PersonModal: React.FC<PersonModalProps> = ({ isOpen, onClose, onSubmit, mode, initialData, baseUrl = "http://127.0.0.1:9000", isLogMode = false, selectedLogId = null }) => {
//   const { theme } = useTheme();
//   const isDark = theme === "dark";

//   // ============ NORMAL MODE STATE (isLogMode = false) ============
//   const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
//   const [fname, setFname] = useState("");
//   const [lname, setLname] = useState("");
//   const [staff, setStaff] = useState<boolean>(true);
//   const [department, setDepartment] = useState("");
//   const [nationalCode, setNationalCode] = useState("");
//   const [selectedImages, setSelectedImages] = useState<ImageItem[]>([]);
//   const [imageSource, setImageSource] = useState<ImageSource>("upload");
//   const [isWebcamActive, setIsWebcamActive] = useState(false);
//   const [webcamStep, setWebcamStep] = useState<WebcamStep>("front");
//   const [webcamSteps, setWebcamSteps] = useState<Array<{ step: WebcamStep; status: StepStatus }>>([
//     { step: "front", status: "active" },
//     { step: "left", status: "todo" },
//     { step: "right", status: "todo" },
//     { step: "up", status: "todo" },
//     { step: "down", status: "todo" },
//   ]);
//   const [webcamFeedback, setWebcamFeedback] = useState({
//     hasFace: false,
//     inGuide: false,
//     poseOk: false,
//     qualityOk: false,
//     qualityMsg: "",
//   });
//   const [captureCountdown, setCaptureCountdown] = useState(0);
//   const [isCapturing, setIsCapturing] = useState(false);
//   const [error, setError] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [goodFramesCount, setGoodFramesCount] = useState(0);

//   // For normal mode tabs
//   const [activeTab, setActiveTab] = useState<"new" | "existing">("new");
//   const [selectedPerson, setSelectedPerson] = useState<number | null>(null);
//   const [persons, setPersons] = useState<{ value: number; label: string }[]>([]);
//   const [isLoadingPersons, setIsLoadingPersons] = useState(false);

//   // ============ LOG MODE STATE (isLogMode = true) ============
//   type WizardStep = "select-images" | "choose-action" | "person-form";
//   const [currentStep, setCurrentStep] = useState<WizardStep>("select-images");
//   const [selectedAction, setSelectedAction] = useState<"new" | "existing">("new");
//   const [detectionFrames, setDetectionFrames] = useState<DetectionFrame[]>([]);
//   const [isLoadingFrames, setIsLoadingFrames] = useState(false);
//   const [framesError, setFramesError] = useState<string | null>(null);
//   const [isLoadingPersonsWizard, setIsLoadingPersonsWizard] = useState(false);
//   const [logModeFname, setLogModeFname] = useState("");
//   const [logModeLname, setLogModeLname] = useState("");
//   const [logModeStaff, setLogModeStaff] = useState<boolean>(true);
//   const [logModeDepartment, setLogModeDepartment] = useState("");
//   const [logModeNationalCode, setLogModeNationalCode] = useState("");
//   const [logModeSelectedPerson, setLogModeSelectedPerson] = useState<number | null>(null);
//   const [logModePersons, setLogModePersons] = useState<{ value: number; label: string }[]>([]);

//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);

//   // Helper function to convert base64 to image URL
//   const base64ToImageUrl = (base64String: string): string => {
//     if (!base64String) return "";
//     if (base64String.startsWith("data:image")) return base64String;
//     if (base64String && !base64String.startsWith("{")) {
//       return `data:image/jpeg;base64,${base64String}`;
//     }
//     try {
//       const parsed = JSON.parse(base64String);
//       if (parsed.image_base64) {
//         return `data:image/jpeg;base64,${parsed.image_base64}`;
//       }
//     } catch (e) {}
//     return "";
//   };

//   // ============ FUNCTIONS FOR NORMAL MODE ============
//   const getMeanLuminance = (imageData: ImageData): number => {
//     const data = imageData.data;
//     let sum = 0;
//     for (let i = 0; i < data.length; i += 4) {
//       const r = data[i];
//       const g = data[i + 1];
//       const b = data[i + 2];
//       sum += 0.299 * r + 0.587 * g + 0.114 * b;
//     }
//     return sum / (data.length / 4);
//   };

//   const getLaplacianVariance = (imageData: ImageData): number => {
//     const width = imageData.width;
//     const height = imageData.height;
//     const data = imageData.data;
//     let sum = 0;
//     let count = 0;
//     for (let y = 1; y < height - 1; y++) {
//       for (let x = 1; x < width - 1; x++) {
//         const idx = (y * width + x) * 4;
//         const center = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
//         const topIdx = ((y - 1) * width + x) * 4;
//         const top = 0.299 * data[topIdx] + 0.587 * data[topIdx + 1] + 0.114 * data[topIdx + 2];
//         const bottomIdx = ((y + 1) * width + x) * 4;
//         const bottom = 0.299 * data[bottomIdx] + 0.587 * data[bottomIdx + 1] + 0.114 * data[bottomIdx + 2];
//         const leftIdx = (y * width + (x - 1)) * 4;
//         const left = 0.299 * data[leftIdx] + 0.587 * data[leftIdx + 1] + 0.114 * data[leftIdx + 2];
//         const rightIdx = (y * width + (x + 1)) * 4;
//         const right = 0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2];
//         const laplacian = Math.abs(4 * center - (top + bottom + left + right));
//         sum += laplacian;
//         count++;
//       }
//     }
//     return count > 0 ? sum / count : 0;
//   };

//   const checkPoseForStep = useCallback(
//     (pose: { yaw: number; pitch: number }) => {
//       const poseConfig = TUNING.pose[webcamStep];
//       const yawOk = pose.yaw >= poseConfig.yaw[0] && pose.yaw <= poseConfig.yaw[1];
//       const pitchOk = pose.pitch >= poseConfig.pitch[0] && pose.pitch <= poseConfig.pitch[1];
//       return yawOk && pitchOk;
//     },
//     [webcamStep],
//   );

//   const checkGuidePosition = useCallback((landmarks: any[], canvas: HTMLCanvasElement) => {
//     if (!landmarks || landmarks.length === 0) return false;
//     const landmarksArray = landmarks as Array<{ x: number; y: number; z?: number }>;
//     const faceCenter = landmarksArray[1];
//     const faceWidth = Math.abs(landmarksArray[33].x - landmarksArray[263].x);
//     const guideWidth = canvas.width * TUNING.guide.radiusX * 2;
//     const guideHeight = canvas.height * TUNING.guide.radiusY * 2;
//     const guideCenterX = canvas.width * TUNING.guide.centerX;
//     const guideCenterY = canvas.height * TUNING.guide.centerY;
//     const faceCenterX = faceCenter.x * canvas.width;
//     const faceCenterY = faceCenter.y * canvas.height;
//     const isInX = faceCenterX > guideCenterX - guideWidth / 2 && faceCenterX < guideCenterX + guideWidth / 2;
//     const isInY = faceCenterY > guideCenterY - guideHeight / 2 && faceCenterY < guideCenterY + guideHeight / 2;
//     const isFaceSizeOk = faceWidth * canvas.width > guideWidth * 0.3 && faceWidth * canvas.width < guideWidth * 0.9;
//     return isInX && isInY && isFaceSizeOk;
//   }, []);

//   const checkImageQuality = useCallback((canvas: HTMLCanvasElement) => {
//     const ctx = canvas.getContext("2d");
//     if (!ctx) return { ok: false, msg: "خطا در پردازش تصویر.", score: 0 };
//     const width = canvas.width;
//     const height = canvas.height;
//     if (width === 0 || height === 0) {
//       return { ok: false, msg: "ابعاد تصویر نامعتبر", score: 0 };
//     }
//     const imageData = ctx.getImageData(0, 0, width, height);
//     const meanL = getMeanLuminance(imageData);
//     const varLap = getLaplacianVariance(imageData);
//     let qualityOk = true;
//     let qualityMsg = "";
//     if (meanL < TUNING.quality.minMeanL) {
//       qualityOk = false;
//       qualityMsg = "تصویر تاریک است.";
//     } else if (meanL > TUNING.quality.maxMeanL) {
//       qualityOk = false;
//       qualityMsg = "تصویر روشن است.";
//     }
//     if (varLap < TUNING.quality.minVarLap) {
//       qualityOk = false;
//       if (qualityMsg) qualityMsg += " و ";
//       qualityMsg += "تصویر تار است.";
//     }
//     const brightnessScore = Math.min(100, Math.max(0, ((meanL - TUNING.quality.minMeanL) / (TUNING.quality.maxMeanL - TUNING.quality.minMeanL)) * 100));
//     const sharpnessScore = Math.min(100, Math.max(0, (varLap / TUNING.quality.minVarLap) * 50));
//     const score = qualityOk ? brightnessScore * 0.6 + sharpnessScore * 0.4 : 0;
//     return { ok: qualityOk, msg: qualityMsg, score: score };
//   }, []);

//   const calculateHeadPose = (landmarks: any) => {
//     const nose = landmarks[1];
//     const leftEye = landmarks[33];
//     const rightEye = landmarks[263];
//     const eyeCenterX = (leftEye.x + rightEye.x) / 2;
//     const yaw = (nose.x - eyeCenterX) * 100;
//     const pitch = (nose.y - (leftEye.y + rightEye.y) / 2) * 100;
//     return { yaw, pitch };
//   };

//   const processFaceDetection = useCallback(
//     (canvas: HTMLCanvasElement) => {
//       if (!faceLandmarkerRef.current || !canvas) return;
//       try {
//         const detections = faceLandmarkerRef.current.detect(canvas);
//         const hasFace = detections.faceLandmarks && detections.faceLandmarks.length > 0;
//         let inGuide = false;
//         let poseOk = false;
//         let qualityOk = false;
//         let qualityMsg = "";
//         if (hasFace) {
//           const landmarks = detections.faceLandmarks[0];
//           inGuide = checkGuidePosition(landmarks, canvas);
//           const headPose = calculateHeadPose(landmarks);
//           poseOk = checkPoseForStep(headPose);
//           const qualityResult = checkImageQuality(canvas);
//           qualityOk = qualityResult.ok;
//           qualityMsg = qualityResult.msg;
//         } else {
//           qualityMsg = "چهره تشخیص داده نشد";
//         }
//         setWebcamFeedback({ hasFace, inGuide, poseOk, qualityOk, qualityMsg });
//         if (!isCapturing && captureCountdown === 0 && hasFace && inGuide && poseOk && qualityOk) {
//           const newCount = goodFramesCount + 1;
//           setGoodFramesCount(newCount);
//           if (newCount >= TUNING.autoCapture.requiredFrames) {
//             setCaptureCountdown(TUNING.autoCapture.countdownFrames);
//             setGoodFramesCount(0);
//           }
//         } else if (!(hasFace && inGuide && poseOk && qualityOk)) {
//           setGoodFramesCount(0);
//         }
//       } catch (err) {
//         console.error("Error in processFaceDetection:", err);
//         setWebcamFeedback({
//           hasFace: false,
//           inGuide: false,
//           poseOk: false,
//           qualityOk: false,
//           qualityMsg: "خطا در پردازش چهره.",
//         });
//         setGoodFramesCount(0);
//       }
//     },
//     [webcamStep, isCapturing, captureCountdown, goodFramesCount, checkGuidePosition, checkPoseForStep, checkImageQuality],
//   );

//   // Load persons for normal mode
//   const fetchPersons = async () => {
//     setIsLoadingPersons(true);
//     try {
//       const res = await fetch(`${baseUrl}/personnel/`);
//       if (!res.ok) throw new Error(`خطا در دریافت لیست پرسنل: ${res.status}`);
//       const data: { fname: string; lname: string; national_code: string; id: number }[] = await res.json();
//       const mapped = data.map((p) => ({
//         value: p.id,
//         label: `${p.fname} ${p.lname} - ${p.national_code}`,
//       }));
//       setPersons(mapped);
//     } catch (err) {
//       console.error("Error fetching personnel list", err);
//     } finally {
//       setIsLoadingPersons(false);
//     }
//   };

//   // ============ FUNCTIONS FOR LOG MODE ============
//   const loadDetectionFrames = async () => {
//     setIsLoadingFrames(true);
//     setFramesError(null);
//     try {
//       const response = await fetch(`${baseUrl}/api/v1/detections/${selectedLogId}/extract-frames?frame_interval=1&max_frames=50`);
//       if (!response.ok) throw new Error(`Failed to load frames: ${response.status}`);
//       const framesData = await response.json();
//       let framesArray = Array.isArray(framesData) ? framesData : framesData.frames || framesData.images || [framesData];
//       const frames: DetectionFrame[] = framesArray.map((frame: any, index: number) => {
//         let imageData = "";
//         if (typeof frame === "string") imageData = frame;
//         else if (frame.image_base64) imageData = frame.image_base64;
//         else if (frame.image) imageData = frame.image;
//         else if (frame.data) imageData = frame.data;
//         else imageData = JSON.stringify(frame);
//         return { id: `frame-${selectedLogId}-${index}-${Date.now()}`, data: imageData, selected: false };
//       });
//       setDetectionFrames(frames);
//     } catch (err) {
//       console.error("Error loading frames:", err);
//       setFramesError("خطا در بارگذاری تصاویر. لطفاً دوباره تلاش کنید.");
//     } finally {
//       setIsLoadingFrames(false);
//     }
//   };

//   const fetchPersonsForWizard = async () => {
//     setIsLoadingPersonsWizard(true);
//     try {
//       const res = await fetch(`${baseUrl}/api/v1/personnel/`);
//       if (!res.ok) throw new Error(`خطا در دریافت لیست پرسنل: ${res.status}`);
//       const data: { fname: string; lname: string; national_code: string; id: number }[] = await res.json();
//       const mapped = data.map((p) => ({ value: p.id, label: `${p.fname} ${p.lname} - ${p.national_code}` }));
//       setLogModePersons(mapped);
//     } catch (err) {
//       console.error("Error fetching personnel list", err);
//     } finally {
//       setIsLoadingPersonsWizard(false);
//     }
//   };

//   const toggleImageSelection = (frameId: string) => {
//     setDetectionFrames((prev) => prev.map((frame) => (frame.id === frameId ? { ...frame, selected: !frame.selected } : frame)));
//   };

//   const selectAllImages = () => setDetectionFrames((prev) => prev.map((frame) => ({ ...frame, selected: true })));
//   const deselectAllImages = () => setDetectionFrames((prev) => prev.map((frame) => ({ ...frame, selected: false })));
//   const getSelectedFrames = () => detectionFrames.filter((frame) => frame.selected);

//   const handleNextStep = () => {
//     if (currentStep === "select-images") {
//       if (getSelectedFrames().length === 0) {
//         setError("لطفاً حداقل یک تصویر را انتخاب کنید");
//         return;
//       }
//       setError("");
//       setCurrentStep("choose-action");
//     } else if (currentStep === "choose-action") {
//       setCurrentStep("person-form");
//       if (selectedAction === "existing") fetchPersonsForWizard();
//     }
//   };

//   const handlePreviousStep = () => {
//     if (currentStep === "choose-action") setCurrentStep("select-images");
//     else if (currentStep === "person-form") setCurrentStep("choose-action");
//   };

//   const resetWizard = () => {
//     setCurrentStep("select-images");
//     setSelectedAction("new");
//     setDetectionFrames([]);
//     setFramesError(null);
//     setLogModeSelectedPerson(null);
//     setLogModeFname("");
//     setLogModeLname("");
//     setLogModeNationalCode("");
//     setLogModeDepartment("");
//     setLogModeStaff(true);
//   };

//   const getProgress = () => {
//     switch (currentStep) {
//       case "select-images":
//         return 33;
//       case "choose-action":
//         return 66;
//       case "person-form":
//         return 100;
//       default:
//         return 0;
//     }
//   };

//   // ============ WEBCAM FUNCTIONS ============
//   const startWebcam = useCallback(async () => {
//     if (isWebcamActive) return;
//     try {
//       setError("");
//       setIsWebcamActive(true);
//       setWebcamStep("front");
//       setWebcamSteps([
//         { step: "front", status: "active" },
//         { step: "left", status: "todo" },
//         { step: "right", status: "todo" },
//         { step: "up", status: "todo" },
//         { step: "down", status: "todo" },
//       ]);
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
//         audio: false,
//       });
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         videoRef.current.play().catch((e) => {
//           console.error("Error playing video:", e);
//           setError("خطا در پخش ویدئو");
//         });
//       }
//       setWebcamStream(stream);
//       setWebcamFeedback({ hasFace: false, inGuide: false, poseOk: false, qualityOk: false, qualityMsg: "" });
//       setGoodFramesCount(0);
//       setCaptureCountdown(0);
//     } catch (err) {
//       console.error("Error accessing webcam:", err);
//       setError("دسترسی به دوربین امکان‌پذیر نیست");
//       setIsWebcamActive(false);
//       setWebcamFeedback((prev) => ({ ...prev, qualityMsg: "دسترسی به دوربین امکان‌پذیر نیست", qualityOk: false }));
//     }
//   }, [isWebcamActive]);

//   const stopWebcam = useCallback(() => {
//     if (videoRef.current && videoRef.current.srcObject) {
//       const stream = videoRef.current.srcObject as MediaStream;
//       stream.getTracks().forEach((track) => track.stop());
//       videoRef.current.srcObject = null;
//     }
//     setIsWebcamActive(false);
//     setWebcamStep("front");
//     setWebcamSteps([
//       { step: "front", status: "todo" },
//       { step: "left", status: "todo" },
//       { step: "right", status: "todo" },
//       { step: "up", status: "todo" },
//       { step: "down", status: "todo" },
//     ]);
//     setWebcamFeedback({ hasFace: false, inGuide: false, poseOk: false, qualityOk: false, qualityMsg: "" });
//     setCaptureCountdown(0);
//     setGoodFramesCount(0);
//   }, []);

//   const goToNextStep = () => {
//     setWebcamSteps((prev) => {
//       const newSteps = [...prev];
//       const currentIndex = newSteps.findIndex((s) => s.step === webcamStep);
//       if (currentIndex >= 0) {
//         newSteps[currentIndex].status = "done";
//         if (currentIndex + 1 < newSteps.length) {
//           newSteps[currentIndex + 1].status = "active";
//           setWebcamStep(newSteps[currentIndex + 1].step);
//         } else {
//           setIsWebcamActive(false);
//         }
//       }
//       return newSteps;
//     });
//   };

//   const captureBestImage = useCallback(async () => {
//     if (isCapturing) return;
//     const video = videoRef.current;
//     const canvas = canvasRef.current;
//     if (!video || !canvas) {
//       setError("Video or canvas not available.");
//       return;
//     }
//     setIsCapturing(true);
//     setError("");
//     const ctx = canvas.getContext("2d");
//     if (!ctx) {
//       setError("Canvas context not available.");
//       setIsCapturing(false);
//       return;
//     }
//     let bestImage: ImageItem | null = null;
//     try {
//       ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//       const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);
//       bestImage = { id: Date.now().toString() + Math.random().toString(36).substring(2, 9), source: "webcam", data: imageDataUrl, step: webcamStep };
//     } catch (error) {
//       console.error("Error capturing image:", error);
//       setError("Error capturing image.");
//     }
//     if (bestImage) {
//       setSelectedImages((prev) => [...prev, bestImage]);
//       if (webcamStep && webcamSteps.some((s) => s.status === "todo")) goToNextStep();
//     } else {
//       setError("Could not capture a suitable image.");
//     }
//     setIsCapturing(false);
//     setCaptureCountdown(0);
//   }, [canvasRef, videoRef, isCapturing, webcamStep, webcamSteps]);

//   const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const files = event.target.files;
//     if (!files) return;
//     Array.from(files).forEach((file) => {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         if (e.target?.result) {
//           const newImage: ImageItem = { id: `upload-${Date.now()}-${file.name}`, source: "upload", data: e.target.result as string };
//           setSelectedImages((prev) => [...prev, newImage]);
//         }
//       };
//       reader.readAsDataURL(file);
//     });
//     if (fileInputRef.current) fileInputRef.current.value = "";
//   };

//   const removeImage = (id: string) => setSelectedImages((prev) => prev.filter((img) => img.id !== id));

//   // ============ FORM SUBMISSIONS ============
//   const validateNormalForm = () => {
//     setError("");

//     // For edit mode, we only validate the form fields
//     if (mode === "edit") {
//       if (!fname.trim()) {
//         setError("نام الزامی است");
//         return false;
//       }
//       if (!lname.trim()) {
//         setError("نام خانوادگی الزامی است");
//         return false;
//       }
//       if (!nationalCode.trim()) {
//         setError("کد ملی الزامی است");
//         return false;
//       }
//       if (nationalCode.length !== 10 || !/^\d+$/.test(nationalCode)) {
//         setError("کد ملی باید ۱۰ رقم باشد");
//         return false;
//       }
//       return true;
//     }

//     // For create mode with existing person
//     if (activeTab === "existing") {
//       if (!selectedPerson) {
//         setError("لطفاً یک پرسنل را انتخاب کنید");
//         return false;
//       }
//       if (selectedImages.length === 0) {
//         setError("لطفاً حداقل یک تصویر را انتخاب کنید");
//         return false;
//       }
//       return true;
//     }

//     // For create mode with new person
//     if (!fname.trim()) {
//       setError("نام الزامی است");
//       return false;
//     }
//     if (!lname.trim()) {
//       setError("نام خانوادگی الزامی است");
//       return false;
//     }
//     if (!nationalCode.trim()) {
//       setError("کد ملی الزامی است");
//       return false;
//     }
//     if (nationalCode.length !== 10 || !/^\d+$/.test(nationalCode)) {
//       setError("کد ملی باید ۱۰ رقم باشد");
//       return false;
//     }
//     if (selectedImages.length === 0) {
//       setError("لطفاً حداقل یک تصویر را انتخاب کنید");
//       return false;
//     }
//     return true;
//   };

//   const validateWizardForm = () => {
//     if (selectedAction === "new") {
//       if (!logModeFname.trim()) {
//         setError("نام الزامی است");
//         return false;
//       }
//       if (!logModeLname.trim()) {
//         setError("نام خانوادگی الزامی است");
//         return false;
//       }
//       if (!logModeNationalCode.trim()) {
//         setError("کد ملی الزامی است");
//         return false;
//       }
//       if (logModeNationalCode.length !== 10 || !/^\d+$/.test(logModeNationalCode)) {
//         setError("کد ملی باید ۱۰ رقم باشد");
//         return false;
//       }
//     } else {
//       if (!logModeSelectedPerson) {
//         setError("لطفاً یک پرسنل را انتخاب کنید");
//         return false;
//       }
//     }
//     return true;
//   };

//   const handleNormalSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     // Prevent multiple submissions
//     if (isSubmitting) return;

//     if (!validateNormalForm()) return;
//     setIsSubmitting(true);

//     try {
//       // EDIT MODE - Just pass data to parent, don't make API call
//       if (mode === "edit" && initialData?.id) {
//         // Create FormData with the updated values
//         const formData = new FormData();
//         formData.append("fname", fname);
//         formData.append("lname", lname);
//         formData.append("national_code", nationalCode);
//         formData.append("staff", staff ? "true" : "false");
//         if (department) formData.append("department", department);

//         // Pass to parent component to handle the API call
//         await onSubmit(formData);
//       }
//       // CREATE MODE - New person
//       else if (activeTab === "new") {
//         const formData = new FormData();
//         formData.append("fname", fname);
//         formData.append("lname", lname);
//         formData.append("national_code", nationalCode);
//         formData.append("staff", staff ? "true" : "false");
//         if (department) formData.append("department", department);

//         for (let i = 0; i < selectedImages.length; i++) {
//           const image = selectedImages[i];
//           let base64String = image.data;
//           if (base64String.includes(",")) base64String = base64String.split(",")[1];
//           const byteCharacters = atob(base64String);
//           const byteNumbers = new Array(byteCharacters.length);
//           for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
//           const byteArray = new Uint8Array(byteNumbers);
//           const blob = new Blob([byteArray], { type: "image/jpeg" });
//           formData.append("images", blob, `image_${i}.jpg`);
//         }

//         await onSubmit(formData);
//       }
//       // CREATE MODE - Add images to existing person
//       else {
//         if (!selectedPerson) throw new Error("شناسه پرسنل انتخاب نشده است");

//         const formData = new FormData();

//         for (let i = 0; i < selectedImages.length; i++) {
//           const image = selectedImages[i];
//           let base64String = image.data;
//           if (base64String.includes(",")) base64String = base64String.split(",")[1];
//           const byteCharacters = atob(base64String);
//           const byteNumbers = new Array(byteCharacters.length);
//           for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
//           const byteArray = new Uint8Array(byteNumbers);
//           const blob = new Blob([byteArray], { type: "image/jpeg" });
//           formData.append("images", blob, `image_${i}.jpg`);
//         }

//         // Pass to parent with selected person ID
//         formData.append("personnel_id", selectedPerson.toString());
//         await onSubmit(formData);
//       }

//       resetNormalForm();
//       onClose();
//     } catch (err) {
//       console.error(err);
//       setError(err instanceof Error ? err.message : "خطا در ارسال فرم");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleWizardSubmit = async () => {
//     if (!validateWizardForm()) return;
//     setIsSubmitting(true);
//     try {
//       const selectedFrames = getSelectedFrames();
//       const formData = new FormData();

//       for (let i = 0; i < selectedFrames.length; i++) {
//         const frame = selectedFrames[i];
//         let base64String = frame.data;
//         if (base64String.startsWith("{")) {
//           try {
//             const parsed = JSON.parse(base64String);
//             if (parsed.image_base64) base64String = parsed.image_base64;
//           } catch (e) {}
//         }
//         if (base64String.includes(",")) base64String = base64String.split(",")[1];
//         base64String = base64String.trim();
//         const byteCharacters = atob(base64String);
//         const byteNumbers = new Array(byteCharacters.length);
//         for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
//         const byteArray = new Uint8Array(byteNumbers);
//         const blob = new Blob([byteArray], { type: "image/jpeg" });
//         formData.append("images", blob, `frame_${i}.jpg`);
//       }

//       let url = "";
//       if (selectedAction === "new") {
//         url = `${baseUrl}/api/v1/personnel/with-images`;
//         formData.append("fname", logModeFname);
//         formData.append("lname", logModeLname);
//         formData.append("national_code", logModeNationalCode);
//         formData.append("staff", logModeStaff ? "true" : "false");
//         if (logModeDepartment) formData.append("department", logModeDepartment);
//       } else {
//         if (!logModeSelectedPerson) throw new Error("شناسه پرسنل انتخاب نشده است");
//         url = `${baseUrl}/api/v1/personnel/${logModeSelectedPerson}/with-images`;
//       }

//       const response = await fetch(url, { method: "POST", body: formData });
//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.detail || "خطا در ثبت اطلاعات");
//       }
//       const result = await response.json();
//       const resultFormData = new FormData();
//       resultFormData.append("result", JSON.stringify(result));
//       await onSubmit(resultFormData);
//       resetWizard();
//       onClose();
//     } catch (err: any) {
//       console.error(err);
//       setError(err.message || "خطا در ارسال فرم");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const resetNormalForm = () => {
//     setFname("");
//     setLname("");
//     setStaff(true);
//     setDepartment("");
//     setNationalCode("");
//     setSelectedImages([]);
//     setError("");
//     setImageSource("upload");
//     setIsWebcamActive(false);
//     setActiveTab("new");
//     setSelectedPerson(null);
//   };

//   // ============ EFFECTS ============
//   useEffect(() => {
//     if (mode === "edit" && initialData && !isLogMode) {
//       setFname(initialData.fname || "");
//       setLname(initialData.lname || "");
//       setStaff(initialData.staff === true || initialData.staff === "true");
//       setDepartment(initialData.department || "");
//       setNationalCode(initialData.nationalCode || initialData.national_code || "");
//       setSelectedImages([]);
//       // Reset any edit-specific state
//       setActiveTab("new");
//     } else if (!isLogMode) {
//       resetNormalForm();
//     }
//   }, [mode, initialData, isLogMode]);

//   useEffect(() => {
//     if (!isLogMode && !isLogMode && activeTab === "existing" && mode !== "edit") fetchPersons();
//   }, [isLogMode, activeTab, mode]);

//   useEffect(() => {
//     if (isOpen && isLogMode && selectedLogId) loadDetectionFrames();
//   }, [isOpen, isLogMode, selectedLogId]);

//   useEffect(() => {
//     if (!isLogMode && imageSource === "webcam" && isWebcamActive) {
//       const initializeFaceLandmarker = async () => {
//         try {
//           const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
//           const landmarker = await FaceLandmarker.createFromOptions(vision, {
//             baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate: "GPU" },
//             runningMode: "VIDEO",
//             numFaces: 1,
//             minFaceDetectionConfidence: 0.5,
//             minFacePresenceConfidence: 0.5,
//             minTrackingConfidence: 0.5,
//           });
//           faceLandmarkerRef.current = landmarker;
//         } catch (err) {
//           console.error("Failed to initialize FaceLandmarker:", err);
//         }
//       };
//       initializeFaceLandmarker();
//       return () => {
//         if (faceLandmarkerRef.current) {
//           faceLandmarkerRef.current.close();
//           faceLandmarkerRef.current = null;
//         }
//       };
//     }
//   }, [isLogMode, imageSource, isWebcamActive]);

//   useEffect(() => {
//     if (!isLogMode && imageSource !== "webcam") return;
//     if (!videoRef.current || !canvasRef.current) return;
//     const canvas = canvasRef.current!;
//     const ctx = canvas.getContext("2d");
//     if (!ctx) return;
//     let frameId: number;
//     const renderLoop = () => {
//       const video = videoRef.current!;
//       if (!video) return;
//       const vw = video.videoWidth || 0;
//       const vh = video.videoHeight || 0;
//       if (vw === 0 || vh === 0) {
//         frameId = requestAnimationFrame(renderLoop);
//         return;
//       }
//       canvas.width = vw;
//       canvas.height = vh;
//       ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//       processFaceDetection(canvas);
//       frameId = requestAnimationFrame(renderLoop);
//     };
//     const onLoadedData = () => renderLoop();
//     videoRef.current!.addEventListener("loadeddata", onLoadedData);
//     return () => {
//       cancelAnimationFrame(frameId);
//       videoRef.current?.removeEventListener("loadeddata", onLoadedData);
//     };
//   }, [isLogMode, imageSource, processFaceDetection]);

//   useEffect(() => {
//     if (captureCountdown > 0) {
//       const timer = setTimeout(() => {
//         setCaptureCountdown((prev) => {
//           if (prev === 1) {
//             captureBestImage();
//             return 0;
//           }
//           return prev - 1;
//         });
//       }, 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [captureCountdown]);

//   // ============ STYLES ============
//   const modalStyles = {
//     overlay: {
//       position: "fixed" as const,
//       top: 0,
//       left: 0,
//       right: 0,
//       bottom: 0,
//       backgroundColor: isDark ? "rgba(0, 0, 0, 0.9)" : "rgba(0, 0, 0, 0.6)",
//       backdropFilter: "blur(8px)",
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       zIndex: 1000,
//     },
//     modal: {
//       background: isDark ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" : "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
//       borderRadius: "24px",
//       padding: "32px",
//       width: "90%",
//       maxWidth: "900px",
//       maxHeight: "85vh",
//       overflowY: "auto" as const,
//       boxShadow: isDark ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
//       border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.05)",
//     },
//     title: {
//       color: isDark ? "#fff" : "#1a1a2e",
//       fontSize: "28px",
//       fontWeight: "bold",
//       marginBottom: "8px",
//       textAlign: "center" as const,
//     },
//     subtitle: {
//       color: isDark ? "#a0a0a0" : "#666",
//       fontSize: "14px",
//       textAlign: "center" as const,
//       marginBottom: "24px",
//     },
//     input: {
//       background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
//       border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
//       borderRadius: "12px",
//       padding: "12px 16px",
//       color: isDark ? "#fff" : "#333",
//       fontSize: "14px",
//       width: "100%",
//       outline: "none",
//     },
//     button: {
//       primary: {
//         background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//         color: "white",
//         border: "none",
//         borderRadius: "12px",
//         padding: "12px 28px",
//         fontSize: "14px",
//         fontWeight: "600",
//         cursor: "pointer",
//       },
//       secondary: {
//         background: isDark ? "rgba(255, 255, 255, 0.1)" : "#f0f0f0",
//         color: isDark ? "#fff" : "#333",
//         border: isDark ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid #ddd",
//         borderRadius: "12px",
//         padding: "12px 28px",
//         fontSize: "14px",
//         fontWeight: "600",
//         cursor: "pointer",
//       },
//     },
//     card: {
//       background: isDark ? "rgba(255, 255, 255, 0.03)" : "white",
//       borderRadius: "16px",
//       padding: "20px",
//       border: isDark ? "1px solid rgba(255, 255, 255, 0.05)" : "1px solid #e8e8e8",
//     },
//     progressBar: {
//       background: isDark ? "rgba(255, 255, 255, 0.1)" : "#e0e0e0",
//       borderRadius: "10px",
//       height: "8px",
//       overflow: "hidden" as const,
//       marginBottom: "24px",
//     },
//     progressFill: {
//       width: `${getProgress()}%`,
//       height: "100%",
//       background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
//       transition: "width 0.3s ease",
//       borderRadius: "10px",
//     },
//     stepIndicator: {
//       display: "flex",
//       justifyContent: "space-between",
//       marginBottom: "24px",
//     },
//     step: {
//       flex: 1,
//       textAlign: "center" as const,
//     },
//     stepCircle: (isActive: boolean, isCompleted: boolean) => ({
//       width: "40px",
//       height: "40px",
//       borderRadius: "50%",
//       background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : isCompleted ? "#10b981" : isDark ? "rgba(255, 255, 255, 0.1)" : "#e0e0e0",
//       color: isActive || isCompleted ? "white" : isDark ? "#666" : "#999",
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       margin: "0 auto 8px",
//       fontWeight: "bold",
//     }),
//     stepLabel: (isActive: boolean) => ({
//       fontSize: "12px",
//       color: isActive ? (isDark ? "#fff" : "#667eea") : isDark ? "#666" : "#999",
//       fontWeight: isActive ? "bold" : "normal",
//     }),
//     imageGrid: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
//       gap: "16px",
//       maxHeight: "400px",
//       overflowY: "auto" as const,
//       padding: "8px",
//     },
//     imageCard: (isSelected: boolean) => ({
//       position: "relative" as const,
//       cursor: "pointer",
//       borderRadius: "12px",
//       overflow: "hidden",
//       border: isSelected ? "3px solid #667eea" : isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
//       transform: isSelected ? "scale(1.02)" : "scale(1)",
//       transition: "all 0.2s ease",
//     }),
//     actionCard: (isSelected: boolean) => ({
//       cursor: "pointer",
//       padding: "32px",
//       textAlign: "center" as const,
//       borderRadius: "16px",
//       border: isSelected ? "2px solid #667eea" : isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
//       background: isSelected && !isDark ? "rgba(102, 126, 234, 0.05)" : isSelected && isDark ? "rgba(102, 126, 234, 0.1)" : "transparent",
//       transition: "all 0.3s ease",
//     }),
//     tabContainer: {
//       display: "flex",
//       marginBottom: "24px",
//       gap: "12px",
//       background: isDark ? "rgba(255, 255, 255, 0.05)" : "#f5f5f5",
//       padding: "6px",
//       borderRadius: "16px",
//     },
//     tabButton: (isActive: boolean) => ({
//       flex: 1,
//       padding: "12px 24px",
//       border: "none",
//       borderRadius: "12px",
//       background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "transparent",
//       color: isActive ? "white" : isDark ? "#ccc" : "#666",
//       cursor: "pointer",
//       fontWeight: isActive ? "bold" : "normal",
//       fontSize: "14px",
//       transition: "all 0.3s ease",
//     }),
//   };

//   if (!isOpen) return null;

//   // ============ RENDER EDIT MODE ============
//   if (mode === "edit" && !isLogMode) {
//     return (
//       <div style={modalStyles.overlay} onClick={onClose}>
//         <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
//           <h2 style={modalStyles.title}>ویرایش شخص</h2>
//           <p style={modalStyles.subtitle}>اطلاعات شخص را ویرایش کنید</p>

//           <form onSubmit={handleNormalSubmit}>
//             <div style={{ marginBottom: "25px" }}>
//               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
//                 <div>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
//                   <input type="text" value={fname} onChange={(e) => setFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
//                 </div>
//                 <div>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
//                   <input type="text" value={lname} onChange={(e) => setLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
//                 </div>
//               </div>

//               <div style={{ marginBottom: "15px" }}>
//                 <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
//                 <input type="text" value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (۱۰ رقم)" maxLength={10} />
//               </div>

//               <div style={{ marginBottom: "15px" }}>
//                 <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
//                 <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
//               </div>

//               <div style={{ marginBottom: "20px" }}>
//                 <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
//                 <div style={{ display: "flex", gap: "15px" }}>
//                   <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                     <input type="radio" checked={staff === true} onChange={() => setStaff(true)} />
//                     <span>کارمند</span>
//                   </label>
//                   <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                     <input type="radio" checked={staff === false} onChange={() => setStaff(false)} />
//                     <span>مهمان</span>
//                   </label>
//                 </div>
//               </div>
//             </div>

//             <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
//               <button type="button" onClick={onClose} style={modalStyles.button.secondary}>
//                 انصراف
//               </button>
//               <button type="submit" style={modalStyles.button.primary} disabled={isSubmitting}>
//                 {isSubmitting ? "در حال ثبت..." : "ذخیره تغییرات"}
//               </button>
//             </div>

//             {error && <div style={{ marginTop: "15px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}
//           </form>
//         </div>
//       </div>
//     );
//   }

//   // ============ RENDER LOG MODE (WIZARD) ============
//   if (isLogMode) {
//     return (
//       <div style={modalStyles.overlay} onClick={onClose}>
//         <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
//           <h2 style={modalStyles.title}>ثبت تصاویر جدید</h2>
//           <p style={modalStyles.subtitle}>لطفاً مراحل زیر را تکمیل کنید</p>
//           <div style={modalStyles.progressBar}>
//             <div style={modalStyles.progressFill} />
//           </div>
//           <div style={modalStyles.stepIndicator}>
//             <div style={modalStyles.step}>
//               <div style={modalStyles.stepCircle(currentStep === "select-images", false)}>1</div>
//               <div style={modalStyles.stepLabel(currentStep === "select-images")}>انتخاب تصاویر</div>
//             </div>
//             <div style={modalStyles.step}>
//               <div style={modalStyles.stepCircle(currentStep === "choose-action", currentStep !== "select-images")}>2</div>
//               <div style={modalStyles.stepLabel(currentStep === "choose-action")}>انتخاب نوع ثبت</div>
//             </div>
//             <div style={modalStyles.step}>
//               <div style={modalStyles.stepCircle(currentStep === "person-form", currentStep === "person-form")}>3</div>
//               <div style={modalStyles.stepLabel(currentStep === "person-form")}>تکمیل اطلاعات</div>
//             </div>
//           </div>

//           {currentStep === "select-images" && (
//             <div>
//               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
//                 <h3 style={{ color: isDark ? "#fff" : "#333", fontSize: "18px", fontWeight: "600" }}>تصاویر استخراج شده از ویدئو ({detectionFrames.length})</h3>
//                 <div style={{ display: "flex", gap: "10px" }}>
//                   <button type="button" onClick={selectAllImages} style={modalStyles.button.secondary}>
//                     انتخاب همه
//                   </button>
//                   <button type="button" onClick={deselectAllImages} style={modalStyles.button.secondary}>
//                     حذف همه
//                   </button>
//                 </div>
//               </div>
//               {isLoadingFrames && <div style={{ textAlign: "center", padding: "60px" }}>در حال بارگذاری تصاویر...</div>}
//               {framesError && <div style={{ textAlign: "center", padding: "60px", color: "#ef4444" }}>{framesError}</div>}
//               {!isLoadingFrames && !framesError && (
//                 <div style={modalStyles.imageGrid}>
//                   {detectionFrames.map((frame) => (
//                     <div key={frame.id} style={modalStyles.imageCard(frame.selected)} onClick={() => toggleImageSelection(frame.id)}>
//                       <img src={base64ToImageUrl(frame.data)} alt="Frame" style={{ width: "100%", height: "120px", objectFit: "cover" }} />
//                       {frame.selected && (
//                         <div style={{ position: "absolute", top: "8px", right: "8px", width: "24px", height: "24px", borderRadius: "50%", background: "#667eea", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
//                           ✓
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {currentStep === "choose-action" && (
//             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
//               <div style={modalStyles.actionCard(selectedAction === "new")} onClick={() => setSelectedAction("new")}>
//                 <div style={{ fontSize: "48px", marginBottom: "16px" }}>👤</div>
//                 <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "8px", fontSize: "18px" }}>افزودن فرد جدید</h3>
//                 <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "14px" }}>ایجاد پرسنل جدید در سیستم با استفاده از تصاویر انتخاب شده</p>
//               </div>
//               <div style={modalStyles.actionCard(selectedAction === "existing")} onClick={() => setSelectedAction("existing")}>
//                 <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏢</div>
//                 <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "8px", fontSize: "18px" }}>افزودن به پرسنل موجود</h3>
//                 <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "14px" }}>افزودن تصاویر به پرسنل قبلی در سیستم</p>
//               </div>
//             </div>
//           )}

//           {currentStep === "person-form" && (
//             <div>
//               {selectedAction === "new" ? (
//                 <div>
//                   <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
//                     <div>
//                       <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
//                       <input type="text" value={logModeFname} onChange={(e) => setLogModeFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
//                     </div>
//                     <div>
//                       <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
//                       <input type="text" value={logModeLname} onChange={(e) => setLogModeLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
//                     </div>
//                   </div>
//                   <div style={{ marginBottom: "15px" }}>
//                     <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
//                     <input type="text" value={logModeNationalCode} onChange={(e) => setLogModeNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (10 رقم)" maxLength={10} />
//                   </div>
//                   <div style={{ marginBottom: "15px" }}>
//                     <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
//                     <input type="text" value={logModeDepartment} onChange={(e) => setLogModeDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
//                   </div>
//                   <div style={{ marginBottom: "20px" }}>
//                     <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
//                     <div style={{ display: "flex", gap: "15px" }}>
//                       <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                         <input type="radio" checked={logModeStaff === true} onChange={() => setLogModeStaff(true)} />
//                         <span>کارمند</span>
//                       </label>
//                       <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                         <input type="radio" checked={logModeStaff === false} onChange={() => setLogModeStaff(false)} />
//                         <span>مهمان</span>
//                       </label>
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 <div>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>انتخاب پرسنل</label>
//                   {isLoadingPersonsWizard ? (
//                     <div style={{ textAlign: "center", padding: "20px" }}>در حال بارگذاری...</div>
//                   ) : (
//                     <ComboBox options={logModePersons} value={logModeSelectedPerson ?? -1} onChange={(v) => setLogModeSelectedPerson(v)} placeholder="یک نفر را انتخاب کنید" />
//                   )}
//                 </div>
//               )}
//               <div style={{ marginTop: "24px", ...modalStyles.card }}>
//                 <h4 style={{ color: isDark ? "#fff" : "#333", marginBottom: "12px", fontSize: "14px" }}>تصاویر انتخاب شده: {getSelectedFrames().length} عدد</h4>
//                 <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
//                   {getSelectedFrames()
//                     .slice(0, 6)
//                     .map((img) => (
//                       <img key={img.id} src={base64ToImageUrl(img.data)} alt="Selected" style={{ width: "50px", height: "50px", borderRadius: "8px", objectFit: "cover" }} />
//                     ))}
//                   {getSelectedFrames().length > 6 && (
//                     <div style={{ width: "50px", height: "50px", borderRadius: "8px", background: isDark ? "rgba(255,255,255,0.1)" : "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center" }}>+{getSelectedFrames().length - 6}</div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {error && <div style={{ marginTop: "20px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}

//           <div style={{ display: "flex", justifyContent: "space-between", marginTop: "32px" }}>
//             <div>
//               {currentStep !== "person-form" && (
//                 <button type="button" onClick={handleNextStep} style={modalStyles.button.primary}>
//                   مرحله بعد
//                 </button>
//               )}
//               {currentStep === "person-form" && (
//                 <button type="button" onClick={handleWizardSubmit} style={modalStyles.button.primary} disabled={isSubmitting}>
//                   {isSubmitting ? "در حال ثبت..." : "ثبت نهایی"}
//                 </button>
//               )}
//             </div>
//             <div>
//               {currentStep !== "select-images" && (
//                 <button type="button" onClick={handlePreviousStep} style={modalStyles.button.secondary}>
//                   مرحله قبلی
//                 </button>
//               )}
//               <button type="button" onClick={onClose} style={{ ...modalStyles.button.secondary, marginRight: "10px" }}>
//                 انصراف
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // ============ RENDER NORMAL MODE (CREATE) ============
//   return (
//     <div style={modalStyles.overlay} onClick={onClose}>
//       <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
//         <h2 style={modalStyles.title}>{mode === "create" ? "ایجاد شخص جدید" : "ویرایش شخص"}</h2>

//         {/* Improved Tab Design - Only show tabs in create mode */}
//         {mode === "create" && (
//           <div style={modalStyles.tabContainer}>
//             <button
//               type="button"
//               onClick={() => {
//                 setActiveTab("new");
//                 resetNormalForm();
//               }}
//               style={modalStyles.tabButton(activeTab === "new")}
//             >
//               افزودن فرد جدید
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 setActiveTab("existing");
//                 fetchPersons();
//               }}
//               style={modalStyles.tabButton(activeTab === "existing")}
//             >
//               افزودن عکس به پرسنل کنونی
//             </button>
//           </div>
//         )}

//         <form onSubmit={handleNormalSubmit}>
//           {mode === "create" && activeTab === "new" && (
//             <>
//               <div style={{ marginBottom: "25px" }}>
//                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
//                   <div>
//                     <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
//                     <input type="text" value={fname} onChange={(e) => setFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
//                   </div>
//                   <div>
//                     <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
//                     <input type="text" value={lname} onChange={(e) => setLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
//                   </div>
//                 </div>
//                 <div style={{ marginBottom: "15px" }}>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
//                   <input type="text" value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (10 رقم)" maxLength={10} />
//                 </div>
//                 <div style={{ marginBottom: "15px" }}>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
//                   <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
//                 </div>
//                 <div style={{ marginBottom: "20px" }}>
//                   <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
//                   <div style={{ display: "flex", gap: "15px" }}>
//                     <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                       <input type="radio" checked={staff === true} onChange={() => setStaff(true)} />
//                       <span>کارمند</span>
//                     </label>
//                     <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//                       <input type="radio" checked={staff === false} onChange={() => setStaff(false)} />
//                       <span>مهمان</span>
//                     </label>
//                   </div>
//                 </div>
//               </div>
//             </>
//           )}

//           {mode === "create" && activeTab === "existing" && (
//             <div style={{ marginBottom: "25px" }}>
//               <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>انتخاب پرسنل</label>
//               {isLoadingPersons ? <div style={{ textAlign: "center", padding: "20px" }}>در حال بارگذاری...</div> : <ComboBox options={persons} value={selectedPerson ?? -1} onChange={(v) => setSelectedPerson(v)} placeholder="یک نفر را انتخاب کنید" />}
//             </div>
//           )}

//           {/* Image Upload Section - Only shows for create mode (both new and existing) */}
//           {mode === "create" && (
//             <div style={{ marginBottom: "25px" }}>
//               <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "15px", fontSize: "18px" }}>تصاویر چهره</h3>

//               <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
//                 <button type="button" onClick={() => setImageSource("upload")} style={{ ...modalStyles.button.secondary, ...(imageSource === "upload" ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" } : {}) }}>
//                   آپلود فایل
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setImageSource("webcam");
//                     startWebcam();
//                   }}
//                   style={{ ...modalStyles.button.secondary, ...(imageSource === "webcam" ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" } : {}) }}
//                 >
//                   وب‌کم
//                 </button>
//               </div>

//               {imageSource === "upload" && (
//                 <div>
//                   <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" multiple style={{ display: "none" }} />
//                   <button type="button" onClick={() => fileInputRef.current?.click()} style={modalStyles.button.secondary}>
//                     انتخاب فایل‌ها
//                   </button>
//                   <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "12px", marginTop: "8px" }}>فرمت‌های مجاز: JPG, PNG, GIF</p>
//                 </div>
//               )}

//               {imageSource === "webcam" && (
//                 <div>
//                   {!isWebcamActive ? (
//                     <button type="button" onClick={startWebcam} style={modalStyles.button.primary}>
//                       شروع وب‌کم
//                     </button>
//                   ) : (
//                     <div>
//                       <div style={{ marginBottom: "20px" }}>
//                         <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
//                           {webcamSteps.map((step, index) => (
//                             <div
//                               key={step.step}
//                               style={{
//                                 flex: 1,
//                                 textAlign: "center",
//                                 padding: "10px",
//                                 background: step.status === "done" ? "#10b981" : step.status === "active" ? "#3b82f6" : isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
//                                 color: step.status === "active" || step.status === "done" ? "white" : isDark ? "#aaa" : "#666",
//                                 borderRadius: "8px",
//                                 marginLeft: index > 0 ? "5px" : "0",
//                               }}
//                             >
//                               {step.step === "front" && "روبه‌رو"}
//                               {step.step === "left" && "چپ"}
//                               {step.step === "right" && "راست"}
//                               {step.step === "up" && "بالا"}
//                               {step.step === "down" && "پایین"}
//                             </div>
//                           ))}
//                         </div>
//                         <div style={{ textAlign: "center", marginBottom: "15px" }}>
//                           <p style={{ color: isDark ? "#fff" : "#333", fontWeight: "bold" }}>
//                             لطفا چهره خود را به سمت {webcamStep === "front" ? "روبه‌رو" : webcamStep === "left" ? "چپ" : webcamStep === "right" ? "راست" : webcamStep === "up" ? "بالا" : "پایین"} بچرخانید
//                           </p>
//                           {webcamFeedback.qualityMsg && <p style={{ color: webcamFeedback.qualityOk ? "#10b981" : "#ef4444", fontSize: "12px" }}>{webcamFeedback.qualityMsg}</p>}
//                         </div>
//                       </div>
//                       <div style={{ position: "relative", width: "100%", height: "400px" }}>
//                         <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }} />
//                         <canvas ref={canvasRef} style={{ display: "none" }} />
//                       </div>
//                       {captureCountdown > 0 && <div style={{ textAlign: "center", marginBottom: "15px", fontSize: "24px", fontWeight: "bold", color: "#3b82f6" }}>{captureCountdown}</div>}
//                       <div style={{ display: "flex", gap: "10px", justifyContent: "center", paddingTop: "10px" }}>
//                         <button type="button" onClick={stopWebcam} style={modalStyles.button.secondary}>
//                           توقف وب‌کم
//                         </button>
//                         <button type="button" onClick={captureBestImage} style={modalStyles.button.secondary}>
//                           گرفتن عکس
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}

//               {selectedImages.length > 0 && (
//                 <div style={{ marginTop: "20px" }}>
//                   <h4 style={{ color: isDark ? "#fff" : "#333", marginBottom: "10px", fontSize: "16px" }}>تصاویر انتخاب شده ({selectedImages.length})</h4>
//                   <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
//                     {selectedImages.map((image) => (
//                       <div key={image.id} style={{ position: "relative", width: "100px", height: "100px", borderRadius: "8px", overflow: "hidden", border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)" }}>
//                         <img src={image.data} alt="Selected" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
//                         <button
//                           type="button"
//                           onClick={() => removeImage(image.id)}
//                           style={{ position: "absolute", top: "5px", right: "5px", background: "rgba(239,68,68,0.9)", color: "white", border: "none", borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer" }}
//                         >
//                           ×
//                         </button>
//                         <div style={{ position: "absolute", bottom: "0", left: "0", right: "0", background: "rgba(0,0,0,0.7)", color: "white", fontSize: "10px", padding: "2px 4px", textAlign: "center" }}>
//                           {image.source === "upload" ? "آپلود" : "وب‌کم"}
//                           {image.step && ` (${image.step})`}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}

//           <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
//             <button type="button" onClick={onClose} style={modalStyles.button.secondary}>
//               انصراف
//             </button>
//             <button type="submit" style={modalStyles.button.primary} disabled={isSubmitting}>
//               {isSubmitting ? "در حال ثبت..." : "ثبت"}
//             </button>
//           </div>

//           {error && <div style={{ marginTop: "15px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}
//         </form>
//       </div>
//     </div>
//   );
// };

// export default PersonModal;
// components/modals/PersonModal.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import ComboBox from "../ui/ComboBox";
import * as faceapi from "face-api.js";

// تایپ‌های جدید
type ImageSource = "upload" | "webcam";
type DetectionStatus = "idle" | "recording" | "processing" | "done";

interface ImageItem {
  id: string;
  source: ImageSource;
  data: string;
  step?: string;
}

interface DetectionFrame {
  id: string;
  data: string;
  selected: boolean;
}

interface PersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => void;
  mode: "create" | "edit";
  initialData?: any;
  baseUrl?: string;
  isLogMode?: boolean;
  selectedLogId?: number | null;
}

// Directions for frame selection
interface DirectionFrame {
  direction: string;
  frames: string[];
  selectedBest: string | null;
}

const PersonModal: React.FC<PersonModalProps> = ({ isOpen, onClose, onSubmit, mode, initialData, baseUrl = "http://127.0.0.1:9000", isLogMode = false, selectedLogId = null }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // ============ NORMAL MODE STATE ============
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [staff, setStaff] = useState<boolean>(true);
  const [department, setDepartment] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [selectedImages, setSelectedImages] = useState<ImageItem[]>([]);
  const [imageSource, setImageSource] = useState<ImageSource>("upload");
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [detectionStatus, setDetectionStatus] = useState<DetectionStatus>("idle");
  const [recordingTime, setRecordingTime] = useState(0);
  const [extractedFrames, setExtractedFrames] = useState<DirectionFrame[]>([]);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState("");

  // For normal mode tabs
  const [activeTab, setActiveTab] = useState<"new" | "existing">("new");
  const [selectedPerson, setSelectedPerson] = useState<number | null>(null);
  const [persons, setPersons] = useState<{ value: number; label: string }[]>([]);
  const [isLoadingPersons, setIsLoadingPersons] = useState(false);

  // ============ LOG MODE STATE ============
  type WizardStep = "select-images" | "choose-action" | "person-form";
  const [currentStep, setCurrentStep] = useState<WizardStep>("select-images");
  const [selectedAction, setSelectedAction] = useState<"new" | "existing">("new");
  const [detectionFrames, setDetectionFrames] = useState<DetectionFrame[]>([]);
  const [isLoadingFrames, setIsLoadingFrames] = useState(false);
  const [framesError, setFramesError] = useState<string | null>(null);
  const [isLoadingPersonsWizard, setIsLoadingPersonsWizard] = useState(false);
  const [logModeFname, setLogModeFname] = useState("");
  const [logModeLname, setLogModeLname] = useState("");
  const [logModeStaff, setLogModeStaff] = useState<boolean>(true);
  const [logModeDepartment, setLogModeDepartment] = useState("");
  const [logModeNationalCode, setLogModeNationalCode] = useState("");
  const [logModeSelectedPerson, setLogModeSelectedPerson] = useState<number | null>(null);
  const [logModePersons, setLogModePersons] = useState<{ value: number; label: string }[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Helper function to convert base64 to image URL
  const base64ToImageUrl = (base64String: string): string => {
    if (!base64String) return "";
    if (base64String.startsWith("data:image")) return base64String;
    if (base64String && !base64String.startsWith("{")) {
      return `data:image/jpeg;base64,${base64String}`;
    }
    try {
      const parsed = JSON.parse(base64String);
      if (parsed.image_base64) {
        return `data:image/jpeg;base64,${parsed.image_base64}`;
      }
    } catch (e) {}
    return "";
  };

  // ============ FACE API LOADING ============
  const loadFaceApiModels = async () => {
    setLoadingProgress("در حال بارگذاری مدل‌های تشخیص چهره...");
    try {
      // Load models from local public/weights folder
      const modelsPath = "/weights";

      await Promise.all([faceapi.nets.tinyFaceDetector.loadFromUri(modelsPath), faceapi.nets.faceLandmark68Net.loadFromUri(modelsPath), faceapi.nets.faceRecognitionNet.loadFromUri(modelsPath)]);

      setIsModelsLoaded(true);
      setLoadingProgress("");
      console.log("Face API models loaded successfully");
    } catch (error) {
      console.error("Error loading Face API models:", error);
      setLoadingProgress("خطا در بارگذاری مدل‌ها");
    }
  };

  // ============ CROP FACE FROM IMAGE ============
  const cropFaceFromImage = async (imageDataUrl: string): Promise<string | null> => {
    if (!isModelsLoaded) return null;

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = async () => {
        try {
          // Detect face with landmarks
          const detection = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks();

          if (detection && detection.landmarks) {
            // Get face bounding box with some margin
            const box = detection.detection.box;
            const margin = 20; // Add margin around face
            const x = Math.max(0, box.x - margin);
            const y = Math.max(0, box.y - margin);
            const width = Math.min(img.width - x, box.width + margin * 2);
            const height = Math.min(img.height - y, box.height + margin * 2);

            // Create canvas and crop
            const cropCanvas = document.createElement("canvas");
            cropCanvas.width = width;
            cropCanvas.height = height;
            const ctx = cropCanvas.getContext("2d");

            if (ctx) {
              ctx.drawImage(img, x, y, width, height, 0, 0, width, height);
              const croppedDataUrl = cropCanvas.toDataURL("image/jpeg", 0.9);
              resolve(croppedDataUrl);
            } else {
              resolve(null);
            }
          } else {
            // No face detected, return original
            resolve(imageDataUrl);
          }
        } catch (error) {
          console.error("Error cropping face:", error);
          resolve(imageDataUrl);
        }
      };
      img.onerror = () => resolve(imageDataUrl);
      img.src = imageDataUrl;
    });
  };

  // ============ EXTRACT FRAMES FROM VIDEO ============
  const extractFramesFromVideo = async (videoBlob: Blob): Promise<DirectionFrame[]> => {
    console.log("Starting frame extraction, blob size:", videoBlob.size);

    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const videoUrl = URL.createObjectURL(videoBlob);
      video.src = videoUrl;
      video.muted = true;
      video.preload = "auto";

      const timeout = setTimeout(() => {
        console.error("Video loading timeout");
        URL.revokeObjectURL(videoUrl);
        reject(new Error("Video loading timeout"));
      }, 10000);

      // Use onloadedmetadata instead of onloadeddata
      video.onloadedmetadata = () => {
        clearTimeout(timeout);

        // If duration is Infinity, try to get it from video duration
        let duration = video.duration;
        if (!isFinite(duration) || duration === Infinity) {
          // Try to get duration from a different approach
          console.log("Duration is Infinity, trying alternative method...");

          // Create a temporary blob URL and try again
          const tempVideo = document.createElement("video");
          const tempUrl = URL.createObjectURL(videoBlob);
          tempVideo.src = tempUrl;

          tempVideo.onloadedmetadata = () => {
            duration = tempVideo.duration;
            console.log("Alternative duration:", duration);
            URL.revokeObjectURL(tempUrl);

            if (!isFinite(duration) || duration === Infinity || duration === 0) {
              // If still Infinity, estimate based on recording time (12 seconds)
              duration = 12;
              console.log("Using estimated duration:", duration);
            }

            processFrames(duration, video);
          };

          tempVideo.onerror = () => {
            duration = 12; // Default to 12 seconds
            console.log("Error loading video, using default duration:", duration);
            processFrames(duration, video);
          };

          tempVideo.load();
        } else {
          processFrames(duration, video);
        }
      };

      const processFrames = async (duration: number, videoElement: HTMLVideoElement) => {
        console.log("Video duration:", duration, "dimensions:", videoElement.videoWidth, "x", videoElement.videoHeight);

        if (duration === 0 || !isFinite(duration)) {
          console.error("Invalid duration:", duration);
          URL.revokeObjectURL(videoUrl);
          reject(new Error("Invalid video duration"));
          return;
        }

        const framesByDirection: DirectionFrame[] = [
          { direction: "front", frames: [], selectedBest: null },
          { direction: "left", frames: [], selectedBest: null },
          { direction: "right", frames: [], selectedBest: null },
          { direction: "up", frames: [], selectedBest: null },
          { direction: "down", frames: [], selectedBest: null },
        ];

        const totalFrames = 40; // Extract 40 frames total
        const frameInterval = duration / totalFrames;

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = videoElement.videoWidth || 640;
        tempCanvas.height = videoElement.videoHeight || 480;
        const ctx = tempCanvas.getContext("2d");

        if (!ctx) {
          URL.revokeObjectURL(videoUrl);
          reject(new Error("Cannot create canvas context"));
          return;
        }

        // Wait for video to be ready
        await new Promise((r) => setTimeout(r, 500));

        try {
          await videoElement.play();
        } catch (err) {
          console.error("Error playing video:", err);
        }

        await new Promise((r) => setTimeout(r, 500));

        let processedFrames = 0;

        for (let i = 0; i < totalFrames; i++) {
          const time = i * frameInterval;
          if (time >= duration) break;

          videoElement.currentTime = time;

          await new Promise<void>((resolveFrame) => {
            const seekHandler = () => {
              videoElement.removeEventListener("seeked", seekHandler);

              try {
                ctx.drawImage(videoElement, 0, 0, tempCanvas.width, tempCanvas.height);
                const frameDataUrl = tempCanvas.toDataURL("image/jpeg", 0.8);

                // Distribute frames across directions evenly
                let direction = "front";
                const dirIndex = i % 5;
                switch (dirIndex) {
                  case 0:
                    direction = "front";
                    break;
                  case 1:
                    direction = "left";
                    break;
                  case 2:
                    direction = "right";
                    break;
                  case 3:
                    direction = "up";
                    break;
                  case 4:
                    direction = "down";
                    break;
                }

                const directionFrame = framesByDirection.find((df) => df.direction === direction);
                if (directionFrame && directionFrame.frames.length < 8) {
                  directionFrame.frames.push(frameDataUrl);
                }

                processedFrames++;
              } catch (error) {
                console.error("Error processing frame:", error);
              }

              resolveFrame();
            };

            videoElement.addEventListener("seeked", seekHandler);

            // Timeout fallback
            setTimeout(() => {
              videoElement.removeEventListener("seeked", seekHandler);
              resolveFrame();
            }, 1000);
          });
        }

        // Clean up
        videoElement.pause();
        URL.revokeObjectURL(videoUrl);

        console.log(
          "Extracted frames:",
          framesByDirection.map((f) => ({ direction: f.direction, count: f.frames.length })),
        );
        console.log("Total processed frames:", processedFrames);

        resolve(framesByDirection);
      };

      video.onerror = (err) => {
        console.error("Video error:", err);
        clearTimeout(timeout);
        URL.revokeObjectURL(videoUrl);
        reject(new Error("Error loading video"));
      };

      video.load();
    });
  };

  // ============ START VIDEO RECORDING ============
  const startRecording = useCallback(async () => {
    if (!videoRef.current || !webcamStream) {
      console.error("No video element or stream");
      return;
    }

    recordedChunksRef.current = [];

    // Create a new MediaRecorder
    const mediaRecorder = new MediaRecorder(webcamStream, {
      mimeType: "video/webm",
    });
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
        console.log("Chunk received, size:", event.data.size, "total chunks:", recordedChunksRef.current.length);
      }
    };

    mediaRecorder.onstop = async () => {
      console.log("Recording stopped, total chunks:", recordedChunksRef.current.length);

      if (recordedChunksRef.current.length === 0) {
        setWebcamFeedback((prev) => ({
          ...prev,
          qualityMsg: "خطا: ویدئویی ضبط نشد",
          qualityOk: false,
        }));
        setDetectionStatus("idle");
        return;
      }

      setDetectionStatus("processing");
      setWebcamFeedback((prev) => ({
        ...prev,
        qualityMsg: "در حال پردازش ویدئو و استخراج فریم‌ها...",
        qualityOk: false,
      }));

      try {
        // Combine all chunks into one blob
        const videoBlob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        console.log("Video blob created, size:", videoBlob.size, "bytes");

        if (videoBlob.size < 50000) {
          throw new Error("ویدئو خیلی کوتاه است (کمتر از 50KB)");
        }

        // Extract frames from recorded video
        const framesByDirection = await extractFramesFromVideo(videoBlob);
        setExtractedFrames(framesByDirection);

        // Collect all frames and crop faces
        const allCroppedImages: ImageItem[] = [];

        for (const dirFrame of framesByDirection) {
          console.log(`Processing ${dirFrame.direction}: ${dirFrame.frames.length} frames`);

          for (let i = 0; i < dirFrame.frames.length; i++) {
            const frame = dirFrame.frames[i];

            // Crop face if models are loaded
            let finalImage = frame;
            if (isModelsLoaded) {
              const croppedFace = await cropFaceFromImage(frame);
              if (croppedFace) {
                finalImage = croppedFace;
              }
            }

            allCroppedImages.push({
              id: `${dirFrame.direction}-${i}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
              source: "webcam",
              data: finalImage,
              step: dirFrame.direction,
            });
          }
        }

        console.log("Total cropped images created:", allCroppedImages.length);

        if (allCroppedImages.length === 0) {
          throw new Error("هیچ فریمی از ویدئو استخراج نشد");
        }

        // Update state
        setSelectedImages(allCroppedImages);
        setDetectionStatus("done");

        // Force a re-render by logging
        console.log("Setting selectedImages with", allCroppedImages.length, "images");

        setWebcamFeedback({
          hasFace: true,
          inGuide: true,
          poseOk: true,
          qualityOk: true,
          qualityMsg: `✅ ${allCroppedImages.length} تصویر با موفقیت استخراج و برش خورد`,
        });
      } catch (error) {
        console.error("Error processing video:", error);
        setWebcamFeedback({
          hasFace: false,
          inGuide: false,
          poseOk: false,
          qualityOk: false,
          qualityMsg: error instanceof Error ? error.message : "خطا در پردازش ویدئو",
        });
        setDetectionStatus("idle");
      }
    };

    // Start recording with timeslice (capture every 100ms)
    mediaRecorder.start(100);
    setDetectionStatus("recording");
    setRecordingTime(0);

    // Clear any existing timer
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }

    // Stop recording after 10 seconds
    recordingTimerRef.current = setInterval(() => {
      setRecordingTime((prev) => {
        const newTime = prev + 1;
        if (newTime >= 10) {
          console.log("Auto-stopping recording after 10 seconds");
          stopRecording();
          return 10;
        }
        return newTime;
      });
    }, 1000);
  }, [webcamStream, isModelsLoaded]);

  const stopRecording = useCallback(() => {
    console.log("Stopping recording...");
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }, []);

  // ============ WEBCAM FUNCTIONS (UPDATED) ============
  const [webcamFeedback, setWebcamFeedback] = useState({
    hasFace: false,
    inGuide: false,
    poseOk: false,
    qualityOk: false,
    qualityMsg: "",
  });

  const startWebcam = useCallback(async () => {
    if (isWebcamActive) return;

    // Load face-api models first
    if (!isModelsLoaded) {
      await loadFaceApiModels();
    }

    try {
      setError("");
      setIsWebcamActive(true);
      setDetectionStatus("idle");
      setExtractedFrames([]);
      setSelectedImages([]); // Clear previous images when starting webcam

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        console.log("Video playing, dimensions:", videoRef.current.videoWidth, "x", videoRef.current.videoHeight);
      }

      setWebcamStream(stream);
      setWebcamFeedback({ hasFace: false, inGuide: false, poseOk: false, qualityOk: false, qualityMsg: "آماده ضبط" });
    } catch (err) {
      console.error("Error accessing webcam:", err);
      setError("دسترسی به دوربین امکان‌پذیر نیست");
      setIsWebcamActive(false);
    }
  }, [isWebcamActive, isModelsLoaded]);

  const stopWebcam = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }

    setIsWebcamActive(false);
    setDetectionStatus("idle");
    setRecordingTime(0);
    setWebcamFeedback({ hasFace: false, inGuide: false, poseOk: false, qualityOk: false, qualityMsg: "" });
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        if (e.target?.result) {
          let imageData = e.target.result as string;
          // Crop face if models are loaded
          if (isModelsLoaded) {
            const croppedFace = await cropFaceFromImage(imageData);
            if (croppedFace) imageData = croppedFace;
          }
          const newImage: ImageItem = { id: `upload-${Date.now()}-${file.name}`, source: "upload", data: imageData };
          setSelectedImages((prev) => [...prev, newImage]);
        }
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (id: string) => setSelectedImages((prev) => prev.filter((img) => img.id !== id));

  // Real-time face detection in video preview
  const detectFaceInPreview = useCallback(async () => {
    if (!videoRef.current || !isModelsLoaded || detectionStatus !== "idle") return;

    const video = videoRef.current;
    const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions());

    if (detections) {
      setWebcamFeedback((prev) => ({ ...prev, hasFace: true, qualityMsg: "چهره تشخیص داده شد - آماده ضبط" }));
    } else {
      setWebcamFeedback((prev) => ({ ...prev, hasFace: false, qualityMsg: "لطفاً چهره خود را در قاب دوربین قرار دهید" }));
    }

    requestAnimationFrame(() => detectFaceInPreview());
  }, [isModelsLoaded, detectionStatus]);

  // ============ FORM SUBMISSIONS ============
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateNormalForm = () => {
    setError("");

    if (mode === "edit") {
      if (!fname.trim()) {
        setError("نام الزامی است");
        return false;
      }
      if (!lname.trim()) {
        setError("نام خانوادگی الزامی است");
        return false;
      }
      if (!nationalCode.trim()) {
        setError("کد ملی الزامی است");
        return false;
      }
      if (nationalCode.length !== 10 || !/^\d+$/.test(nationalCode)) {
        setError("کد ملی باید ۱۰ رقم باشد");
        return false;
      }
      return true;
    }

    if (activeTab === "existing") {
      if (!selectedPerson) {
        setError("لطفاً یک پرسنل را انتخاب کنید");
        return false;
      }
      if (selectedImages.length === 0) {
        setError("لطفاً حداقل یک تصویر را انتخاب کنید");
        return false;
      }
      return true;
    }

    if (!fname.trim()) {
      setError("نام الزامی است");
      return false;
    }
    if (!lname.trim()) {
      setError("نام خانوادگی الزامی است");
      return false;
    }
    if (!nationalCode.trim()) {
      setError("کد ملی الزامی است");
      return false;
    }
    if (nationalCode.length !== 10 || !/^\d+$/.test(nationalCode)) {
      setError("کد ملی باید ۱۰ رقم باشد");
      return false;
    }
    if (selectedImages.length === 0) {
      setError("لطفاً حداقل یک تصویر را انتخاب کنید");
      return false;
    }
    return true;
  };

  const validateWizardForm = () => {
    if (selectedAction === "new") {
      if (!logModeFname.trim()) {
        setError("نام الزامی است");
        return false;
      }
      if (!logModeLname.trim()) {
        setError("نام خانوادگی الزامی است");
        return false;
      }
      if (!logModeNationalCode.trim()) {
        setError("کد ملی الزامی است");
        return false;
      }
      if (logModeNationalCode.length !== 10 || !/^\d+$/.test(logModeNationalCode)) {
        setError("کد ملی باید ۱۰ رقم باشد");
        return false;
      }
    } else {
      if (!logModeSelectedPerson) {
        setError("لطفاً یک پرسنل را انتخاب کنید");
        return false;
      }
    }
    return true;
  };

  const handleNormalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateNormalForm()) return;

    setIsSubmitting(true);

    try {
      if (mode === "edit" && initialData?.id) {
        const formData = new FormData();
        formData.append("fname", fname);
        formData.append("lname", lname);
        formData.append("national_code", nationalCode);
        formData.append("staff", staff ? "true" : "false");
        if (department) formData.append("department", department);
        await onSubmit(formData);
      } else if (activeTab === "new") {
        const formData = new FormData();
        formData.append("fname", fname);
        formData.append("lname", lname);
        formData.append("national_code", nationalCode);
        formData.append("staff", staff ? "true" : "false");
        if (department) formData.append("department", department);

        for (let i = 0; i < selectedImages.length; i++) {
          const image = selectedImages[i];
          let base64String = image.data;
          if (base64String.includes(",")) base64String = base64String.split(",")[1];
          const byteCharacters = atob(base64String);
          const byteNumbers = new Array(byteCharacters.length);
          for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: "image/jpeg" });
          formData.append("images", blob, `image_${i}.jpg`);
        }

        await onSubmit(formData);
      } else {
        if (!selectedPerson) throw new Error("شناسه پرسنل انتخاب نشده است");

        const formData = new FormData();
        for (let i = 0; i < selectedImages.length; i++) {
          const image = selectedImages[i];
          let base64String = image.data;
          if (base64String.includes(",")) base64String = base64String.split(",")[1];
          const byteCharacters = atob(base64String);
          const byteNumbers = new Array(byteCharacters.length);
          for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: "image/jpeg" });
          formData.append("images", blob, `image_${i}.jpg`);
        }
        formData.append("personnel_id", selectedPerson.toString());
        await onSubmit(formData);
      }

      resetNormalForm();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در ارسال فرم");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWizardSubmit = async () => {
    if (!validateWizardForm()) return;
    setIsSubmitting(true);
    try {
      const selectedFrames = detectionFrames.filter((frame) => frame.selected);
      const formData = new FormData();

      for (let i = 0; i < selectedFrames.length; i++) {
        const frame = selectedFrames[i];
        let base64String = frame.data;
        if (base64String.startsWith("{")) {
          try {
            const parsed = JSON.parse(base64String);
            if (parsed.image_base64) base64String = parsed.image_base64;
          } catch (e) {}
        }
        if (base64String.includes(",")) base64String = base64String.split(",")[1];
        base64String = base64String.trim();
        const byteCharacters = atob(base64String);
        const byteNumbers = new Array(byteCharacters.length);
        for (let j = 0; j < byteCharacters.length; j++) byteNumbers[j] = byteCharacters.charCodeAt(j);
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "image/jpeg" });
        formData.append("images", blob, `frame_${i}.jpg`);
      }

      let url = "";
      if (selectedAction === "new") {
        url = `${baseUrl}/api/v1/personnel/with-images`;
        formData.append("fname", logModeFname);
        formData.append("lname", logModeLname);
        formData.append("national_code", logModeNationalCode);
        formData.append("staff", logModeStaff ? "true" : "false");
        if (logModeDepartment) formData.append("department", logModeDepartment);
      } else {
        if (!logModeSelectedPerson) throw new Error("شناسه پرسنل انتخاب نشده است");
        url = `${baseUrl}/api/v1/personnel/${logModeSelectedPerson}/with-images`;
      }

      const response = await fetch(url, { method: "POST", body: formData });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "خطا در ثبت اطلاعات");
      }
      const result = await response.json();
      const resultFormData = new FormData();
      resultFormData.append("result", JSON.stringify(result));
      await onSubmit(resultFormData);
      resetWizard();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "خطا در ارسال فرم");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetNormalForm = () => {
    setFname("");
    setLname("");
    setStaff(true);
    setDepartment("");
    setNationalCode("");
    setSelectedImages([]);
    setError("");
    setImageSource("upload");
    setIsWebcamActive(false);
    setActiveTab("new");
    setSelectedPerson(null);
    setDetectionStatus("idle");
    setRecordingTime(0);
    setExtractedFrames([]);
  };

  const resetWizard = () => {
    setCurrentStep("select-images");
    setSelectedAction("new");
    setDetectionFrames([]);
    setFramesError(null);
    setLogModeSelectedPerson(null);
    setLogModeFname("");
    setLogModeLname("");
    setLogModeNationalCode("");
    setLogModeDepartment("");
    setLogModeStaff(true);
  };

  const fetchPersons = async () => {
    setIsLoadingPersons(true);
    try {
      const res = await fetch(`${baseUrl}/personnel/`);
      if (!res.ok) throw new Error(`خطا در دریافت لیست پرسنل: ${res.status}`);
      const data: { fname: string; lname: string; national_code: string; id: number }[] = await res.json();
      const mapped = data.map((p) => ({
        value: p.id,
        label: `${p.fname} ${p.lname} - ${p.national_code}`,
      }));
      setPersons(mapped);
    } catch (err) {
      console.error("Error fetching personnel list", err);
    } finally {
      setIsLoadingPersons(false);
    }
  };

  const fetchPersonsForWizard = async () => {
    setIsLoadingPersonsWizard(true);
    try {
      const res = await fetch(`${baseUrl}/api/v1/personnel/`);
      if (!res.ok) throw new Error(`خطا در دریافت لیست پرسنل: ${res.status}`);
      const data: { fname: string; lname: string; national_code: string; id: number }[] = await res.json();
      const mapped = data.map((p) => ({ value: p.id, label: `${p.fname} ${p.lname} - ${p.national_code}` }));
      setLogModePersons(mapped);
    } catch (err) {
      console.error("Error fetching personnel list", err);
    } finally {
      setIsLoadingPersonsWizard(false);
    }
  };

  const loadDetectionFrames = async () => {
    setIsLoadingFrames(true);
    setFramesError(null);
    try {
      const response = await fetch(`${baseUrl}/api/v1/detections/${selectedLogId}/extract-frames?frame_interval=1&max_frames=50`);
      if (!response.ok) throw new Error(`Failed to load frames: ${response.status}`);
      const framesData = await response.json();
      let framesArray = Array.isArray(framesData) ? framesData : framesData.frames || framesData.images || [framesData];
      const frames: DetectionFrame[] = framesArray.map((frame: any, index: number) => {
        let imageData = "";
        if (typeof frame === "string") imageData = frame;
        else if (frame.image_base64) imageData = frame.image_base64;
        else if (frame.image) imageData = frame.image;
        else if (frame.data) imageData = frame.data;
        else imageData = JSON.stringify(frame);
        return { id: `frame-${selectedLogId}-${index}-${Date.now()}`, data: imageData, selected: false };
      });
      setDetectionFrames(frames);
    } catch (err) {
      console.error("Error loading frames:", err);
      setFramesError("خطا در بارگذاری تصاویر. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoadingFrames(false);
    }
  };

  const toggleImageSelection = (frameId: string) => {
    setDetectionFrames((prev) => prev.map((frame) => (frame.id === frameId ? { ...frame, selected: !frame.selected } : frame)));
  };

  const selectAllImages = () => setDetectionFrames((prev) => prev.map((frame) => ({ ...frame, selected: true })));
  const deselectAllImages = () => setDetectionFrames((prev) => prev.map((frame) => ({ ...frame, selected: false })));
  const getSelectedFrames = () => detectionFrames.filter((frame) => frame.selected);

  const handleNextStep = () => {
    if (currentStep === "select-images") {
      if (getSelectedFrames().length === 0) {
        setError("لطفاً حداقل یک تصویر را انتخاب کنید");
        return;
      }
      setError("");
      setCurrentStep("choose-action");
    } else if (currentStep === "choose-action") {
      setCurrentStep("person-form");
      if (selectedAction === "existing") fetchPersonsForWizard();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === "choose-action") setCurrentStep("select-images");
    else if (currentStep === "person-form") setCurrentStep("choose-action");
  };

  const getProgress = () => {
    switch (currentStep) {
      case "select-images":
        return 33;
      case "choose-action":
        return 66;
      case "person-form":
        return 100;
      default:
        return 0;
    }
  };

  // ============ EFFECTS ============
  useEffect(() => {
    if (mode === "edit" && initialData && !isLogMode) {
      setFname(initialData.fname || "");
      setLname(initialData.lname || "");
      setStaff(initialData.staff === true || initialData.staff === "true");
      setDepartment(initialData.department || "");
      setNationalCode(initialData.nationalCode || initialData.national_code || "");
      setSelectedImages([]);
      setActiveTab("new");
    } else if (!isLogMode) {
      resetNormalForm();
    }
  }, [mode, initialData, isLogMode]);

  useEffect(() => {
    if (!isLogMode && activeTab === "existing" && mode !== "edit") fetchPersons();
  }, [isLogMode, activeTab, mode]);
  useEffect(() => {
    console.log("selectedImages updated:", selectedImages.length);
  }, [selectedImages]);

  useEffect(() => {
    if (isOpen && isLogMode && selectedLogId) loadDetectionFrames();
  }, [isOpen, isLogMode, selectedLogId]);

  useEffect(() => {
    if (imageSource === "webcam" && isWebcamActive && isModelsLoaded) {
      detectFaceInPreview();
    }
  }, [imageSource, isWebcamActive, isModelsLoaded, detectFaceInPreview]);

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // ============ STYLES ============
  const modalStyles = {
    overlay: {
      position: "fixed" as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: isDark ? "rgba(0, 0, 0, 0.9)" : "rgba(0, 0, 0, 0.6)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: isDark ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" : "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
      borderRadius: "24px",
      padding: "32px",
      width: "90%",
      maxWidth: "900px",
      maxHeight: "85vh",
      overflowY: "auto" as const,
      boxShadow: isDark ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.05)",
    },
    title: {
      color: isDark ? "#fff" : "#1a1a2e",
      fontSize: "28px",
      fontWeight: "bold",
      marginBottom: "8px",
      textAlign: "center" as const,
    },
    subtitle: {
      color: isDark ? "#a0a0a0" : "#666",
      fontSize: "14px",
      textAlign: "center" as const,
      marginBottom: "24px",
    },
    input: {
      background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
      border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
      borderRadius: "12px",
      padding: "12px 16px",
      color: isDark ? "#fff" : "#333",
      fontSize: "14px",
      width: "100%",
      outline: "none",
    },
    button: {
      primary: {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        border: "none",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
      },
      secondary: {
        background: isDark ? "rgba(255, 255, 255, 0.1)" : "#f0f0f0",
        color: isDark ? "#fff" : "#333",
        border: isDark ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid #ddd",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
      },
      danger: {
        background: "#ef4444",
        color: "white",
        border: "none",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
      },
      success: {
        background: "#10b981",
        color: "white",
        border: "none",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
      },
    },
    card: {
      background: isDark ? "rgba(255, 255, 255, 0.03)" : "white",
      borderRadius: "16px",
      padding: "20px",
      border: isDark ? "1px solid rgba(255, 255, 255, 0.05)" : "1px solid #e8e8e8",
    },
    progressBar: {
      background: isDark ? "rgba(255, 255, 255, 0.1)" : "#e0e0e0",
      borderRadius: "10px",
      height: "8px",
      overflow: "hidden" as const,
      marginBottom: "24px",
    },
    progressFill: {
      width: `${getProgress()}%`,
      height: "100%",
      background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
      transition: "width 0.3s ease",
      borderRadius: "10px",
    },
    stepIndicator: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "24px",
    },
    step: {
      flex: 1,
      textAlign: "center" as const,
    },
    stepCircle: (isActive: boolean, isCompleted: boolean) => ({
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : isCompleted ? "#10b981" : isDark ? "rgba(255, 255, 255, 0.1)" : "#e0e0e0",
      color: isActive || isCompleted ? "white" : isDark ? "#666" : "#999",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 8px",
      fontWeight: "bold",
    }),
    stepLabel: (isActive: boolean) => ({
      fontSize: "12px",
      color: isActive ? (isDark ? "#fff" : "#667eea") : isDark ? "#666" : "#999",
      fontWeight: isActive ? "bold" : "normal",
    }),
    imageGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
      gap: "16px",
      maxHeight: "400px",
      overflowY: "auto" as const,
      padding: "8px",
    },
    imageCard: (isSelected: boolean) => ({
      position: "relative" as const,
      cursor: "pointer",
      borderRadius: "12px",
      overflow: "hidden",
      border: isSelected ? "3px solid #667eea" : isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
      transform: isSelected ? "scale(1.02)" : "scale(1)",
      transition: "all 0.2s ease",
    }),
    actionCard: (isSelected: boolean) => ({
      cursor: "pointer",
      padding: "32px",
      textAlign: "center" as const,
      borderRadius: "16px",
      border: isSelected ? "2px solid #667eea" : isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
      background: isSelected && !isDark ? "rgba(102, 126, 234, 0.05)" : isSelected && isDark ? "rgba(102, 126, 234, 0.1)" : "transparent",
      transition: "all 0.3s ease",
    }),
    tabContainer: {
      display: "flex",
      marginBottom: "24px",
      gap: "12px",
      background: isDark ? "rgba(255, 255, 255, 0.05)" : "#f5f5f5",
      padding: "6px",
      borderRadius: "16px",
    },
    tabButton: (isActive: boolean) => ({
      flex: 1,
      padding: "12px 24px",
      border: "none",
      borderRadius: "12px",
      background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "transparent",
      color: isActive ? "white" : isDark ? "#ccc" : "#666",
      cursor: "pointer",
      fontWeight: isActive ? "bold" : "normal",
      fontSize: "14px",
      transition: "all 0.3s ease",
    }),
  };

  if (!isOpen) return null;

  // ============ RENDER EDIT MODE ============
  if (mode === "edit" && !isLogMode) {
    return (
      <div style={modalStyles.overlay} onClick={onClose}>
        <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
          <h2 style={modalStyles.title}>ویرایش شخص</h2>
          <p style={modalStyles.subtitle}>اطلاعات شخص را ویرایش کنید</p>

          <form onSubmit={handleNormalSubmit}>
            <div style={{ marginBottom: "25px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
                  <input type="text" value={fname} onChange={(e) => setFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
                  <input type="text" value={lname} onChange={(e) => setLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
                <input type="text" value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (۱۰ رقم)" maxLength={10} />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
                <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
                <div style={{ display: "flex", gap: "15px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                    <input type="radio" checked={staff === true} onChange={() => setStaff(true)} />
                    <span>کارمند</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                    <input type="radio" checked={staff === false} onChange={() => setStaff(false)} />
                    <span>مهمان</span>
                  </label>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
              <button type="button" onClick={onClose} style={modalStyles.button.secondary}>
                انصراف
              </button>
              <button type="submit" style={modalStyles.button.primary} disabled={isSubmitting}>
                {isSubmitting ? "در حال ثبت..." : "ذخیره تغییرات"}
              </button>
            </div>

            {error && <div style={{ marginTop: "15px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}
          </form>
        </div>
      </div>
    );
  }

  // ============ RENDER LOG MODE (WIZARD) ============
  if (isLogMode) {
    return (
      <div style={modalStyles.overlay} onClick={onClose}>
        <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
          <h2 style={modalStyles.title}>ثبت تصاویر جدید</h2>
          <p style={modalStyles.subtitle}>لطفاً مراحل زیر را تکمیل کنید</p>
          <div style={modalStyles.progressBar}>
            <div style={modalStyles.progressFill} />
          </div>
          <div style={modalStyles.stepIndicator}>
            <div style={modalStyles.step}>
              <div style={modalStyles.stepCircle(currentStep === "select-images", false)}>1</div>
              <div style={modalStyles.stepLabel(currentStep === "select-images")}>انتخاب تصاویر</div>
            </div>
            <div style={modalStyles.step}>
              <div style={modalStyles.stepCircle(currentStep === "choose-action", currentStep !== "select-images")}>2</div>
              <div style={modalStyles.stepLabel(currentStep === "choose-action")}>انتخاب نوع ثبت</div>
            </div>
            <div style={modalStyles.step}>
              <div style={modalStyles.stepCircle(currentStep === "person-form", currentStep === "person-form")}>3</div>
              <div style={modalStyles.stepLabel(currentStep === "person-form")}>تکمیل اطلاعات</div>
            </div>
          </div>

          {currentStep === "select-images" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ color: isDark ? "#fff" : "#333", fontSize: "18px", fontWeight: "600" }}>تصاویر استخراج شده از ویدئو ({detectionFrames.length})</h3>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="button" onClick={selectAllImages} style={modalStyles.button.secondary}>
                    انتخاب همه
                  </button>
                  <button type="button" onClick={deselectAllImages} style={modalStyles.button.secondary}>
                    حذف همه
                  </button>
                </div>
              </div>
              {isLoadingFrames && <div style={{ textAlign: "center", padding: "60px" }}>در حال بارگذاری تصاویر...</div>}
              {framesError && <div style={{ textAlign: "center", padding: "60px", color: "#ef4444" }}>{framesError}</div>}
              {!isLoadingFrames && !framesError && (
                <div style={modalStyles.imageGrid}>
                  {detectionFrames.map((frame) => (
                    <div key={frame.id} style={modalStyles.imageCard(frame.selected)} onClick={() => toggleImageSelection(frame.id)}>
                      <img src={base64ToImageUrl(frame.data)} alt="Frame" style={{ width: "100%", height: "120px", objectFit: "cover" }} />
                      {frame.selected && (
                        <div style={{ position: "absolute", top: "8px", right: "8px", width: "24px", height: "24px", borderRadius: "50%", background: "#667eea", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
                          ✓
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === "choose-action" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div style={modalStyles.actionCard(selectedAction === "new")} onClick={() => setSelectedAction("new")}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>👤</div>
                <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "8px", fontSize: "18px" }}>افزودن فرد جدید</h3>
                <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "14px" }}>ایجاد پرسنل جدید در سیستم با استفاده از تصاویر انتخاب شده</p>
              </div>
              <div style={modalStyles.actionCard(selectedAction === "existing")} onClick={() => setSelectedAction("existing")}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏢</div>
                <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "8px", fontSize: "18px" }}>افزودن به پرسنل موجود</h3>
                <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "14px" }}>افزودن تصاویر به پرسنل قبلی در سیستم</p>
              </div>
            </div>
          )}

          {currentStep === "person-form" && (
            <div>
              {selectedAction === "new" ? (
                <div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
                      <input type="text" value={logModeFname} onChange={(e) => setLogModeFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
                    </div>
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
                      <input type="text" value={logModeLname} onChange={(e) => setLogModeLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
                    </div>
                  </div>
                  <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
                    <input type="text" value={logModeNationalCode} onChange={(e) => setLogModeNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (10 رقم)" maxLength={10} />
                  </div>
                  <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
                    <input type="text" value={logModeDepartment} onChange={(e) => setLogModeDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
                  </div>
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
                    <div style={{ display: "flex", gap: "15px" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                        <input type="radio" checked={logModeStaff === true} onChange={() => setLogModeStaff(true)} />
                        <span>کارمند</span>
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                        <input type="radio" checked={logModeStaff === false} onChange={() => setLogModeStaff(false)} />
                        <span>مهمان</span>
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>انتخاب پرسنل</label>
                  {isLoadingPersonsWizard ? (
                    <div style={{ textAlign: "center", padding: "20px" }}>در حال بارگذاری...</div>
                  ) : (
                    <ComboBox options={logModePersons} value={logModeSelectedPerson ?? -1} onChange={(v) => setLogModeSelectedPerson(v)} placeholder="یک نفر را انتخاب کنید" />
                  )}
                </div>
              )}
              <div style={{ marginTop: "24px", ...modalStyles.card }}>
                <h4 style={{ color: isDark ? "#fff" : "#333", marginBottom: "12px", fontSize: "14px" }}>تصاویر انتخاب شده: {getSelectedFrames().length} عدد</h4>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {getSelectedFrames()
                    .slice(0, 6)
                    .map((img) => (
                      <img key={img.id} src={base64ToImageUrl(img.data)} alt="Selected" style={{ width: "50px", height: "50px", borderRadius: "8px", objectFit: "cover" }} />
                    ))}
                  {getSelectedFrames().length > 6 && (
                    <div style={{ width: "50px", height: "50px", borderRadius: "8px", background: isDark ? "rgba(255,255,255,0.1)" : "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center" }}>+{getSelectedFrames().length - 6}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {error && <div style={{ marginTop: "20px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "32px" }}>
            <div>
              {currentStep !== "person-form" && (
                <button type="button" onClick={handleNextStep} style={modalStyles.button.primary}>
                  مرحله بعد
                </button>
              )}
              {currentStep === "person-form" && (
                <button type="button" onClick={handleWizardSubmit} style={modalStyles.button.primary} disabled={isSubmitting}>
                  {isSubmitting ? "در حال ثبت..." : "ثبت نهایی"}
                </button>
              )}
            </div>
            <div>
              {currentStep !== "select-images" && (
                <button type="button" onClick={handlePreviousStep} style={modalStyles.button.secondary}>
                  مرحله قبلی
                </button>
              )}
              <button type="button" onClick={onClose} style={{ ...modalStyles.button.secondary, marginRight: "10px" }}>
                انصراف
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============ RENDER NORMAL MODE (CREATE) ============
  return (
    <div style={modalStyles.overlay} onClick={onClose}>
      <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={modalStyles.title}>{mode === "create" ? "ایجاد شخص جدید" : "ویرایش شخص"}</h2>

        {/* Improved Tab Design - Only show tabs in create mode */}
        {mode === "create" && (
          <div style={modalStyles.tabContainer}>
            <button
              type="button"
              onClick={() => {
                setActiveTab("new");
                resetNormalForm();
              }}
              style={modalStyles.tabButton(activeTab === "new")}
            >
              افزودن فرد جدید
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("existing");
                fetchPersons();
              }}
              style={modalStyles.tabButton(activeTab === "existing")}
            >
              افزودن عکس به پرسنل کنونی
            </button>
          </div>
        )}

        <form onSubmit={handleNormalSubmit}>
          {mode === "create" && activeTab === "new" && (
            <>
              <div style={{ marginBottom: "25px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام</label>
                    <input type="text" value={fname} onChange={(e) => setFname(e.target.value)} style={modalStyles.input} placeholder="نام" />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نام خانوادگی</label>
                    <input type="text" value={lname} onChange={(e) => setLname(e.target.value)} style={modalStyles.input} placeholder="نام خانوادگی" />
                  </div>
                </div>
                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>کد ملی</label>
                  <input type="text" value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} style={modalStyles.input} placeholder="کد ملی (10 رقم)" maxLength={10} />
                </div>
                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>محل خدمت</label>
                  <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} style={modalStyles.input} placeholder="محل خدمت" />
                </div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>نوع شخص</label>
                  <div style={{ display: "flex", gap: "15px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      <input type="radio" checked={staff === true} onChange={() => setStaff(true)} />
                      <span>کارمند</span>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      <input type="radio" checked={staff === false} onChange={() => setStaff(false)} />
                      <span>مهمان</span>
                    </label>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === "create" && activeTab === "existing" && (
            <div style={{ marginBottom: "25px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: isDark ? "#ccc" : "#666" }}>انتخاب پرسنل</label>
              {isLoadingPersons ? <div style={{ textAlign: "center", padding: "20px" }}>در حال بارگذاری...</div> : <ComboBox options={persons} value={selectedPerson ?? -1} onChange={(v) => setSelectedPerson(v)} placeholder="یک نفر را انتخاب کنید" />}
            </div>
          )}

          {/* Image Upload Section - Only shows for create mode */}
          {mode === "create" && (
            <div style={{ marginBottom: "25px" }}>
              <h3 style={{ color: isDark ? "#fff" : "#333", marginBottom: "15px", fontSize: "18px" }}>تصاویر چهره</h3>

              <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                <button type="button" onClick={() => setImageSource("upload")} style={{ ...modalStyles.button.secondary, ...(imageSource === "upload" ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" } : {}) }}>
                  آپلود فایل
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImageSource("webcam");
                    startWebcam();
                  }}
                  style={{ ...modalStyles.button.secondary, ...(imageSource === "webcam" ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" } : {}) }}
                >
                  وب‌کم
                </button>
              </div>

              {loadingProgress && !isModelsLoaded && (
                <div style={{ textAlign: "center", padding: "20px", color: isDark ? "#aaa" : "#666" }}>
                  {loadingProgress}
                  <div style={{ marginTop: "10px" }}>
                    <div style={{ width: "100%", height: "4px", background: isDark ? "rgba(255,255,255,0.1)" : "#e0e0e0", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{ width: "50%", height: "100%", background: "linear-gradient(90deg, #667eea, #764ba2)", animation: "loading 1s ease-in-out infinite" }} />
                    </div>
                  </div>
                </div>
              )}

              {imageSource === "upload" && (
                <div>
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" multiple style={{ display: "none" }} />
                  <button type="button" onClick={() => fileInputRef.current?.click()} style={modalStyles.button.secondary}>
                    انتخاب فایل‌ها
                  </button>
                  <p style={{ color: isDark ? "#aaa" : "#666", fontSize: "12px", marginTop: "8px" }}>فرمت‌های مجاز: JPG, PNG, GIF</p>
                </div>
              )}

              {imageSource === "webcam" && (
                <div>
                  {!isWebcamActive ? (
                    <button type="button" onClick={startWebcam} style={modalStyles.button.primary} disabled={!isModelsLoaded && loadingProgress !== ""}>
                      شروع وب‌کم
                    </button>
                  ) : (
                    <div>
                      <div style={{ marginBottom: "20px" }}>
                        <div style={{ textAlign: "center", marginBottom: "15px" }}>
                          <p style={{ color: isDark ? "#fff" : "#333", fontWeight: "bold" }}>
                            {detectionStatus === "idle" && "برای شروع ضبط روی دکمه ضبط کلیک کنید"}
                            {detectionStatus === "recording" && `در حال ضبط... ${recordingTime} ثانیه`}
                            {detectionStatus === "processing" && "در حال پردازش ویدئو و استخراج فریم‌ها..."}
                            {detectionStatus === "done" && "ضبط با موفقیت انجام شد!"}
                          </p>
                          {webcamFeedback.qualityMsg && <p style={{ color: webcamFeedback.qualityOk || detectionStatus === "done" ? "#10b981" : "#ef4444", fontSize: "12px" }}>{webcamFeedback.qualityMsg}</p>}
                        </div>
                      </div>
                      <div style={{ position: "relative", width: "100%", height: "400px" }}>
                        <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }} />
                        <canvas ref={canvasRef} style={{ display: "none" }} />
                      </div>
                      <div style={{ display: "flex", gap: "10px", justifyContent: "center", paddingTop: "20px" }}>
                        {detectionStatus === "idle" && (
                          <>
                            <button type="button" onClick={stopWebcam} style={modalStyles.button.secondary}>
                              توقف وب‌کم
                            </button>
                            <button type="button" onClick={startRecording} style={modalStyles.button.success}>
                              🎥 شروع ضبط (۱۰-۱۵ ثانیه)
                            </button>
                          </>
                        )}
                        {detectionStatus === "recording" && (
                          <button type="button" onClick={stopRecording} style={modalStyles.button.danger}>
                            ⏹️ توقف ضبط
                          </button>
                        )}
                        {detectionStatus === "done" && (
                          <>
                            <button type="button" onClick={stopWebcam} style={modalStyles.button.secondary}>
                              بستن وب‌کم
                            </button>
                            <button type="button" onClick={() => startWebcam()} style={modalStyles.button.primary}>
                              🔄 ضبط مجدد
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedImages.length > 0 && (
                <div style={{ marginTop: "20px" }}>
                  <h4 style={{ color: isDark ? "#fff" : "#333", marginBottom: "10px", fontSize: "16px" }}>تصاویر انتخاب شده ({selectedImages.length})</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", maxHeight: "200px", overflowY: "auto" }}>
                    {selectedImages.map((image) => (
                      <div key={image.id} style={{ position: "relative", width: "80px", height: "80px", borderRadius: "8px", overflow: "hidden", border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)" }}>
                        <img src={image.data} alt="Selected" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          style={{ position: "absolute", top: "2px", right: "2px", background: "rgba(239,68,68,0.9)", color: "white", border: "none", borderRadius: "50%", width: "20px", height: "20px", cursor: "pointer", fontSize: "12px" }}
                        >
                          ×
                        </button>
                        {image.step && (
                          <div style={{ position: "absolute", bottom: "0", left: "0", right: "0", background: "rgba(0,0,0,0.6)", color: "white", fontSize: "9px", padding: "2px", textAlign: "center" }}>
                            {image.step === "front" && "روبه‌رو"}
                            {image.step === "left" && "چپ"}
                            {image.step === "right" && "راست"}
                            {image.step === "up" && "بالا"}
                            {image.step === "down" && "پایین"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
            <button type="button" onClick={onClose} style={modalStyles.button.secondary}>
              انصراف
            </button>
            <button type="submit" style={modalStyles.button.primary} disabled={isSubmitting}>
              {isSubmitting ? "در حال ثبت..." : "ثبت"}
            </button>
          </div>

          {error && <div style={{ marginTop: "15px", padding: "12px", borderRadius: "12px", backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", textAlign: "center" }}>{error}</div>}
        </form>
      </div>
    </div>
  );
};

export default PersonModal;
