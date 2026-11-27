package inmemoryfilesystem;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;

import inmemoryfilesystem.service.FileSystem;
import java.util.function.Supplier;

/** Runs parts 1 and 2 as a short shell session: build a small tree, read it, then search it. */
public final class Main {
    private static final int SONG_BYTES = 4_000;

    public static void main(String[] args) {
        FileSystem fs = new FileSystem();
        run("mkdir /docs/drafts", () -> fs.mkdir("/docs/drafts"));
        run("mkdir /music", () -> fs.mkdir("/music"));
        run("write /docs/todo.txt \"buy beans\"", () -> fs.writeFile("/docs/todo.txt", "buy beans"));
        run("write /docs/drafts/todo.txt \"buy cups\"", () -> fs.writeFile("/docs/drafts/todo.txt", "buy cups"));
        run("write /docs/drafts/plan.md \"open a second cafe\"",
                () -> fs.writeFile("/docs/drafts/plan.md", "open a second cafe"));
        run("write /music/jazz.mp3 (" + SONG_BYTES + " bytes)",
                () -> fs.writeFile("/music/jazz.mp3", "x".repeat(SONG_BYTES)));
        show("ls /docs", () -> fs.ls("/docs"));
        show("cat /docs/todo.txt", () -> fs.readFile("/docs/todo.txt"));
        show("find / -name todo.txt", () -> fs.find("/", named("todo.txt")));
        show("find / -name '*.txt' -o -name '*.md'", () -> fs.find("/", hasExtension("txt").or(hasExtension("md"))));
        show("find / -size +100c", () -> fs.find("/", largerThan(100)));
        show("find /docs ! -name '*.txt'", () -> fs.find("/docs", hasExtension("txt").not()));
        show("find /music/jazz.mp3 -name '*.mp3'", () -> fs.find("/music/jazz.mp3", hasExtension("mp3")));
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
