/**
 * Enhanced logging system with structured logging
 * Supports multiple transports and log levels
 */

import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6
};

// Define colors for each log level
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  verbose: 'grey',
  debug: 'white',
  silly: 'grey'
};

winston.addColors(logColors);

// Create custom format
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] })
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let metaStr = '';
    if (Object.keys(meta).length > 0) {
      metaStr = ` ${JSON.stringify(meta)}`;
    }
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

// Create transports
const transports: winston.transport[] = [];

// Console transport for development
if (process.env.NODE_ENV !== 'production') {
  transports.push(
    new winston.transports.Console({
      level: process.env.LOG_LEVEL || 'debug',
      format: consoleFormat
    })
  );
}

// File transports for production
if (process.env.NODE_ENV === 'production' || process.env.LOG_FILE) {
  const logDir = path.resolve(process.cwd(), 'logs');
  
  // Error log file
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: customFormat,
      maxsize: 10485760, // 10MB
      maxFiles: 5
    })
  );
  
  // Combined log file
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: customFormat,
      maxsize: 10485760, // 10MB
      maxFiles: 10
    })
  );
  
  // Audit log file if enabled
  if (process.env.ENABLE_AUDIT_LOG === 'true') {
    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, 'audit.log'),
        level: 'info',
        format: customFormat,
        maxsize: 10485760, // 10MB
        maxFiles: 20
      })
    );
  }
}

// Create logger instance
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels: logLevels,
  format: customFormat,
  defaultMeta: { 
    service: 'sim-mcp-automation-engine',
    version: process.env.npm_package_version || '1.0.0'
  },
  transports,
  exitOnError: false
});

// Create audit logger for security events
export const auditLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
    winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] })
  ),
  defaultMeta: { 
    service: 'sim-mcp-automation-engine-audit',
    type: 'audit'
  },
  transports: [
    new winston.transports.File({
      filename: path.resolve(process.cwd(), 'logs', 'audit.log'),
      maxsize: 10485760,
      maxFiles: 30
    })
  ]
});

// Helper functions for structured logging
export const loggers = {
  // System events
  system: (message: string, meta?: any) => logger.info(message, { category: 'system', ...meta }),
  
  // API requests
  api: (message: string, meta?: any) => logger.http(message, { category: 'api', ...meta }),
  
  // MCP operations
  mcp: (message: string, meta?: any) => logger.info(message, { category: 'mcp', ...meta }),
  
  // AgentScope operations
  agent: (message: string, meta?: any) => logger.info(message, { category: 'agent', ...meta }),
  
  // Workflow operations
  workflow: (message: string, meta?: any) => logger.info(message, { category: 'workflow', ...meta }),
  
  // Security events
  security: (message: string, meta?: any) => {
    logger.warn(message, { category: 'security', ...meta });
    auditLogger.info(message, { category: 'security', ...meta });
  },
  
  // Performance metrics
  performance: (message: string, meta?: any) => logger.info(message, { category: 'performance', ...meta }),
  
  // Error tracking
  error: (message: string, error?: Error, meta?: any) => {
    logger.error(message, { 
      category: 'error', 
      error: error?.message,
      stack: error?.stack,
      ...meta 
    });
  }
};

// Export default logger
export default logger;