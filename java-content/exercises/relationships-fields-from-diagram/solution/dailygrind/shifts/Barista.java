package dailygrind.shifts;

import java.util.Objects;

/** A barista on Daily Grind's staff. */
public final class Barista implements StaffMember {
    private final String name;

    public Barista(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    @Override
    public String name() {
        return name;
    }

    public String grindFor(String drink, Grinder grinder) {
        return name + " ground " + grinder.grind(drink);
    }
}
