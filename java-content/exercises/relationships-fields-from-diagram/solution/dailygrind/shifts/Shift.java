package dailygrind.shifts;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** One shift at the café: run by a manager, staffed by baristas, with its own task list. */
public final class Shift {
    private final Manager manager;
    private final List<Barista> baristas;
    private final List<Task> tasks = new ArrayList<>();

    public Shift(Manager manager, List<Barista> baristas) {
        this.manager = Objects.requireNonNull(manager, "manager");
        this.baristas = List.copyOf(baristas);
    }

    public void addTask(String description) {
        tasks.add(new Task(description));
    }

    public String managerName() {
        return manager.name();
    }

    public int baristaCount() {
        return baristas.size();
    }

    public int taskCount() {
        return tasks.size();
    }
}
