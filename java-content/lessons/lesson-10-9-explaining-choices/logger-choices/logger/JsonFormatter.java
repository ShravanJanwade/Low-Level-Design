package logger;

/** One JSON object per line, for tools that read logs. */
public final class JsonFormatter implements Formatter {
    @Override
    public String format(LogRecord record) {
        return "{\"level\":\"" + record.level() + "\",\"message\":\"" + escape(record.message()) + "\"}";
    }

    private static String escape(String text) {
        return text.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
