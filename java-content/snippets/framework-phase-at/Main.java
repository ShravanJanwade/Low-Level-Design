public class Main {
    static final String[] PHASES = {
        "Clarify", "Entities", "Relationships", "Public API", "Class diagram",
        "Patterns", "Code", "Edge cases", "Extensions", "Tests"
    };
    static final int[] SIXTY_MINUTES = {5, 4, 3, 5, 6, 3, 22, 4, 4, 4};

    /** The phase running at a minute of the round: each phase owns the minutes from its start to just before its end. */
    static String phaseAt(int minute) {
        int end = 0;
        for (int i = 0; i < SIXTY_MINUTES.length; i++) {
            end += SIXTY_MINUTES[i];
            if (minute < end) {
                return PHASES[i];
            }
        }
        return PHASES[PHASES.length - 1];
    }

    public static void main(String[] args) {
        for (int minute : new int[] {5, 17, 26, 47, 48}) {
            System.out.println(minute + " " + phaseAt(minute));
        }
    }
}
