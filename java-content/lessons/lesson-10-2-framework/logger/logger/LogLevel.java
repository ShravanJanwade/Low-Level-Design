package logger;

/** How serious a log message is, from least to most severe. */
public enum LogLevel {
    DEBUG,
    INFO,
    WARN,
    ERROR;

    /** True when this level is at least as severe as the minimum. */
    public boolean isAtLeast(LogLevel minimum) {
        return compareTo(minimum) >= 0;
    }
}
