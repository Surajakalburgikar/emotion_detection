import { env, pipeline } from "@xenova/transformers";
import { DetectionResult } from "./schemas";

env.allowRemoteModels = true; 
env.allowLocalModels = false;

let classifier: any = null;

const emotionLabelMap: Record<string, string> = {
  'LABEL_0': 'Sadness', 'LABEL_1': 'Happiness', 'LABEL_2': 'Happiness', 
  'LABEL_3': 'Anger', 'LABEL_4': 'Fear', 'LABEL_5': 'Surprise',
  'sadness': 'Sadness', 'joy': 'Happiness', 'love': 'Happiness',
  'anger': 'Anger', 'fear': 'Fear', 'surprise': 'Surprise', 'disgust': 'Disgust', 'neutral': 'Neutral'
};

async function createKeywordClassifier() {
  return async (text: string) => {
    const lower = text.toLowerCase().replace(/[.,!?;:]/g, ' ');
    const words = lower.split(/\s+/).filter(w => w.length > 0);
    
    const emotionData: Record<string, { keywords: string[], score: number }> = {
      joy: {
        keywords: ['happy', 'joy', 'excited', 'love', 'wonderful', 'great', 'good', 'smile', 'laugh', 'delighted', 'cheerful', 'glad', 'pleased', 'content', 'ecstatic', 'blissful', 'radiant', 'jubilant', 'satisfied', 'amazing', 'awesome', 'brilliant', 'fantastic', 'adore', 'celebrate', 'victory', 'lucky', 'win', 'heavenly', 'fun', 'kind', 'friend'],
        score: 0
      },
      sadness: {
        keywords: ['sad', 'unhappy', 'cry', 'depressed', 'gloomy', 'sorry', 'pain', 'sorrowful', 'dejected', 'miserable', 'heartbroken', 'mournful', 'tearful', 'weeping', 'lonely', 'blue', 'hopeless', 'regret', 'grief', 'mourn', 'loss', 'death', 'failure', 'bad', 'worst', 'hurt', 'tear'],
        score: 0
      },
      anger: {
        keywords: ['angry', 'mad', 'hate', 'furious', 'annoyed', 'kill', 'stop', 'enraged', 'irate', 'irritated', 'vexed', 'resentful', 'loathe', 'despise', 'attack', 'punch', 'aggressive', 'hostility', 'rage', 'temper', 'insane', 'sick', 'frustrated', 'offend', 'provoke'],
        score: 0
      },
      fear: {
        keywords: ['scared', 'afraid', 'terrified', 'ghost', 'danger', 'horror', 'frightened', 'fearful', 'panicking', 'anxious', 'worried', 'nervous', 'dread', 'terror', 'threat', 'escape', 'hide', 'creepy', 'scary', 'spooky', 'unsettling', 'panic'],
        score: 0
      },
      surprise: {
        keywords: ['wow', 'surprise', 'amazing', 'unbelievable', 'shock', 'astonished', 'stunned', 'wonder', 'incredible', 'unexpected', 'miracle', 'omg', 'holy', 'sudden', 'reveal', 'strange', 'weird'],
        score: 0
      },
      disgust: {
        keywords: ['disgusted', 'revolted', 'repulsed', 'gross', 'nasty', 'yuck', 'ew', 'foul', 'vile', 'loathsome', 'abhorrent', 'distasteful', 'repel', 'stink', 'smell', 'garbage', 'trash', 'rotten', 'filthy'],
        score: 0
      }
    };

    const negations = ['not', 'no', 'never', 'none', "don't", 'didnt', 'wont', 'cant', 'hardly'];
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const isNegated = i > 0 && negations.some(neg => words[i-1].includes(neg));
      for (const [emotion, data] of Object.entries(emotionData)) {
        if (data.keywords.includes(word)) {
          data.score += isNegated ? 0.3 : 1.0;
        }
      }
    }

    let topEmotion = 'neutral';
    let topScore = 0;
    for (const [emotion, data] of Object.entries(emotionData)) {
      if (data.score > topScore) { topScore = data.score; topEmotion = emotion; }
    }

    const confidence = topEmotion === 'neutral' ? 0.4 : Math.min(0.85, 0.4 + (topScore * 0.12));
    return [{ label: topEmotion, score: confidence }];
  };
}

async function getClassifier() {
  if (!classifier) {
    try {
      console.log("Attempting to load local ML model...");
      classifier = await pipeline('text-classification', 'Xenova/distilbert-base-uncased-emotion');
      console.log("Local ML model loaded successfully.");
    } catch (err) {
      console.warn("ML model download blocked or failed. Using keyword-based fallback.");
      classifier = await createKeywordClassifier();
    }
  }
  return classifier;
}

export async function analyzeLocally(text: string): Promise<DetectionResult> {
  const localClassifier = await getClassifier();
  const outputs = await localClassifier(text);
  const topResult = outputs[0];
  
  return {
    emotion: emotionLabelMap[topResult.label] || 'Neutral',
    score: topResult.score,
    explanation: "Local analysis engine.",
    source: 'transformer'
  };
}
