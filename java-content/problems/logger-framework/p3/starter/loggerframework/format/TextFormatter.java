package loggerframework.format;

import loggerframework.model.LogRecord;

/** The part 1 line, "time LEVEL [thread] logger: message", as a formatter of its own. */
public final class TextFormatter implements Formatter {

    @Override
    public String format(LogRecord record) {
        return record.time() + " " + record.level() + " [" + record.thread() + "] " + record.logger() + ": "
                + record.message();
    }
}
