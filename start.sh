#!/bin/bash
# =====================================================
#  NEST GUEST HOUSE GMS — Quick Start Script
#  Run: chmod +x start.sh && ./start.sh
# =====================================================

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}🏨 Nest Guest House — Management System${NC}"
echo -e "${BLUE}   Branch 1 · Gulshan-e-Iqbal, Karachi${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check Node.js
if ! command -v node &>/dev/null; then
  echo -e "${RED}❌ Node.js not found. Please install from https://nodejs.org${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v)${NC}"

# Check MongoDB
if ! command -v mongod &>/dev/null; then
  echo -e "${YELLOW}⚠️  mongod not found locally — assuming MongoDB Atlas or remote.${NC}"
  echo -e "${YELLOW}   Make sure MONGODB_URI in backend/.env is set correctly.${NC}"
else
  echo -e "${GREEN}✅ MongoDB found${NC}"
fi

cd backend

# Install dependencies
echo ""
echo -e "${BLUE}📦 Installing dependencies...${NC}"
npm install --silent
echo -e "${GREEN}✅ Dependencies installed${NC}"

# Check .env
if [ ! -f .env ]; then
  echo -e "${YELLOW}⚠️  .env not found — creating from defaults${NC}"
  cat > .env << 'ENVEOF'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nest-gms
JWT_SECRET=nest_gms_change_this_in_production_2025
JWT_EXPIRES_IN=7d
NODE_ENV=development
ENVEOF
fi
echo -e "${GREEN}✅ .env ready${NC}"

# Ask about seeding
echo ""
echo -e "${YELLOW}❓ Do you want to seed the database with sample data? (y/N)${NC}"
read -r SEED_CHOICE
if [[ "$SEED_CHOICE" =~ ^[Yy]$ ]]; then
  echo -e "${BLUE}🌱 Seeding database...${NC}"
  node utils/seed.js
fi

# Start server
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}🚀 Starting Nest GMS server...${NC}"
echo -e "${BLUE}   Open: http://localhost:5000${NC}"
echo ""
echo -e "${YELLOW}   Login:  admin@nestguesthouses.com${NC}"
echo -e "${YELLOW}   Pass:   admin123${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

npm start
