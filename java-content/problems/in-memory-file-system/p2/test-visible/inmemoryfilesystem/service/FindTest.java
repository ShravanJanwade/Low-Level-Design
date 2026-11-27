package inmemoryfilesystem.service;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: find")
class FindTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts/old");
        fs.mkdir("/music");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/plan.md", "open a second cafe");
        fs.writeFile("/docs/drafts/todo.txt", "buy beans, milk and cups");
        fs.writeFile("/docs/drafts/old/notes.txt", "");
        fs.writeFile("/music/jazz.mp3", "x".repeat(4_000));
        fs.writeFile("/music/readme", "playlists");
    }

    @Test
    @DisplayName("find by name returns every file with that name, at any depth")
    void byName() {
        assertEquals(List.of("/docs/drafts/todo.txt", "/docs/todo.txt"), fs.find("/", named("todo.txt")));
    }

    @Test
    @DisplayName("find by extension matches the part of the name after its last dot")
    void byExtension() {
        assertEquals(
                List.of("/docs/drafts/old/notes.txt", "/docs/drafts/todo.txt", "/docs/todo.txt"),
                fs.find("/", hasExtension("txt")));
    }

    @Test
    @DisplayName("find by size keeps the files larger than the limit")
    void bySize() {
        assertEquals(List.of("/music/jazz.mp3"), fs.find("/", largerThan(100)));
    }

    @Test
    @DisplayName("and keeps only the files that match both rules")
    void and() {
        assertEquals(List.of("/docs/drafts/todo.txt"), fs.find("/", hasExtension("txt").and(largerThan(10))));
    }

    @Test
    @DisplayName("or keeps the files that match either rule")
    void or() {
        assertEquals(
                List.of("/docs/plan.md", "/music/jazz.mp3"),
                fs.find("/", hasExtension("md").or(hasExtension("mp3"))));
    }

    @Test
    @DisplayName("not keeps the files a rule rejects")
    void not() {
        assertEquals(List.of("/docs/plan.md"), fs.find("/docs", hasExtension("txt").not()));
    }

    @Test
    @DisplayName("find searches only inside its start directory")
    void onlyUnderStart() {
        assertEquals(List.of("/docs/drafts/todo.txt"), fs.find("/docs/drafts", named("todo.txt")));
    }

    @Test
    @DisplayName("find lists every file depth first, with each directory's entries in name order")
    void walkOrder() {
        assertEquals(
                List.of(
                        "/docs/drafts/old/notes.txt",
                        "/docs/drafts/todo.txt",
                        "/docs/plan.md",
                        "/docs/todo.txt",
                        "/music/jazz.mp3",
                        "/music/readme"),
                fs.find("/", file -> true));
    }

    @Test
    @DisplayName("a rule written as a lambda plugs straight into find")
    void lambdaRule() {
        assertEquals(
                List.of("/docs/drafts/old/notes.txt", "/docs/drafts/todo.txt"),
                fs.find("/", file -> file.path().startsWith("/docs/drafts/")));
    }
}
