package inmemoryfilesystem.service;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;
import static inmemoryfilesystem.search.FileFilter.smallerThan;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.NotADirectoryException;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: find, hidden cases")
class FindHiddenTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts/old");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/plan.md", "open a second cafe");
        fs.writeFile("/docs/drafts/todo.txt", "buy beans, milk and cups");
        fs.writeFile("/docs/drafts/old/notes.txt", "");
    }

    @Test
    @DisplayName("find never returns directories, even when their names match")
    void noDirectories() {
        fs.mkdir("/projects/todo.txt");

        assertEquals(List.of("/docs/drafts/todo.txt", "/docs/todo.txt"), fs.find("/", named("todo.txt")));
    }

    @Test
    @DisplayName("find from a file throws NotADirectoryException")
    void startAtFile() {
        assertThrows(NotADirectoryException.class, () -> fs.find("/docs/todo.txt", file -> true));
    }

    @Test
    @DisplayName("find from a missing directory throws NoSuchPathException")
    void startMissing() {
        assertThrows(NoSuchPathException.class, () -> fs.find("/nowhere", file -> true));
    }

    @Test
    @DisplayName("find with no match returns an empty list")
    void noMatch() {
        assertEquals(List.of(), fs.find("/", hasExtension("mp3")));
    }

    @Test
    @DisplayName("find in an empty file system finds nothing")
    void emptyFileSystem() {
        assertEquals(List.of(), new FileSystem().find("/", file -> true));
    }

    @Test
    @DisplayName("rules nest: text or markdown files, but not the ones named todo.txt")
    void nestedRules() {
        assertEquals(
                List.of("/docs/drafts/old/notes.txt", "/docs/plan.md"),
                fs.find("/", hasExtension("txt").or(hasExtension("md")).and(named("todo.txt").not())));
    }

    @Test
    @DisplayName("smallerThan finds the empty file, whose size is zero")
    void emptyFileHasSizeZero() {
        assertEquals(List.of("/docs/drafts/old/notes.txt"), fs.find("/", smallerThan(1)));
    }

    @Test
    @DisplayName("a file's size is its content's length in UTF-8 bytes")
    void sizeInUtf8Bytes() {
        fs.writeFile("/menu.txt", "café");

        assertEquals(List.of("/menu.txt"), fs.find("/", named("menu.txt").and(largerThan(4))));
        assertEquals(List.of(), fs.find("/", named("menu.txt").and(largerThan(5))));
    }

    @Test
    @DisplayName("overwriting a file changes the size that find sees")
    void sizeFollowsWrites() {
        fs.writeFile("/docs/todo.txt", "x".repeat(500));

        assertEquals(List.of("/docs/todo.txt"), fs.find("/", largerThan(100)));
    }

    @Test
    @DisplayName("a null filter fails fast with NullPointerException")
    void nullFilter() {
        assertThrows(NullPointerException.class, () -> fs.find("/", null));
    }
}
