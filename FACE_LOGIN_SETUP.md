# Face Recognition Login System - Setup Guide

## Features
- 🔐 Facial recognition-based authentication
- 👤 4 registered users (Jhapa, JHP, ND, Rinki)
- 🚀 Real-time face detection and matching
- 🎯 Confidence-based authentication
- 🚗 Protected cars management dashboard

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

This will install `face-api.js` and other required packages.

### 2. Download Face-API Models
The models folder contains pre-trained neural networks needed for face detection.

**On Windows (PowerShell):**
```powershell
.\download-models.bat
```

**On macOS/Linux:**
```bash
bash download-models.sh
```

Alternatively, you can manually download the models:
- Create a `public/models` directory
- Download from: `https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/`
- Required files:
  - tiny_face_detector_model-weights_manifest.json
  - tiny_face_detector_model-weights_shard_1.bin
  - face_landmark_68_model-weights_manifest.json
  - face_landmark_68_model-weights_shard_1.bin
  - face_recognition_model-weights_manifest.json
  - face_recognition_model-weights_shard_1.bin
  - face_expression_model-weights_manifest.json
  - face_expression_model-weights_shard_1.bin

### 3. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000/login` to access the login page.

## Usage

1. **Navigate to Login**: Go to `/login`
2. **Allow Camera Access**: Grant permission when prompted
3. **Position Your Face**: Look at the camera for face detection
4. **Wait for Match**: System will recognize your face and authenticate
5. **Access Dashboard**: Once authenticated, you'll be redirected to the main page

## Registered Users

The system recognizes 4 users based on images in `public/users/`:
- 👤 **Jhapa** (jhapa.JPG)
- 👤 **JHP** (jhp.JPG)
- 👤 **ND** (nd.JPG)
- 👤 **Rinki** (rinki.JPG)

## How It Works

### Face Recognition Process
1. Models load pre-trained neural networks
2. Camera feed continuously analyzed
3. Faces detected and landmarks identified
4. Face descriptors extracted (unique 128-dimensional vector)
5. User face descriptors compared against reference images
6. Euclidean distance calculated for matching
7. If distance < 0.5: Face identified
8. If distance < 0.4: User automatically authenticated

### Security Notes
- Authentication stored in localStorage (demo purpose)
- For production: Use secure session cookies
- Add additional verification methods
- Implement rate limiting
- Store encrypted credentials on server

## Troubleshooting

### Models Not Loading
- Ensure `public/models` directory exists
- Check browser console for specific model file names
- Download models manually if script fails

### Camera Not Working
- Check browser permissions (Settings > Privacy > Camera)
- Ensure HTTPS on production (required for camera access)
- Try a different browser

### Face Not Detected
- Ensure good lighting
- Position face clearly within frame
- Remove sunglasses/hats for better detection
- Try moving closer to camera

### Match Confidence Low
- Ensure clear, frontal face angle
- Improve lighting conditions
- Keep face steady
- Remove obstructions

## Project Structure
```
├── app/
│   ├── login/
│   │   └── page.tsx (Face recognition login)
│   ├── page.tsx (Protected dashboard)
│   └── api/
│       └── cars/
│           └── route.ts (Car API)
├── public/
│   ├── users/
│   │   ├── jhapa.JPG
│   │   ├── jhp.JPG
│   │   ├── nd.JPG
│   │   └── rinki.JPG
│   └── models/ (Face-API models)
├── middleware.ts (Authentication middleware)
└── package.json
```

## Technology Stack
- **Next.js 16**: React framework
- **face-api.js**: Face detection & recognition
- **TensorFlow.js**: Machine learning framework
- **Tailwind CSS**: Styling
- **TypeScript**: Type safety

## License
This project is for demonstration purposes.
