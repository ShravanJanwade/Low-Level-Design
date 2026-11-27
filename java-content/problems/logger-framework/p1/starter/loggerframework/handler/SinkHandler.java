package loggerframework.handler;

import loggerframework.model.LogRecord;
import loggerframework.sink.Sink;

/** Turns each record that reaches it into a line of text, writes it to a sink, and passes the record on. */
public final class SinkHandler extends LogHandler {

    public SinkHandler(Sink sink) {
        throw new UnsupportedOperationException("Part 1: keep the sink");
    }

    @Override
    protected boolean process(LogRecord record) {
        throw new UnsupportedOperationException("Part 1: write \"time LEVEL [thread] logger: message\" to the sink, then pass the record on");
    }
}
