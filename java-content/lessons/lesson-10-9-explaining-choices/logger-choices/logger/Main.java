package logger;

/** One logger: plain text to the console, and JSON to an audit file kept in memory. */
public final class Main {
    public static void main(String[] args) {
        MemorySink auditFile = new MemorySink();
        Logger logger = new Logger();
        logger.addOutput(new PlainFormatter(), new ConsoleSink("console"));
        logger.addOutput(new JsonFormatter(), auditFile);

        logger.log(Level.WARN, "disk almost full");
        logger.log(Level.ERROR, "payment service down");

        System.out.println("audit file holds " + auditFile.lines().size() + " lines:");
        auditFile.lines().forEach(System.out::println);
    }
}
