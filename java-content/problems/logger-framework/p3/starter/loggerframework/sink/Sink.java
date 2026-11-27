package loggerframework.sink;

/** Where finished lines go: the console, a screen, a test's list. Leave this file as it is. */
public interface Sink {
    void write(String line);
}
