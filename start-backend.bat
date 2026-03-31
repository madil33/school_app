@echo off
setlocal enabledelayedexpansion

set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21
set MAVEN_HOME=C:\Program Files\maven\apache-maven-3.9.9
set PATH=%MAVEN_HOME%\bin;%JAVA_HOME%\bin;%PATH%

cd /d C:\Users\vedde\workspace\school_app

echo [BUILD] Starting Maven clean install...
call mvn clean install -DskipTests -q
if errorlevel 1 (
    echo [ERROR] Maven build failed
    exit /b 1
)
echo [OK] Build complete

echo [START] Starting Quarkus backend...
cd target\quarkus-app
java -jar quarkus-run.jar
