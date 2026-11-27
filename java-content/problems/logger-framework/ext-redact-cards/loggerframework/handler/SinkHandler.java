package loggerframework.handler;

import java.util.Objects;
import loggerframework.format.Formatter;
import loggerframework.model.LogRecord;
import loggerframework.sink.Sink;

/** Formats each record that reaches it, writes the line to a sink, and passes the record on. */
public final class SinkHandler extends LogHandler {
    private final Formatter formatter;
    private final Sink sink;

    public SinkHandler(Formatter formatter, Sink sink) {
        this.formatter = Objects.requireNonNull(formatter, "formatter");
        this.sink = Objects.requireNonNull(sink, "sink");
    }

    @Override
    protected boolean process(LogRecord record) {
        sink.write(formatter.format(record));
        return true;
    }
}
