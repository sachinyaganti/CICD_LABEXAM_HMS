pipeline {
    agent any
    environment {
        BACKEND_URL = "http://localhost:8081"
    }
    options {
        timestamps()
    }
    stages {
        stage('Checkout') {
            steps {
                // Use Jenkins-provided SCM checkout for this repo
                checkout scm
            }
        }
        stage('Install Dependencies') {
            steps {
                dir('hospital-frontend') {
                    sh 'npm ci'
                }
            }
        }
        stage('Build') {
            steps {
                dir('hospital-frontend') {
                    sh 'npm run build'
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
                // Adjust target path for your web server as needed
                sh '''
                  sudo mkdir -p /var/www/html/hms-frontend
                  sudo cp -r hospital-frontend/dist/* /var/www/html/hms-frontend/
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
