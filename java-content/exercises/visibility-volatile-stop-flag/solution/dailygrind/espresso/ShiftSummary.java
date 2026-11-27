package dailygrind.espresso;

/** What the monitor saw during one shift. A record: final fields, so it is safe to share once built. */
public record ShiftSummary(long readings, int highestCelsius) {}
