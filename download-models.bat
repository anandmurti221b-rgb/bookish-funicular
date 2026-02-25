@echo off
echo Downloading face-api.js models...
echo.

REM Create public directory if needed
if not exist "public" mkdir public

REM Use git clone for reliable download
echo Attempting to clone models from GitHub repository...
cd public

if exist models (
    echo Models directory already exists. Updating...
    cd models
    git pull origin main || git pull origin master
    cd ..
) else (
    echo Cloning models repository...
    git clone --depth 1 https://github.com/justadudewhohacks/face-api.js-models.git models
)

if exist "models\tiny_face_detector" (
    echo.
    echo ✓ Models downloaded successfully!
) else (
    echo.
    echo ✗ Failed to download models. Please ensure git is installed and try again.
    echo   Or download manually from: https://github.com/justadudewhohacks/face-api.js-models
)

cd ..
