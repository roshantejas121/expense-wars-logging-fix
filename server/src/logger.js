function serializeError(error) {
    if (!(error instanceof Error)) {
        return { message: String(error) };
    }

    return {
        name: error.name,
        message: error.message,
        stack: error.stack
    };
}

function write(level, event, context = {}) {
    const entry = {
        timestamp: new Date().toISOString(),
        level,
        event,
        ...context
    };

    const output = `${JSON.stringify(entry)}\n`;
    if (level === 'error' || level === 'fatal') {
        process.stderr.write(output);
    } else {
        process.stdout.write(output);
    }
}

const logger = {
    info(event, context) {
        write('info', event, context);
    },
    warn(event, context) {
        write('warn', event, context);
    },
    error(event, context) {
        write('error', event, {
            ...context,
            ...(context && context.error ? { error: serializeError(context.error) } : {})
        });
    },
    fatal(event, context) {
        write('fatal', event, context);
    }
};

module.exports = { logger, serializeError };
