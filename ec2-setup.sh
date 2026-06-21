#!/bin/bash
# ============================================
# Nexus Inventory - EC2 Setup Script
# Run this on EC2 after SSH login
# ============================================

# Step 1: Update system
sudo yum update -y

# Step 2: Install Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ec2-user

# Step 3: Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Step 4: Create project directory
mkdir -p ~/nexus-inventory
cd ~/nexus-inventory

echo "============================================"
echo "  Docker & Docker Compose installed!"
echo "  Now upload your project files here."
echo "  Then run: docker-compose up -d"
echo "============================================"
