package loggerframework.format;

import loggerframework.model.LogRecord;

/** Part 2: one JSON object per line, with every field of the record, for tools that read logs. */
public final class JsonFormatter implements Formatter {

    @Override
    public String format(LogRecord record) {
        throw new UnsupportedOperationException("Part 2: write time, level, logger, thread and message as JSON strings, escaped");
    }
}
