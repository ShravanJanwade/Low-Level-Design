package dailygrind.shifts;

import java.util.Objects;

/** The manager who runs a shift. */
public final class Manager implements StaffMember {
    private final String name;

    public Manager(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    @Override
    public String name() {
        return name;
    }
}
