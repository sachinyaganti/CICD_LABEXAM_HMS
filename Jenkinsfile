pipeline {
    agent any
    parameters {
        string(name: 'SITE_URL', defaultValue: 'http://localhost/hms-frontend/', description: 'Public URL where the site is served')
        string(name: 'WEB_ROOT', defaultValue: '/var/www/html/hms-frontend', description: 'Destination folder on the web server')
    }
    environment {
        BACKEND_URL = "http://localhost:8081" // If frontend needs to call backend, wire here
    }
    options {
        timestamps()
        ansiColor('xterm')
    }
    stages {
        stage('Checkout') {
            steps {
                // Use Jenkins-provided SCM checkout for this repo
                checkout scm
            }
        }
        stage('Node.js info') {
            steps {
                sh '''
                  node -v || echo "Node not found on PATH"
                  npm -v  || echo "npm not found on PATH"
                '''
            }
        }
        stage('Install Dependencies') {
            steps {
                dir('hospital-frontend') {
                    // Prefer clean install when lockfile exists, fallback to install
                    sh '''
                      if [ -f package-lock.json ]; then
                        npm ci
                      else
                        npm install
                      fi
                    '''
                }
            }
        }
        stage('Build') {
            steps {
                dir('hospital-frontend') {
                    sh 'npm run build'
                    // SPA fallback for deep links (Apache/Nginx)
                    sh 'cp dist/index.html dist/404.html || true'
                }
            }
        }
        stage('Archive build') {
            steps {
                archiveArtifacts artifacts: 'hospital-frontend/dist/**', fingerprint: true, onlyIfSuccessful: true
            }
        }
        stage('Deploy') {
            when {
                expression { return fileExists('hospital-frontend/dist') }
            }
            steps {
                sh '''
                  set -e
                  echo "Deploying to ${WEB_ROOT}"
                  sudo mkdir -p "${WEB_ROOT}"
                  # Clean old files to avoid stale assets
                  if command -v rsync >/dev/null 2>&1; then
                    sudo rsync -a --delete hospital-frontend/dist/ "${WEB_ROOT}/"
                  else
                    sudo rm -rf "${WEB_ROOT}"/*
                    sudo cp -r hospital-frontend/dist/* "${WEB_ROOT}/"
                  fi
                '''
            }
        }
        stage('Smoke test') {
            steps {
                sh '''
                  echo "Checking ${SITE_URL}"
                  # Try up to 5 times in case the server needs a moment
                  for i in 1 2 3 4 5; do
                    if curl -fsSL "${SITE_URL}" | grep -i "hospital-frontend" >/dev/null; then
                      echo "Smoke test passed"
                      exit 0
                    fi
                    echo "Retry $i..."
                    sleep 2
                  done
                  echo "Smoke test failed: title not found at ${SITE_URL}"
                  curl -i "${SITE_URL}" || true
                  exit 1
                '''
            }
        }
    }
    post {
        success {
            echo 'Frontend build and deploy completed.'
        }
        failure {
            echo 'Build failed. Check logs above.'
        }
    }
}
