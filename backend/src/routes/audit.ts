import { Router, Request, Response } from 'express';
import { z } from 'zod';
import db from '../database';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { analyzePassword } from '../services/password-analyzer';
import { checkPasswordBreach } from '../services/breach-service';
import { checkAllCompliance } from '../services/compliance-checker';

const router = Router();

// --- Schemas ---
const checkSchema = z.object({
  password: z.string().min(1, 'Password is required').max(1000),
  label: z.string().optional(),
  targetId: z.number().optional(),
});

const bulkCheckSchema = z.object({
  passwords: z.array(z.object({
    password: z.string().min(1),
    label: z.string().optional(),
  })).min(1, 'At least one password is required').max(100, 'Maximum 100 passwords per request'),
});

// --- POST /api/audit/check ---
router.post('/check', authenticate, validate(checkSchema), (req: Request, res: Response) => {
  try {
    const { password, label, targetId } = req.body;

    // Analyze password
    const analysis = analyzePassword(password);
    const breachResult = checkPasswordBreach(password);
    const complianceResults = checkAllCompliance(analysis);

    // Store in audit history
    const stmt = db.prepare(`
      INSERT INTO audit_history (
        user_id, target_id, password_label,
        score, strength, entropy, length,
        has_uppercase, has_lowercase, has_digits, has_special,
        is_common_password, is_compromised, breach_count,
        warnings, suggestions,
        compliance_nist, compliance_cis, compliance_pci,
        crack_time_seconds
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const warnings = JSON.stringify(analysis.warnings);
    const suggestions = JSON.stringify(analysis.suggestions);

    const result = stmt.run(
      req.user!.userId,
      targetId || null,
      label || null,
      analysis.score,
      analysis.strength,
      analysis.entropy,
      analysis.length,
      analysis.hasUppercase ? 1 : 0,
      analysis.hasLowercase ? 1 : 0,
      analysis.hasDigits ? 1 : 0,
      analysis.hasSpecial ? 1 : 0,
      analysis.isCommonPassword ? 1 : 0,
      breachResult.isCompromised ? 1 : 0,
      breachResult.breachCount,
      warnings,
      suggestions,
      complianceResults[0].passed ? 1 : 0,
      complianceResults[1].passed ? 1 : 0,
      complianceResults[2].passed ? 1 : 0,
      analysis.crackTimeSeconds
    );

    // Store compliance reports
    const complianceStmt = db.prepare(`
      INSERT INTO compliance_reports (audit_history_id, standard, passed, details)
      VALUES (?, ?, ?, ?)
    `);

    for (const cr of complianceResults) {
      complianceStmt.run(result.lastInsertRowid, cr.standard, cr.passed ? 1 : 0, JSON.stringify(cr));
    }

    res.json({
      id: result.lastInsertRowid,
      analysis,
      breach: breachResult,
      compliance: complianceResults,
    });
  } catch (error) {
    console.error('Password check error:', error);
    res.status(500).json({ error: 'Password analysis failed' });
  }
});

// --- POST /api/audit/bulk ---
router.post('/bulk', authenticate, validate(bulkCheckSchema), (req: Request, res: Response) => {
  try {
    const { passwords } = req.body;
    const results = [];

    for (const item of passwords) {
      const analysis = analyzePassword(item.password);
      const breachResult = checkPasswordBreach(item.password);
      const complianceResults = checkAllCompliance(analysis);

      const stmt = db.prepare(`
        INSERT INTO audit_history (
          user_id, target_id, password_label,
          score, strength, entropy, length,
          has_uppercase, has_lowercase, has_digits, has_special,
          is_common_password, is_compromised, breach_count,
          warnings, suggestions,
          compliance_nist, compliance_cis, compliance_pci,
          crack_time_seconds
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const warnings = JSON.stringify(analysis.warnings);
      const suggestions = JSON.stringify(analysis.suggestions);

      const result = stmt.run(
        req.user!.userId,
        null,
        item.label || null,
        analysis.score,
        analysis.strength,
        analysis.entropy,
        analysis.length,
        analysis.hasUppercase ? 1 : 0,
        analysis.hasLowercase ? 1 : 0,
        analysis.hasDigits ? 1 : 0,
        analysis.hasSpecial ? 1 : 0,
        analysis.isCommonPassword ? 1 : 0,
        breachResult.isCompromised ? 1 : 0,
        breachResult.breachCount,
        warnings,
        suggestions,
        complianceResults[0].passed ? 1 : 0,
        complianceResults[1].passed ? 1 : 0,
        complianceResults[2].passed ? 1 : 0,
        analysis.crackTimeSeconds
      );

      const complianceStmt = db.prepare(
        'INSERT INTO compliance_reports (audit_history_id, standard, passed, details) VALUES (?, ?, ?, ?)'
      );
      for (const cr of complianceResults) {
        complianceStmt.run(result.lastInsertRowid, cr.standard, cr.passed ? 1 : 0, JSON.stringify(cr));
      }

      results.push({
        id: result.lastInsertRowid,
        label: item.label || null,
        analysis,
        breach: breachResult,
        compliance: complianceResults,
      });
    }

    // Calculate summary stats
    const scores = results.map((r) => r.analysis.score);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const weakCount = results.filter((r) => r.analysis.score < 40).length;
    const strongCount = results.filter((r) => r.analysis.score >= 60).length;
    const compromisedCount = results.filter((r) => r.analysis.isCommonPassword).length;

    res.json({
      total: results.length,
      averageScore: avgScore,
      weakPasswords: weakCount,
      strongPasswords: strongCount,
      compromisedPasswords: compromisedCount,
      results,
    });
  } catch (error) {
    console.error('Bulk check error:', error);
    res.status(500).json({ error: 'Bulk analysis failed' });
  }
});

// --- GET /api/audit/history ---
router.get('/history', authenticate, (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const countResult = db.prepare(
      'SELECT COUNT(*) as total FROM audit_history WHERE user_id = ?'
    ).get(req.user!.userId) as any;

    const records = db.prepare(`
      SELECT ah.*, at.name as target_name
      FROM audit_history ah
      LEFT JOIN audit_targets at ON ah.target_id = at.id
      WHERE ah.user_id = ?
      ORDER BY ah.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.user!.userId, limit, offset) as any[];

    const parsed = records.map((r) => ({
      ...r,
      warnings: r.warnings ? JSON.parse(r.warnings) : [],
      suggestions: r.suggestions ? JSON.parse(r.suggestions) : [],
    }));

    res.json({
      records: parsed,
      pagination: {
        page,
        limit,
        total: countResult.total,
        totalPages: Math.ceil(countResult.total / limit),
      },
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch audit history' });
  }
});

// --- GET /api/audit/history/:id ---
router.get('/history/:id', authenticate, (req: Request, res: Response) => {
  try {
    const record = db.prepare(`
      SELECT ah.*, at.name as target_name
      FROM audit_history ah
      LEFT JOIN audit_targets at ON ah.target_id = at.id
      WHERE ah.id = ? AND ah.user_id = ?
    `).get(req.params.id, req.user!.userId) as any;

    if (!record) {
      res.status(404).json({ error: 'Audit record not found' });
      return;
    }

    const complianceReports = db.prepare(
      'SELECT * FROM compliance_reports WHERE audit_history_id = ?'
    ).all(req.params.id) as any[];

    res.json({
      ...record,
      warnings: record.warnings ? JSON.parse(record.warnings) : [],
      suggestions: record.suggestions ? JSON.parse(record.suggestions) : [],
      complianceReports: complianceReports.map((cr) => ({
        ...cr,
        details: cr.details ? JSON.parse(cr.details) : null,
      })),
    });
  } catch (error) {
    console.error('History detail error:', error);
    res.status(500).json({ error: 'Failed to fetch audit record' });
  }
});

// --- DELETE /api/audit/history/:id ---
router.delete('/history/:id', authenticate, (req: Request, res: Response) => {
  try {
    const result = db.prepare(
      'DELETE FROM audit_history WHERE id = ? AND user_id = ?'
    ).run(req.params.id, req.user!.userId);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Audit record not found' });
      return;
    }

    res.json({ message: 'Audit record deleted' });
  } catch (error) {
    console.error('Delete history error:', error);
    res.status(500).json({ error: 'Failed to delete audit record' });
  }
});

// --- GET /api/audit/stats ---
router.get('/stats', authenticate, (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const totalAudits = (db.prepare(
      'SELECT COUNT(*) as count FROM audit_history WHERE user_id = ?'
    ).get(userId) as any).count;

    const averageScore = (db.prepare(
      'SELECT COALESCE(ROUND(AVG(score)), 0) as avg FROM audit_history WHERE user_id = ?'
    ).get(userId) as any).avg;

    const scoreDistribution = db.prepare(`
      SELECT
        SUM(CASE WHEN score <= 20 THEN 1 ELSE 0 END) as very_weak,
        SUM(CASE WHEN score BETWEEN 21 AND 40 THEN 1 ELSE 0 END) as weak,
        SUM(CASE WHEN score BETWEEN 41 AND 60 THEN 1 ELSE 0 END) as moderate,
        SUM(CASE WHEN score BETWEEN 61 AND 80 THEN 1 ELSE 0 END) as strong,
        SUM(CASE WHEN score >= 81 THEN 1 ELSE 0 END) as very_strong
      FROM audit_history
      WHERE user_id = ?
    `).get(userId) as any;

    const compromisedCount = (db.prepare(
      'SELECT COUNT(*) as count FROM audit_history WHERE user_id = ? AND is_compromised = 1'
    ).get(userId) as any).count;

    const recentAudits = db.prepare(`
      SELECT id, score, strength, password_label, created_at
      FROM audit_history
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 5
    `).all(userId) as any[];

    const compliancePassRate = (db.prepare(`
      SELECT
        ROUND(AVG(compliance_nist) * 100) as nist_pass,
        ROUND(AVG(compliance_cis) * 100) as cis_pass,
        ROUND(AVG(compliance_pci) * 100) as pci_pass
      FROM audit_history
      WHERE user_id = ?
    `).get(userId) as any);

    res.json({
      totalAudits,
      averageScore,
      scoreDistribution,
      compromisedCount,
      recentAudits,
      compliancePassRate,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
