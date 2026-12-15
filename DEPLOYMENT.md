# Production Deployment Guide

Panduan lengkap untuk deploy REST API Catering UMKM ke production.

## 🚀 Pre-Deployment Checklist

### Security
- [ ] Change `JWT_SECRET` to strong random string
- [ ] Change `DB_PASSWORD` to strong password
- [ ] Update CORS to only allow frontend domain
- [ ] Remove all console.log for debugging
- [ ] Set `NODE_ENV=production`
- [ ] Update `.env` with production values
- [ ] Verify all environment variables are set
- [ ] Backup database before deployment

### Database
- [ ] Database created and properly configured
- [ ] Tables auto-created on first run
- [ ] Admin user created
- [ ] Backups scheduled
- [ ] Connection pool configured for production load

### Code Quality
- [ ] All error handling implemented
- [ ] Logging properly configured
- [ ] Rate limiting configured
- [ ] File upload validation working
- [ ] Transaction handling tested
- [ ] Soft delete working correctly

### Performance
- [ ] Database indexes created
- [ ] Connection pool tuned
- [ ] GZIP compression enabled (via helmet)
- [ ] Static files served efficiently
- [ ] API response times acceptable

### Testing
- [ ] All endpoints tested
- [ ] Error scenarios tested
- [ ] Load testing passed
- [ ] Payment flow tested
- [ ] Admin functions tested
- [ ] User authentication tested

---

## 🖥️ Deployment Options

### Option 1: Traditional VPS/Server (Ubuntu/Debian)

#### 1. Server Setup

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Node.js 16+
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### 2. Create App User

```bash
# Create dedicated app user
sudo useradd -m -s /bin/bash catering
sudo su - catering
```

#### 3. Clone & Setup Application

```bash
# Navigate to app directory
cd /var/www

# Clone repository (or copy files)
git clone <your-repo-url> catering-api
cd catering-api

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit with production values
```

#### 4. Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/catering-api
```

```nginx
upstream catering_api {
    server localhost:3000;
}

server {
    listen 80;
    server_name api.catering-umkm.com;  # Change to your domain

    client_max_body_size 10M;

    location / {
        proxy_pass http://catering_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_request_buffering off;
        proxy_buffering off;
    }

    # SSL configuration (after enabling HTTPS)
    # listen 443 ssl;
    # ssl_certificate /path/to/cert;
    # ssl_certificate_key /path/to/key;
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/catering-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Setup PM2

```bash
# From app directory
pm2 start src/app.js --name "catering-api" --instances 2 --exec-mode cluster

# Save PM2 config
pm2 save
pm2 startup

# View logs
pm2 logs catering-api
```

#### 6. Enable HTTPS (SSL)

Using Let's Encrypt:

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d api.catering-umkm.com

# Auto-renew
sudo systemctl enable certbot.timer
```

Update Nginx config to use SSL:

```nginx
listen 443 ssl http2;
ssl_certificate /etc/letsencrypt/live/api.catering-umkm.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/api.catering-umkm.com/privkey.pem;

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.catering-umkm.com;
    return 301 https://$server_name$request_uri;
}
```

---

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
# Dockerfile
FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application
COPY src ./src
COPY .env ./.env

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "src/app.js"]
```

#### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: catering_db
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    volumes:
      - db_data:/var/lib/mysql
    ports:
      - "3306:3306"
    networks:
      - catering_network

  api:
    build: .
    container_name: catering_api
    environment:
      DB_HOST: mysql
      DB_NAME: ${DB_NAME}
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      PORT: 3000
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      - mysql
    networks:
      - catering_network
    restart: unless-stopped
    volumes:
      - ./uploads:/app/uploads

volumes:
  db_data:

networks:
  catering_network:
```

#### 3. Build & Run

```bash
# Build image
docker-compose build

# Run containers
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop
docker-compose down
```

---

### Option 3: Cloud Platforms

#### Heroku

```bash
# Install Heroku CLI
curl https://cli.heroku.com/install.sh | sh

# Login
heroku login

# Create app
heroku create catering-api

# Add database (Heroku Postgres or remote MySQL)
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your-secret-key
heroku config:set DB_HOST=your-db-host

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Railway.app

1. Connect GitHub repo
2. Add MySQL service
3. Set environment variables
4. Deploy

#### AWS EC2 + RDS

1. Launch EC2 instance (Ubuntu 20.04)
2. Create RDS MySQL instance
3. Follow Traditional VPS setup steps above
4. Update security groups for networking

---

## 📊 Monitoring & Logging

### Application Logging

```bash
# View PM2 logs
pm2 logs catering-api

# View specific log
pm2 logs catering-api --lines 100

# Save logs
pm2 logs catering-api > app.log
```

