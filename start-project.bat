@echo off
title Full SU Voting System

if not exist .env (
  echo Missing .env. Copy .env.example to .env and set unique secrets first.
  exit /b 1
)

docker compose up --build -d
if errorlevel 1 exit /b %errorlevel%

echo The application is starting. Open http://localhost:8080 in a few seconds.
start http://localhost:8080
