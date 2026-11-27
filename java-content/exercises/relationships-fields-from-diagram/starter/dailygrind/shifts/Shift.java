package dailygrind.shifts;

/** One shift at the café: run by a manager, staffed by baristas, with its own task list. */
public final class Shift {
    // Add the fields and the constructor that the diagram shows.

    public void addTask(String description) {
        throw new UnsupportedOperationException("Create a Task and keep it in the shift's own list");
    }

    public String managerName() {
        throw new UnsupportedOperationException("Return the name of the shift's manager");
    }

    public int baristaCount() {
        throw new UnsupportedOperationException("Return how many baristas work this shift");
    }

    public int taskCount() {
        throw new UnsupportedOperationException("Return how many tasks the shift has");
    }
}