### Database Monitoring

```sql
-- Check current connections
SELECT COUNT(*) as connections FROM INFORMATION_SCHEMA.PROCESSLIST;

-- Check query performance
SELECT * FROM mysql.slow_log;

-- Check table sizes
SELECT table_name, 
       ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.tables 
WHERE table_schema = 'catering_umkm'
ORDER BY (data_length + index_length) DESC;
```

### Monitoring Tools

```bash
# Install Node.js monitoring tools
npm install -g clinic

# Run clinic
clinic doctor -- node src/app.js
```

---

## 🔄 Backup & Recovery

### Automated Database Backup

```bash
#!/bin/bash
# backup_db.sh

BACKUP_DIR="/var/backups/catering"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/catering_umkm_$DATE.sql"

mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u ${DB_USER} -p${DB_PASSWORD} ${DB_NAME} > $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Keep only last 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

# Upload to cloud storage (optional)
# aws s3 cp $BACKUP_FILE.gz s3://backup-bucket/
```

Setup cron job:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /path/to/backup_db.sh
```

### Restore from Backup

```bash
# Decompress
gunzip catering_umkm_backup.sql.gz

# Restore
mysql -u root -p catering_umkm < catering_umkm_backup.sql
```

---

## 🔐 Security Hardening

### Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### Application Security

1. **Set strong JWT_SECRET**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

2. **Update CORS**:
```javascript
const cors = require('cors');
const corsOptions = {
  origin: ['https://catering-umkm.com', 'https://app.catering-umkm.com'],
  credentials: true,
};
app.use(cors(corsOptions));
```

3. **Set rate limiting higher in production**:
```javascript
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  skipSuccessfulRequests: true,
});
```

4. **Enable HTTPS only**:
```javascript
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

---

## 🧪 Performance Tuning

### Database Optimization

```sql
-- Optimize tables
OPTIMIZE TABLE users;
OPTIMIZE TABLE pesanan;
OPTIMIZE TABLE menu_harian;

-- Rebuild indexes
REPAIR TABLE users;
```

### Node.js Optimization

```bash
# Increase file descriptors
ulimit -n 65536

# Add to ~/.bashrc
echo "ulimit -n 65536" >> ~/.bashrc
```

### Connection Pool Tuning

In `src/config/db.js`:

```javascript
const pool = mysql.createPool({
  connectionLimit: 20,  // Increase for production
  waitForConnections: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});
```

---

## 📈 Scaling

### Horizontal Scaling

```bash
# Run multiple instances with PM2
pm2 start src/app.js -i 4 --name catering-api  # 4 instances

# With load balancer in front (Nginx handles this)
```

### Redis Caching

```bash
# Install Redis
sudo apt install -y redis-server

# Use Redis for session/caching
npm install redis
```

### Database Sharding

For large scale:
- Implement read replicas
- Use database sharding by user_id
- Implement caching layer (Redis)

---

## 🚨 Troubleshooting Production Issues

### High CPU Usage

```bash
# Check process
pm2 status
pm2 monit

# Profile with clinic
clinic doctor -- node src/app.js
```

### High Memory Usage

```bash
# Enable heap dumps
NODE_OPTIONS=--max-old-space-size=2048 node src/app.js

# Analyze heap
pm2 heap-dump catering-api
```

### Database Connection Issues

```bash
# Check connections
mysql -e "SHOW PROCESSLIST;"

# Increase max_connections in MySQL config
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf

# Change
max_connections = 1000

# Restart
sudo systemctl restart mysql
```

### Slow Queries

```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Check slow queries
SELECT * FROM mysql.slow_log;
```

---

## 📋 Maintenance Checklist

### Daily
- [ ] Check error logs
- [ ] Monitor CPU/Memory usage
- [ ] Check database connectivity

### Weekly
- [ ] Review application logs
- [ ] Check disk space
- [ ] Verify backups

### Monthly
- [ ] Update packages (npm audit, npm update)
- [ ] Review security logs
- [ ] Optimize database
- [ ] Check SSL certificate expiry

### Quarterly
- [ ] Load testing
- [ ] Security audit
- [ ] Disaster recovery drill
- [ ] Update dependencies

---

## 🎯 Success Criteria

Your API is production-ready when:

- ✅ 99.5% uptime achieved
- ✅ Response time < 500ms for 95% requests
- ✅ Can handle 1000 concurrent users
- ✅ Database backups automated
- ✅ SSL/HTTPS enabled
- ✅ Security headers configured
- ✅ Logging & monitoring enabled
- ✅ Rate limiting working
- ✅ Admin panel functional
- ✅ Error handling comprehensive

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready
