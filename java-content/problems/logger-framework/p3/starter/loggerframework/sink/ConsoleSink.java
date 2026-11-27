package loggerframework.sink;

import java.io.PrintStream;
import java.util.Objects;

/** Prints each line on its own line. Main passes System.out; a test passes a stream it can read back. */
public final class ConsoleSink implements Sink {
    private final PrintStream out;

    public ConsoleSink(PrintStream out) {
        this.out = Objects.requireNonNull(out, "out");
    }

    @Override
    public void write(String line) {
        out.println(line);
    }
}
