import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// 1. Health check route: Verify server & database are running
app.get('/api/health', async (_req, res) => {

  try {
    // Quick test query to verify database response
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

    // Simple validation: prompt and content are required
    if (!prompt || !content) {
      return res.status(400).json({
        status: 'error',
        message: 'Prompt and content are required fields.',
      });
    }

    // Save to PostgreSQL using Prisma
    const savedEssay = await prisma.essaySubmission.create({
      data: {
        prompt,
        content,
        timeSpentSeconds: timeSpentSeconds || 0,
        isDraft: isDraft ?? false,
        studentId: studentId || 1, // Fallback to our seeded student (id: 1)
      },
    });

    // 201 means "Created successfully"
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

// Start the server
app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
  console.log(` Health check available at http://localhost:${PORT}/api/health`);
});
