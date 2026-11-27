package loggerframework.handler;

import java.util.Objects;
import loggerframework.model.LogRecord;
import loggerframework.sink.Sink;

/** Turns each record that reaches it into a line of text, writes it to a sink, and passes the record on. */
public final class SinkHandler extends LogHandler {
    private final Sink sink;

    public SinkHandler(Sink sink) {
        this.sink = Objects.requireNonNull(sink, "sink");
    }

    @Override
    protected boolean process(LogRecord record) {
        sink.write(record.time() + " " + record.level() + " [" + record.thread() + "] " + record.logger() + ": "
                + record.message());
        return true;
    }
}
