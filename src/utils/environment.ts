/**
 * Environment validation and configuration utilities
 */

import Joi from 'joi';
import { logger } from './logger.js';

// Define environment schema
const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(8080),
  HOST: Joi.string().default('0.0.0.0'),
  
  // SIM.ai Configuration
  SIM_API_URL: Joi.string().uri().required(),
  SIM_API_KEY: Joi.string().required(),
  
  // Qwen Configuration
  QWEN_API_KEY: Joi.string().optional(),
  DASHSCOPE_API_KEY: Joi.string().optional(),
  
  // Database Configuration
  CHROMA_DB_PATH: Joi.string().default('./data/chroma'),
  REDIS_URL: Joi.string().uri().optional(),
  
  // Security Configuration
  JWT_SECRET: Joi.string().min(32).optional(),
  ENCRYPTION_KEY: Joi.string().min(32).optional(),
  
  // Performance Configuration
  MAX_CONTEXT_SIZE: Joi.number().positive().default(100000),
  ANALYSIS_TIMEOUT: Joi.number().positive().default(300000),
  TRANSFORMATION_TIMEOUT: Joi.number().positive().default(600000),
  KNOWLEDGE_CACHE_SIZE: Joi.number().positive().default(1000),
  
  // Feature Flags
  ENABLE_METRICS: Joi.boolean().default(true),
  ENABLE_AUDIT_LOG: Joi.boolean().default(true),
  ENABLE_SPEC_KIT: Joi.boolean().default(true),
  ENABLE_AGENTSCOPE: Joi.boolean().default(true),
  
  // File Processing Configuration
  MAX_FILE_SIZE: Joi.number().positive().default(10485760), // 10MB
  ALLOWED_FILE_TYPES: Joi.string().default('json,yaml,yml,md,txt,docx'),
  
  // Logging Configuration
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly').default('info'),
  LOG_FILE: Joi.string().optional(),
  AUDIT_LOG_FILE: Joi.string().optional()
}).unknown(true); // Allow unknown environment variables

/**
 * Validate environment variables
 */
export async function validateEnvironment(): Promise<void> {
  try {
    const { error, value } = envSchema.validate(process.env, {
      abortEarly: false,
      stripUnknown: false
    });
    
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      logger.error('Environment validation failed:', { errors: errorMessages });
      throw new Error(`Environment validation failed: ${errorMessages.join(', ')}`);
    }
    
    // Update process.env with validated values
    Object.assign(process.env, value);
    
    logger.info('✅ Environment validation passed');
    
    // Log configuration summary (without sensitive data)
    const configSummary = {
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT,
      host: process.env.HOST,
      logLevel: process.env.LOG_LEVEL,
      features: {
        metrics: process.env.ENABLE_METRICS === 'true',
        auditLog: process.env.ENABLE_AUDIT_LOG === 'true',
        specKit: process.env.ENABLE_SPEC_KIT === 'true',
        agentScope: process.env.ENABLE_AGENTSCOPE === 'true'
      }
    };
    
    logger.info('Configuration summary:', configSummary);
    
  } catch (error) {
    logger.error('Failed to validate environment:', error);
    throw error;
  }
}

/**
 * Get configuration values with type safety
 */
export const config = {
  // Server configuration
  server: {
    port: parseInt(process.env.PORT || '8080', 10),
    host: process.env.HOST || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development'
  },
  
  // SIM.ai configuration
  sim: {
    apiUrl: process.env.SIM_API_URL!,
    apiKey: process.env.SIM_API_KEY!
  },
  
  // Qwen configuration
  qwen: {
    apiKey: process.env.QWEN_API_KEY,
    dashscopeApiKey: process.env.DASHSCOPE_API_KEY
  },
  
  // Database configuration
  database: {
    chromaDbPath: process.env.CHROMA_DB_PATH || './data/chroma',
    redisUrl: process.env.REDIS_URL
  },
  
  // Security configuration
  security: {
    jwtSecret: process.env.JWT_SECRET,
    encryptionKey: process.env.ENCRYPTION_KEY
  },
  
  // Performance configuration
  performance: {
    maxContextSize: parseInt(process.env.MAX_CONTEXT_SIZE || '100000', 10),
    analysisTimeout: parseInt(process.env.ANALYSIS_TIMEOUT || '300000', 10),
    transformationTimeout: parseInt(process.env.TRANSFORMATION_TIMEOUT || '600000', 10),
    knowledgeCacheSize: parseInt(process.env.KNOWLEDGE_CACHE_SIZE || '1000', 10)
  },
  
  // Feature flags
  features: {
    metrics: process.env.ENABLE_METRICS === 'true',
    auditLog: process.env.ENABLE_AUDIT_LOG === 'true',
    specKit: process.env.ENABLE_SPEC_KIT === 'true',
    agentScope: process.env.ENABLE_AGENTSCOPE === 'true'
  },
  
  // File processing configuration
  files: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10),
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'json,yaml,yml,md,txt,docx').split(','),
    uploadDir: process.env.UPLOAD_DIR || './uploads'
  },
  
  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE,
    auditFile: process.env.AUDIT_LOG_FILE
  }
};

/**
 * Check if running in development mode
 */
export const isDevelopment = (): boolean => {
  return config.server.nodeEnv === 'development';
};

/**
 * Check if running in production mode
 */
export const isProduction = (): boolean => {
  return config.server.nodeEnv === 'production';
};

/**
 * Check if running in test mode
 */
export const isTest = (): boolean => {
  return config.server.nodeEnv === 'test';
};