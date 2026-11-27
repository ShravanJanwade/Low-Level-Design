package taskmanager;

import java.util.List;

/** The same bad tasks as before, but now the only way in is add, which checks them. */
public final class Main {
    public static void main(String[] args) {
        TaskList tasks = new TaskList();
        tasks.add(new Task(1, "Write tests"));
        tasks.add(new Task(2, "Review the design"));

        for (Task bad : List.of(new Task(3, " "), new Task(1, "Write tests again"), new Task(4, ""))) {
            try {
                tasks.add(bad);
            } catch (IllegalArgumentException e) {
                System.out.println("refused: " + e.getMessage());
            }
        }
        System.out.println("tasks: " + tasks.all().size());
    }
}
