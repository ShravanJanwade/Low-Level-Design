package taskmanager;

import java.util.List;

/** Callers reach past TaskList's checks through methods it inherited and never checked. */
public final class Main {
    public static void main(String[] args) {
        TaskList tasks = new TaskList();
        tasks.add(new Task(1, "Write tests"));
        tasks.add(new Task(2, "Review the design"));
        tasks.add(0, new Task(3, " "));
        tasks.addAll(List.of(new Task(1, "Write tests again")));
        tasks.set(2, new Task(4, ""));

        long blankTitles = tasks.stream().filter(t -> t.title().isBlank()).count();
        long distinctIds = tasks.stream().map(Task::id).distinct().count();
        System.out.println("tasks: " + tasks.size());
        System.out.println("blank titles: " + blankTitles);
        System.out.println("duplicate ids: " + (tasks.size() - distinctIds));
    }
}
