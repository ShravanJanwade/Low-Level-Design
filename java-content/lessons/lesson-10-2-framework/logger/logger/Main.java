package logger;

import java.util.List;

/** The core flow: a logger set to INFO drops the debug line and prints the rest. */
public final class Main {
    public static void main(String[] args) {
        Logger logger = new Logger(LogLevel.INFO, List.of(new ConsoleSink()));
        logger.log(LogLevel.DEBUG, "cache warmed in 12 ms");
        logger.info("server started on port 8080");
        logger.warn("disk 91% full");
        logger.error("payment provider timed out");
    }
}
