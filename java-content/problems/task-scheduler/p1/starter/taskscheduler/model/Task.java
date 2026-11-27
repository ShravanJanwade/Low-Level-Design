package taskscheduler.model;

/** A piece of work to run later, wrapped as an object so the scheduler can queue it. */
@FunctionalInterface
public interface Task {
    void run() throws Exception;
}
