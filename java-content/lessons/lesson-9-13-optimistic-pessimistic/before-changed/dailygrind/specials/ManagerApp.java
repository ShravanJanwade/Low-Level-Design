package dailygrind.specials;

import java.util.Objects;

/** A manager's phone app. Opening the editor checks the board out until the manager saves. */
public final class ManagerApp {
    private final String manager;
    private final SpecialsBoard specials;

    public ManagerApp(String manager, SpecialsBoard specials) {
        this.manager = Objects.requireNonNull(manager, "manager");
        this.specials = Objects.requireNonNull(specials, "specials");
    }

    /** The manager opens the editor; the board stays locked while they type. */
    public Board open() {
        return specials.checkOut(manager);
    }

    /** The phone calls this every minute while the editor is open, so the lock does not expire. */
    public void stillEditing() {
        specials.renew(manager);
    }

    /** The manager saves a new price on the board they opened. */
    public void setPrice(Board opened, String item, long cents) {
        specials.checkIn(manager, opened.withPrice(item, cents));
    }
}
