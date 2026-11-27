package logger;

/** The level, then the message: "WARN disk almost full". */
public final class PlainFormatter implements Formatter {
    @Override
    public String format(LogRecord record) {
        return record.level() + " " + record.message();
    }
}
