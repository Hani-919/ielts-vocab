import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import {
  generateMockFeedback,
  generateDraft2Feedback,
} from './mockReview';


const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
  
// Middleware
app.use(cors());
app.use(express.json());

/*
// Reserved for real AI integration (Gemini / OpenAI Structured Outputs)
const ieltsReviewSchema = {
  name: 'ielts_essay_feedback',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      overallBand: {
        type: 'number',
        description: 'Estimated overall IELTS band score from 1.0 to 9.0 in half-band increments.',
      },
      taskResponse: {
        type: 'object',
        properties: {
          band: { type: 'number' },
          feedback: { type: 'string' },
          keyStrengths: {
            type: 'array',
            items: { type: 'string' },
          },
          areasForImprovement: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['band', 'feedback', 'keyStrengths', 'areasForImprovement'],
        additionalProperties: false,
      },
      coherenceCohesion: {
        type: 'object',
        properties: {
          band: { type: 'number' },
          feedback: { type: 'string' },
          keyStrengths: {
            type: 'array',
            items: { type: 'string' },
          },
          areasForImprovement: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['band', 'feedback', 'keyStrengths', 'areasForImprovement'],
        additionalProperties: false,
      },
      lexicalResource: {
        type: 'object',
        properties: {
          band: { type: 'number' },
          feedback: { type: 'string' },
          advancedVocabularyUsed: {
            type: 'array',
            items: { type: 'string' },
          },
          suggestedUpgrades: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                original: { type: 'string' },
                suggestion: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['original', 'suggestion', 'reason'],
              additionalProperties: false,
            },
          },
        },
        required: ['band', 'feedback', 'advancedVocabularyUsed', 'suggestedUpgrades'],
        additionalProperties: false,
      },
      grammaticalRangeAccuracy: {
        type: 'object',
        properties: {
          band: { type: 'number' },
          feedback: { type: 'string' },
          grammarCorrections: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                sentence: { type: 'string' },
                correction: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['sentence', 'correction', 'explanation'],
              additionalProperties: false,
            },
          },
        },
        required: ['band', 'feedback', 'grammarCorrections'],
        additionalProperties: false,
      },
      actionableStepsForDraft2: {
        type: 'array',
        items: { type: 'string' },
        description: '3-4 clear, bullet-point instructions for what the student must revise in Draft 2.',
      },
    },
    required: [
      'overallBand',
      'taskResponse',
      'coherenceCohesion',
      'lexicalResource',
      'grammaticalRangeAccuracy',
      'actionableStepsForDraft2',
    ],
    additionalProperties: false,
  },
};
*/

// 1. Health check route: Verify server & database are running
app.get('/api/health', async (_req, res) => {
  try {
    const userCount = await prisma.user.count();
    res.json({
      status: 'ok',
      message: 'IELTS Backend is running healthy! 🚀',
      database: 'connected',
      userCount,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// 2. Create / Save an Essay route
app.post('/api/essays', async (req, res) => {
  try {
    const { prompt, content, timeSpentSeconds, isDraft, studentId } = req.body;

    if (!prompt || !content) {
      return res.status(400).json({
        status: 'error',
        message: 'Prompt and content are required fields.',
      });
    }

    const savedEssay = await prisma.essaySubmission.create({
      data: {
        prompt,
        content,
        timeSpentSeconds: timeSpentSeconds || 0,
        isDraft: isDraft ?? false,
        studentId: studentId || 1,
      },
    });

    return res.status(201).json({
      status: 'success',
      data: savedEssay,
    });
  } catch (error) {
    console.error('Error saving essay:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to save essay',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// 3. Essay Review route (Draft 1 -> Feedback for Draft 2)
app.post('/api/essays/:id/review', async (req, res) => {
  try {
    const essayId = Number(req.params.id);

    if (!Number.isInteger(essayId) || essayId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'A valid essay ID is required.',
      });
    }

    // Retrieve the essay from the database
    const essay = await prisma.essaySubmission.findUnique({
      where: { id: essayId },
    });

    if (!essay) {
      return res.status(404).json({
        status: 'error',
        message: 'Essay not found.',
      });
    }

    // Generate structured IELTS evaluation using the mock provider
    const feedback = generateMockFeedback(essay.content);

    return res.status(200).json({
      status: 'success',
      essayId,
      feedback,
    });
  } catch (error) {
    console.error('Error generating essay review:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to generate essay review',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// 4. Update Draft 2 route
app.patch('/api/essays/:id/draft2', async (req, res) => {
  try {
    const essayId = Number(req.params.id);
    const { draft2Content } = req.body;

    if (!Number.isInteger(essayId) || essayId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'A valid essay ID is required.',
      });
    }

    if (typeof draft2Content !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'draft2Content is required and must be a string.',
      });
    }

    const updatedEssay = await prisma.essaySubmission.update({
      where: { id: essayId },
      data: { draft2Content },
    });

    return res.status(200).json({
      status: 'success',
      data: updatedEssay,
    });
  } catch (error) {
    console.error('Error updating draft 2:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update draft 2',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});
// 5. Review Draft 2 & Compare route (Mock)
app.post('/api/essays/:id/review2', async (req, res) => {
  try {
    const essayId = Number(req.params.id);

    if (!Number.isInteger(essayId) || essayId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'A valid essay ID is required.',
      });
    }

    const essay = await prisma.essaySubmission.findUnique({
      where: { id: essayId },
    });

    if (!essay) {
      return res.status(404).json({
        status: 'error',
        message: 'Essay not found.',
      });
    }

    if (!essay.draft2Content?.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Save a non-empty Draft 2 before requesting its review.',
      });
    }

    const result = generateDraft2Feedback(
      essay.content,
      essay.draft2Content
    );

    return res.status(200).json({
      status: 'success',
      essayId,
      ...result,
    });
  } catch (error) {
    console.error('Error generating Draft 2 review:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to generate Draft 2 review',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📋 Health check available at http://localhost:${PORT}/api/health`);
});
