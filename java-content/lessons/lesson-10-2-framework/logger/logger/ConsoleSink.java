package logger;

/** Writes each message to standard output as "[LEVEL] message". */
public final class ConsoleSink implements Sink {
    @Override
    public void write(LogLevel level, String message) {
        System.out.println("[" + level + "] " + message);
    }
}
