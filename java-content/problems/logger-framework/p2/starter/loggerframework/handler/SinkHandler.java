package loggerframework.handler;

import java.util.Objects;
import loggerframework.format.Formatter;
import loggerframework.model.LogRecord;
import loggerframework.sink.Sink;

/** Turns each record that reaches it into a line of text, writes it to a sink, and passes the record on. */
public final class SinkHandler extends LogHandler {
    private final Sink sink;

    public SinkHandler(Sink sink) {
        this.sink = Objects.requireNonNull(sink, "sink");
    }

    /** Part 2: the line comes from the formatter it is given, not from code inside the handler. */
    public SinkHandler(Formatter formatter, Sink sink) {
        throw new UnsupportedOperationException("Part 2: keep the formatter and the sink, and format with it in process");
    }

    @Override
    protected boolean process(LogRecord record) {
        sink.write(record.time() + " " + record.level() + " [" + record.thread() + "] " + record.logger() + ": "
                + record.message());
        return true;
    }
}
