package logger;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Sends each message to every output; an output pairs any formatter with any sink. */
public final class Logger {
    private final List<Output> outputs = new ArrayList<>();

    public void addOutput(Formatter formatter, Sink sink) {
        outputs.add(new Output(formatter, sink));
    }

    public void log(Level level, String message) {
        LogRecord record = new LogRecord(level, message);
        for (Output output : outputs) {
            output.sink().write(output.formatter().format(record));
        }
    }

    /** One pairing of a format and a destination. */
    private record Output(Formatter formatter, Sink sink) {
        Output {
            Objects.requireNonNull(formatter, "formatter");
            Objects.requireNonNull(sink, "sink");
        }
    }
}
