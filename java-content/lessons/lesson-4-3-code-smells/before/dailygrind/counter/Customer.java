package dailygrind.counter;

import java.util.Objects;

/** A café customer: a name, whether they are a member, and how often they have visited. */
public class Customer {
    private final String name;
    private final boolean member;
    private final int visits;

    public Customer(String name, boolean member, int visits) {
        this.name = Objects.requireNonNull(name, "name");
        this.member = member;
        this.visits = visits;
    }

    public String getName() {
        return name;
    }

    public boolean isMember() {
        return member;
    }

    public int getVisits() {
        return visits;
    }
}
