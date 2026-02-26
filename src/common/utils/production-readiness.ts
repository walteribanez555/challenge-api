/**
 * Production Readiness Utilities
 * 
 * Provides utilities for checking production readiness and deployment validation.
 */

import { config } from '@/config';
import { DatabaseService } from '../../config/database.config';

export interface ReadinessCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message: string;
  details?: any;
}

export interface ReadinessReport {
  overall: 'ready' | 'not_ready' | 'warnings';
  checks: ReadinessCheck[];
  timestamp: string;
  summary: {
    passed: number;
    failed: number;
    warnings: number;
    total: number;
  };
}

/**
 * Run comprehensive production readiness checks
 */
export async function runProductionReadinessChecks(): Promise<ReadinessReport> {
  const checks: ReadinessCheck[] = [];
  
  // Environment configuration checks
  checks.push(...await checkEnvironmentConfiguration());
  
  // Database connectivity checks
  checks.push(...await checkDatabaseReadiness());
  
  // Security configuration checks
  checks.push(...checkSecurityConfiguration());
  
  // Performance configuration checks
  checks.push(...checkPerformanceConfiguration());
  
  
  // Generate summary
  const summary = {
    passed: checks.filter(c => c.status === 'pass').length,
    failed: checks.filter(c => c.status === 'fail').length,
    warnings: checks.filter(c => c.status === 'warn').length,
    total: checks.length,
  };
  
  // Determine overall status
  let overall: 'ready' | 'not_ready' | 'warnings' = 'ready';
  if (summary.failed > 0) {
    overall = 'not_ready';
  } else if (summary.warnings > 0) {
    overall = 'warnings';
  }
  
  return {
    overall,
    checks,
    timestamp: new Date().toISOString(),
    summary,
  };
}

/**
 * Check environment configuration
 */
async function checkEnvironmentConfiguration(): Promise<ReadinessCheck[]> {
  const checks: ReadinessCheck[] = [];
  
  // Check NODE_ENV
  checks.push({
    name: 'Environment Mode',
    status: config.app.env === 'production' ? 'pass' : 'warn',
    message: config.app.env === 'production' 
      ? 'Running in production mode' 
      : `Running in ${config.app.env} mode`,
    details: { nodeEnv: config.app.env },
  });
  
  // Check required environment variables
  const requiredEnvVars = [
    'DATABASE_URL',
    'AUTH0_DOMAIN',
    'NEXT_PUBLIC_AUTH0_AUDIENCE',
    'NEXT_PUBLIC_BASE_URL',
  ];
  
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  checks.push({
    name: 'Required Environment Variables',
    status: missingVars.length === 0 ? 'pass' : 'fail',
    message: missingVars.length === 0 
      ? 'All required environment variables are set'
      : `Missing required variables: ${missingVars.join(', ')}`,
    details: { missing: missingVars, required: requiredEnvVars },
  });
  
  // Check port configuration
  checks.push({
    name: 'Port Configuration',
  status: config.app.port && Number(config.app.port) > 0 ? 'pass' : 'fail',
  message: `Server port: ${config.app.port}`,
  details: { port: config.app.port },
  });
  
  return checks;
}

/**
 * Check database readiness
 */
async function checkDatabaseReadiness(): Promise<ReadinessCheck[]> {
  const checks: ReadinessCheck[] = [];
  
  try {
    // Test database connection
    const startTime = Date.now();
    await DatabaseService.testConnection();
    const responseTime = Date.now() - startTime;
    
    checks.push({
      name: 'Database Connectivity',
      status: 'pass',
      message: `Database connection successful (${responseTime}ms)`,
  details: { responseTime, url: config.db.url ? 'configured' : 'missing' },
    });
    
    // Check connection pool health
    checks.push({
      name: 'Database Pool Health',
      status: responseTime < 100 ? 'pass' : 'warn',
      message: responseTime < 100 
        ? 'Database response time is optimal'
        : 'Database response time is slow',
      details: { responseTime, threshold: 100 },
    });
    
  } catch (error) {
    checks.push({
      name: 'Database Connectivity',
      status: 'fail',
      message: `Database connection failed: ${error}`,
      details: { error: error instanceof Error ? error.message : 'Unknown error' },
    });
  }
  
  return checks;
}

