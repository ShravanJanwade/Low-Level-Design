package dailygrind.training;

import java.util.List;
import java.util.Objects;

/** A recipe flashcard for new baristas, scheduled with a Leitner box like Blueprint's own cards. */
public final class RecipeCard {
    private static final List<Integer> INTERVAL_DAYS = List.of(1, 2, 4, 7, 15, 30);
    private static final int A_WEEK = 7;

    private final String front;
    private int box = 1;

    public RecipeCard(String front) {
        this.front = Objects.requireNonNull(front, "front");
    }

    /** Records one review and returns the number of days until the card comes back. */
    public int review(boolean knewIt) {
        box = knewIt ? Math.min(box + 1, INTERVAL_DAYS.size()) : 1;
        return intervalDays();
    }

    public int intervalDays() {
        return INTERVAL_DAYS.get(box - 1);
    }

    public boolean reachedAWeek() {
        return intervalDays() >= A_WEEK;
    }

    public String front() {
        return front;
    }
}
