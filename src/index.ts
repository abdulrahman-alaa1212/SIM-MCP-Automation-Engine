#!/usr/bin/env node

/**
 * SIM-MCP Automation Engine
 * PhD-level automation consulting engine
 * 
 * Entry point for the application
 */

import { config } from 'dotenv';
import { logger } from './utils/logger.js';
import { AutomationEngine } from './core/automation-engine.js';
import { ModernAutomationEngine } from './core/modern-automation-engine.js';
import { validateEnvironment } from './utils/environment.js';

// Load environment variables
config();

async function main(): Promise<void> {
  try {
    // Validate environment configuration
    await validateEnvironment();
    
    logger.info('🚀 Starting SIM-MCP Automation Engine...');
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`Port: ${process.env.PORT || 8080}`);
    
    // Initialize the modern automation engine
    const engine = new ModernAutomationEngine({
      enableExpertRouting: true,
      enableAdvancedContext: true,
      enableConvexIntegration: true,
      enableSpecDriven: true,
      maxContextTokens: 256000,
      expertPoolSize: 8
    });
    await engine.initialize();
    
    // Start the server
    await engine.start();
    
    logger.info('✅ SIM-MCP Automation Engine started successfully');
    
    // Graceful shutdown handling
    process.on('SIGINT', async () => {
      logger.info('🛑 Received SIGINT, shutting down gracefully...');
      await engine.shutdown();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      logger.info('🛑 Received SIGTERM, shutting down gracefully...');
      await engine.shutdown();
      process.exit(0);
    });
    
  } catch (error) {
    logger.error('❌ Failed to start SIM-MCP Automation Engine:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the application
main().catch((error) => {
  logger.error('Fatal error during startup:', error);
  process.exit(1);
});