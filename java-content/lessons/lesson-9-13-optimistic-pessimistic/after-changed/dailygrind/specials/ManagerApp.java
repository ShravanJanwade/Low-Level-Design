package dailygrind.specials;

import java.util.Objects;

/** A manager's phone app. Opening the editor locks nothing; saving checks the version. */
public final class ManagerApp {
    private final String manager;
    private final SpecialsBoard specials;

    public ManagerApp(String manager, SpecialsBoard specials) {
        this.manager = Objects.requireNonNull(manager, "manager");
        this.specials = Objects.requireNonNull(specials, "specials");
    }

    /** The manager opens the editor on the latest board. Nobody else is held up. */
    public Board open() {
        return specials.current();
    }

    /** Saves a new price; throws StaleBoardException if the board changed since it was opened. */
    public Board setPrice(Board opened, String item, long cents) {
        return specials.save(opened.version(), board -> board.withPrice(item, cents));
    }

    public String manager() {
        return manager;
    }
}
