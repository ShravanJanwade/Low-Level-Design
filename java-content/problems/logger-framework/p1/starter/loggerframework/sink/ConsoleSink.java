package loggerframework.sink;

import java.io.PrintStream;

/** Prints each line on its own line. Main passes System.out; a test passes a stream it can read back. */
public final class ConsoleSink implements Sink {

    public ConsoleSink(PrintStream out) {
        throw new UnsupportedOperationException("Part 1: keep the stream");
    }

    @Override
    public void write(String line) {
        throw new UnsupportedOperationException("Part 1: print the line");
    }
}
