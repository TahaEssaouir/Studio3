@echo off
title 🚀 Lancement du projet Studio3
color 0a

echo ==========================================
echo        🚀 Lancement de l'application Studio3
echo ==========================================
echo.

REM Vérifie Java
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Java n'est pas installé.
    echo Téléchargez-le ici : https://adoptium.net/
    pause
    exit /b
)

REM Vérifie Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installé.
    echo Téléchargez-le ici : https://nodejs.org/
    pause
    exit /b
)

REM Démarre le backend Spring Boot
echo 🔥 Démarrage du backend Spring Boot...
cd backend
start "Spring Boot - Studio3" cmd /c "java -jar target\backend-0.0.1-SNAPSHOT.jar"

REM Attendre un peu que le backend démarre
timeout /t 10 >nul

REM Démarre le frontend React/Vite
echo ⚡ Démarrage du frontend React (Vite)...
cd ../frontend
start "Frontend - Studio3" cmd /c "npm run dev"

REM Attendre 5 secondes
timeout /t 5 >nul

REM Ouvrir le navigateur
echo 🌐 Ouverture du navigateur...
start http://localhost:5173

echo ==========================================
echo  ✅ Application Studio3 est maintenant en ligne !
echo ==========================================
pause
exit /b
