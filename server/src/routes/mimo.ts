import express from 'express';
import { createMiMoChatTask } from '../services/mimo.ts';

const router = express.Router();

router.post('/chat', async (req, res) => {
  try {
    const { prompt, temperature = 0.7, max_tokens = 1000 } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        error: {
          code: 400,
          message: 'Prompt is required'
        }
      });
    }
    
    const response = await createMiMoChatTask({
      prompt,
      temperature,
      max_tokens
    }, req.headers['x-api-key'] as string);
    
    res.json({
      ok: true,
      data: response
    });
  } catch (error: any) {
    console.error('MiMo chat error:', error);
    res.status(500).json({
      error: {
        code: 500,
        message: error.message || 'Failed to process chat request'
      }
    });
  }
});

export default router;