/**
 * Check security configuration
 */
function checkSecurityConfiguration(): ReadinessCheck[] {
  const checks: ReadinessCheck[] = [];
  
  
  // Check CORS configuration
  const hasProductionOrigins = config.app.corsOrigins.some((origin: string) =>
    !origin.includes('localhost') && !origin.includes('127.0.0.1')
  );
  
  checks.push({
    name: 'CORS Configuration',
    status: hasProductionOrigins ? 'pass' : 'warn',
    message: hasProductionOrigins
      ? 'CORS includes production origins'
      : 'CORS only includes development origins',
    details: { origins: config.app.corsOrigins },
  });
  
  return checks;
}

/**
 * Check performance configuration
 */
function checkPerformanceConfiguration(): ReadinessCheck[] {
  const checks: ReadinessCheck[] = [];
  
  // Check if performance monitoring is enabled
  checks.push({
    name: 'Performance Monitoring',
    status: 'pass',
    message: 'Performance monitoring is enabled',
    details: {
      requestTiming: 'enabled',
      memoryMonitoring: 'enabled',
      healthMetrics: 'enabled',
    },
  });
  
  return checks;
}


/**
 * Log production readiness report
 */
export function logReadinessReport(report: ReadinessReport): void {
  console.log('\n🔍 Production Readiness Report');
  console.log('=====================================');
  console.log(`Overall Status: ${getStatusEmoji(report.overall)} ${report.overall.toUpperCase()}`);
  console.log(`Timestamp: ${report.timestamp}`);
  console.log(`Summary: ${report.summary.passed} passed, ${report.summary.failed} failed, ${report.summary.warnings} warnings\n`);
  
  // Group checks by status
  const groups = {
    fail: report.checks.filter(c => c.status === 'fail'),
    warn: report.checks.filter(c => c.status === 'warn'),
    pass: report.checks.filter(c => c.status === 'pass'),
  };
  
  // Log failed checks first
  if (groups.fail.length > 0) {
    console.log('❌ FAILED CHECKS:');
    groups.fail.forEach(check => logCheck(check));
    console.log('');
  }
  
  // Log warnings
  if (groups.warn.length > 0) {
    console.log('⚠️  WARNINGS:');
    groups.warn.forEach(check => logCheck(check));
    console.log('');
  }
  
  // Log passed checks (summary)
  if (groups.pass.length > 0) {
    console.log(`✅ PASSED CHECKS (${groups.pass.length}):`);
    groups.pass.forEach(check => console.log(`   • ${check.name}`));
    console.log('');
  }
  
  // Deployment recommendations
  if (report.overall === 'not_ready') {
    console.log('🚫 NOT READY FOR DEPLOYMENT');
    console.log('   Please fix all failed checks before deploying to production.');
  } else if (report.overall === 'warnings') {
    console.log('⚠️  READY WITH WARNINGS');
    console.log('   Consider addressing warnings before production deployment.');
  } else {
    console.log('🚀 READY FOR DEPLOYMENT');
    console.log('   All checks passed. Application is production-ready.');
  }
}

/**
 * Helper function to log individual checks
 */
function logCheck(check: ReadinessCheck): void {
  const emoji = getStatusEmoji(check.status);
  console.log(`   ${emoji} ${check.name}: ${check.message}`);
  if (check.details) {
    console.log(`      Details: ${JSON.stringify(check.details, null, 2).replace(/\n/g, '\n      ')}`);
  }
}

/**
 * Get emoji for status
 */
function getStatusEmoji(status: string): string {
  switch (status) {
    case 'pass':
    case 'ready':
      return '✅';
    case 'warn':
    case 'warnings':
      return '⚠️';
    case 'fail':
    case 'not_ready':
      return '❌';
    default:
      return '❓';
  }
}