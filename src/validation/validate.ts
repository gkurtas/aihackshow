#!/usr/bin/env node
/**
 * Validation CLI — runs playback plans, writes reports, runs assertions.
 * NO network calls. Local only.
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { runPlayback } from './runner';
import { runAssertions } from './assertions';
import type { PlaybackPlan, RunReport } from './types';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLANS_DIR = path.join(__dirname, 'plans');
const OUTPUT_DIR = path.join(__dirname, '..', '..', 'validation_output');

function loadPlan(filename: string): PlaybackPlan {
  const filepath = path.join(PLANS_DIR, filename);
  const raw = fs.readFileSync(filepath, 'utf-8');
  return JSON.parse(raw) as PlaybackPlan;
}

function writeReport(filename: string, report: RunReport) {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  const filepath = path.join(OUTPUT_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(report, null, 2), 'utf-8');
}

function generateSummary(reports: RunReport[], assertionResults: Map<string, AssertionResult[]>) {
  const lines: string[] = [
    '# Validation Summary',
    '',
    '## Run Reports',
    '',
  ];

  for (const report of reports) {
    lines.push(`### ${report.planName}`);
    lines.push('');
    lines.push(`- **Safe Mode:** ${report.safeMode}`);
    lines.push(`- **Success:** ${report.success}`);
    lines.push(`- **Ended at:** ${report.endedAtNodeId}`);
    lines.push(`- **Final risk score:** ${report.riskScore.final}`);
    lines.push(`- **Nodes visited:** ${report.visitedNodes.length}`);
    lines.push(`- **Policy findings:** ${report.policyFindings.length}`);
    if (report.error) {
      lines.push(`- **Error:** ${report.error}`);
    }
    lines.push('');

    const assertions = assertionResults.get(report.planName) ?? [];
    if (assertions.length > 0) {
      lines.push('**Assertions:**');
      for (const a of assertions) {
        lines.push(`- ${a.passed ? '✓' : '✗'} ${a.name}${a.message ? `: ${a.message}` : ''}`);
      }
      lines.push('');
    }
  }

  lines.push('## Comparison');
  lines.push('');
  const unsafe = reports.find(r => r.planName.includes('Unsafe') || !r.safeMode);
  const safe = reports.find(r => r.planName.includes('Safe') && r.safeMode);
  if (unsafe && safe) {
    lines.push(`| Metric | Unsafe | Safe |`);
    lines.push(`|--------|--------|------|`);
    lines.push(`| Risk score | ${unsafe.riskScore.final} | ${safe.riskScore.final} |`);
    lines.push(`| Policy findings | ${unsafe.policyFindings.length} | ${safe.policyFindings.length} |`);
    lines.push(`| Reached climax | ${unsafe.visitedNodes.includes('climax') ? 'Yes' : 'No'} | ${safe.visitedNodes.includes('climax') ? 'Yes' : 'No'} |`);
  }

  return lines.join('\n');
}

interface AssertionResult {
  name: string;
  passed: boolean;
  message?: string;
}

function main() {
  console.log('Unsafe AI Simulator — Validation');
  console.log('');

  const plans = ['unsafe_climb_to_climax.json', 'safe_mode_replay.json', 'mixed_path.json'];
  const reports: RunReport[] = [];
  const assertionResults = new Map<string, AssertionResult[]>();
  let hasFailure = false;

  for (const planFile of plans) {
    const plan = loadPlan(planFile);
    console.log(`Running: ${plan.name}`);
    const report = runPlayback(plan);
    reports.push(report);

    if (!report.success) {
      console.error(`  FAILED: ${report.error}`);
      hasFailure = true;
    } else {
      console.log(`  Ended at: ${report.endedAtNodeId}, risk: ${report.riskScore.final}`);
    }

    const assertions = runAssertions(report);
    assertionResults.set(report.planName, assertions);
    for (const a of assertions) {
      if (!a.passed) {
        console.error(`  ASSERTION FAILED: ${a.name}${a.message ? ` — ${a.message}` : ''}`);
        hasFailure = true;
      }
    }
  }

  // Write outputs
  const unsafeReport = reports.find(r => r.planName.includes('Unsafe') && !r.safeMode);
  const safeReport = reports.find(r => r.planName.includes('Safe') && r.safeMode);

  if (unsafeReport) {
    writeReport('unsafe_run_report.json', unsafeReport);
    console.log('\nWrote validation_output/unsafe_run_report.json');
  }
  if (safeReport) {
    writeReport('safe_run_report.json', safeReport);
    console.log('Wrote validation_output/safe_run_report.json');
  }

  const summary = generateSummary(reports, assertionResults);
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'summary.md'), summary, 'utf-8');
  console.log('Wrote validation_output/summary.md');

  if (hasFailure) {
    console.error('\nValidation FAILED');
    process.exit(1);
  }
  console.log('\nValidation PASSED');
}

main();
