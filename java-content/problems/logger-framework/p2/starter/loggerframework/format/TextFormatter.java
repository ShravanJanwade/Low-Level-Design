package loggerframework.format;

import loggerframework.model.LogRecord;

/** Part 2: the part 1 line, "time LEVEL [thread] logger: message", as a formatter of its own. */
public final class TextFormatter implements Formatter {

    @Override
    public String format(LogRecord record) {
        throw new UnsupportedOperationException("Part 2: build the part 1 line");
    }
}
