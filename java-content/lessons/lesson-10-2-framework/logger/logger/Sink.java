package logger;

/** Where log lines go: the console, a file, or a list in a test. Each destination is one implementation. */
public interface Sink {
    void write(LogLevel level, String message);
}
