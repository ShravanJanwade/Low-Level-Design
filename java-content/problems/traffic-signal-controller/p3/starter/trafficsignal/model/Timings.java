package trafficsignal.model;

/** How long each phase lasts, in seconds. One tick is one second. The walk and minimum green are used from part 2. */
public record Timings(int greenSeconds, int yellowSeconds, int walkSeconds, int minGreenSeconds) {
    public Timings {
        if (greenSeconds < 1 || yellowSeconds < 1 || walkSeconds < 1 || minGreenSeconds < 1) {
            throw new IllegalArgumentException("Every phase lasts at least one second");
        }
        if (minGreenSeconds > greenSeconds) {
            throw new IllegalArgumentException("The minimum green cannot be longer than the green");
        }
    }
}
