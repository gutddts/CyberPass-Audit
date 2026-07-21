import { Router, Request, Response } from 'express';
import { z } from 'zod';
import db from '../database';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { analyzePassword } from '../services/password-analyzer';
import {
  checkCompliance,
  checkAllCompliance,
} from '../services/compliance-checker';

const router = Router();

// --- Schemas ---
const checkSchema = z.object({
  password: z.string().min(1, 'Password is required').max(1000),
  standard: z.enum(['nist', 'cis', 'pci']),
});

const checkAllSchema = z.object({
  password: z.string().min(1, 'Password is required').max(1000),
});

const reportSchema = z.object({
  password: z.string().min(1, 'Password is required').max(1000),
});

// --- POST /api/compliance/check ---
router.post('/check', authenticate, validate(checkSchema), (req: Request, res: Response) => {
  try {
    const { password, standard } = req.body;
    const analysis = analyzePassword(password);
    const result = checkCompliance(analysis, standard);

    res.json({
      passwordLabel: '********',
      analysis: {
        score: analysis.score,
        strength: analysis.strength,
        entropy: analysis.entropy,
        length: analysis.length,
      },
      compliance: result,
    });
  } catch (error) {
    console.error('Compliance check error:', error);
    res.status(500).json({ error: 'Compliance check failed' });
  }
});

// --- POST /api/compliance/check-all ---
router.post('/check-all', authenticate, validate(checkAllSchema), (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const analysis = analyzePassword(password);
    const results = checkAllCompliance(analysis);

    const passedCount = results.filter((r) => r.passed).length;
    const overallPassed = passedCount >= 2;

    res.json({
      passwordLabel: '********',
      analysis: {
        score: analysis.score,
        strength: analysis.strength,
        entropy: analysis.entropy,
        length: analysis.length,
      },
      overall: {
        passed: overallPassed,
        passedCount,
        totalStandards: results.length,
      },
      standards: results,
    });
  } catch (error) {
    console.error('Compliance check-all error:', error);
    res.status(500).json({ error: 'Compliance check failed' });
  }
});

// --- POST /api/compliance/report ---
router.post('/report', authenticate, validate(reportSchema), (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const analysis = analyzePassword(password);
    const complianceResults = checkAllCompliance(analysis);

    const overallScore = Math.round(
      complianceResults.reduce((sum, cr) => sum + cr.score, 0) / complianceResults.length
    );

    const passedCount = complianceResults.filter((r) => r.passed).length;
    const overallStatus = passedCount >= 2 ? 'pass' : 'fail';

    // Find all failed requirements
    const failedRequirements = complianceResults.flatMap((cr) =>
      cr.requirements.filter((r) => !r.passed).map((r) => ({
        standard: cr.name,
        requirement: r.description,
        details: r.details,
      }))
    );

    const recommendations = [
      ...(analysis.suggestions || []),
      ...failedRequirements.map((fr) => fr.details),
    ];

    res.json({
      summary: {
        overallStatus,
        overallScore,
        passedStandards: passedCount,
        totalStandards: complianceResults.length,
        passwordStrength: analysis.strength,
        passwordScore: analysis.score,
        entropy: analysis.entropy,
      },
      standards: complianceResults,
      failedRequirements,
      recommendations: [...new Set(recommendations)].slice(0, 10),
    });
  } catch (error) {
    console.error('Compliance report error:', error);
    res.status(500).json({ error: 'Compliance report generation failed' });
  }
});

export default router;
