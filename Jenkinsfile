pipeline {
    agent any

    environment {
        IMAGE_NAME = "mlops-flask"
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
        NEXUS_URL  = "localhost:8082"
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
            }
        }

        stage('2. Syntax & Lint') {
            steps {
                sh 'python3 -m py_compile api/flask_app/app.py scripts/log_parser.py'
                sh 'bash -n scripts/health_check.sh'
            }
        }

        stage('3. SonarQube Scan (Optional)') {
            steps {
                echo "Run sonar-scanner against http://mlops-sonarqube:9000 when SonarQube token is configured"
            }
        }

        stage('4. Build Docker Image') {
            steps {
                sh 'docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ./api/flask_app'
            }
        }

        stage('5. Smoke Test') {
            steps {
                sh 'cp -n .env.example .env || true'
                sh 'docker compose config -q'
            }
        }

        stage('6. Push Artifact (Nexus)') {
            steps {
                echo "Tag & push ${NEXUS_URL}/${IMAGE_NAME}:${IMAGE_TAG} once Nexus Docker repo is configured"
            }
        }
    }

    post {
        success {
            echo "Pipeline #${env.BUILD_NUMBER} succeeded!"
        }
        failure {
            echo "Pipeline #${env.BUILD_NUMBER} failed — check stage logs and alert Ops."
        }
    }
}
