# AI Automation Consultant - Deployment & Configuration Guide

## 🚀 Overview

This guide covers production deployment, configuration, monitoring, and maintenance of the AI Automation Consultant system. The system is designed for high availability, scalability, and security in enterprise environments.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Architecture                   │
├─────────────────────────────────────────────────────────────┤
│  Load Balancer (nginx/HAProxy)                             │
│  ├── Enhanced Tools Bridge (Port 8080)                     │
│  ├── Enhanced MCP Server (stdio/unix socket)               │
│  └── Health Check Endpoint                                 │
├─────────────────────────────────────────────────────────────┤
│  Data Layer                                                 │
│  ├── Context Storage (File System/Database)                │
│  ├── Knowledge Base (ChromaDB/Vector Store)                │
│  ├── Session Management (Redis/Memory)                     │
│  └── Audit Logs (Structured Logging)                      │
├─────────────────────────────────────────────────────────────┤
│  External Integrations                                      │
│  ├── SIM.ai API                                           │
│  ├── Platform APIs (n8n, Zapier, etc.)                   │
│  └── Monitoring & Alerting                                │
└─────────────────────────────────────────────────────────────┘
```

## 📋 Prerequisites

### System Requirements

**Minimum Requirements:**
- CPU: 2 cores, 2.4 GHz
- RAM: 4 GB
- Storage: 20 GB SSD
- Network: 100 Mbps
- OS: Ubuntu 20.04+, CentOS 8+, or Windows Server 2019+

**Recommended for Production:**
- CPU: 4+ cores, 3.0 GHz
- RAM: 8+ GB
- Storage: 50+ GB SSD with backup
- Network: 1 Gbps
- OS: Ubuntu 22.04 LTS

### Software Dependencies

```bash
# Node.js (v18 or higher)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PM2 for process management
npm install -g pm2

# nginx for reverse proxy (optional)
sudo apt-get install nginx

