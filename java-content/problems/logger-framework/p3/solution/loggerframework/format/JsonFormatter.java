package loggerframework.format;

import loggerframework.model.LogRecord;

/** One JSON object per line, with every field of the record, for tools that read logs. */
public final class JsonFormatter implements Formatter {

    @Override
    public String format(LogRecord record) {
        return "{\"time\":" + quote(record.time().toString())
                + ",\"level\":" + quote(record.level().name())
                + ",\"logger\":" + quote(record.logger())
                + ",\"thread\":" + quote(record.thread())
                + ",\"message\":" + quote(record.message()) + "}";
    }

    /** A JSON string: quotes, backslashes and control characters escaped, so the line stays one valid line. */
    private static String quote(String text) {
        StringBuilder out = new StringBuilder(text.length() + 2).append('"');
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                default -> {
                    if (c < 0x20) {
                        out.append(String.format("\\u%04x", (int) c));
                    } else {
                        out.append(c);
                    }
                }
            }
        }
        return out.append('"').toString();
    }
}
