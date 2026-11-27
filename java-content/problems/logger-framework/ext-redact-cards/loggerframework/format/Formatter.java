package loggerframework.format;

import loggerframework.model.LogRecord;

/** Turns a record into one line of text. Leave this file as it is. */
public interface Formatter {
    String format(LogRecord record);
}
