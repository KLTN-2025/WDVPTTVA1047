#!/bin/bash

echo "Building and running Cinema Application..."

# Build the application
echo "Building application..."
./mvnw clean compile

if [ $? -ne 0 ]; then
    echo "Build failed!"
    exit 1
fi

echo "Build successful!"

# Run the application
echo "Starting application..."
./mvnw spring-boot:run
