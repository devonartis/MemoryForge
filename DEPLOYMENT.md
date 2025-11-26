# Divine Images - Deployment & Scalability Documentation

This document outlines the recommended architecture and deployment strategy for deploying the Divine Images application in a scalable, resilient, and secure cloud environment. The proposed architecture uses Google Cloud Platform (GCP) to leverage managed services, which simplifies operations and allows for automatic scaling.

## Architecture Overview

The application is architected to be a modern, cloud-native system with a decoupled frontend and backend. This separation of concerns is critical for scalability and maintainability.

-   **Frontend (Client)**: A static React single-page application (SPA).
-   **Backend API Service**: A stateless service (or serverless functions) that handles user requests, authentication, and job submission.
-   **Database**: A managed, scalable database for storing user data, image metadata, and job history.
-   **Job Queue**: A messaging service to decouple the API from the AI processing workers.
-   **Worker Service**: An auto-scaling service that consumes jobs from the queue and interacts with the Google Gemini API.
-   **Cloud Storage**: A secure, scalable object store for all user-uploaded and AI-generated images.

![Architecture Diagram](https://storage.googleapis.com/gweb-aistudio-template-images/docs/divine_images_architecture.png)

---

## Deployment Strategy (GCP)

### 1. Frontend (Client)

-   **Hosting**: The production build of the React application (static HTML, CSS, JS files) should be deployed to a **Google Cloud Storage (GCS) bucket**.
-   **Delivery**: The GCS bucket should be configured as a backend for **Cloud CDN**. This will serve the application globally with low latency and offload traffic from the storage bucket.
-   **CI/CD**: A **Cloud Build** trigger should be configured on the Git repository. On every push to the `main` branch, Cloud Build will automatically build the React app, sync the static files to the GCS bucket, and invalidate the CDN cache.

### 2. Backend Services (API & Worker)

-   **Containerization**: Both the API service and the Worker service should be containerized using **Docker**.
-   **Orchestration**: Deploy the containers to **Cloud Run**. Cloud Run is a fully managed, serverless platform that automatically scales the number of container instances based on demand, including scaling down to zero to save costs when there is no traffic.
    -   **API Service**: A Cloud Run service configured to receive public HTTP requests.
    -   **Worker Service**: A Cloud Run service configured to **not** receive public traffic. It will be triggered by messages from the Pub/Sub queue.
-   **API Gateway**: Place **API Gateway** in front of the API's Cloud Run service. This provides a stable endpoint, handles authentication (e.g., validating JWTs), and can enforce rate limiting and API key checks.

### 3. Database

-   **Service**: **Firestore** is the recommended choice. It is a highly scalable, managed NoSQL database that integrates seamlessly with Cloud Functions and other GCP services. Its data model is well-suited for storing user profiles, image metadata, and job status.
-   **Alternative**: For more complex relational data, **Cloud SQL** (managed PostgreSQL) is a strong alternative, but requires more management overhead (e.g., connection pooling).

### 4. Job Queue System

-   **Service**: **Google Cloud Pub/Sub** is the ideal choice for the job queue.
-   **Workflow**:
    1.  The user sends an edit request to the API Gateway, which forwards it to the API service on Cloud Run.
    2.  The API service validates the request, stores initial metadata in Firestore, and publishes a "job message" (containing information like the image location and user ID) to a Pub/Sub topic.
    3.  The Worker service on Cloud Run is configured with a Pub/Sub push subscription to this topic. Pub/Sub automatically pushes messages to the worker, creating new instances as needed to handle the load.
    4.  The worker processes the job, calls the Gemini API, stores the result in GCS, and updates the job status in Firestore.

### 5. Cloud Storage

-   **Service**: **Google Cloud Storage (GCS)** should be used to store all image assets.
-   **Configuration**:
    -   Create separate buckets for user uploads and AI-generated images to apply different lifecycle and access policies.
    -   Configure bucket permissions to be private by default.
    -   The backend services will use **Signed URLs** to grant the frontend temporary, secure access to upload or download specific images.

---

## Security Best Practices

-   **API Key Management**: The Google Gemini API key **must not** be stored in the source code. It should be stored in **Secret Manager**. The Cloud Run services will be granted IAM permissions to access this secret at runtime.
-   **IAM & Service Accounts**: Each service (API, Worker) should run with its own dedicated IAM **Service Account**. Grant each service account the minimum permissions required for it to function (e.g., the worker needs permission to read/write to GCS and Firestore, and access the Gemini API secret).
-   **Firewall & Access Control**: Use Cloud Run's ingress controls to restrict traffic to the API service from the API Gateway only, and to prevent any external traffic to the worker service.

## Monitoring & Logging

-   All GCP services used in this architecture are automatically integrated with **Google Cloud's operations suite (formerly Stackdriver)**.
-   **Logging**: Use structured JSON logs in your backend services to enable easy searching and filtering in Cloud Logging.
-   **Monitoring**: Create dashboards in Cloud Monitoring to track key metrics like API latency, error rates, queue depth (Pub/Sub unacknowledged messages), and container instance count for your Cloud Run services.
-   **Alerting**: Set up alerts in Cloud Alerting to notify the development team of critical issues, such as a high error rate or a backlog of jobs in the queue.
