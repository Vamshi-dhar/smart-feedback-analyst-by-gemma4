#!/bin/bash

# ============================================
# Smart Feedback Analyst - Startup Script
# Feel the pulse of customer emotions
# ============================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Print banner
echo -e "${PURPLE}"
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║   🎯  Smart Feedback Analyst                              ║"
echo "║       Feel the pulse of customer emotions                 ║"
echo "║                                                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i:"$1" >/dev/null 2>&1
}

# Function to kill process on port
kill_port() {
    if port_in_use "$1"; then
        echo -e "${YELLOW}⚠️  Port $1 is in use. Killing existing process...${NC}"
        fuser -k "$1/tcp" 2>/dev/null || true
        sleep 1
    fi
}

# Cleanup function
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down Smart Feedback Analyst...${NC}"
    
    # Kill background processes
    if [ ! -z "$SERVER_PID" ]; then
        kill $SERVER_PID 2>/dev/null || true
    fi
    if [ ! -z "$CLIENT_PID" ]; then
        kill $CLIENT_PID 2>/dev/null || true
    fi
    
    # Kill processes on ports
    kill_port 3000
    kill_port 3001
    
    echo -e "${GREEN}✅ Cleanup complete. Goodbye!${NC}"
    exit 0
}

# Set trap for cleanup on exit
trap cleanup SIGINT SIGTERM

# Step 1: Check prerequisites
echo -e "${CYAN}📋 Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js first.${NC}"
    echo "   Visit: https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

# Step 2: Check Ollama
echo -e "\n${CYAN}🤖 Checking Ollama...${NC}"

if ! command_exists ollama; then
    echo -e "${RED}❌ Ollama is not installed.${NC}"
    echo "   Install with: curl -fsSL https://ollama.com/install.sh | sh"
    exit 1
fi
echo -e "${GREEN}✓ Ollama installed${NC}"

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Ollama is not running. Starting Ollama...${NC}"
    ollama serve &
    sleep 3
fi
echo -e "${GREEN}✓ Ollama is running${NC}"

# Check if model is available
if ! curl -s http://localhost:11434/api/tags | grep -q "gemma4:e4b"; then
    echo -e "${YELLOW}⚠️  Model gemma4:e4b not found. Pulling model...${NC}"
    echo -e "${YELLOW}   This may take a few minutes...${NC}"
    ollama pull gemma4:e4b
fi
echo -e "${GREEN}✓ Model gemma4:e4b available${NC}"

# Step 3: Install dependencies
echo -e "\n${CYAN}📦 Installing dependencies...${NC}"

# Server dependencies
if [ ! -d "$SCRIPT_DIR/server/node_modules" ]; then
    echo -e "${BLUE}   Installing server dependencies...${NC}"
    cd "$SCRIPT_DIR/server"
    npm install --silent
    cd "$SCRIPT_DIR"
fi
echo -e "${GREEN}✓ Server dependencies ready${NC}"

# Client dependencies
if [ ! -d "$SCRIPT_DIR/client/node_modules" ]; then
    echo -e "${BLUE}   Installing client dependencies (this may take a minute)...${NC}"
    cd "$SCRIPT_DIR/client"
    npm install --silent
    cd "$SCRIPT_DIR"
fi
echo -e "${GREEN}✓ Client dependencies ready${NC}"

# Step 4: Kill any existing processes on ports
echo -e "\n${CYAN}🔌 Preparing ports...${NC}"
kill_port 3000
kill_port 3001
echo -e "${GREEN}✓ Ports 3000 and 3001 are available${NC}"

# Step 5: Start the servers
echo -e "\n${CYAN}🚀 Starting Smart Feedback Analyst...${NC}"

# Start API server
echo -e "${BLUE}   Starting API server on port 3001...${NC}"
cd "$SCRIPT_DIR/server"
node index.js &
SERVER_PID=$!
cd "$SCRIPT_DIR"
sleep 2

# Check if server started
if ! port_in_use 3001; then
    echo -e "${RED}❌ Failed to start API server${NC}"
    exit 1
fi
echo -e "${GREEN}✓ API server running (PID: $SERVER_PID)${NC}"

# Start React client
echo -e "${BLUE}   Starting React client on port 3000...${NC}"
cd "$SCRIPT_DIR/client"
BROWSER=none npm start &
CLIENT_PID=$!
cd "$SCRIPT_DIR"

# Wait for client to start
echo -e "${YELLOW}   Waiting for React to compile...${NC}"
sleep 10

# Check if client started
if ! port_in_use 3000; then
    echo -e "${RED}❌ Failed to start React client${NC}"
    exit 1
fi
echo -e "${GREEN}✓ React client running (PID: $CLIENT_PID)${NC}"

# Step 6: Open browser
echo -e "\n${CYAN}🌐 Opening browser...${NC}"
sleep 2

# Try to open browser
if command_exists xdg-open; then
    xdg-open http://localhost:3000 2>/dev/null &
elif command_exists open; then
    open http://localhost:3000 2>/dev/null &
elif command_exists start; then
    start http://localhost:3000 2>/dev/null &
fi

# Print success message
echo -e "\n${GREEN}"
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║   ✅  Smart Feedback Analyst is running!                  ║"
echo "║                                                           ║"
echo "║   🌐  Frontend:  http://localhost:3000                    ║"
echo "║   🔌  API:       http://localhost:3001                    ║"
echo "║   🤖  Model:     gemma4:e4b                               ║"
echo "║                                                           ║"
echo "║   Press Ctrl+C to stop the application                    ║"
echo "║                                                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Keep script running
echo -e "${CYAN}📊 Application logs:${NC}"
echo "-------------------------------------------"

# Wait for background processes
wait
