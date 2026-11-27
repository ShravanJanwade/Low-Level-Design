package logger;

/** Turns a record into one line of text. Formats vary independently of where the lines go. */
public interface Formatter {
    String format(LogRecord record);
}
