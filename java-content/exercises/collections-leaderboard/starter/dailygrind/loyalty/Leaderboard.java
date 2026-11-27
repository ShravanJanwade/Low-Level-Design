package dailygrind.loyalty;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** The monthly loyalty contest: points per customer, and the top customers for the screen. */
public final class Leaderboard {
    private final Map<String, Integer> points = new HashMap<>();

    public void addPoints(String customer, int earned) {
        Objects.requireNonNull(customer, "customer");
        if (earned <= 0) {
            throw new IllegalArgumentException("earned must be positive");
        }
        points.merge(customer, earned, Integer::sum);
    }

    public int pointsOf(String customer) {
        return points.getOrDefault(customer, 0);
    }

    /** Up to count customers, most points first; ties go to the name that sorts first. */
    public List<String> top(int count) {
        throw new UnsupportedOperationException("Rank the customers with a PriorityQueue or a TreeMap");
    }

    /** Month-end clean-up: drops every customer with fewer than minimum points. */
    public void removeBelow(int minimum) {
        throw new UnsupportedOperationException("Remove the customers below minimum");
    }
}
