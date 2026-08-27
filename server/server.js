const express = require('express');
const crypto = require('crypto');
const morgan = require('morgan');
const expenseRoutes = require('./src/routes/expenseRoutes');
const { config, validateEnvironment } = require('./src/config');
const { logger } = require('./src/logger');

validateEnvironment();

const app = express();

app.use((req, res, next) => {
    req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
    res.setHeader('X-Request-Id', req.requestId);
    next();
});

app.use(morgan((tokens, req, res) => JSON.stringify({
    timestamp: new Date().toISOString(),
    level: Number(tokens.status(req, res)) >= 500 ? 'error' : 'info',
    event: 'http_request_completed',
    requestId: req.requestId,
    method: tokens.method(req, res),
    path: tokens.url(req, res),
    status: Number(tokens.status(req, res)),
    durationMs: Number(tokens['response-time'](req, res)),
    contentLength: tokens.res(req, res, 'content-length') || undefined
}), {
    stream: {
        write: (message) => process.stdout.write(`${message.trim()}\n`)
    }
}));

app.use(express.json());
app.use('/expenses', expenseRoutes);

app.use((error, req, res, next) => {
    logger.error('unhandled_request_error', {
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl,
        error
    });

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        error: 'Internal server error',
        requestId: req.requestId
    });
});

const server = app.listen(config.port, () => {
    logger.info('server_started', {
        port: config.port,
        environment: config.nodeEnv
    });
});

function shutdown(signal) {
    logger.info('server_shutdown_started', { signal });
    server.close(() => {
        logger.info('server_shutdown_completed', { signal });
        process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = app;
