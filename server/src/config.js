require('dotenv').config();

const REQUIRED_ENV_VARS = ['DATABASE_URL', 'PORT'];

function writeStartupFailure(payload) {
    process.stderr.write(`${JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'fatal',
        event: 'startup_configuration_error',
        ...payload
    })}\n`);
}

function validateEnvironment() {
    const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        writeStartupFailure({
            message: 'Required environment variables are missing.',
            missing
        });
        process.exit(1);
    }

    const port = Number(process.env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        writeStartupFailure({
            message: 'PORT must be an integer between 1 and 65535.',
            invalid: { PORT: process.env.PORT }
        });
        process.exit(1);
    }
}

const config = {
    databaseUrl: process.env.DATABASE_URL,
    port: Number(process.env.PORT),
    nodeEnv: process.env.NODE_ENV || 'development'
};

module.exports = { config, validateEnvironment };
