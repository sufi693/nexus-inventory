const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType, PageBreak,
  Header, Footer, PageNumber } = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({ heading: level, spacing: { before: 300, after: 200 }, children: [new TextRun({ text, bold: true })] });
}

function para(text, bold = false) {
  return new Paragraph({ spacing: { after: 150 }, children: [new TextRun({ text, bold, size: 24 })] });
}

function bullet(text) {
  return new Paragraph({
    spacing: { after: 100 },
    indent: { left: 720 },
    children: [new TextRun({ text: "•  " + text, size: 24 })]
  });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { after: 150 },
    shading: { fill: "F0F0F0", type: ShadingType.CLEAR },
    indent: { left: 360 },
    children: [new TextRun({ text, font: "Consolas", size: 20 })]
  });
}

function makeRow(cells, isHeader = false) {
  return new TableRow({
    children: cells.map(text => new TableCell({
      borders, margins: cellMargins,
      width: { size: Math.floor(9360 / cells.length), type: WidthType.DXA },
      shading: isHeader ? { fill: "2563EB", type: ShadingType.CLEAR } : undefined,
      children: [new Paragraph({ children: [new TextRun({ text, bold: isHeader, size: 22, color: isHeader ? "FFFFFF" : "000000" })] })]
    }))
  });
}

