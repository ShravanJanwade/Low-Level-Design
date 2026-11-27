package dailygrind.reports;

/** The implementor side of the bridge: how each piece of a report is written. */
public interface ReportFormat {
    /** The opening line of a report. */
    String title(String name);

    /** One labeled number, such as a drink and the cups sold. */
    String row(String label, long count);
}
