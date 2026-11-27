package logger;

import java.util.Objects;

/** Prints each line to standard output, after a short label. */
public final class ConsoleSink implements Sink {
    private final String label;

    public ConsoleSink(String label) {
        this.label = Objects.requireNonNull(label, "label");
    }

    @Override
    public void write(String line) {
        System.out.println(label + " | " + line);
    }
}
