const { createCanvas } = require('canvas');
const fs = require('fs');

const W = 1440, H = 960;
const c = createCanvas(W, H);
const x = c.getContext('2d');

function rr(a, b, w, h, r, f, s, l) {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
  if (f) { x.fillStyle = f; x.fill(); }
  if (s) { x.strokeStyle = s; x.lineWidth = l || 2; x.stroke(); }
}

function t(s, a, b, sz, col, wt, al) {
  x.font = (wt || '400') + ' ' + sz + 'px Arial';
  x.fillStyle = col || '#e2e0f0';
  x.textAlign = al || 'center';
  x.fillText(s, a, b);
}

function ar(a, b, c2, d, col, ds) {
  x.beginPath();
  x.strokeStyle = col || '#888';
  x.lineWidth = 2.5;
  if (ds) x.setLineDash(ds); else x.setLineDash([]);
  x.moveTo(a, b);
  x.lineTo(c2, d);
  x.stroke();
  x.setLineDash([]);
  const an = Math.atan2(d - b, c2 - a);
  x.beginPath();
  x.fillStyle = col || '#888';
  x.moveTo(c2, d);
  x.lineTo(c2 - 12 * Math.cos(an - 0.4), d - 12 * Math.sin(an - 0.4));
  x.lineTo(c2 - 12 * Math.cos(an + 0.4), d - 12 * Math.sin(an + 0.4));
  x.closePath();
  x.fill();
}

// Background
x.fillStyle = '#ffffff';
x.fillRect(0, 0, W, H);

// Title
t('Nexus Inventory - System Architecture Diagram', 720, 45, 28, '#1e1b4b', '700');

// User/Browser
rr(560, 70, 320, 80, 40, 'rgba(124,58,237,0.08)', '#7c3aed', 2.5);
t('User Browser', 720, 110, 20, '#1e1b4b', '600');
t('localhost:8080', 720, 138, 14, '#7c3aed', '500');

// Arrow Browser -> Service
ar(720, 150, 720, 210, '#7c3aed');

// Kubernetes Cluster Box
x.setLineDash([10, 6]);
x.strokeStyle = '#cbd5e1';
x.lineWidth = 2.5;
x.beginPath();
x.roundRect(60, 220, 1320, 680, 16);
x.stroke();
x.setLineDash([]);
t('KUBERNETES CLUSTER (Docker Desktop)', 200, 252, 16, '#64748b', '600', 'left');

// NodePort Service
rr(470, 270, 500, 70, 12, 'rgba(124,58,237,0.06)', '#7c3aed', 2);
t('inventory-service (NodePort)', 720, 302, 18, '#7c3aed', '600');
t('Port 80 > Target 3000 | NodePort: 30080', 720, 326, 13, '#64748b', '500');

// Arrows Service -> Pods
ar(600, 340, 350, 410, '#888');
ar(840, 340, 1090, 410, '#888');

// Deployment Box (App)
x.setLineDash([8, 5]);
x.strokeStyle = '#059669';
x.lineWidth = 2;
x.beginPath();
x.roundRect(120, 390, 600, 200, 12);
x.stroke();
x.setLineDash([]);
t('Deployment: inventory-app (replicas: 2)', 200, 418, 14, '#059669', '600', 'left');

// Pod 1
rr(150, 435, 240, 130, 12, 'rgba(5,150,105,0.06)', '#059669', 2);
t('Pod 1', 270, 468, 16, '#059669', '700');
t('inventory-app', 270, 492, 13, '#475569', '500');
t('Node.js :3000', 270, 512, 13, '#475569', '500');
t('app=inventory-app', 270, 535, 11, '#059669', '600');
t('tier=frontend', 270, 550, 11, '#059669', '500');

// Pod 2
rr(450, 435, 240, 130, 12, 'rgba(5,150,105,0.06)', '#059669', 2);
t('Pod 2', 570, 468, 16, '#059669', '700');
t('inventory-app', 570, 492, 13, '#475569', '500');
t('Node.js :3000', 570, 512, 13, '#475569', '500');
t('app=inventory-app', 570, 535, 11, '#059669', '600');
t('tier=frontend', 570, 550, 11, '#059669', '500');

// ClusterIP Service
rr(830, 410, 420, 60, 12, 'rgba(8,145,178,0.06)', '#0891b2', 2);
t('mysql-service (ClusterIP)', 1040, 438, 16, '#0891b2', '600');
t('Port 3306 (internal only)', 1040, 460, 12, '#64748b', '500');

