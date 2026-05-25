# 🎯 Smart Feedback Analyst

> **Feel the pulse of customer emotions**

AI-powered Aspect-Based Sentiment Analysis (ABSA) application that analyzes customer reviews, auto-detects domains, and extracts sentiments for each aspect mentioned.

![Smart Feedback Analyst](https://img.shields.io/badge/AI-Gemma%204-purple)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

- 🏷️ **Auto Domain Detection** - Automatically identifies review domain (Hotel, Restaurant, Telecom, Healthcare, E-commerce)
- 🔍 **Aspect Extraction** - Extracts explicit and implicit aspects from reviews
- 💭 **Sentiment Analysis** - Determines sentiment (Positive/Negative/Neutral/Mixed) for each aspect
- 📊 **Visual Analytics** - Interactive pie charts and bar charts
- 🎨 **Color-Coded Results** - Green (positive), Red (negative), Yellow (neutral), Purple (mixed)
- 🤖 **Powered by Gemma 4** - Uses Google's Gemma 4 model via Ollama

---

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

### 1. System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **RAM** | 10 GB | 16 GB |
| **Disk Space** | 15 GB | 20 GB |
| **OS** | Linux/macOS/Windows | Ubuntu 20.04+ |

> ⚠️ **Important**: The Gemma 4 model requires approximately 9.8 GB of RAM. Ensure you have enough free memory before running.

### 2. Node.js (v16 or higher)

```bash
# Check if Node.js is installed
node --version  # Should be v16+

# Install Node.js (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Node.js (macOS with Homebrew)
brew install node

# Install Node.js (Windows)
# Download from https://nodejs.org/
```

### 3. npm (comes with Node.js)

```bash
# Check npm version
npm --version  # Should be v8+
```

### 4. Ollama

Ollama is required to run the Gemma 4 model locally.

```bash
# Install Ollama (Linux/macOS)
curl -fsSL https://ollama.com/install.sh | sh

# Install Ollama (Windows)
# Download from https://ollama.com/download

# Verify installation
ollama --version
```

### 5. Gemma 4 Model

```bash
# Pull the Gemma 4 model (this may take 10-15 minutes)
ollama pull gemma4:e4b

# Verify model is available
ollama list
```

### 6. Python (Optional - for development/testing)

```bash
# Check Python version
python3 --version  # Should be 3.8+
```

---

## 🐍 Python Virtual Environment Setup (Optional)

If you want to use Python utilities for testing or development:

### Create Virtual Environment

```bash
# Navigate to project directory
cd smart-feedback-analyst

# Create virtual environment
python3 -m venv .venv

# Activate virtual environment
# Linux/macOS:
source .venv/bin/activate

# Windows (Command Prompt):
.venv\Scripts\activate.bat

# Windows (PowerShell):
.venv\Scripts\Activate.ps1
```

### Install Python Dependencies

```bash
# With virtual environment activated
pip install -r requirements.txt
```

### Deactivate Virtual Environment

```bash
deactivate
```

---

## 🚀 Quick Start

### Option 1: Using Start Script (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/smart-feedback-analyst.git
cd smart-feedback-analyst

# Make the script executable (first time only)
chmod +x start.sh

# Start the application
./start.sh
```

The script will:
1. ✅ Check all prerequisites (Node.js, npm, Ollama)
2. ✅ Start Ollama service (if not running)
3. ✅ Pull Gemma 4 model (if not available)
4. ✅ Install npm dependencies (if needed)
5. ✅ Start the API server (port 3001)
6. ✅ Start the React frontend (port 3000)
7. ✅ Open your browser automatically

### Option 2: Manual Setup

#### Terminal 1 - Start Ollama
```bash
# Ensure Ollama is running
ollama serve
```

#### Terminal 2 - API Server
```bash
cd smart-feedback-analyst/server
npm install
node index.js
```

#### Terminal 3 - React Frontend
```bash
cd smart-feedback-analyst/client
npm install
npm start
```

---

## 🌐 Access the Application

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | React web interface |
| **API** | http://localhost:3001 | Express.js backend |
| **Ollama** | http://localhost:11434 | LLM inference server |

---

## 🛑 Stopping the Application

- **Using start.sh**: Press `Ctrl+C` in the terminal
- **Manual setup**: Press `Ctrl+C` in each terminal window

---

## 📁 Project Structure

```
smart-feedback-analyst/
├── start.sh                 # One-click startup script
├── README.md                # This file
├── LICENSE                  # MIT License
├── .gitignore              # Git ignore rules
├── requirements.txt        # Python dependencies (optional)
│
├── server/                  # Express.js API Server
│   ├── index.js            # Main server file
│   ├── package.json        # Server dependencies
│   └── node_modules/       # Server npm packages
│
└── client/                  # React Frontend
    ├── public/
    │   └── index.html      # HTML template
    ├── src/
    │   ├── App.js          # Main React component
    │   ├── App.css         # Styles
    │   ├── index.js        # Entry point
    │   └── index.css       # Global styles
    ├── package.json        # Client dependencies
    └── node_modules/       # Client npm packages
```

---

## 🎨 Sentiment Color Coding

| Sentiment | Color | Emoji | Description |
|-----------|-------|-------|-------------|
| Positive | 🟢 Green | ✅ | Customer is happy with this aspect |
| Negative | 🔴 Red | ❌ | Customer is unhappy with this aspect |
| Neutral | 🟡 Yellow | ➖ | No strong sentiment detected |
| Mixed | 🟣 Purple | 🔄 | Both positive and negative sentiments |

---

## 🏷️ Supported Domains

| Domain | Icon | Example Aspects |
|--------|------|-----------------|
| Hotel | 🏨 | Room, Cleanliness, Staff, Location, Amenities |
| Restaurant | 🍽️ | Food Quality, Service, Ambiance, Price, Wait Time |
| Telecom | 📱 | Network Coverage, Customer Service, Pricing, Data Speed |
| Healthcare | 🏥 | Staff Care, Wait Time, Facility, Treatment, Communication |
| E-commerce | 🛒 | Product Quality, Delivery, Packaging, Customer Support |

---

## 📊 API Endpoints

### Health Check
```bash
GET /api/health

# Response
{
  "status": "ok",
  "ollama": true,
  "model": "gemma4:e4b",
  "modelAvailable": true
}
```

### Analyze Review
```bash
POST /api/analyze
Content-Type: application/json

{
  "review": "The hotel room was spacious and clean, but the WiFi was terrible."
}
```

**Response:**
```json
{
  "review_text": "The hotel room was spacious and clean, but the WiFi was terrible.",
  "domain": "hotel",
  "aspects": [
    {
      "aspect": "room",
      "category": "accommodation",
      "sentiment": "positive",
      "confidence": "high",
      "evidence": "room was spacious and clean",
      "explanation": "Positive descriptors used for room quality"
    },
    {
      "aspect": "WiFi",
      "category": "amenities",
      "sentiment": "negative",
      "confidence": "high",
      "evidence": "WiFi was terrible",
      "explanation": "Strong negative descriptor 'terrible'"
    }
  ],
  "implicit_aspects": [],
  "overall_sentiment": {
    "polarity": "mixed",
    "score": 0.6,
    "summary": "Mixed review with positive room experience but negative WiFi"
  }
}
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3001 | API server port |
| `OLLAMA_URL` | http://localhost:11434 | Ollama API URL |
| `MODEL` | gemma4:e4b | LLM model to use |

### Using Custom Configuration

```bash
# Set environment variables before starting
export PORT=4000
export MODEL=gemma3:4b
./start.sh
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Model requires more system memory" Error
```
Error: model requires more system memory (9.8 GiB) than is available
```
**Solution**: Close other applications to free up RAM, or restart your computer.

#### 2. Ollama Not Running
```bash
# Start Ollama service
ollama serve

# Or check if it's running
curl http://localhost:11434/api/tags
```

#### 3. Model Not Found
```bash
# Pull the model
ollama pull gemma4:e4b

# List available models
ollama list
```

#### 4. Port Already in Use
```bash
# Kill process on port 3000 (Linux/macOS)
fuser -k 3000/tcp

# Kill process on port 3001
fuser -k 3001/tcp

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

#### 5. npm Install Fails
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 6. Analysis Takes Too Long
- First analysis may take 2-5 minutes as the model loads into memory
- Subsequent analyses are much faster (10-30 seconds)
- Ensure you have at least 10 GB RAM available
- Close memory-intensive applications

---

## 🔧 Development

### Running in Development Mode

```bash
# Server with auto-reload (install nodemon first)
cd server
npm install -g nodemon
nodemon index.js

# Client (already has hot-reload)
cd client
npm start
```

### Testing the API

```bash
# Using curl
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"review": "Great product, fast delivery!"}'

# Using Python (with venv activated)
python -c "
import requests
response = requests.post('http://localhost:3001/api/analyze', 
    json={'review': 'Great product, fast delivery!'})
print(response.json())
"
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Google Gemma](https://ai.google.dev/gemma) - The AI model powering the analysis
- [Ollama](https://ollama.com) - Local LLM runtime
- [React](https://react.dev) - Frontend framework
- [Express.js](https://expressjs.com) - Backend framework
- [Recharts](https://recharts.org) - Charting library
- [Framer Motion](https://www.framer.com/motion/) - Animation library

---

<div align="center">

**Made with ❤️ for better customer understanding**

[Report Bug](https://github.com/yourusername/smart-feedback-analyst/issues) · [Request Feature](https://github.com/yourusername/smart-feedback-analyst/issues)

</div>
