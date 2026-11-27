package inmemoryfilesystem;

import inmemoryfilesystem.service.FileSystem;
import java.util.function.Supplier;

/** Runs part 1 as a short shell session: make directories, write files, then list and read them. */
public final class Main {
    public static void main(String[] args) {
        FileSystem fs = new FileSystem();
        run("mkdir /docs/drafts", () -> fs.mkdir("/docs/drafts"));
        run("mkdir /music", () -> fs.mkdir("/music"));
        run("write /docs/todo.txt \"buy beans\"", () -> fs.writeFile("/docs/todo.txt", "buy beans"));
        run("write /docs/drafts/plan.md \"open a second cafe\"",
                () -> fs.writeFile("/docs/drafts/plan.md", "open a second cafe"));
        show("ls /", () -> fs.ls("/"));
        show("ls /docs", () -> fs.ls("/docs"));
        show("cat /docs/todo.txt", () -> fs.readFile("/docs/todo.txt"));
        run("write /docs/todo.txt \"buy beans and milk\"",
                () -> fs.writeFile("/docs/todo.txt", "buy beans and milk"));
        show("cat /docs/todo.txt", () -> fs.readFile("/docs/todo.txt"));
        show("cat /docs/missing.txt", () -> fs.readFile("/docs/missing.txt"));
        run("mkdir /docs/todo.txt/old", () -> fs.mkdir("/docs/todo.txt/old"));
    }

    private static void run(String command, Runnable action) {
        show(command, () -> {
            action.run();
            return null;
        });
    }

    /** Prints the command, then what it returned or the exception it threw. */
    private static void show(String command, Supplier<Object> action) {
        System.out.println("$ " + command);
        try {
            Object result = action.get();
            if (result != null) {
                System.out.println(result);
            }
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}
