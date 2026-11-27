package dailygrind.loyalty;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.PriorityQueue;

/** The monthly loyalty contest: points per customer, and the top customers for the screen. */
public final class Leaderboard {
    /** One customer's place on the board. */
    private record Standing(String customer, int points) {}

    /** Most points first; on a tie, the name that sorts first. */
    private static final Comparator<Standing> RANKING =
            Comparator.comparingInt(Standing::points).reversed().thenComparing(Standing::customer);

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
        if (count < 0) {
            throw new IllegalArgumentException("count must not be negative");
        }
        PriorityQueue<Standing> ranking = new PriorityQueue<>(RANKING);
        for (Map.Entry<String, Integer> entry : points.entrySet()) {
            ranking.offer(new Standing(entry.getKey(), entry.getValue()));
        }
        List<String> result = new ArrayList<>();
        while (result.size() < count && !ranking.isEmpty()) {
            result.add(ranking.poll().customer());
        }
        return result;
    }

    /** Month-end clean-up: drops every customer with fewer than minimum points. */
    public void removeBelow(int minimum) {
        points.values().removeIf(total -> total < minimum);
    }
}