# Redis for session management (optional)
sudo apt-get install redis-server
```

## 🔧 Installation Methods

### Method 1: Docker Deployment (Recommended)

#### 1. Create Docker Configuration

**Dockerfile:**
```dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create data directories
RUN mkdir -p /app/data/context /app/data/knowledge /app/uploads

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# Start application
CMD ["npm", "start"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  automation-consultant:
    build: .
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - SIM_API_URL=${SIM_API_URL}
      - SIM_API_KEY=${SIM_API_KEY}
      - CONSULTANT_DATA_DIR=/app/data
      - BRIDGE_PORT=8080
      - LOG_LEVEL=info
    volumes:
      - ./data:/app/data
      - ./logs:/app/logs
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    command: redis-server --appendonly yes

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - automation-consultant
    restart: unless-stopped

volumes:
  redis_data:
```

#### 2. Deploy with Docker Compose

```bash
# Clone repository
git clone <repository-url>
cd ai-automation-consultant

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Create necessary directories
mkdir -p data/context data/knowledge logs ssl

# Build and start services
docker-compose up -d

# Check status
docker-compose ps
docker-compose logs -f automation-consultant
```

### Method 2: Direct Installation

#### 1. System Setup

```bash
# Create application user
sudo useradd -r -s /bin/false automation-consultant
sudo mkdir -p /opt/automation-consultant
sudo chown automation-consultant:automation-consultant /opt/automation-consultant

# Clone and setup application
cd /opt/automation-consultant
git clone <repository-url> .
npm ci --only=production
npm run build

# Create data directories
mkdir -p data/context data/knowledge logs uploads
chown -R automation-consultant:automation-consultant data logs uploads
```

#### 2. Environment Configuration

**Production .env file:**
```env
# Environment
NODE_ENV=production

# SIM.ai Configuration
SIM_API_URL=https://api.sim.ai
SIM_API_KEY=your_production_api_key_here

# Server Configuration
BRIDGE_PORT=8080
HOST=0.0.0.0

# Data Storage
CONSULTANT_DATA_DIR=/opt/automation-consultant/data
UPLOAD_DIR=/opt/automation-consultant/uploads

# Logging
LOG_LEVEL=info
LOG_FILE=/opt/automation-consultant/logs/application.log
AUDIT_LOG_FILE=/opt/automation-consultant/logs/audit.log

# Performance
CONSULTANT_ANALYSIS_TIMEOUT=300000
CONSULTANT_TRANSFORMATION_TIMEOUT=600000
CONSULTANT_MAX_FILE_SIZE=10485760
CONSULTANT_KNOWLEDGE_CACHE_SIZE=1000

# Security
CONSULTANT_SESSION_RETENTION_DAYS=30
CONSULTANT_ENABLE_AUDIT_LOG=true
CONSULTANT_MASK_SENSITIVE_DATA=true

# Optional: Redis for session management
REDIS_URL=redis://localhost:6379
REDIS_SESSION_PREFIX=automation_consultant:

# Optional: Database for persistent storage
DATABASE_URL=postgresql://user:password@localhost:5432/automation_consultant

# Monitoring
CONSULTANT_ENABLE_METRICS=true
METRICS_PORT=9090
HEALTH_CHECK_INTERVAL=30000
```

#### 3. Process Management with PM2

**ecosystem.config.js:**
```javascript
module.exports = {
  apps: [{
    name: 'automation-consultant',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 8080
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=2048',
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'data'],
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
```

**Start with PM2:**
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
# Follow the instructions provided by PM2

# Monitor application
pm2 status
pm2 logs automation-consultant
pm2 monit
```

## 🔒 Security Configuration

### 1. SSL/TLS Setup

**nginx SSL configuration:**
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:8080/health;
        access_log off;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

### 2. Firewall Configuration

```bash
# Ubuntu/Debian with ufw
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw deny 8080/tcp  # Block direct access to application
sudo ufw enable

# CentOS/RHEL with firewalld
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 3. API Key Management

**Using environment variables:**
```bash
# Create secure environment file
sudo touch /etc/automation-consultant/env
sudo chmod 600 /etc/automation-consultant/env
sudo chown automation-consultant:automation-consultant /etc/automation-consultant/env

# Add to env file
echo "SIM_API_KEY=your_secure_api_key" >> /etc/automation-consultant/env
echo "ENCRYPTION_KEY=$(openssl rand -base64 32)" >> /etc/automation-consultant/env
```

**Using HashiCorp Vault (Advanced):**
```bash
# Install Vault
curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo apt-key add -
sudo apt-add-repository "deb [arch=amd64] https://apt.releases.hashicorp.com $(lsb_release -cs) main"
sudo apt-get update && sudo apt-get install vault

# Configure Vault for secrets management
vault kv put secret/automation-consultant \
  sim_api_key="your_api_key" \
  encryption_key="your_encryption_key"
```

## 📊 Monitoring & Observability

### 1. Application Monitoring

**Health Check Endpoint:**
```bash
# Basic health check
curl -f http://localhost:8080/health

# Detailed health with metrics
curl http://localhost:8080/health?detailed=true
```

**Custom Health Check Script:**
```bash
#!/bin/bash
# /opt/automation-consultant/scripts/health-check.sh

HEALTH_URL="http://localhost:8080/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy (HTTP $RESPONSE)"
    exit 1
fi
```

### 2. Logging Configuration

**Structured Logging Setup:**
```javascript
// src/utils/logger.ts enhancement for production
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'automation-consultant' },
  transports: [
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log',
      maxsize: 10485760,
      maxFiles: 10
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

**Log Rotation with logrotate:**
```bash
# /etc/logrotate.d/automation-consultant
/opt/automation-consultant/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 automation-consultant automation-consultant
    postrotate
        pm2 reload automation-consultant
    endscript
}
```

### 3. Metrics Collection

**Prometheus Integration:**
```javascript
// src/monitoring/metrics.ts
import prometheus from 'prom-client';

// Create metrics
const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

const analysisCounter = new prometheus.Counter({
  name: 'automation_analysis_total',
  help: 'Total number of workflow analyses performed',
  labelNames: ['type', 'platform', 'status']
});

const transformationCounter = new prometheus.Counter({
  name: 'automation_transformation_total',
  help: 'Total number of workflow transformations performed',
  labelNames: ['source_platform', 'target_platform', 'status']
});

// Export metrics endpoint
app.get('/metrics', (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.end(prometheus.register.metrics());
});
```

### 4. Alerting Setup

**Prometheus Alerting Rules:**
```yaml
# alerts.yml
groups:
- name: automation-consultant
  rules:
  - alert: ServiceDown
    expr: up{job="automation-consultant"} == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Automation Consultant service is down"
      
  - alert: HighErrorRate
    expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
    for: 2m
    labels:
      severity: warning
    annotations:
      summary: "High error rate detected"
      
  - alert: HighMemoryUsage
    expr: process_resident_memory_bytes > 1073741824  # 1GB
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High memory usage detected"
```

## 🔄 Backup & Recovery

### 1. Data Backup Strategy

**Backup Script:**
```bash
#!/bin/bash
# /opt/automation-consultant/scripts/backup.sh

BACKUP_DIR="/backup/automation-consultant"
DATA_DIR="/opt/automation-consultant/data"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR/$DATE

# Backup context data
tar -czf $BACKUP_DIR/$DATE/context_data.tar.gz -C $DATA_DIR context/

# Backup knowledge base
tar -czf $BACKUP_DIR/$DATE/knowledge_data.tar.gz -C $DATA_DIR knowledge/

# Backup configuration
cp /opt/automation-consultant/.env $BACKUP_DIR/$DATE/

# Backup logs (last 7 days)
find /opt/automation-consultant/logs -name "*.log" -mtime -7 -exec cp {} $BACKUP_DIR/$DATE/ \;

# Clean old backups (keep 30 days)
find $BACKUP_DIR -type d -mtime +30 -exec rm -rf {} \;

echo "Backup completed: $BACKUP_DIR/$DATE"
```

**Automated Backup with Cron:**
```bash
# Add to crontab
0 2 * * * /opt/automation-consultant/scripts/backup.sh >> /var/log/automation-consultant-backup.log 2>&1
```

### 2. Recovery Procedures

**Recovery Script:**
```bash
#!/bin/bash
# /opt/automation-consultant/scripts/restore.sh

BACKUP_DATE=$1
BACKUP_DIR="/backup/automation-consultant/$BACKUP_DATE"
DATA_DIR="/opt/automation-consultant/data"

if [ -z "$BACKUP_DATE" ]; then
    echo "Usage: $0 <backup_date>"
    echo "Available backups:"
    ls -1 /backup/automation-consultant/
    exit 1
fi

# Stop service
pm2 stop automation-consultant

# Restore data
tar -xzf $BACKUP_DIR/context_data.tar.gz -C $DATA_DIR
tar -xzf $BACKUP_DIR/knowledge_data.tar.gz -C $DATA_DIR

# Restore configuration
cp $BACKUP_DIR/.env /opt/automation-consultant/

# Set permissions
chown -R automation-consultant:automation-consultant $DATA_DIR

# Start service
pm2 start automation-consultant

echo "Recovery completed from backup: $BACKUP_DATE"
```

## 🚀 Performance Optimization

### 1. Application Tuning

**Node.js Optimization:**
```javascript
// src/config/performance.ts
export const performanceConfig = {
  // Memory management
  maxOldSpaceSize: process.env.NODE_MAX_OLD_SPACE_SIZE || '2048',
  
  // Cluster configuration
  clusterWorkers: process.env.CLUSTER_WORKERS || require('os').cpus().length,
  
  // Request timeouts
  analysisTimeout: parseInt(process.env.CONSULTANT_ANALYSIS_TIMEOUT) || 300000,
  transformationTimeout: parseInt(process.env.CONSULTANT_TRANSFORMATION_TIMEOUT) || 600000,
  
  // Cache configuration
  knowledgeCacheSize: parseInt(process.env.CONSULTANT_KNOWLEDGE_CACHE_SIZE) || 1000,
  sessionCacheTTL: parseInt(process.env.SESSION_CACHE_TTL) || 3600,
  
  // File processing limits
  maxFileSize: parseInt(process.env.CONSULTANT_MAX_FILE_SIZE) || 10485760,
  maxConcurrentAnalyses: parseInt(process.env.MAX_CONCURRENT_ANALYSES) || 5
};
```

### 2. Database Optimization

**ChromaDB Configuration:**
```python
# chroma_config.py
import chromadb
from chromadb.config import Settings

# Production ChromaDB settings
client = chromadb.Client(Settings(
    chroma_db_impl="duckdb+parquet",
    persist_directory="/opt/automation-consultant/data/knowledge",
    chroma_server_host="localhost",
    chroma_server_http_port="8000",
    allow_reset=False,
    anonymized_telemetry=False
))
```

### 3. Caching Strategy

**Redis Caching Implementation:**
```javascript
// src/cache/redis-cache.ts
import Redis from 'ioredis';

export class CacheManager {
  private redis: Redis;
  
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true
    });
  }
  
  async cacheAnalysisResult(key: string, result: any, ttl: number = 3600): Promise<void> {
    await this.redis.setex(`analysis:${key}`, ttl, JSON.stringify(result));
  }
  
  async getCachedAnalysis(key: string): Promise<any | null> {
    const cached = await this.redis.get(`analysis:${key}`);
    return cached ? JSON.parse(cached) : null;
  }
}
```

## 🔧 Maintenance Procedures

### 1. Regular Maintenance Tasks

**Weekly Maintenance Script:**
```bash
#!/bin/bash
# /opt/automation-consultant/scripts/weekly-maintenance.sh

echo "Starting weekly maintenance..."

# Clean old session data
find /opt/automation-consultant/data/context -name "*.json" -mtime +30 -delete

# Optimize knowledge base
curl -X POST http://localhost:8080/admin/optimize-knowledge-base

# Clean old logs
find /opt/automation-consultant/logs -name "*.log.*" -mtime +7 -delete

# Update knowledge base if needed
npm run knowledge:update

# Restart application to clear memory
pm2 restart automation-consultant

echo "Weekly maintenance completed"
```

### 2. Updates and Upgrades

**Update Procedure:**
```bash
#!/bin/bash
# /opt/automation-consultant/scripts/update.sh

# Backup current version
cp -r /opt/automation-consultant /opt/automation-consultant.backup.$(date +%Y%m%d)

# Stop service
pm2 stop automation-consultant

# Pull updates
cd /opt/automation-consultant
git pull origin main

# Install dependencies
npm ci --only=production

# Run migrations if needed
npm run migrate

# Build application
npm run build

# Start service
pm2 start automation-consultant

# Verify deployment
sleep 10
curl -f http://localhost:8080/health || {
    echo "Health check failed, rolling back..."
    pm2 stop automation-consultant
    rm -rf /opt/automation-consultant
    mv /opt/automation-consultant.backup.$(date +%Y%m%d) /opt/automation-consultant
    pm2 start automation-consultant
    exit 1
}

echo "Update completed successfully"
```

## 🚨 Troubleshooting

### Common Issues and Solutions

#### 1. Service Won't Start
```bash
# Check logs
pm2 logs automation-consultant

# Check port availability
netstat -tlnp | grep 8080

# Check permissions
ls -la /opt/automation-consultant/data

# Verify environment variables
pm2 env automation-consultant
```

#### 2. High Memory Usage
```bash
# Monitor memory usage
pm2 monit

# Check for memory leaks
node --inspect /opt/automation-consultant/dist/index.js

# Restart with memory limit
pm2 restart automation-consultant --max-memory-restart 1G
```

#### 3. Analysis Failures
```bash
# Check analysis logs
grep "analysis" /opt/automation-consultant/logs/combined.log

# Verify knowledge base
curl http://localhost:8080/knowledge/search -d '{"query":"test"}'

# Check file permissions
ls -la /opt/automation-consultant/data/knowledge
```

#### 4. Performance Issues
```bash
# Check system resources
htop
iostat -x 1

# Monitor application metrics
curl http://localhost:8080/metrics

# Check database performance
# For ChromaDB, check collection sizes and query performance
```

### Emergency Procedures

#### Service Recovery
```bash
#!/bin/bash
# Emergency recovery script

echo "Starting emergency recovery..."

# Stop all processes
pm2 stop all

# Kill any hanging processes
pkill -f "automation-consultant"

# Clear temporary files
rm -rf /tmp/automation-consultant-*

# Restore from latest backup
LATEST_BACKUP=$(ls -1t /backup/automation-consultant/ | head -1)
/opt/automation-consultant/scripts/restore.sh $LATEST_BACKUP

# Start service
pm2 start automation-consultant

echo "Emergency recovery completed"
```

## 📈 Scaling Considerations

### Horizontal Scaling

**Load Balancer Configuration:**
```nginx
upstream automation_consultant {
    least_conn;
    server 10.0.1.10:8080 max_fails=3 fail_timeout=30s;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=30s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=30s;
}

server {
    listen 80;
    
    location / {
        proxy_pass http://automation_consultant;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### Database Scaling

**Distributed ChromaDB Setup:**
```yaml
# docker-compose.distributed.yml
version: '3.8'

services:
  chroma-1:
    image: chromadb/chroma:latest
    ports:
      - "8001:8000"
    volumes:
      - chroma_data_1:/chroma/chroma
      
  chroma-2:
    image: chromadb/chroma:latest
    ports:
      - "8002:8000"
    volumes:
      - chroma_data_2:/chroma/chroma
```

This deployment guide provides comprehensive coverage of production deployment, security, monitoring, and maintenance procedures for the AI Automation Consultant system.