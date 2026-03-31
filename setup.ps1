# Setup PowerShell Environment für School App Quarkus

# Java Path
$javaPath = & where java 2>$null
if (-not $javaPath) {
    # Try common locations
    $possiblePaths = @(
        'C:\Program Files\Eclipse Adoptium\jdk-21\bin\java.exe',
        'C:\Program Files\Java\jdk-21*\bin\java.exe',
        'C:\jdk-21\bin\java.exe',
        'C:\Program Files\OpenJDK\jdk-21\bin\java.exe'
    )
    
    foreach ($path in $possiblePaths) {
        $resolved = Get-Item $path -ErrorAction SilentlyContinue
        if ($resolved) {
            $javaPath = $resolved.FullName
            break
        }
    }
}

if ($javaPath) {
    $javaHome = Split-Path -Parent (Split-Path -Parent $javaPath)
    $env:JAVA_HOME = $javaHome
    Write-Host "[OK] JAVA_HOME set to: $javaHome"
    Write-Host "[OK] Java Version:"
    & java -version
} else {
    Write-Host "[ERROR] Java not found. Please install Java 21 LTS"
    exit 1
}

# Maven Path
$mavenHome = 'C:\Program Files\maven\apache-maven-3.9.9'
if (Test-Path $mavenHome) {
    $env:MAVEN_HOME = $mavenHome
    $env:PATH = "$mavenHome\bin;$env:PATH"
    Write-Host "[OK] Maven Home: $mavenHome"
    Write-Host "[OK] Maven Version:"
    & "$mavenHome\bin\mvn" --version
} else {
    Write-Host "[ERROR] Maven not found at $mavenHome"
    exit 1
}

Write-Host "`n[OK] Environment configured successfully!"
