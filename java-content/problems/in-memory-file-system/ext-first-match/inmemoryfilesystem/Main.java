package inmemoryfilesystem;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;

import inmemoryfilesystem.model.Permission;
import inmemoryfilesystem.service.FileSystem;
import java.util.Set;
import java.util.function.Supplier;

/** Runs all three parts as a short shell session: build a tree, search it, then reorganize it. */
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
        show("cat /docs/todo.txt", () -> fs.readFile("/docs/todo.txt"));
        show("find / -name todo.txt", () -> fs.find("/", named("todo.txt")));
        show("find / -name '*.txt' -o -name '*.md'", () -> fs.find("/", hasExtension("txt").or(hasExtension("md"))));
        show("find / -size +100c", () -> fs.find("/", largerThan(100)));
        show("find / -name '*.txt' -print -quit", () -> fs.findFirst("/", hasExtension("txt")));
        show("find / -name '*.wav' -print -quit", () -> fs.findFirst("/", hasExtension("wav")));
        run("mv /docs/drafts/plan.md /docs/plan.md", () -> fs.move("/docs/drafts/plan.md", "/docs/plan.md"));
        run("rename /docs/drafts archive", () -> fs.rename("/docs/drafts", "archive"));
        show("ls /docs", () -> fs.ls("/docs"));
        run("chmod /docs/plan.md READ", () -> fs.setPermissions("/docs/plan.md", Set.of(Permission.READ)));
        run("write /docs/plan.md \"open a third cafe\"", () -> fs.writeFile("/docs/plan.md", "open a third cafe"));
        show("cat /docs/plan.md", () -> fs.readFile("/docs/plan.md"));
        run("mv /docs /docs/archive/docs", () -> fs.move("/docs", "/docs/archive/docs"));
        run("mv /music/jazz.mp3 /docs/todo.txt", () -> fs.move("/music/jazz.mp3", "/docs/todo.txt"));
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
