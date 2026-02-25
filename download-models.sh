#!/bin/bash

echo "Downloading face-api.js models..."
echo ""

# Create public directory if needed
mkdir -p public

# Use git clone for reliable download
echo "Attempting to clone models from GitHub repository..."
cd public

if [ -d "models" ]; then
    echo "Models directory already exists. Updating..."
    cd models
    git pull origin main || git pull origin master
    cd ..
else
    echo "Cloning models repository..."
    git clone --depth 1 https://github.com/justadudewhohacks/face-api.js-models.git models
fi

if [ -d "models/tiny_face_detector" ]; then
    echo ""
    echo "✓ Models downloaded successfully!"
else
    echo ""
    echo "✗ Failed to download models. Please ensure git is installed and try again."
    echo "  Or download manually from: https://github.com/justadudewhohacks/face-api.js-models"
fi

cd ..
