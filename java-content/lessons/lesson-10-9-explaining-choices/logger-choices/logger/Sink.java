package logger;

/** Where formatted lines go. Sinks vary independently of how the lines are formatted. */
public interface Sink {
    void write(String line);
}
