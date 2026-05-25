/**
 * Smart Feedback Analyst - API Server
 * Feel the pulse of customer emotions
 * 
 * Express backend that connects to Ollama for AI-powered sentiment analysis
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const MODEL = process.env.MODEL || 'gemma4:e4b';

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const response = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 5000 });
    const models = response.data.models || [];
    const modelFound = models.some(m => m.name.includes(MODEL));
    res.json({ 
      status: 'ok', 
      ollama: true, 
      model: MODEL,
      modelAvailable: modelFound 
    });
  } catch (error) {
    res.json({ 
      status: 'error', 
      ollama: false, 
      message: 'Cannot connect to Ollama' 
    });
  }
});

// Create ABSA prompt for the AI model
function createPrompt(reviewText) {
  return `You are an expert Aspect-Based Sentiment Analysis (ABSA) system. Analyze the following customer review and extract aspects with their sentiments.

REVIEW:
"${reviewText}"

TASK:
1. Detect the domain (hotel/restaurant/telecom/clinical/ecommerce/other)
2. Extract all explicit aspects mentioned (features, attributes, topics)
3. Identify implicit aspects (implied but not directly stated)
4. For each aspect, determine: sentiment (positive/negative/neutral/mixed), confidence (high/medium/low), evidence (exact quote), and explanation
5. Calculate overall sentiment with a score from 0.0 (very negative) to 1.0 (very positive)

IMPORTANT: Return ONLY valid JSON in this exact format, no other text:

{
  "domain": "detected domain",
  "aspects": [
    {
      "aspect": "aspect name",
      "category": "category name",
      "sentiment": "positive|negative|neutral|mixed",
      "confidence": "high|medium|low",
      "evidence": "exact quote from review",
      "explanation": "why this sentiment was assigned"
    }
  ],
  "implicit_aspects": [
    {
      "aspect": "implied aspect",
      "sentiment": "positive|negative|neutral",
      "inference": "how this was inferred"
    }
  ],
  "overall_sentiment": {
    "polarity": "positive|negative|neutral|mixed",
    "score": 0.0,
    "summary": "brief overall assessment"
  }
}

Return ONLY the JSON, no markdown, no explanation, no code blocks.`;
}

// Parse and validate the AI response
function parseResponse(response, reviewText) {
  let text = response.trim();
  
  // Remove markdown code blocks if present
  if (text.startsWith('```json')) text = text.slice(7);
  if (text.startsWith('```')) text = text.slice(3);
  if (text.endsWith('```')) text = text.slice(0, -3);
  text = text.trim();

  try {
    const data = JSON.parse(text);
    return {
      review_text: reviewText,
      domain: data.domain || 'other',
      aspects: data.aspects || [],
      implicit_aspects: data.implicit_aspects || [],
      overall_sentiment: data.overall_sentiment || {
        polarity: 'neutral',
        score: 0.5,
        summary: 'Unable to determine'
      }
    };
  } catch (e) {
    // Try to extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const data = JSON.parse(jsonMatch[0]);
        return {
          review_text: reviewText,
          domain: data.domain || 'other',
          aspects: data.aspects || [],
          implicit_aspects: data.implicit_aspects || [],
          overall_sentiment: data.overall_sentiment || {
            polarity: 'neutral',
            score: 0.5,
            summary: 'Unable to determine'
          }
        };
      } catch (e2) {
        throw new Error('Failed to parse AI response');
      }
    }
    throw new Error('No valid JSON in AI response');
  }
}

// Main analyze endpoint
app.post('/api/analyze', async (req, res) => {
  const { review } = req.body;

  if (!review || !review.trim()) {
    return res.status(400).json({ error: 'Review text is required' });
  }

  try {
    const prompt = createPrompt(review);
    
    console.log(`📝 Analyzing review: "${review.substring(0, 50)}..."`);
    
    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: MODEL,
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.1,  // Low temperature for consistent output
        num_predict: 2048
      }
    }, {
      timeout: 360000 // 6 minutes timeout for slower machines
    });

    const result = parseResponse(response.data.response, review);
    
    console.log(`✅ Analysis complete. Domain: ${result.domain}, Aspects: ${result.aspects.length}`);
    
    res.json(result);

  } catch (error) {
    console.error('❌ Analysis error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ 
        error: 'Cannot connect to Ollama. Make sure it is running with: ollama serve' 
      });
    }
    
    if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
      return res.status(504).json({ 
        error: 'Request timed out. The model may be loading. Please try again.' 
      });
    }

    res.status(500).json({ 
      error: error.message || 'Analysis failed. Please try again.' 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('🎯 Smart Feedback Analyst - API Server');
  console.log('═══════════════════════════════════════');
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Ollama URL: ${OLLAMA_URL}`);
  console.log(`🤖 Model: ${MODEL}`);
  console.log('');
});