// Arrow ClusterIP -> MySQL Pod
ar(1040, 470, 1040, 510, '#888');

// MySQL Deployment Box
x.setLineDash([8, 5]);
x.strokeStyle = '#ea580c';
x.lineWidth = 2;
x.beginPath();
x.roundRect(830, 505, 420, 140, 12);
x.stroke();
x.setLineDash([]);
t('Deployment: mysql (replicas: 1)', 870, 530, 14, '#ea580c', '600', 'left');

// MySQL Pod
rr(870, 545, 340, 80, 12, 'rgba(234,88,12,0.06)', '#ea580c', 2);
t('MySQL Pod', 1040, 575, 16, '#ea580c', '700');
t('mysql:8.0 | Port 3306', 1040, 598, 13, '#475569', '500');
t('app=mysql, tier=database', 1040, 618, 11, '#ea580c', '600');

// Arrows Pods -> MySQL Service (dashed)
ar(390, 520, 828, 440, '#888', [6, 4]);
ar(690, 520, 828, 440, '#888', [6, 4]);

// ConfigMap
rr(120, 640, 250, 90, 12, 'rgba(124,58,237,0.05)', '#7c3aed', 2);
t('ConfigMap', 245, 672, 16, '#7c3aed', '700');
t('DB_HOST: mysql-service', 245, 695, 12, '#475569', '500');
t('DB_PORT | DB_NAME | PORT', 245, 714, 11, '#475569', '500');

// Secret
rr(410, 640, 250, 90, 12, 'rgba(124,58,237,0.05)', '#7c3aed', 2);
t('Secret', 535, 672, 16, '#7c3aed', '700');
t('DB_USER | DB_PASSWORD', 535, 695, 12, '#475569', '500');
t('SESSION_SECRET (base64)', 535, 714, 11, '#475569', '500');

// PVC
rr(1050, 690, 230, 90, 12, 'rgba(234,88,12,0.05)', '#ea580c', 2);
t('PVC (mysql-pvc)', 1165, 722, 16, '#ea580c', '700');
t('1Gi Storage | RWO', 1165, 745, 12, '#475569', '500');
t('/var/lib/mysql', 1165, 764, 11, '#475569', '500');

// Arrow PVC -> MySQL
ar(1120, 690, 1060, 627, '#ea580c');

// Dotted arrows Config/Secret -> Pods
ar(245, 640, 270, 568, '#7c3aed', [5, 3]);
ar(535, 640, 570, 568, '#7c3aed', [5, 3]);

// Docker Image Box
rr(120, 770, 540, 45, 10, '#f8fafc', '#cbd5e1', 1.5);
t('Docker Images: inventory-management:latest (202MB) | mysql:8.0 (234MB)', 390, 800, 13, '#475569', '500');

// Legend
rr(120, 845, 1200, 55, 10, '#f8fafc', '#cbd5e1', 1);
t('Legend:', 170, 878, 13, '#1e1b4b', '700', 'left');

x.fillStyle = 'rgba(124,58,237,0.15)'; x.fillRect(240, 866, 20, 14); x.strokeStyle='#7c3aed'; x.lineWidth=1; x.strokeRect(240, 866, 20, 14);
t('Service/Config', 310, 878, 12, '#7c3aed', '500', 'left');

x.fillStyle = 'rgba(5,150,105,0.15)'; x.fillRect(450, 866, 20, 14); x.strokeStyle='#059669'; x.lineWidth=1; x.strokeRect(450, 866, 20, 14);
t('App Pods', 510, 878, 12, '#059669', '500', 'left');

x.fillStyle = 'rgba(234,88,12,0.15)'; x.fillRect(620, 866, 20, 14); x.strokeStyle='#ea580c'; x.lineWidth=1; x.strokeRect(620, 866, 20, 14);
t('Database', 680, 878, 12, '#ea580c', '500', 'left');

x.fillStyle = 'rgba(124,58,237,0.08)'; x.fillRect(790, 866, 20, 14); x.strokeStyle='#7c3aed'; x.lineWidth=1; x.strokeRect(790, 866, 20, 14);
t('Config/Storage', 860, 878, 12, '#7c3aed', '500', 'left');

// Save
const buf = c.toBuffer('image/png');
fs.writeFileSync('D:\\cloud project\\Nexus_Inventory_Architecture.png', buf);
console.log('Diagram saved: Nexus_Inventory_Architecture.png');
