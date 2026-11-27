package loggerframework.model;

/** How serious a message is, from least to most serious. Leave this file as it is. */
public enum Level {
    DEBUG,
    INFO,
    WARN,
    ERROR;

    /** True when this level is the threshold or more serious than it. */
    public boolean atLeast(Level threshold) {
        return compareTo(threshold) >= 0;
    }
}
