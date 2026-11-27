package dailygrind.equipment;

/** A brewing machine: it heats water, then extracts coffee its own way. */
public abstract class Machine {
    private final String name;

    protected Machine(String name) {
        this.name = name;
    }

    public String name() {
        return name;
    }

    public String brew(String drink) {
        return name + " heats water, then " + extract(drink);
    }

    protected abstract String extract(String drink);
}