function makeTable(headers, rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: headers.map(() => Math.floor(9360 / headers.length)),
    rows: [makeRow(headers, true), ...rows.map(r => makeRow(r))]
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, font: "Arial", color: "1E3A5F" },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Arial", color: "2563EB" },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: "333333" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 2 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: "Cloud Computing Project Report", italics: true, size: 18, color: "888888" })]
      })] })
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Page ", size: 18 }), new TextRun({ children: [PageNumber.CURRENT], size: 18 })]
      })] })
    },
    children: [
      // ===== COVER PAGE =====
      new Paragraph({ spacing: { before: 3000 }, alignment: AlignmentType.CENTER, children: [] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [
        new TextRun({ text: "Project Report", size: 52, bold: true, color: "1E3A5F" })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [
        new TextRun({ text: "Deployment of a Small-Scale Dynamic Website\nusing Kubernetes", size: 36, color: "2563EB" })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [
        new TextRun({ text: "StockWise — Inventory Management System", size: 28, italics: true, color: "555555" })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 100 }, children: [
        new TextRun({ text: "Course: Cloud Computing Fundamentals", size: 26, bold: true })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [
        new TextRun({ text: "Semester: Spring 2026", size: 24 })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [
        new TextRun({ text: "Submitted by: _________________________", size: 24 })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [
        new TextRun({ text: "Roll No: _________________________", size: 24 })
      ] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [
        new TextRun({ text: "Date: June 2026", size: 24 })
      ] }),

      // ===== PAGE BREAK =====
      new Paragraph({ children: [new PageBreak()] }),

      // ===== 1. INTRODUCTION =====
      heading("1. Introduction"),
      para("This project demonstrates the deployment of a fully functional dynamic web application on a Kubernetes environment. The application, named StockWise, is an Inventory Management System that allows users to register, login, and perform complete CRUD (Create, Read, Update, Delete) operations on inventory items and categories."),
      para("The project covers the entire lifecycle of modern cloud-native application development including web application development, Docker containerization, Kubernetes orchestration, and database configuration. The application is built using Node.js with Express framework for the backend, EJS templating engine for server-side rendering, and MySQL as the relational database."),
      para("This report documents the complete process from development to deployment, including system architecture, Docker implementation, Kubernetes configuration, and the challenges faced during the project."),

      // ===== 2. PROBLEM STATEMENT =====
      heading("2. Problem Statement"),
      para("Traditional application deployment methods face several challenges including inconsistent environments, difficult scaling, manual configuration, and lack of high availability. When an application runs directly on a server, it is tightly coupled to that server’s configuration, making it difficult to move, replicate, or scale."),
      para("This project addresses these challenges by:"),
      bullet("Containerizing the application using Docker to ensure consistency across environments"),
      bullet("Deploying on Kubernetes for automated scaling, self-healing, and load balancing"),
      bullet("Using Kubernetes Services for reliable network access to application pods"),
      bullet("Implementing ReplicaSets for high availability with 2 pod replicas"),
      bullet("Separating configuration from code using ConfigMaps and Secrets"),
      bullet("Using Persistent Volumes for database storage durability"),

      // ===== 3. TECHNOLOGY STACK =====
      heading("3. Technology Stack Used"),
      heading("Frontend", HeadingLevel.HEADING_2),
      bullet("EJS (Embedded JavaScript) — Server-side templating engine"),
      bullet("Bootstrap 5 — Responsive CSS framework"),
      bullet("Bootstrap Icons — Icon library"),
      heading("Backend", HeadingLevel.HEADING_2),
      bullet("Node.js — JavaScript runtime"),
      bullet("Express.js — Web application framework"),
      bullet("bcryptjs — Password hashing library"),
      bullet("express-session — Session management"),
      bullet("mysql2 — MySQL database driver"),
      heading("Database", HeadingLevel.HEADING_2),
      bullet("MySQL 8.0 — Relational database (containerized in Kubernetes)"),
      heading("DevOps / Infrastructure", HeadingLevel.HEADING_2),
      bullet("Docker — Application containerization"),
      bullet("Kubernetes — Container orchestration (Docker Desktop)"),
      bullet("kubectl — Kubernetes command-line tool"),
      bullet("MySQL Workbench — Database management GUI"),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 4. SYSTEM ARCHITECTURE =====
      heading("4. System Architecture Diagram"),
      para("The system follows a microservices-inspired architecture deployed on Kubernetes:"),
      para(""),
      makeTable(
        ["Component", "Description", "Technology"],
        [
          ["Frontend (UI)", "Server-side rendered pages with Bootstrap 5", "EJS + Bootstrap"],
          ["Backend (API)", "RESTful routes for auth and CRUD operations", "Node.js + Express"],
          ["Database", "Persistent MySQL database in Kubernetes", "MySQL 8.0"],
          ["Containerization", "Application packaged as Docker image", "Docker"],
          ["Orchestration", "Deployment, scaling, and management", "Kubernetes"],
          ["Config Management", "Environment variables via ConfigMap/Secret", "K8s ConfigMap/Secret"],
          ["Storage", "Persistent Volume for MySQL data", "K8s PVC (1Gi)"],
        ]
      ),
      para(""),
      heading("Architecture Flow", HeadingLevel.HEADING_2),
      para("Browser (localhost:8080) → Service (NodePort:30080) → Deployment (2 Replicas) → App Pods (port 3000) → MySQL Service (ClusterIP:3306) → MySQL Pod (with PVC)"),

      // ===== 5. DOCKER IMPLEMENTATION =====
      heading("5. Docker Implementation"),
      heading("Dockerfile", HeadingLevel.HEADING_2),
      para("The application is containerized using the following Dockerfile:"),
      codeBlock("FROM node:18-alpine"),
      codeBlock("WORKDIR /app"),
      codeBlock("COPY package*.json ./"),
      codeBlock("RUN npm install --production"),
      codeBlock("COPY . ."),
      codeBlock("EXPOSE 3000"),
      codeBlock("CMD [\"node\", \"app.js\"]"),
      para(""),
      heading("Docker Build Command", HeadingLevel.HEADING_2),
      codeBlock("docker build -t inventory-management:latest ."),
      para(""),
      heading("Docker Images", HeadingLevel.HEADING_2),
      makeTable(
        ["Image", "Tag", "Size"],
        [
          ["inventory-management", "latest", "202 MB"],
          ["mysql", "8.0", "234 MB"],
        ]
      ),
      para(""),
      heading(".dockerignore", HeadingLevel.HEADING_2),
      para("The following files/folders are excluded from the Docker image:"),
      codeBlock("node_modules, .env, .git, k8s, README.md"),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 6. KUBERNETES CONFIGURATION =====
      heading("6. Kubernetes Configuration"),

      heading("6.1 ConfigMap (configmap.yaml)", HeadingLevel.HEADING_2),
      para("Stores non-sensitive configuration data:"),
      codeBlock("DB_HOST: mysql-service"),
      codeBlock("DB_PORT: 3306"),
      codeBlock("DB_NAME: inventory_db"),
      codeBlock("PORT: 3000"),

      heading("6.2 Secret (secret.yaml)", HeadingLevel.HEADING_2),
      para("Stores sensitive data in base64 encoded format:"),
      codeBlock("DB_USER: YWRtaW4= (admin)"),
      codeBlock("DB_PASSWORD: YWRtaW4xMjM= (admin123)"),
      codeBlock("SESSION_SECRET: aW52ZW50b3J5LXNlc3Npb24tc2VjcmV0LTIwMjQ="),

      heading("6.3 Deployment (deployment.yaml)", HeadingLevel.HEADING_2),
      para("Application deployment with 2 replicas:"),
      bullet("Image: inventory-management:latest"),
      bullet("Replicas: 2"),
      bullet("Container Port: 3000"),
      bullet("Resource Limits: 256Mi memory, 500m CPU"),
      bullet("Readiness Probe: HTTP GET / (delay 10s, period 5s)"),
      bullet("Liveness Probe: HTTP GET / (delay 15s, period 10s)"),
      bullet("Environment variables injected from ConfigMap and Secret"),

      heading("6.4 Service (service.yaml)", HeadingLevel.HEADING_2),
      para("NodePort service to expose the application externally:"),
      bullet("Type: NodePort"),
      bullet("Port: 80 → Target Port: 3000"),
      bullet("NodePort: 30080"),
      bullet("Selector: app=inventory-app"),

      heading("6.5 MySQL Deployment (mysql-deployment.yaml)", HeadingLevel.HEADING_2),
      para("MySQL database deployed as a containerized service:"),
      bullet("Image: mysql:8.0"),
      bullet("Replicas: 1"),
      bullet("PersistentVolumeClaim: 1Gi storage"),
      bullet("Service: ClusterIP (internal access only on port 3306)"),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 7. DATABASE CONFIGURATION =====
      heading("7. Database Configuration"),
      para("The MySQL database is deployed as a containerized service within the Kubernetes cluster."),

      heading("Database Schema", HeadingLevel.HEADING_2),
      para("The application automatically creates 3 tables on startup:"),
      para(""),

      heading("Users Table", HeadingLevel.HEADING_3),
      makeTable(
        ["Column", "Type", "Constraints"],
        [
          ["id", "INT", "PRIMARY KEY, AUTO_INCREMENT"],
          ["username", "VARCHAR(50)", "UNIQUE, NOT NULL"],
          ["email", "VARCHAR(100)", "UNIQUE, NOT NULL"],
          ["password", "VARCHAR(255)", "NOT NULL (bcrypt hashed)"],
          ["full_name", "VARCHAR(100)", "NOT NULL"],
          ["created_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP"],
        ]
      ),
      para(""),
      heading("Categories Table", HeadingLevel.HEADING_3),
      makeTable(
        ["Column", "Type", "Constraints"],
        [
          ["id", "INT", "PRIMARY KEY, AUTO_INCREMENT"],
          ["name", "VARCHAR(100)", "NOT NULL"],
          ["user_id", "INT", "FOREIGN KEY → users(id)"],
          ["created_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP"],
        ]
      ),
      para(""),
      heading("Items Table", HeadingLevel.HEADING_3),
      makeTable(
        ["Column", "Type", "Constraints"],
        [
          ["id", "INT", "PRIMARY KEY, AUTO_INCREMENT"],
          ["name", "VARCHAR(200)", "NOT NULL"],
          ["description", "TEXT", "NULLABLE"],
          ["quantity", "INT", "DEFAULT 0"],
          ["price", "DECIMAL(10,2)", "DEFAULT 0.00"],
          ["category_id", "INT", "FOREIGN KEY → categories(id)"],
          ["user_id", "INT", "FOREIGN KEY → users(id)"],
          ["created_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP"],
          ["updated_at", "TIMESTAMP", "ON UPDATE CURRENT_TIMESTAMP"],
        ]
      ),

      heading("Connection Method", HeadingLevel.HEADING_2),
      para("The Node.js application connects to MySQL using the mysql2 driver with a connection pool (max 10 connections). Connection parameters are injected via Kubernetes environment variables from ConfigMap and Secret resources."),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 8. DEPLOYMENT STEPS =====
      heading("8. Deployment Steps"),

      heading("Step 1: Build Docker Image", HeadingLevel.HEADING_2),
      codeBlock("docker build -t inventory-management:latest ."),

      heading("Step 2: Deploy MySQL Database", HeadingLevel.HEADING_2),
      codeBlock("kubectl apply -f k8s/mysql-deployment.yaml"),
      para("This creates the PersistentVolumeClaim, MySQL Deployment, and MySQL Service."),

      heading("Step 3: Apply ConfigMap", HeadingLevel.HEADING_2),
      codeBlock("kubectl apply -f k8s/configmap.yaml"),

      heading("Step 4: Apply Secret", HeadingLevel.HEADING_2),
      codeBlock("kubectl apply -f k8s/secret.yaml"),

      heading("Step 5: Deploy Application", HeadingLevel.HEADING_2),
      codeBlock("kubectl apply -f k8s/deployment.yaml"),
      para("This creates 2 replicas of the inventory-app pods."),

      heading("Step 6: Create Service", HeadingLevel.HEADING_2),
      codeBlock("kubectl apply -f k8s/service.yaml"),
      para("This exposes the application on NodePort 30080."),

      heading("Step 7: Verify Deployment", HeadingLevel.HEADING_2),
      codeBlock("kubectl get pods"),
      codeBlock("kubectl get services"),
      codeBlock("kubectl get deployments"),
      codeBlock("kubectl get replicasets"),

      heading("Step 8: Access Application", HeadingLevel.HEADING_2),
      codeBlock("kubectl port-forward service/inventory-service 8080:80"),
      para("Application accessible at: http://localhost:8080"),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 9. COMMAND OUTPUTS (Screenshots section) =====
      heading("9. Screenshots & Command Outputs"),

      heading("9.1 kubectl get pods", HeadingLevel.HEADING_2),
      codeBlock("NAME                           READY   STATUS    RESTARTS   AGE"),
      codeBlock("inventory-app-678846fb-dwvf5   1/1     Running   0          34m"),
      codeBlock("inventory-app-678846fb-qxqxs   1/1     Running   0          34m"),
      codeBlock("mysql-5fbdf79d8-8vv22          1/1     Running   0          38m"),

      heading("9.2 kubectl get services", HeadingLevel.HEADING_2),
      codeBlock("NAME                TYPE        CLUSTER-IP      PORT(S)        AGE"),
      codeBlock("inventory-service   NodePort    10.96.189.136   80:30080/TCP   38m"),
      codeBlock("mysql-service       ClusterIP   10.96.227.229   3306/TCP       38m"),

      heading("9.3 kubectl get deployments", HeadingLevel.HEADING_2),
      codeBlock("NAME            READY   UP-TO-DATE   AVAILABLE   AGE"),
      codeBlock("inventory-app   2/2     2            2           38m"),
      codeBlock("mysql           1/1     1            1           38m"),

      heading("9.4 kubectl get replicasets", HeadingLevel.HEADING_2),
      codeBlock("NAME                       DESIRED   CURRENT   READY   AGE"),
      codeBlock("inventory-app-678846fb     2         2         2       34m"),
      codeBlock("mysql-5fbdf79d8            1         1         1       38m"),

      heading("9.5 kubectl describe pod (App Pod)", HeadingLevel.HEADING_2),
      codeBlock("Name:         inventory-app-678846fb-dwvf5"),
      codeBlock("Status:       Running"),
      codeBlock("IP:           10.244.0.10"),
      codeBlock("Image:        inventory-management:latest"),
      codeBlock("Port:         3000/TCP"),
      codeBlock("Limits:       cpu=500m, memory=256Mi"),
      codeBlock("Requests:     cpu=100m, memory=128Mi"),
      codeBlock("Liveness:     http-get :3000/ delay=15s"),
      codeBlock("Readiness:    http-get :3000/ delay=10s"),
      codeBlock("Controlled By: ReplicaSet/inventory-app-678846fb"),

      heading("9.6 kubectl describe pod (MySQL Pod)", HeadingLevel.HEADING_2),
      codeBlock("Name:         mysql-5fbdf79d8-8vv22"),
      codeBlock("Status:       Running"),
      codeBlock("IP:           10.244.0.8"),
      codeBlock("Image:        mysql:8.0"),
      codeBlock("Port:         3306/TCP"),
      codeBlock("Volume:       mysql-pvc (PersistentVolumeClaim)"),
      codeBlock("Controlled By: ReplicaSet/mysql-5fbdf79d8"),

      heading("9.7 Docker Images", HeadingLevel.HEADING_2),
      codeBlock("inventory-management:latest    202 MB"),
      codeBlock("mysql:8.0                      234 MB"),

      heading("9.8 kubectl get configmap", HeadingLevel.HEADING_2),
      codeBlock("NAME               DATA   AGE"),
      codeBlock("inventory-config   4      38m"),

      heading("9.9 kubectl get secrets", HeadingLevel.HEADING_2),
      codeBlock("NAME               TYPE     DATA   AGE"),
      codeBlock("inventory-secret   Opaque   3      38m"),

      heading("9.10 kubectl get pvc", HeadingLevel.HEADING_2),
      codeBlock("NAME        STATUS   CAPACITY   ACCESS MODES   STORAGECLASS"),
      codeBlock("mysql-pvc   Bound    1Gi        RWO            standard"),

      new Paragraph({ children: [new PageBreak()] }),

      // ===== 10. CHALLENGES =====
      heading("10. Challenges Faced"),

      heading("Challenge 1: MySQL Pod Startup Delay", HeadingLevel.HEADING_2),
      para("Problem: The MySQL Docker image (500MB+) took significant time to pull from Docker Hub. During this time, the application pods attempted to connect to MySQL and failed, entering CrashLoopBackOff state."),
      para("Solution: After the MySQL pod became ready, we performed a rolling restart of the application deployment using:"),
      codeBlock("kubectl rollout restart deployment inventory-app"),
      para("This caused Kubernetes to create new pods that successfully connected to the now-running MySQL service."),

      heading("Challenge 2: Kubernetes Context Configuration", HeadingLevel.HEADING_2),
      para("Problem: After enabling Kubernetes in Docker Desktop, the kubectl context was not automatically configured, resulting in connection refused errors."),
      para("Solution: Docker Desktop required a restart to properly configure the Kubernetes context. After restart, the docker-desktop context became available and kubectl commands worked correctly."),

      heading("Challenge 3: Port Conflicts for Database Access", HeadingLevel.HEADING_2),
      para("Problem: To access MySQL from MySQL Workbench on the host machine, a port-forward was needed. Using port 3306 could conflict with any locally installed MySQL instance."),
      para("Solution: Used port 3307 for the port-forward to avoid conflicts:"),
      codeBlock("kubectl port-forward service/mysql-service 3307:3306"),

      // ===== 11. CONCLUSION =====
      heading("11. Conclusion"),
      para("This project successfully demonstrates the complete lifecycle of deploying a dynamic web application on a Kubernetes environment. The StockWise Inventory Management System was developed using Node.js, Express, and MySQL, then containerized using Docker, and deployed on Kubernetes with proper configuration management."),
      para("Key accomplishments include:"),
      bullet("Developed a fully functional dynamic web application with user authentication and CRUD operations"),
      bullet("Created an optimized Docker image (202MB) using Alpine-based Node.js"),
      bullet("Deployed on Kubernetes with 2 application replicas for high availability"),
      bullet("Configured Kubernetes Services (NodePort and ClusterIP) for network access"),
      bullet("Implemented ConfigMaps and Secrets for secure configuration management"),
      bullet("Used PersistentVolumeClaim for durable database storage"),
      bullet("Verified database connectivity through MySQL Workbench"),
      para(""),
      para("The project demonstrates practical understanding of cloud-native application development, containerization, and Kubernetes orchestration — essential skills for modern cloud computing."),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("D:\\cloud project\\Project_Report_StockWise.docx", buffer);
  console.log("Report generated: Project_Report_StockWise.docx");
});
